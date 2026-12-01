<template>
  <div>
    <PerkLock v-if="!auth.hasAllAccess" icon="sym_r_trophy" :text="$t('collection.lock')" />

    <ProfileChips v-model="profileId" :profiles="family.profiles" />

    <!-- значки -->
    <div class="card-kicker"><q-icon name="sym_r_military_tech" />{{ $t('collection.badges') }}</div>
    <div class="badges">
      <div v-for="b in badges" :key="b.key" class="badge" :class="{ 'is-on': b.on }" :style="{ '--c': b.color }">
        <span class="badge__medal"><q-icon :name="b.icon" size="28px" /></span>
        <div class="badge__name">{{ $t(`collection.badge.${b.key}.t`) }}</div>
        <div class="badge__desc text-muted">{{ $t(`collection.badge.${b.key}.d`) }}</div>
      </div>
    </div>

    <!-- краища по книги -->
    <div class="card-kicker q-mt-xl"><q-icon name="sym_r_collections_bookmark" />{{ $t('collection.endings') }}</div>
    <q-inner-loading :showing="loading" />
    <div class="rows">
      <div v-for="row in rows" :key="row.slug" class="row-book glass">
        <div class="row-book__cover"><BookCover :book="row.book" flat /></div>
        <div class="row-book__body">
          <div class="row-book__title">{{ row.book.title }}</div>
          <template v-if="row.total">
            <div class="row-book__meta">{{ $t('collection.foundOf', { n: row.found.length, total: row.total }) }}</div>
            <q-linear-progress rounded size="8px" :value="row.found.length / row.total" class="row-book__bar" :style="{ color: row.book.accent_color }" />
          </template>
          <div v-else class="row-book__meta text-muted">{{ $t('collection.noCatalog') }}</div>
        </div>
        <div class="row-book__end">
          <template v-if="row.completion">
            <q-btn
              v-if="row.book.hasCertificate"
              unelevated
              rounded
              no-caps
              size="sm"
              class="btn-gold"
              icon="sym_r_school"
              :label="$t('collection.certificate')"
              :to="`/certificate/${row.completion.id}`"
            />
            <span v-else class="done"><q-icon name="sym_r_check_circle" />{{ $t('collection.completed') }}</span>
          </template>
        </div>
      </div>
    </div>
    <p class="text-caption text-muted q-mt-md">{{ $t('collection.sdkNote') }}</p>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useAuthStore } from '@/stores/auth.js'
import { useBooksStore } from '@/stores/books.js'
import { useFamilyStore } from '@/stores/family.js'
import { rpc } from '@/lib/supabase.js'
import { isConfigured } from '@/config/app.js'
import PerkLock from '@/components/PerkLock.vue'
import ProfileChips from '@/components/ProfileChips.vue'
import BookCover from '@/components/BookCover.vue'

const auth = useAuthStore()
const books = useBooksStore()
const family = useFamilyStore()

const data = ref([])
const loading = ref(false)
const profileId = ref(null)

onMounted(async () => {
  await Promise.all([family.load(), books.load()])
  profileId.value = family.active?.id ?? family.profiles[0]?.id ?? null
  if (!isConfigured) return
  loading.value = true
  try {
    data.value = (await rpc('get_my_collection')) ?? []
  } catch (e) {
    console.warn('get_my_collection', e.message)
  } finally {
    loading.value = false
  }
})

watch(
  () => family.profiles.length,
  () => {
    if (!profileId.value) profileId.value = family.profiles[0]?.id ?? null
  }
)

const mine = computed(() => data.value.find((p) => p.profile_id === profileId.value)?.books ?? [])

const rows = computed(() =>
  books.items.map((b) => {
    const c = mine.value.find((x) => x.slug === b.slug)
    return { slug: b.slug, book: b, total: c?.total ?? 0, found: c?.found ?? [], completion: c?.completion ?? null }
  })
)

const badges = computed(() => {
  const r = rows.value
  const found = r.reduce((s, x) => s + x.found.length, 0)
  return [
    { key: 'first', icon: 'sym_r_flag', color: '#5fe0b5', on: found > 0 },
    { key: 'explorer', icon: 'sym_r_explore', color: '#6cc8ff', on: r.some((x) => x.total && x.found.length * 2 >= x.total) },
    { key: 'collector', icon: 'sym_r_diamond', color: '#c79bff', on: r.some((x) => x.total && x.found.length >= x.total) },
    { key: 'finisher', icon: 'sym_r_menu_book', color: '#f5c06b', on: r.some((x) => x.completion) },
    { key: 'scholar', icon: 'sym_r_school', color: '#8c9cff', on: r.some((x) => x.completion && x.book.hasCertificate) },
    { key: 'founder', icon: 'sym_r_military_tech', color: '#ff8fa8', on: auth.isFounder }
  ]
})
</script>

<style lang="scss" scoped>
.badges {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 12px;
}

.badge {
  display: grid;
  justify-items: center;
  text-align: center;
  gap: 4px;
  padding: 16px 10px;
  border-radius: 20px;
  border: 1px solid var(--line);
  background: var(--surface);
  filter: grayscale(1);
  opacity: 0.5;
  transition: transform 0.3s var(--ease-out);

  &.is-on {
    filter: none;
    opacity: 1;
    border-color: color-mix(in srgb, var(--c) 45%, transparent);

    &:hover {
      transform: translateY(-3px) rotate(-1deg);
    }
  }

  &__medal {
    width: 56px;
    height: 56px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    color: #10142a;
    background: radial-gradient(circle at 30% 30%, color-mix(in srgb, var(--c) 100%, white 40%), var(--c));
    box-shadow:
      0 0 0 4px color-mix(in srgb, var(--c) 25%, transparent),
      0 12px 24px -12px var(--c);
    margin-bottom: 6px;
  }

  &__name {
    font-weight: 800;
    font-size: 0.9rem;
  }

  &__desc {
    font-size: 0.75rem;
    line-height: 1.35;
  }
}

.rows {
  display: grid;
  gap: 10px;
  position: relative;
  min-height: 60px;
}

.row-book {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 16px 12px 12px;

  &__cover {
    width: 48px;
    flex: none;
  }

  &__body {
    flex: 1;
    min-width: 0;
  }

  &__title {
    font-weight: 700;
  }

  &__meta {
    font-size: 0.85rem;
    margin: 2px 0 6px;
  }

  &__bar {
    max-width: 320px;
  }

  &__end {
    flex: none;
  }

  @media (max-width: 599px) {
    flex-wrap: wrap;

    &__end {
      width: 100%;
    }
  }
}

.done {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 700;
  color: var(--mint);
}
</style>
