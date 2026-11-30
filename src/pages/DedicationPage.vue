<template>
  <q-page class="dedication">
    <div class="petals" aria-hidden="true">
      <span v-for="i in 26" :key="i" class="petal" :style="petal(i)" />
    </div>
    <div class="page-wrap page-narrow">
      <div class="card paper-card">
        <div class="row q-col-gutter-lg items-center">
          <div class="col-12 col-sm-5">
            <PaintingFrame id="horse-dove" :caption="false" tilt />
          </div>
          <div class="col-12 col-sm-7">
            <div class="script kicker">{{ content.dedication.kicker }}</div>
            <h2 class="ded-title">{{ content.dedication.title }}</h2>
          </div>
        </div>
        <div class="ded-text q-mt-lg">
          <p v-for="(p, i) in content.dedication.text" :key="i">{{ p }}</p>
        </div>
        <div class="sign hand">{{ content.dedication.signature }}</div>
        <div class="text-center q-mt-lg">
          <q-btn class="btn-paint" color="primary" unelevated icon="auto_stories" :label="$t('story.back')" :to="{ name: 'story' }" />
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { computed } from 'vue'
import { useContent } from 'src/content'
import PaintingFrame from 'components/PaintingFrame.vue'

const c = useContent()
const content = computed(() => c.value)
const colors = ['#cf5230', '#e3a83c', '#1a1210', '#e86a3a', '#e3a83c']
function petal (i) {
  const r = (n) => ((i * 9301 + n * 49297) % 233280) / 233280
  return {
    left: (r(1) * 100) + '%',
    animationDelay: (r(2) * -14) + 's',
    animationDuration: (9 + r(3) * 8) + 's',
    background: colors[i % colors.length],
    width: (8 + r(4) * 10) + 'px',
    height: (8 + r(4) * 10) + 'px',
    opacity: 0.55 + r(5) * 0.35
  }
}
</script>

<style scoped lang="scss">
.dedication {
  position: relative; overflow: hidden;
  background: radial-gradient(ellipse at 50% 0%, rgba(227, 168, 60, .25), transparent 60%);
}
.petals { position: absolute; inset: 0; pointer-events: none; }
.petal {
  position: absolute; top: -30px;
  border-radius: 60% 0 60% 0;
  animation: fall linear infinite;
}
@keyframes fall {
  0% { transform: translateY(-40px) rotate(0); }
  100% { transform: translateY(110vh) rotate(540deg); }
}
.card { padding: 36px 40px; margin-top: 16px; border-top: 6px solid var(--red); position: relative; z-index: 1; }
.kicker { font-size: 1.8rem; color: var(--accent-text); }
.ded-title { font-size: clamp(2.2rem, 5vw, 3.4rem); color: var(--heading); font-weight: 700; }
.ded-text { font-size: 1.12rem; line-height: 1.8; }
.sign { font-size: 2.2rem; color: var(--blue-text); text-align: right; transform: rotate(-3deg); }
@media (max-width: 599px) { .card { padding: 24px 18px; } }
</style>
