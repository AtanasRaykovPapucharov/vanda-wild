<!--
  Често задавани въпроси: теми (чипове), търсене и разгъващи се отговори.
  <FaqSection />                               – всички теми (началната страница)
  <FaqSection :groups="['plans', 'start']" />  – само тези теми (/pricing)
-->
<template>
  <div class="faq">
    <div v-if="showTitle" v-reveal class="section-head text-center items-center">
      <div class="section-kicker">{{ $t('nav.faq') }}</div>
      <component :is="headingTag" class="section-title">{{ $t('faq.title') }}</component>
      <p class="section-lead">{{ $t('faq.lead') }}</p>
    </div>

    <div v-reveal class="faq__tools">
      <div v-if="visibleGroups.length > 1" class="faq__chips" role="tablist" :aria-label="$t('faq.topics')">
        <button
          type="button"
          role="tab"
          class="faq__chip"
          :class="{ 'is-on': group === 'all' }"
          :aria-selected="group === 'all'"
          @click="group = 'all'"
        >
          {{ $t('faq.all') }}
        </button>
        <button
          v-for="g in visibleGroups"
          :key="g.key"
          type="button"
          role="tab"
          class="faq__chip"
          :class="{ 'is-on': group === g.key }"
          :aria-selected="group === g.key"
          @click="group = g.key"
        >
          <q-icon :name="g.icon" size="16px" />{{ $t(`faq.groups.${g.key}`) }}
        </button>
      </div>
      <q-input
        v-model="search"
        dense
        outlined
        rounded
        clearable
        class="faq__search"
        :placeholder="$t('faq.search')"
        :aria-label="$t('faq.search')"
      >
        <template #prepend><q-icon name="sym_r_search" /></template>
      </q-input>
    </div>

    <div class="faq__list">
      <q-expansion-item
        v-for="item in shown"
        :key="item.key"
        class="faq__item glass"
        header-class="faq__q"
        expand-icon="sym_r_add"
        expanded-icon="sym_r_remove"
        :icon="item.icon"
        :label="item.q"
        group="faq"
      >
        <div class="faq__a text-muted">
          <p v-for="(para, i) in item.a.split('\n')" :key="i">{{ para }}</p>
          <router-link v-if="item.link" :to="item.link.to" class="faq__link">{{ item.link.label }} →</router-link>
        </div>
      </q-expansion-item>

      <div v-if="!shown.length" class="faq__empty glass text-muted">
        <q-icon name="sym_r_search_off" size="22px" />{{ $t('faq.nothing') }}
      </div>
    </div>

    <p class="faq__more text-muted">
      {{ $t('faq.more') }}
      <router-link to="/bugs">{{ $t('faq.moreLink') }}</router-link>
    </p>
  </div>
</template>

<script setup>
import { PLANS_PATH } from '@/config/app.js'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { FAQ, FAQ_GROUPS } from '@/config/faq.js'

const props = defineProps({
  /** само тези теми (по реда им); null = всички */
  groups: { type: Array, default: null },
  showTitle: { type: Boolean, default: true },
  headingTag: { type: String, default: 'h2' }
})

const { t, te } = useI18n()
const group = ref('all')
const search = ref('')

// връзки от отговорите към съответното място в хъба
const LINKS = {
  perks: { to: `${PLANS_PATH}#perks`, key: 'faq.links.perks' },
  plans: { to: PLANS_PATH, key: 'faq.links.plans' },
  family: { to: '/account?tab=family', key: 'faq.links.family' },
  avatar: { to: '/account?tab=family', key: 'faq.links.family' },
  report: { to: '/account?tab=report', key: 'faq.links.report' },
  bug: { to: '/bugs', key: 'faq.links.bug' },
  free: { to: { path: '/auth', query: { mode: 'register' } }, key: 'faq.links.register' }
}

const visibleGroups = computed(() =>
  props.groups ? props.groups.map((k) => FAQ_GROUPS.find((g) => g.key === k)).filter(Boolean) : FAQ_GROUPS
)

const items = computed(() =>
  FAQ.filter((f) => (f.show ? f.show() : true))
    .filter((f) => visibleGroups.value.some((g) => g.key === f.group))
    .sort((a, b) => visibleGroups.value.findIndex((g) => g.key === a.group) - visibleGroups.value.findIndex((g) => g.key === b.group))
    .map((f) => {
      const base = `faq.items.${f.key}`
      const v = f.variant?.()
      const a = v && te(`${base}.a_${v}`) ? t(`${base}.a_${v}`) : t(`${base}.a`)
      const link = LINKS[f.key] && { to: LINKS[f.key].to, label: t(LINKS[f.key].key) }
      return { key: f.key, group: f.group, icon: f.icon, q: t(`${base}.q`), a, link }
    })
)

const shown = computed(() => {
  const q = (search.value || '').trim().toLowerCase()
  return items.value.filter(
    (i) => (group.value === 'all' || i.group === group.value) && (!q || `${i.q} ${i.a}`.toLowerCase().includes(q))
  )
})
</script>

<style lang="scss" scoped>
.faq {
  max-width: 860px;
  margin: 0 auto;

  .section-head {
    margin-bottom: 26px;
  }

  .section-lead {
    margin-left: auto;
    margin-right: auto;
  }

  &__tools {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 18px;
  }

  &__chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  &__chip {
    all: unset;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 14px;
    border-radius: 999px;
    font-size: 0.88rem;
    font-weight: 700;
    color: var(--muted);
    border: 1px solid var(--line);
    background: var(--surface);
    transition:
      color 0.2s ease,
      background 0.2s ease,
      border-color 0.2s ease;

    &:hover {
      color: var(--text);
    }

    &:focus-visible {
      outline: 2px solid var(--gold);
      outline-offset: 2px;
    }

    &.is-on {
      color: var(--text);
      border-color: color-mix(in srgb, var(--gold) 60%, transparent);
      background: color-mix(in srgb, var(--gold) 16%, transparent);

      .q-icon {
        color: var(--gold);
      }
    }
  }

  &__search {
    width: 240px;

    @media (max-width: 599px) {
      width: 100%;
    }
  }

  &__list {
    display: grid;
    gap: 10px;
  }

  &__item {
    overflow: hidden;
    border-radius: var(--radius-sm) !important;

    :deep(.q-item__section--avatar) {
      min-width: 36px;
      color: var(--gold);
    }
  }

  :deep(.faq__q) {
    font-weight: 700;
    padding: 16px 20px;
  }

  &__a {
    padding: 0 20px 18px 56px;
    line-height: 1.6;

    p {
      margin: 0 0 8px;
    }

    @media (max-width: 599px) {
      padding-left: 20px;
    }
  }

  &__link {
    font-weight: 700;
    color: var(--gold);
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }

  &__empty {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 18px 20px;
  }

  &__more {
    margin: 18px 0 0;
    text-align: center;

    a {
      font-weight: 700;
      color: var(--gold);
    }
  }
}
</style>
