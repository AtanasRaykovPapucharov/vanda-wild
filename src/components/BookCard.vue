<template>
  <article class="book-card" :class="`book-card--${state}`">
    <div v-tilt="7" class="book-card__cover-wrap">
      <BookCover :book="book" class="book-card__cover">
        <div v-if="state === 'locked'" class="book-card__lock">
          <q-icon name="sym_r_lock" size="30px" />
        </div>
        <div v-else-if="badge" class="book-card__badge" :class="`book-card__badge--${badge.kind || state}`">
          <q-icon :name="badge.icon" size="15px" />{{ badge.label }}
        </div>
      </BookCover>
    </div>

    <div class="book-card__body">
      <!-- на телефон: компактна карта – заглавието и етикетът са тук, не върху корицата -->
      <div class="book-card__title">{{ book.title }}</div>
      <div v-if="badge && state !== 'locked'" class="book-card__badge book-card__badge--inline" :class="`book-card__badge--${badge.kind || state}`">
        <q-icon :name="badge.icon" size="14px" />{{ badge.label }}
      </div>
      <div class="row items-center q-gutter-xs q-mb-sm book-card__tags">
        <span v-for="tag in book.tags || []" :key="tag" class="tag">{{ tag }}</span>
        <span v-if="book.age_label" class="tag tag--muted">{{ book.age_label }}</span>
        <q-space />
        <q-btn v-if="state !== 'soon'" flat round dense size="sm" icon="sym_r_share" class="book-card__share" :aria-label="$t('share.label')" @click="share(book)">
          <q-tooltip>{{ $t('share.label') }}</q-tooltip>
        </q-btn>
      </div>
      <p class="book-card__desc text-muted">{{ book.description }}</p>

      <div class="book-card__actions">
        <!-- очаквайте скоро -->
        <template v-if="state === 'soon'">
          <q-btn unelevated rounded no-caps disable class="btn-ghost full-width" icon="sym_r_schedule" :label="$t('books.soonBtn')" />
        </template>

        <!-- тайна книга / ранен достъп – само за абонати -->
        <template v-else-if="state === 'exclusive'">
          <q-btn
            unelevated
            rounded
            no-caps
            class="btn-gold full-width"
            icon="sym_r_key"
            :label="$t('perks.unlockExclusive')"
            :to="PLANS_PATH"
          />
        </template>

        <!-- може да играе -->
        <template v-else-if="state !== 'locked'">
          <q-btn
            unelevated
            rounded
            no-caps
            class="btn-gold full-width"
            icon="sym_r_play_arrow"
            :label="$t('books.play')"
            :loading="busy === 'play'"
            @click="$emit('play', book)"
          />
        </template>

        <!-- заключена -->
        <template v-else>
          <q-btn
            v-if="freeAvailable"
            unelevated
            rounded
            no-caps
            class="btn-gold full-width"
            icon="sym_r_redeem"
            :label="$t('books.claimFree')"
            :loading="busy === 'claim'"
            @click="$emit('claim', book)"
          />
          <q-btn
            unelevated
            rounded
            no-caps
            class="full-width"
            :class="freeAvailable ? 'btn-ghost' : 'btn-gold'"
            icon="sym_r_workspace_premium"
            :label="$t('books.unlockAll')"
            :to="PLANS_PATH"
          />
        </template>
      </div>
    </div>
  </article>
</template>

<script setup>
import { PLANS_PATH } from '@/config/app.js'
import { computed } from 'vue'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth.js'
import { usePrefsStore } from '@/stores/prefs.js'
import BookCover from './BookCover.vue'
import { useShare } from '@/composables/useShare.js'

const props = defineProps({
  book: { type: Object, required: true },
  /** 'all' | 'owned' | 'free' | 'freeTier' | 'exclusive' | 'locked' */
  state: { type: String, default: 'locked' },
  freeAvailable: { type: Boolean, default: false },
  /** '' | 'play' | 'claim' */
  busy: { type: String, default: '' }
})
defineEmits(['play', 'claim'])

const $q = useQuasar()
const { t } = useI18n()
const auth = useAuthStore()
const prefs = usePrefsStore()
const { share } = useShare()

const badge = computed(() => {
  if (props.state === 'soon') return { icon: 'sym_r_schedule', label: t('books.soon'), kind: 'soon' }
  if (props.book.exclusive) {
    return props.book.earlyUntil
      ? {
          icon: 'sym_r_bolt',
          label: t('perks.badgeEarly', { date: prefs.formatDate(props.book.earlyUntil, { day: 'numeric', month: 'short' }) }),
          kind: 'exclusive'
        }
      : { icon: 'sym_r_key', label: t('perks.badgeSecret'), kind: 'exclusive' }
  }
  if (props.state === 'all')
    return auth.isLifetime
      ? { icon: 'sym_r_all_inclusive', label: t('books.badgeLifetime') }
      : { icon: 'sym_r_workspace_premium', label: t('books.badgeAll') }
  if (props.state === 'owned') return { icon: 'sym_r_verified', label: t('books.badgeOwned') }
  if (props.state === 'freeTier') return { icon: 'sym_r_redeem', label: t('free.badge') }
  if (props.state === 'free') {
    const e = auth.bookEntitlement(props.book.slug)
    return {
      icon: 'sym_r_schedule',
      label: t('books.badgeFree', { date: prefs.formatDate(e?.expires_at, { day: 'numeric', month: 'short' }) })
    }
  }
  return null
})
</script>

<style lang="scss" scoped>
.book-card {
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;

  &__cover-wrap {
    padding: 0 6%;

    @media (max-width: 479px) {
      max-width: 260px;
      width: 100%;
      margin: 0 auto;
    }
  }

  &__lock {
    position: absolute;
    inset: 0;
    z-index: 4;
    display: grid;
    place-items: center;
    color: #fff;
    background: rgba(8, 9, 22, 0.42);
    backdrop-filter: grayscale(0.75);
  }

  &__badge {
    position: absolute;
    top: 12px;
    right: 12px;
    z-index: 4;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 5px 10px;
    border-radius: 999px;
    font-size: 0.72rem;
    font-weight: 800;
    color: #0b2a20;
    background: #8ff0d0;
    box-shadow: 0 6px 16px -6px rgba(0, 0, 0, 0.5);

    &--free {
      color: #2a1a05;
      background: #ffd98f;
    }

    &--freeTier {
      color: #10154a;
      background: #c9d1ff;
    }

    &--exclusive {
      color: #fff;
      background: linear-gradient(135deg, #b15cff, #ff6fa3);
    }

    &--soon {
      color: #2a1a05;
      background: var(--gold-grad);
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }
  }

  // неактивна книга „Скоро“
  &--soon &__cover-wrap {
    filter: grayscale(0.55) brightness(0.8);
    pointer-events: none;
  }

  &__share {
    color: var(--muted);
  }

  &__body {
    display: flex;
    flex-direction: column;
    flex: 1;
  }

  &__desc {
    flex: 1;
    font-size: 0.95rem;
    line-height: 1.55;
    margin-bottom: 16px;
  }

  // еднаква височина → основните бутони са на един ред във всички карти
  &__actions {
    display: grid;
    gap: 8px;
    align-content: start;
    min-height: 44px;
  }

  &__title,
  &__badge--inline {
    display: none;
  }

  // ---------- телефон: корицата вляво, текстът вдясно ----------
  @media (max-width: 599px) {
    flex-direction: row;
    align-items: flex-start;
    gap: 14px;
    padding: 12px;
    border-radius: 22px;
    background: var(--surface);
    border: 1px solid var(--line);

    &__cover-wrap {
      flex: none;
      width: 104px;
      max-width: none;
      margin: 0;
      padding: 0;
    }

    &__cover-wrap > .book-card__cover > .book-card__badge {
      display: none;
    }

    &__lock .q-icon {
      font-size: 22px !important;
    }

    &__body {
      min-width: 0;
    }

    &__title {
      display: block;
      font-family: var(--font-display);
      font-weight: 700;
      font-size: 1.05rem;
      line-height: 1.2;
      letter-spacing: -0.01em;
      margin-bottom: 6px;
    }

    &__badge--inline {
      display: inline-flex;
      position: static;
      align-self: flex-start;
      margin-bottom: 8px;
      font-size: 0.68rem;
      padding: 3px 8px;
      box-shadow: none;
    }

    &__tags {
      display: none;
    }

    &__desc {
      font-size: 0.86rem;
      line-height: 1.45;
      margin-bottom: 10px;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    &__actions {
      min-height: 0;

      :deep(.q-btn) {
        min-height: 38px;
        font-size: 0.88rem;
      }
    }
  }

  &__link {
    color: var(--muted);
    font-weight: 600;
    font-size: 0.85rem;
  }

  &__all {
    text-align: center;
    font-size: 0.82rem;
    font-weight: 600;
    color: var(--muted);
    text-decoration: none;
    padding-top: 2px;

    &:hover {
      color: var(--text);
      text-decoration: underline;
    }
  }
}

.tag {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--indigo) 14%, transparent);
  color: var(--indigo);
  text-transform: lowercase;

  &--muted {
    background: var(--surface);
    color: var(--muted);
  }
}
</style>
