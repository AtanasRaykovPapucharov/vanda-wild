<!--
  „Продължи оттам, където спря“ – последната играна книга-игра (за всеки читател в семейството).
  Данни: get_continue() от облачния прогрес + последното пускане в този браузър (gbh.lastPlayed).
-->
<template>
  <section v-if="main" class="cont glass rise">
    <router-link :to="playLink(main)" class="cont__cover" :aria-label="main.book.title">
      <BookCover :book="main.book" hide-title />
    </router-link>
    <div class="cont__body">
      <div class="card-kicker"><q-icon name="sym_r_bookmark" />{{ $t('continue.kicker') }}</div>
      <h2 class="cont__title">{{ main.book.title }}</h2>
      <div class="cont__meta text-muted">
        <span v-if="main.profile && family.profiles.length > 1" class="cont__who">
          <UserAvatar :avatar="main.profile.face" :seed="main.profile.id" :name="main.profile.name" :color="main.profile.color" :size="22" />
          {{ main.profile.name }}
        </span>
        <span v-if="main.chapter"><q-icon name="sym_r_menu_book" />{{ $t('continue.chapter', { ch: main.chapter }) }}</span>
        <span><q-icon name="sym_r_schedule" />{{ ago(main.at) }}</span>
      </div>
      <div class="cont__actions">
        <q-btn unelevated rounded no-caps class="btn-gold" icon="sym_r_play_arrow" :label="$t('continue.go')" :to="playLink(main)" />
        <router-link v-for="o in others" :key="o.key" :to="playLink(o)" class="cont__other">
          <UserAvatar v-if="o.profile" :avatar="o.profile.face" :seed="o.profile.id" :name="o.profile.name" :color="o.profile.color" :size="22" />
          <span class="ellipsis">{{ o.profile ? `${o.profile.name}: ` : '' }}{{ o.book.title }}</span>
        </router-link>
      </div>
    </div>
  </section>
</template>

<script>
const KEY = 'gbh.lastPlayed'

/** PlayPage го вика точно преди да отвори книгата */
export function rememberLastPlayed(slug, profileId) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ slug, profile_id: profileId ?? null, at: new Date().toISOString() }))
  } catch {
    /* частен режим – няма значение */
  }
}

function readLocal() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null')
    return v?.slug ? v : null
  } catch {
    return null
  }
}
</script>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { supabase } from '@/lib/supabase.js'
import { useBooksStore } from '@/stores/books.js'
import { useFamilyStore } from '@/stores/family.js'
import { usePrefsStore } from '@/stores/prefs.js'
import BookCover from './BookCover.vue'
import UserAvatar from './avatar/UserAvatar.vue'

const { t } = useI18n()
const books = useBooksStore()
const family = useFamilyStore()
const prefs = usePrefsStore()
const server = ref([])

const entries = computed(() => {
  const list = server.value.map((x) => ({ slug: x.book_slug, profile_id: x.profile_id, chapter: x.chapter, at: x.updated_at }))
  const local = readLocal()
  if (local) {
    const same = list.find((x) => x.slug === local.slug && (x.profile_id ?? null) === (local.profile_id ?? null))
    if (same) {
      if (new Date(local.at) > new Date(same.at)) same.at = local.at
    } else list.push({ ...local, chapter: null })
  }
  // по-новото първо; по един ред за читател (най-новата му книга)
  const seen = new Set()
  return list
    .map((x) => ({
      ...x,
      key: `${x.profile_id}:${x.slug}`,
      book: books.bySlug(x.slug),
      profile: family.profiles.find((p) => p.id === x.profile_id) ?? null
    }))
    .filter((x) => x.book)
    .sort((a, b) => new Date(b.at) - new Date(a.at))
    .filter((x) => {
      const k = x.profile_id ?? 'me'
      if (seen.has(k)) return false
      seen.add(k)
      return true
    })
})
const main = computed(() => entries.value[0] ?? null)
const others = computed(() => entries.value.slice(1, 4))

const playLink = (x) => ({ path: `/play/${x.slug}`, query: x.profile_id ? { profile: x.profile_id } : {} })

function ago(at) {
  const sec = (new Date(at).getTime() - Date.now()) / 1000
  const rtf = new Intl.RelativeTimeFormat(prefs.locale, { numeric: 'auto' })
  for (const [unit, s] of [['day', 86400], ['hour', 3600], ['minute', 60]]) {
    if (Math.abs(sec) >= s || unit === 'minute') {
      const n = Math.round(sec / s)
      return unit === 'minute' && n === 0 ? t('continue.justNow') : rtf.format(n, unit)
    }
  }
  return ''
}

onMounted(async () => {
  await Promise.all([books.load(), family.load()])
  // без миграцията 20261129000000 функцията я няма → само този браузър
  const { data, error } = await supabase.rpc('get_continue')
  if (!error) server.value = data ?? []
})
</script>

<style lang="scss" scoped>
.cont {
  display: flex;
  gap: 22px;
  align-items: center;
  padding: 18px 22px;
  margin-bottom: 28px;

  &__cover {
    width: 86px;
    flex: none;
    display: block;
    transition: transform 0.25s var(--ease-out);

    &:hover {
      transform: translateY(-3px) rotate(-1.5deg);
    }
  }

  &__body {
    flex: 1;
    min-width: 0;
  }

  &__title {
    font-size: 1.45rem;
    margin: 4px 0 6px;
    line-height: 1.2;
  }

  &__meta {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 16px;
    font-size: 0.9rem;

    span {
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    margin-top: 14px;
  }

  &__other {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    max-width: 240px;
    padding: 4px 12px 4px 4px;
    border-radius: 999px;
    font-size: 0.85rem;
    color: var(--text);
    text-decoration: none;
    background: var(--surface);
    border: 1px solid var(--line);

    &:hover {
      background: var(--surface-hover);
    }
  }

  @media (max-width: 599px) {
    gap: 14px;
    padding: 14px;

    &__cover {
      width: 64px;
    }

    &__title {
      font-size: 1.2rem;
    }
  }
}
</style>
