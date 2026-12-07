<script setup lang="ts">
import type { StageSlideMeta } from '~/composables/useExhibitionStage'

interface Props {
  slides: readonly StageSlideMeta[]
}

const props = defineProps<Props>()

const route = useRoute()
const {
  activeIndex,
  direction,
  registerSlides,
  next,
  prev,
  goTo,
} = useExhibitionStage()
const { isFloorplanOpen, isCommandOpen } = useMuseumNav()
const { isDrawerOpen } = useCuratorialDrawer()

const WHEEL_COOLDOWN_MS = 650
const SWIPE_THRESHOLD = 48
let lastWheelAt = 0
let touchStartX = 0
let touchStartY = 0

function isBlocked(): boolean {
  return isFloorplanOpen.value || isCommandOpen.value || isDrawerOpen.value
}

function syncFromRouteQuery() {
  const s = route.query.s
  const raw = Array.isArray(s) ? s[0] : s
  const parsed = raw ? Number.parseInt(raw, 10) - 1 : undefined
  registerSlides([...props.slides], parsed !== undefined && !Number.isNaN(parsed) ? parsed : 0)
}

watch(() => props.slides, (nextSlides) => {
  registerSlides([...nextSlides], activeIndex.value)
}, { deep: true })

watch(() => route.query.s, (val) => {
  const raw = Array.isArray(val) ? val[0] : val
  if (!raw) return
  const parsed = Number.parseInt(raw, 10) - 1
  if (!Number.isNaN(parsed)) goTo(parsed)
})

onMounted(() => {
  syncFromRouteQuery()
})

function handleWheel(event: WheelEvent) {
  if (isBlocked()) return
  const target = event.target as HTMLElement | null
  if (target?.closest('[data-drawer-scroll], [data-allow-scroll]')) return
  if (Math.abs(event.deltaY) < 22) return

  const now = performance.now()
  if (now - lastWheelAt < WHEEL_COOLDOWN_MS) return
  lastWheelAt = now

  if (event.deltaY > 0) next()
  else prev()
}

function handleTouchStart(event: TouchEvent) {
  if (isBlocked()) return
  const touch = event.touches[0]
  if (!touch) return
  touchStartX = touch.clientX
  touchStartY = touch.clientY
}

function handleTouchEnd(event: TouchEvent) {
  if (isBlocked()) return
  const target = event.target as HTMLElement | null
  if (target?.closest('[data-drawer-scroll], [data-allow-scroll]')) return
  const touch = event.changedTouches[0]
  if (!touch) return

  const dx = touch.clientX - touchStartX
  const dy = touch.clientY - touchStartY
  if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_THRESHOLD) return

  if (Math.abs(dy) >= Math.abs(dx)) {
    if (dy < 0) next()
    else prev()
  }
  else if (dx < 0) {
    next()
  }
  else {
    prev()
  }
}

useEventListener('keydown', (event: KeyboardEvent) => {
  if (isBlocked()) return
  const tag = (event.target as HTMLElement | null)?.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return

  if (event.key === 'ArrowDown' || event.key === 'ArrowRight' || event.key === 'PageDown') {
    event.preventDefault()
    next()
  }
  else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft' || event.key === 'PageUp') {
    event.preventDefault()
    prev()
  }
})
</script>

<template>
  <div
    class="exhibition-stage relative flex h-dvh w-full flex-col overflow-hidden pt-24 pb-12 lg:pt-16 lg:pb-6"
    @wheel.passive="handleWheel"
    @touchstart.passive="handleTouchStart"
    @touchend.passive="handleTouchEnd"
  >
    <!-- Chừa lề an toàn hai bên cho CorridorRail (trái) và EdgeBeacon (phải) -->
    <div class="stage-viewport relative flex min-h-0 flex-1 items-start overflow-y-auto px-6 py-4 md:items-center md:overflow-hidden md:pr-20 md:pl-8 lg:pr-24 lg:pl-44 xl:pr-28 xl:pl-56">
      <div class="mx-auto w-full max-w-6xl">
        <Transition
          :name="direction === 'next' ? 'slide-fwd' : 'slide-bwd'"
          mode="out-in"
        >
          <div
            :key="activeIndex"
            class="corridor-slide w-full"
          >
            <slot :name="`slide-${activeIndex + 1}`" />
          </div>
        </Transition>
      </div>
    </div>
  </div>
</template>

<style scoped>
.stage-viewport {
  scrollbar-width: thin;
  scrollbar-color: var(--surface-border) transparent;
}

.slide-fwd-enter-active,
.slide-fwd-leave-active,
.slide-bwd-enter-active,
.slide-bwd-leave-active {
  transition:
    opacity 0.58s var(--ease-museum),
    transform 0.65s var(--ease-museum);
}

.slide-fwd-enter-from {
  opacity: 0;
  transform: translate3d(16px, 0, 0) scale(0.988);
}

.slide-fwd-leave-to {
  opacity: 0;
  transform: translate3d(-14px, 0, 0) scale(0.992);
}

.slide-bwd-enter-from {
  opacity: 0;
  transform: translate3d(-16px, 0, 0) scale(0.988);
}

.slide-bwd-leave-to {
  opacity: 0;
  transform: translate3d(14px, 0, 0) scale(0.992);
}

@media (prefers-reduced-motion: reduce) {
  .slide-fwd-enter-active,
  .slide-fwd-leave-active,
  .slide-bwd-enter-active,
  .slide-bwd-leave-active {
    transition: opacity 0.2s ease;
  }

  .slide-fwd-enter-from,
  .slide-fwd-leave-to,
  .slide-bwd-enter-from,
  .slide-bwd-leave-to {
    transform: none;
  }
}
</style>
