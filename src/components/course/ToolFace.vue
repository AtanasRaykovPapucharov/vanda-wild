<template>
  <div class="tool">
    <svg viewBox="0 0 640 380" class="svg">
      <rect width="640" height="380" fill="#f4efe6" />
      <g transform="translate(320 190)">
        <!-- ears -->
        <ellipse :cx="-W - 8" :cy="(eyeY + noseY) / 2" rx="14" :ry="(noseY - browY) / 2 + 4" fill="#e9c6a4" stroke="#3b2a20" stroke-width="2" />
        <ellipse :cx="W + 8" :cy="(eyeY + noseY) / 2" rx="14" :ry="(noseY - browY) / 2 + 4" fill="#e9c6a4" stroke="#3b2a20" stroke-width="2" />
        <ellipse cx="0" cy="0" :rx="W" :ry="H" fill="#f1d3b5" stroke="#3b2a20" stroke-width="2" />
        <path :d="`M ${-W} ${-H * 0.15} Q ${-W} ${-H - 20} 0 ${-H - 8} Q ${W} ${-H - 20} ${W} ${-H * 0.15} Q ${W * 0.7} ${-H * 0.75} 0 ${-H * 0.62} Q ${-W * 0.7} ${-H * 0.75} ${-W} ${-H * 0.15} Z`" fill="#5b3a26" />
        <!-- eyes -->
        <g v-for="s in [-1, 1]" :key="s">
          <path :d="`M ${s * eyeGap - eW / 2} ${eyeY} Q ${s * eyeGap} ${eyeY - eW * 0.45} ${s * eyeGap + eW / 2} ${eyeY} Q ${s * eyeGap} ${eyeY + eW * 0.35} ${s * eyeGap - eW / 2} ${eyeY} Z`" fill="#fff" stroke="#3b2a20" stroke-width="1.6" />
          <circle :cx="s * eyeGap" :cy="eyeY" :r="eW * 0.2" fill="#5b3a26" />
          <path :d="`M ${s * eyeGap - eW * 0.6} ${browY} Q ${s * eyeGap} ${browY - 8} ${s * eyeGap + eW * 0.6} ${browY}`" stroke="#5b3a26" stroke-width="3" fill="none" />
        </g>
        <path :d="`M -4 ${eyeY + 8} L -10 ${noseY} Q 0 ${noseY + 7} 10 ${noseY}`" fill="none" stroke="#3b2a20" stroke-width="1.8" />
        <path :d="`M ${-eW * 0.8} ${mouthY} Q 0 ${mouthY + 10} ${eW * 0.8} ${mouthY}`" fill="none" stroke="#a33a2a" stroke-width="3" stroke-linecap="round" />
        <!-- guides -->
        <g v-if="guides" class="g">
          <line :x1="-W - 40" :y1="eyeY" :x2="W + 40" :y2="eyeY" />
          <line :x1="-W - 40" :y1="noseY" :x2="W + 40" :y2="noseY" />
          <line :x1="-W - 40" :y1="mouthY" :x2="W + 40" :y2="mouthY" />
          <line :x1="-W - 40" :y1="browY" :x2="W + 40" :y2="browY" />
          <line x1="0" :y1="-H - 20" x2="0" :y2="H + 20" />
          <line :x1="-W - 40" y1="0" :x2="W + 40" y2="0" class="mid" />
          <g v-for="i in 5" :key="'w' + i"><rect :x="-2.5 * eW + (i - 1) * eW" :y="eyeY + 26" :width="eW" height="6" :fill="i % 2 ? '#cf5230' : '#3b2f5c'" opacity=".55" /></g>
          <text :x="W + 46" :y="eyeY + 4" class="gl">{{ t('course.tools.face.eyes') }}</text>
          <text :x="W + 46" :y="noseY + 4" class="gl">{{ t('course.tools.face.nose') }}</text>
          <text :x="W + 46" :y="mouthY + 4" class="gl">{{ t('course.tools.face.mouth') }}</text>
          <text :x="W + 46" :y="Math.abs(eyeY) < 10 ? 22 : 4" class="gl mid">{{ t('course.tools.face.middle') }}</text>
          <text :x="-W - 46" :y="eyeY + 34" text-anchor="end" class="gl">{{ t('course.tools.face.fiveEyes') }}</text>
        </g>
      </g>
    </svg>
    <div class="row items-center q-gutter-md q-mt-sm">
      <q-toggle v-model="guides" :label="t('course.tools.face.guides')" color="primary" />
      <q-btn-toggle v-model="child" no-caps rounded unelevated toggle-color="primary" color="deep-purple-1" text-color="deep-purple-4"
        :options="[{ label: t('course.tools.figure.adult'), value: false }, { label: t('course.tools.figure.child'), value: true }]" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
const guides = ref(true)
const child = ref(false)
const H = computed(() => child.value ? 140 : 150)
const W = computed(() => child.value ? 118 : 104)
const eyeY = computed(() => child.value ? H.value * 0.16 : 0)
const browY = computed(() => eyeY.value - (child.value ? 22 : 30))
const noseY = computed(() => child.value ? H.value * 0.5 : H.value / 2)
const mouthY = computed(() => noseY.value + (H.value - noseY.value) / 3)
const eW = computed(() => (W.value * 2) / 5)
const eyeGap = computed(() => eW.value)
</script>

<style scoped>
.svg { width: 100%; display: block; border-radius: 6px; box-shadow: var(--shadow-soft); }
.g line { stroke: #3b2f5c; stroke-dasharray: 5 5; opacity: .7; }
.g line.mid { stroke: var(--red); opacity: .9; }
.gl { font: 700 13px var(--serif-display); fill: #3b2f5c; }
.gl.mid { fill: var(--red); }
</style>
