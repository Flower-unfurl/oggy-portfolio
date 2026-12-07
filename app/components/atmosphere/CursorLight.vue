<script setup lang="ts">
import { gsap } from 'gsap'

const SIZE = 560

const light = ref<HTMLElement | null>(null)
const isActive = ref(false)

let moveX: gsap.QuickToFunc | undefined
let moveY: gsap.QuickToFunc | undefined

onMounted(() => {
  if (!light.value || prefersReducedMotion() || !hasFinePointer()) return
  moveX = gsap.quickTo(light.value, 'x', { duration: 0.9, ease: MOTION.ease })
  moveY = gsap.quickTo(light.value, 'y', { duration: 0.9, ease: MOTION.ease })
  isActive.value = true
})

useEventListener('pointermove', (event: PointerEvent) => {
  if (!isActive.value) return
  moveX?.(event.clientX - SIZE / 2)
  moveY?.(event.clientY - SIZE / 2)
}, { passive: true })
</script>

<template>
  <div
    ref="light"
    class="cursor-light"
    :class="{ 'cursor-light--active': isActive }"
    :style="{ width: `${SIZE}px`, height: `${SIZE}px` }"
    aria-hidden="true"
  />
</template>

<style scoped>
.cursor-light {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 40;
  pointer-events: none;
  border-radius: 9999px;
  opacity: 0;
  mix-blend-mode: screen;
  background: radial-gradient(
    circle,
    color-mix(in oklab, var(--color-brass) 9%, transparent) 0%,
    transparent 65%
  );
  transition: opacity 1s var(--ease-museum);
  will-change: transform;
}

.cursor-light--active {
  opacity: 1;
}
</style>
