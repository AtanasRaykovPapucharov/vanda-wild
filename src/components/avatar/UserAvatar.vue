<!--
  Аватар на читател: запазеното лице или снимка. Докато няма запазено – инициалите от името
  (както преди). С :face-fallback="true" вместо инициали показва лицето по подразбиране (редакторът).
-->
<template>
  <img
    v-if="src"
    class="user-avatar"
    :src="src"
    :alt="alt"
    :width="px"
    :height="px"
    :style="style"
    :class="{ 'has-ring': ring }"
    draggable="false"
  />
  <span
    v-else
    class="user-avatar user-avatar--initials"
    :class="{ 'has-ring': ring, 'is-gold': !color }"
    :style="style"
    role="img"
    :aria-label="alt || name"
  >{{ initials }}</span>
</template>

<script setup>
import { computed } from 'vue'
import { avatarSrc, sanitizeAvatar } from './avatar.js'

const props = defineProps({
  /** { kind: 'built', config } | { kind: 'image', src } | null */
  avatar: { type: Object, default: null },
  /** стабилен низ за лицето по подразбиране (id на профила) */
  seed: { type: String, default: 'gbh' },
  /** името – за инициалите, докато няма запазено лице */
  name: { type: String, default: '' },
  /** фон на инициалите (цветът на профила); празно = златно */
  color: { type: String, default: '' },
  /** лицето по подразбиране вместо инициали (прегледът в редактора) */
  faceFallback: { type: Boolean, default: false },
  size: { type: [Number, String], default: 40 },
  alt: { type: String, default: '' },
  /** цвят на рамката (цветът на профила) */
  ring: { type: String, default: '' }
})

const saved = computed(() => sanitizeAvatar(props.avatar, props.seed))
const src = computed(() => (saved.value || props.faceFallback ? avatarSrc(saved.value, props.seed) : null))

const initials = computed(
  () =>
    (props.name || '?')
      .split(/[\s@.]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('') || '?'
)

const px = computed(() => (typeof props.size === 'number' ? `${props.size}px` : props.size))
const style = computed(() => ({
  width: px.value,
  height: px.value,
  '--ring': props.ring || 'transparent',
  '--bg-initials': props.color || undefined,
  fontSize: typeof props.size === 'number' ? `${Math.round(props.size * 0.38)}px` : undefined
}))
</script>

<style scoped>
.user-avatar {
  display: inline-block;
  flex: none;
  border-radius: 50%;
  object-fit: cover;
  background: var(--surface-strong, #1c2042);
  user-select: none;
}

.user-avatar--initials {
  display: inline-grid;
  place-items: center;
  font-weight: 800;
  line-height: 1;
  letter-spacing: 0.02em;
  color: #10142a;
  background: linear-gradient(145deg, color-mix(in srgb, var(--bg-initials) 100%, white 25%), var(--bg-initials));
}

.user-avatar--initials.is-gold {
  color: #24180a;
  background: var(--gold-grad);
}

.has-ring {
  box-shadow:
    0 0 0 2px var(--bg, #0a0c1d),
    0 0 0 4px var(--ring);
}
</style>
