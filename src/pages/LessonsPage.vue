<template>
  <q-page class="page-wrap">
    <h2 class="page-title q-mb-lg"><span class="brush-underline">{{ $t('lessons.title') }}</span>
      <span class="sub">{{ $t('lessons.intro') }}</span>
    </h2>

    <div class="row q-col-gutter-lg">
      <div v-for="(l, i) in LESSONS" :key="l.id" class="col-12 col-sm-6 col-md-4">
        <div class="paper-card lesson-card" :class="{ locked: !st(l.id) }" @click="open(l)">
          <div class="thumb" :style="{ backgroundImage: st(l.id) ? `url(${paintingById[l.ref].src})` : 'none' }">
            <div class="num display">{{ i + 1 }}</div>
            <q-icon v-if="!st(l.id)" name="lock" size="42px" class="lock" />
            <q-icon v-else-if="complete(l.id)" name="verified" size="34px" class="check" />
          </div>
          <div class="q-pa-md">
            <div class="display lesson-title">{{ st(l.id) ? content.lessons[l.id].title : '· · ·' }}</div>
            <div class="row items-center q-mt-xs text-caption text-ink-soft">
              <q-icon :name="SKILL_ICONS[l.skill]" class="q-mr-xs text-red" /> {{ $t('lessons.trains') }} {{ $t('skills.' + l.skill) }}
            </div>
            <template v-if="st(l.id)">
              <div class="row q-gutter-xs q-mt-sm">
                <q-chip v-for="step in ['read', 'task', 'quiz']" :key="step" dense size="sm"
                  :color="st(l.id)[step] ? 'positive' : 'deep-purple-2'" :text-color="st(l.id)[step] ? 'white' : 'deep-purple-5'"
                  :icon="st(l.id)[step] ? 'check' : stepIcon[step]">
                  {{ $t('lessons.' + step) }}
                </q-chip>
              </div>
            </template>
            <div v-else class="text-caption text-ink-soft q-mt-sm"><i>{{ $t('lessons.locked') }}</i></div>
          </div>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from 'stores/game'
import { useContent } from 'src/content'
import { LESSONS, SKILL_ICONS, paintingById } from 'src/content/structure'

const game = useGameStore()
const router = useRouter()
const c = useContent()
const content = computed(() => c.value)
const st = (id) => game.s.lessons[id]
const complete = (id) => { const s = st(id); return s && s.read && s.task && s.quiz }
const stepIcon = { read: 'menu_book', task: 'brush', quiz: 'quiz' }

function open (l) {
  if (st(l.id)) router.push({ name: 'lesson', params: { id: l.id } })
}
</script>

<style scoped lang="scss">
.lesson-card { overflow: hidden; height: 100%; cursor: pointer; transition: transform .2s, box-shadow .2s; }
.lesson-card:hover:not(.locked) { transform: translateY(-4px) rotate(-.3deg); box-shadow: var(--shadow-lift); }
.lesson-card.locked { cursor: default; }
.lesson-card.locked .lesson-title { opacity: .7; }
.thumb {
  height: 150px; background-size: cover; background-position: center; position: relative;
  background-color: hsl(var(--nh), 26%, 22%);
  background-image: repeating-linear-gradient(45deg, hsl(var(--nh), 26%, 22%) 0 10px, hsl(var(--nh), 26%, 26%) 10px 20px);
}
.num {
  position: absolute; left: 12px; top: 8px; font-size: 2.6rem; font-weight: 700; color: #fff;
  text-shadow: 0 2px 10px rgba(0, 0, 0, .6);
}
.lock { position: absolute; inset: 0; margin: auto; color: hsla(var(--nh), 50%, 90%, .75); }
.check { position: absolute; right: 10px; top: 10px; color: #fff; filter: drop-shadow(0 2px 4px rgba(0, 0, 0, .5)); }
.lesson-title { font-size: 1.4rem; font-weight: 700; line-height: 1.1; }
</style>
