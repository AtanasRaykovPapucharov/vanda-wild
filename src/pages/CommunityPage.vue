<template>
  <q-page class="page-container community">
    <header class="community__head">
      <div class="section-kicker rise">{{ $t('perks.groups.community') }}</div>
      <h1 class="community__title rise" style="--d: 80ms">{{ $t('community.title') }}</h1>
      <p class="section-lead rise" style="--d: 160ms">
        {{ auth.flags.community_for_all && !auth.hasAllAccess ? $t('community.leadAll') : $t('community.lead') }}
      </p>
      <div v-if="auth.flags.community_for_all && !auth.hasAllAccess" class="community__open rise" style="--d: 200ms">
        <q-icon name="sym_r_celebration" size="18px" />{{ $t('community.openForAll') }}
      </div>
    </header>

    <PerkLock v-if="!auth.communityOpen" icon="sym_r_forum" :text="$t('community.lock')" />

    <!-- ============ ГЛАСУВАНИЯ ============ -->
    <section class="block rise" style="--d: 200ms">
      <div class="card-kicker"><q-icon name="sym_r_how_to_vote" />{{ $t('community.polls') }}</div>
      <div v-if="!polls.length" class="empty glass text-muted">
        <q-icon name="sym_r_ballot" size="28px" />{{ $t('community.noPolls') }}
      </div>
      <div class="polls">
        <article v-for="p in polls" :key="p.id" class="poll glass">
          <div class="poll__meta">
            <span v-if="bookTitle(p.book_slug)" class="poll__book">{{ bookTitle(p.book_slug) }}</span>
            <span class="text-muted">
              {{ isClosed(p) ? $t('community.closed') : $t('community.closes', { date: prefs.formatDate(p.closes_at) }) }}
            </span>
          </div>
          <h3 class="poll__q">{{ loc(p, 'question') }}</h3>
          <p v-if="loc(p, 'description')" class="text-muted">{{ loc(p, 'description') }}</p>

          <div class="poll__options">
            <button
              v-for="o in p.options"
              :key="o.id"
              type="button"
              class="opt"
              :class="{ 'is-mine': results[p.id]?.my_option === o.id }"
              :disabled="!auth.communityOpen || isClosed(p) || busy === p.id"
              @click="vote(p, o)"
            >
              <span
                v-if="results[p.id]?.visible"
                class="opt__fill"
                :style="{ width: `${pct(p, o)}%` }"
              />
              <span class="opt__label">
                <q-icon v-if="results[p.id]?.my_option === o.id" name="sym_r_check_circle" size="18px" />
                {{ loc(o, 'label') }}
              </span>
              <span v-if="results[p.id]?.visible" class="opt__pct">{{ pct(p, o) }}%</span>
            </button>
          </div>
          <div class="text-caption text-muted q-mt-sm">
            {{
              results[p.id]?.visible
                ? $t('community.votes', { n: results[p.id].total })
                : $t('community.voteToSee')
            }}
          </div>
        </article>
      </div>
    </section>

    <!-- ============ ТВОЯТ ГЕРОЙ В КНИГАТА ============ -->
    <section class="block rise" style="--d: 260ms">
      <div class="card-kicker"><q-icon name="sym_r_theater_comedy" />{{ $t('perks.items.hero.t') }}</div>
      <div class="hero-grid">
        <q-form class="glass q-pa-lg stack-form" @submit.prevent="suggest">
          <p class="text-muted q-mb-none">
            {{ $t('community.heroLead', { n: NAME_SUGGESTIONS_PER_MONTH }) }}
            <strong v-if="guaranteedLeft">{{ $t('community.heroGuaranteed') }}</strong>
          </p>
          <q-btn-toggle
            v-model="hero.kind"
            spread
            rounded
            unelevated
            no-caps
            toggle-color="warning" toggle-text-color="dark"
            class="toggle"
            :options="[
              { label: $t('community.kindCharacter'), value: 'character', icon: 'sym_r_person' },
              { label: $t('community.kindPlace'), value: 'place', icon: 'sym_r_location_on' }
            ]"
          />
          <q-select
            v-model="hero.book"
            outlined
            emit-value
            map-options
            :options="bookOptions"
            :label="$t('community.forBook')"
          />
          <q-input
            v-model="hero.name"
            outlined
            maxlength="40"
            :label="hero.kind === 'place' ? $t('community.placeName') : $t('community.heroName')"
            :rules="[(v) => (v || '').trim().length >= 2 || $t('community.nameShort')]"
          />
          <q-input v-model="hero.note" outlined autogrow maxlength="500" :label="$t('community.note')" />
          <div>
            <q-btn
              type="submit"
              unelevated
              rounded
              no-caps
              class="btn-gold"
              icon="sym_r_send"
              :label="$t('community.send')"
              :disable="!auth.communityOpen"
              :loading="busy === 'hero'"
            />
          </div>
        </q-form>

        <div class="glass q-pa-lg">
          <div class="text-weight-bold q-mb-sm">{{ $t('community.mySuggestions') }}</div>
          <div v-if="!suggestions.length" class="text-muted">{{ $t('community.noSuggestions') }}</div>
          <ul class="sugg">
            <li v-for="s in suggestions" :key="s.id">
              <q-icon :name="s.kind === 'place' ? 'sym_r_location_on' : 'sym_r_person'" />
              <div class="sugg__main">
                <div class="text-weight-bold">
                  {{ s.name }}
                  <q-icon v-if="s.guaranteed" name="sym_r_verified" color="warning">
                    <q-tooltip>{{ $t('community.guaranteedTip') }}</q-tooltip>
                  </q-icon>
                </div>
                <div class="text-caption text-muted">
                  {{ bookTitle(s.book_slug) || $t('community.anyBook') }} · {{ prefs.formatDate(s.created_at) }}
                </div>
              </div>
              <span class="sugg__status" :class="`is-${s.status}`">{{ $t(`community.status.${s.status}`) }}</span>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <!-- ============ БЕТА-ЧЕТЕНЕ ============ -->
    <section class="block rise" style="--d: 320ms">
      <div class="card-kicker"><q-icon name="sym_r_rate_review" />{{ $t('perks.items.beta.t') }}</div>
      <div v-if="!drafts.length" class="empty glass text-muted">
        <q-icon name="sym_r_draft" size="28px" />{{ $t('community.noDrafts') }}
      </div>
      <div class="drafts">
        <article v-for="d in drafts" :key="d.id" class="draft glass">
          <div class="draft__tag">{{ $t('community.betaTag') }}</div>
          <h3 class="draft__title">{{ loc(d, 'title') }}</h3>
          <p class="text-muted">{{ loc(d, 'description') }}</p>
          <div v-if="d.closes_at" class="text-caption text-muted q-mb-sm">
            {{ $t('community.closes', { date: prefs.formatDate(d.closes_at) }) }}
          </div>
          <div class="row q-gutter-sm">
            <q-btn
              unelevated
              rounded
              no-caps
              class="btn-gold"
              icon="sym_r_open_in_new"
              :label="$t('community.read')"
              :disable="!d.url"
              :href="d.url || undefined"
              target="_blank"
              rel="noopener"
            />
            <q-btn
              unelevated
              rounded
              no-caps
              class="btn-ghost"
              icon="sym_r_edit_note"
              :label="d.my_feedback ? $t('community.editFeedback') : $t('community.feedback')"
              :disable="!auth.communityOpen"
              @click="openFeedback(d)"
            />
          </div>
        </article>
      </div>
    </section>

    <q-dialog v-model="fb.open" class="gbh-dialog">
      <q-card class="glass-strong fb">
        <q-form @submit.prevent="sendFeedback">
          <q-card-section>
            <div class="text-h6 font-display">{{ $t('community.feedback') }}</div>
            <div class="text-muted">{{ fb.draft && loc(fb.draft, 'title') }}</div>
          </q-card-section>
          <q-card-section class="stack-form">
            <q-rating v-model="fb.rating" size="32px" color="warning" icon="sym_r_star" :max="5" />
            <q-input
              v-model="fb.text"
              outlined
              autogrow
              type="textarea"
              maxlength="4000"
              :label="$t('community.feedbackText')"
              :rules="[(v) => (v || '').trim().length >= 3 || $t('community.nameShort')]"
            />
          </q-card-section>
          <q-card-actions align="right" class="q-pa-md">
            <q-btn v-close-popup flat rounded no-caps :label="$t('books.cancel')" />
            <q-btn type="submit" unelevated rounded no-caps class="btn-gold" :label="$t('community.send')" :loading="busy === 'fb'" />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { supabase, rpc } from '@/lib/supabase.js'
import { useAuthStore } from '@/stores/auth.js'
import { useBooksStore } from '@/stores/books.js'
import { usePrefsStore } from '@/stores/prefs.js'
import { useErrorText } from '@/composables/useErrorText.js'
import { isConfigured } from '@/config/app.js'
import { NAME_SUGGESTIONS_PER_MONTH } from '@/config/perks.js'
import PerkLock from '@/components/PerkLock.vue'

const $q = useQuasar()
const { t } = useI18n()
const auth = useAuthStore()
const books = useBooksStore()
const prefs = usePrefsStore()
const errorText = useErrorText()

const polls = ref([])
const results = reactive({})
const suggestions = ref([])
const drafts = ref([])
const busy = ref('')

const hero = reactive({ kind: 'character', book: '', name: '', note: '' })
const fb = reactive({ open: false, draft: null, rating: 5, text: '' })

const loc = (obj, key) => (prefs.locale === 'en' && obj?.[`${key}_en`]) || obj?.[key] || ''
const bookTitle = (slug) => (slug ? books.bySlug(slug)?.title || '' : '')
const isClosed = (p) => new Date(p.closes_at) <= new Date()
const bookOptions = computed(() => [
  { label: t('community.anyBook'), value: '' },
  ...books.items.map((b) => ({ label: b.title, value: b.slug }))
])

// годишният/доживотният план има 1 гарантирано предложение на година
const guaranteedLeft = computed(() => {
  if (!['yearly'].includes(auth.plan) && !auth.isLifetime) return false
  const yearAgo = Date.now() - 365 * 864e5
  return !suggestions.value.some((s) => s.guaranteed && new Date(s.created_at).getTime() > yearAgo)
})

onMounted(async () => {
  books.load()
  if (!isConfigured) return
  await Promise.all([loadPolls(), loadSuggestions(), loadDrafts()])
})

async function loadPolls() {
  const { data, error } = await supabase
    .from('polls')
    .select('id, book_slug, question, question_en, description, description_en, closes_at, poll_options(id, label, label_en, sort_order)')
    .order('closes_at', { ascending: false })
    .limit(20)
  if (error) return console.warn('polls', error.message)
  polls.value = (data ?? []).map((p) => ({
    ...p,
    options: [...(p.poll_options ?? [])].sort((a, b) => a.sort_order - b.sort_order)
  }))
  await Promise.all(
    polls.value.map(async (p) => {
      try {
        results[p.id] = await rpc('get_poll_results', { p_poll: p.id })
      } catch {
        /* */
      }
    })
  )
}

async function loadSuggestions() {
  const { data } = await supabase
    .from('name_suggestions')
    .select('id, book_slug, kind, name, guaranteed, status, created_at')
    .order('created_at', { ascending: false })
  suggestions.value = data ?? []
}

async function loadDrafts() {
  try {
    drafts.value = (await rpc('get_beta_drafts')) ?? []
  } catch (e) {
    console.warn('beta', e.message)
  }
}

function pct(p, o) {
  const r = results[p.id]
  if (!r?.visible || !r.total) return 0
  const votes = r.options?.find((x) => x.id === o.id)?.votes ?? 0
  return Math.round((votes / r.total) * 100)
}

async function run(key, fn) {
  busy.value = key
  try {
    await fn()
  } catch (e) {
    $q.notify({ type: 'negative', message: errorText(e) })
  } finally {
    busy.value = ''
  }
}

const vote = (p, o) =>
  run(p.id, async () => {
    results[p.id] = await rpc('cast_vote', { p_poll: p.id, p_option: o.id })
  })

const suggest = () =>
  run('hero', async () => {
    const r = await rpc('suggest_name', {
      p_book: hero.book || null,
      p_kind: hero.kind,
      p_name: hero.name,
      p_note: hero.note || null
    })
    $q.notify({ type: 'positive', message: r?.guaranteed ? t('community.sentGuaranteed') : t('community.sent') })
    hero.name = ''
    hero.note = ''
    await loadSuggestions()
  })

function openFeedback(d) {
  Object.assign(fb, { open: true, draft: d, rating: d.my_feedback?.rating ?? 5, text: d.my_feedback?.text ?? '' })
}

const sendFeedback = () =>
  run('fb', async () => {
    await rpc('send_beta_feedback', { p_draft: fb.draft.id, p_rating: fb.rating, p_text: fb.text })
    fb.open = false
    $q.notify({ type: 'positive', message: t('community.thanksFeedback') })
    await loadDrafts()
  })
</script>

<style lang="scss" scoped>
.community__open {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 14px;
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--mint);
  background: color-mix(in srgb, var(--mint) 12%, transparent);
  border: 1px solid color-mix(in srgb, var(--mint) 35%, transparent);
}

.community {
  max-width: 1000px;
  padding-top: 40px;
  padding-bottom: 60px;

  &__head {
    margin-bottom: 26px;
  }

  &__title {
    font-size: clamp(2rem, 4.5vw, 3rem);
    margin: 4px 0 6px;
  }
}

.block {
  margin-top: 34px;
}

.empty {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 18px 20px;
}

.toggle {
  border: 1px solid var(--line);
}

.polls {
  display: grid;
  gap: 16px;
}

.poll {
  padding: 22px;

  &__meta {
    display: flex;
    gap: 10px;
    align-items: center;
    flex-wrap: wrap;
    font-size: 0.85rem;
  }

  &__book {
    font-weight: 800;
    padding: 2px 10px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--indigo) 18%, transparent);
  }

  &__q {
    font-family: var(--font-display);
    font-size: 1.25rem;
    font-weight: 700;
    letter-spacing: -0.01em;
    margin: 10px 0 6px;
  }

  &__options {
    display: grid;
    gap: 8px;
    margin-top: 12px;
  }
}

.opt {
  all: unset;
  box-sizing: border-box;
  position: relative;
  overflow: hidden;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 16px;
  border-radius: 14px;
  border: 1px solid var(--line-strong);
  background: var(--surface);
  font-weight: 600;
  transition: border-color 0.2s ease;

  &:hover:not(:disabled),
  &:focus-visible {
    border-color: var(--gold);
  }

  &:disabled {
    cursor: default;
  }

  &.is-mine {
    border-color: var(--gold);
  }

  &__fill {
    position: absolute;
    inset: 0 auto 0 0;
    background: color-mix(in srgb, var(--gold) 18%, transparent);
    transition: width 0.6s var(--ease-out);
  }

  &__label,
  &__pct {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  &__pct {
    font-weight: 800;
  }
}

.hero-grid {
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  gap: 16px;
  align-items: start;

  @media (max-width: 799px) {
    grid-template-columns: 1fr;
  }
}

.sugg {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 10px;

  li {
    display: flex;
    align-items: center;
    gap: 10px;

    > .q-icon {
      color: var(--gold);
    }
  }

  &__main {
    flex: 1;
    min-width: 0;
  }

  &__status {
    font-size: 0.72rem;
    font-weight: 800;
    padding: 3px 9px;
    border-radius: 999px;
    background: var(--surface-hover);

    &.is-accepted,
    &.is-used {
      color: #0b2a20;
      background: #8ff0d0;
    }
  }
}

.drafts {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.draft {
  padding: 22px;

  &__tag {
    display: inline-block;
    font-size: 0.7rem;
    font-weight: 800;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    padding: 3px 10px;
    border-radius: 999px;
    color: #fff;
    background: linear-gradient(135deg, #b15cff, #ff6fa3);
  }

  &__title {
    font-family: var(--font-display);
    font-size: 1.15rem;
    font-weight: 700;
    margin: 10px 0 4px;
  }
}

.fb {
  width: 100%;
  max-width: 480px;
}
</style>
