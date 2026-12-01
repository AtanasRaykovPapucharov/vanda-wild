<script setup>
import { computed } from 'vue'
import { useProfileStore } from 'stores/profile'
import { avatarSrc } from './avatar'

/* The reader's avatar as a round picture: the built face, the uploaded
   photo, or (by default) a face generated from their name. */
const props = defineProps({
  avatar: { type: Object, default: undefined }, // a draft to preview instead of the saved one
  size: { type: [Number, String], default: 40 },
  alt: { type: String, default: '' }
})

const profile = useProfileStore()
const src = computed(() => avatarSrc(props.avatar !== undefined ? props.avatar : profile.avatar, profile.seed))
const px = computed(() => (typeof props.size === 'number' ? `${props.size}px` : props.size))
</script>

<template>
  <img class="user-avatar" :src="src" :alt="alt" :width="px" :height="px" :style="{ width: px, height: px }">
</template>

<style scoped>
.user-avatar {
  display: inline-block;
  flex: none;
  border-radius: 50%;
  object-fit: cover;
  background: var(--surface-3);
}
</style>
