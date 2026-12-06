<template>
  <q-page class="page-wrap">
    <h2 class="page-title q-mb-lg"><span class="brush-underline">{{ $t('progress.title') }}</span></h2>

    <div class="row q-col-gutter-lg">
      <!-- overall -->
      <div class="col-12 col-md-4">
        <div class="paper-card q-pa-lg text-center overall">
          <q-circular-progress show-value :value="game.progress.percent" size="170px" :thickness="0.14" color="primary" track-color="deep-purple-2" class="q-mb-md">
            <div class="display pct">{{ game.progress.percent }}%</div>
          </q-circular-progress>
          <div class="display text-h6">{{ $t('progress.overall') }}</div>
          <div class="text-caption text-ink-soft">{{ $t('chapter', { n: game.node.ch }) }} · {{ $t('chapters.' + game.node.ch) }}</div>

          <q-separator class="q-my-md" />
          <div class="stat-grid">
            <div><q-icon name="school" /> {{ $t('progress.lessons') }}<b>{{ game.progress.lessonsDone }}/{{ game.progress.lessonTotal }}</b></div>
            <div><q-icon name="collections" /> {{ $t('progress.paintings') }}<b>{{ game.s.paintings.length }}/{{ PAINTINGS.length }}</b></div>
            <div><q-icon name="place" /> {{ $t('progress.places') }}<b>{{ game.s.locations.length }}/{{ LOCATIONS.length }}</b></div>
            <div><q-icon name="casino" /> {{ $t('progress.dice') }}<b>{{ game.s.rolls.ok }}/{{ game.s.rolls.total }}</b></div>
            <div><q-icon name="auto_stories" /> {{ $t('progress.path') }}<b>{{ $t('progress.pages', { n: game.s.path.length }) }}</b></div>
          </div>
        </div>

        <div class="paper-card q-pa-lg q-mt-lg">
          <div class="display text-h6 q-mb-sm"><q-icon name="favorite" color="primary" /> {{ $t('progress.bond') }}</div>
          <q-linear-progress :value="game.s.bond / 100" size="14px" rounded color="primary" track-color="deep-purple-2" />
          <div class="text-right text-weight-bold text-primary q-mt-xs">{{ game.s.bond }} / 100</div>
        </div>

        <div class="paper-card q-pa-lg q-mt-lg">
          <div class="display text-h6 q-mb-sm"><q-icon name="auto_stories" color="accent" /> {{ $t('progress.endings') }}</div>
          <div v-for="e in ENDINGS" :key="e" class="row items-center q-py-xs">
            <q-icon :name="meta.endings.includes(e) ? 'star' : 'star_outline'" :color="meta.endings.includes(e) ? 'accent' : 'deep-purple-2'" size="22px" class="q-mr-sm" />
            <span :class="{ 'text-ink-soft': !meta.endings.includes(e) }">{{ meta.endings.includes(e) ? $t('endings.' + e) : '? ? ?' }}</span>
          </div>
        </div>
      </div>

      <!-- skills & perks -->
      <div class="col-12 col-md-8">
        <div class="paper-card q-pa-lg">
          <div class="display text-h5 q-mb-md">{{ $t('progress.skills') }}</div>
          <div class="row q-col-gutter-lg">
            <div v-for="k in SKILLS" :key="k" class="col-12 col-sm-6">
              <SkillBar :skill="k" />
              <div class="text-caption text-ink-soft hint">{{ $t('skillsHint.' + k) }}</div>
            </div>
          </div>
        </div>

        <div class="paper-card q-pa-lg q-mt-lg">
          <div class="display text-h5 q-mb-md">{{ $t('progress.perks') }}</div>
          <div class="row q-col-gutter-md">
            <div v-for="p in PERKS" :key="p.id" class="col-12 col-sm-6">
              <div class="perk row no-wrap items-start" :class="{ on: game.perks.includes(p.id) }">
                <q-avatar :color="game.perks.includes(p.id) ? 'accent' : 'deep-purple-2'" :text-color="game.perks.includes(p.id) ? 'dark' : 'deep-purple-3'" :icon="game.perks.includes(p.id) ? p.icon : 'lock'" size="42px" />
                <div class="q-ml-md">
                  <div class="display perk-name">{{ $t(`perks.${p.id}.name`) }}</div>
                  <div class="text-caption">{{ $t(`perks.${p.id}.desc`) }}</div>
                  <div v-if="!game.perks.includes(p.id)" class="text-caption text-red q-mt-xs">
                    <q-icon name="lock" /> {{ perkReq(p) }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="paper-card q-pa-lg q-mt-lg">
          <div class="row items-center q-mb-md">
            <div class="display text-h5 col">{{ $t('progress.course') }}</div>
            <q-btn flat no-caps color="primary" icon-right="arrow_forward" :label="$t('nav.course')" :to="{ name: 'course' }" />
          </div>
          <div v-for="(m, mi) in COURSE_MODULES" :key="m.id" class="row items-center q-mb-sm no-wrap">
            <q-icon :name="course.moduleProgress(m.id) === 1 ? 'verified' : m.icon" :color="course.moduleProgress(m.id) === 1 ? 'positive' : 'secondary'" size="22px" class="q-mr-sm" />
            <div class="col-5 ellipsis">{{ $t('course.module', { n: mi + 1 }) }} · {{ courseText.modules[m.id].title }}</div>
            <q-linear-progress class="col q-mx-sm" :value="course.moduleProgress(m.id)" rounded size="10px" color="secondary" track-color="deep-purple-2" />
            <div class="text-weight-bold" style="width: 44px; text-align: right">{{ Math.round(course.moduleProgress(m.id) * 100) }}%</div>
          </div>
          <div class="text-caption text-ink-soft q-mt-sm">{{ $t('course.lessonsDone', { n: course.total.lessons, total: COURSE_LESSONS.length }) }}</div>
        </div>

        <div class="paper-card q-pa-lg q-mt-lg">
          <div class="display text-h5 q-mb-md">{{ $t('progress.lessons') }}</div>
          <q-list separator>
            <q-item v-for="l in LESSONS" :key="l.id" :clickable="!!game.s.lessons[l.id]" :to="game.s.lessons[l.id] ? { name: 'lesson', params: { id: l.id } } : undefined">
              <q-item-section avatar><q-icon :name="SKILL_ICONS[l.skill]" :color="game.s.lessons[l.id] ? 'primary' : 'deep-purple-2'" /></q-item-section>
              <q-item-section>
                <q-item-label class="display lesson-name">{{ game.s.lessons[l.id] ? content.lessons[l.id].title : '· · ·' }}</q-item-label>
                <q-item-label caption>{{ $t('skills.' + l.skill) }}</q-item-label>
              </q-item-section>
              <q-item-section side>
                <div class="row q-gutter-xs">
                  <q-icon v-for="st in ['read', 'task', 'quiz']" :key="st" :name="game.s.lessons[l.id]?.[st] ? 'check_circle' : 'radio_button_unchecked'" :color="game.s.lessons[l.id]?.[st] ? 'positive' : 'deep-purple-2'" size="20px">
                    <q-tooltip>{{ $t('lessons.' + st) }}</q-tooltip>
                  </q-icon>
                </div>
              </q-item-section>
            </q-item>
          </q-list>
        </div>

        <div class="text-right q-mt-lg">
          <q-btn flat color="negative" icon="delete_forever" no-caps :label="$t('progress.reset')" @click="reset" />
        </div>
      </div>
      <div class="col-12">
        <ChoiceTree />
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { computed } from 'vue'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useGameStore } from 'stores/game'
import { useMetaStore } from 'stores/meta'
import { useContent } from 'src/content'
import { SKILLS, SKILL_ICONS, PERKS, LESSONS, PAINTINGS, LOCATIONS, ENDINGS } from 'src/content/structure'
import SkillBar from 'components/SkillBar.vue'
import ChoiceTree from 'components/ChoiceTree.vue'
import { useCourseStore } from 'stores/course'
import { useCourseContent } from 'src/content/course'
import { COURSE_MODULES, COURSE_LESSONS } from 'src/content/courseStructure'

const $q = useQuasar()
const { t } = useI18n()
const router = useRouter()
const game = useGameStore()
const meta = useMetaStore()
const c = useContent()
const content = computed(() => c.value)
const course = useCourseStore()
const cc = useCourseContent()
const courseText = computed(() => cc.value)

function perkReq (p) {
  if (p.all) return SKILLS.map(k => t('skills.' + k)).join(', ') + ' ≥ ' + p.all
  if (p.lesson) return t('lessons.quiz') + ': ' + (game.s.lessons[p.lesson] ? content.value.lessons[p.lesson].title : '· · ·')
  return t('story.needSkill', { skill: t('skills.' + p.skill), n: p.level })
}

function reset () {
  $q.dialog({
    message: t('progress.confirmReset'),
    cancel: { label: t('common.cancel'), flat: true },
    ok: { label: t('common.yes'), color: 'negative' }
  }).onOk(() => {
    game.newGame()
    router.push({ name: 'story' })
  })
}
</script>

<style scoped lang="scss">
.pct { font-size: 2.6rem; font-weight: 700; color: var(--accent-text); }
.stat-grid {
  display: grid; gap: 8px; text-align: left;
  div { display: flex; align-items: center; gap: 8px; }
  b { margin-left: auto; font-family: var(--serif-display); font-size: 1.15rem; }
}
.hint { margin-top: -6px; }
.perk { padding: 10px; border-radius: 10px; background: var(--tint); height: 100%; }
.perk.on { background: rgba(227, 168, 60, .14); }
.perk-name { font-size: 1.15rem; font-weight: 700; }
.lesson-name { font-size: 1.1rem; font-weight: 700; }
</style>
