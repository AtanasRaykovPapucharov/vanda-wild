<!-- Библиотеката: книгите-игри, публикувани от Game Book Studio (одобрени от admin) -->
<template>
  <section v-if="items.length" class="shelf">
    <div class="shelf__head">
      <div>
        <div class="section-kicker"><q-icon name="sym_r_auto_stories" size="16px" /> Game Book Studio</div>
        <h2 class="shelf__title">{{ $t('studioShelf.title') }}</h2>
        <p class="text-muted q-mb-none">{{ $t('studioShelf.lead') }}</p>
      </div>
    </div>
    <div class="shelf__grid">
      <article v-for="(s, i) in items" :key="s.id" v-reveal="i" class="shelf__card glass hover-lift">
        <router-link :to="`/read/${s.id}`" class="shelf__cover"><BookCover :book="cover(s)" /></router-link>
        <div class="shelf__body">
          <router-link :to="`/read/${s.id}`" class="shelf__name">{{ L(s.title) || $t('builder.noTitle') }}</router-link>
          <div v-if="L(s.subtitle)" class="shelf__sub font-accent">{{ L(s.subtitle) }}</div>
          <div v-if="s.author" class="text-caption text-muted">{{ $t('builder.reader.by', { name: s.author }) }}</div>
          <p v-if="L(s.description)" class="shelf__desc text-muted">{{ L(s.description) }}</p>
          <div class="shelf__meta text-caption text-muted">
            <span><q-icon name="sym_r_bookmarks" size="14px" />{{ s.chapters }}</span>
            <span><q-icon name="sym_r_tag" size="14px" />{{ s.parts }}</span>
            <span v-if="(s.langs ?? []).length > 1"><q-icon name="sym_r_translate" size="14px" />{{ s.langs.map((l) => l.toUpperCase()).join(' · ') }}</span>
          </div>
          <q-btn unelevated rounded no-caps class="btn-gold self-start q-mt-sm" icon="sym_r_play_arrow" :label="$t('builder.play')" :to="`/read/${s.id}`" />
        </div>
      </article>
    </div>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import BookCover from '@/components/BookCover.vue'
import { coverBook as makeCover } from '@/builder/cover.js'
import { supabase } from '@/lib/supabase.js'
import { usePrefsStore } from '@/stores/prefs.js'

const prefs = usePrefsStore()
const items = ref([])
const L = (f) => (f && typeof f === 'object' ? f[prefs.locale] || Object.values(f).find(Boolean) || '' : f || '')
const cover = (s) => makeCover({ id: s.id, cover: s.cover, title: L(s.title), subtitle: L(s.subtitle) })

onMounted(async () => {
  const { data } = await supabase.rpc('list_public_stories')
  items.value = Array.isArray(data) ? data : []
})
</script>

<style lang="scss" scoped>
.shelf {
  margin-top: 56px;

  &__title {
    font-size: clamp(1.5rem, 3vw, 2.1rem);
    margin: 6px 0 4px;
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
    gap: 16px;
    margin-top: 20px;

    @media (max-width: 420px) {
      grid-template-columns: 1fr;
    }
  }

  &__card {
    display: flex;
    gap: 16px;
    padding: 16px;
  }

  &__cover {
    width: 110px;
    flex: none;
  }

  &__body {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  &__name {
    font-family: var(--font-display);
    font-weight: 700;
    font-size: 1.2rem;
    line-height: 1.15;
    color: var(--text);
    text-decoration: none;
  }

  &__sub {
    color: var(--gold);
  }

  &__desc {
    margin: 8px 0 0;
    font-size: 0.88rem;
    line-height: 1.45;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  &__meta {
    display: flex;
    gap: 12px;
    margin-top: 8px;

    span {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
  }
}
</style>
