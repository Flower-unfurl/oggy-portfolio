<!--
  Thẻ chú giải lần ghé đầu (plan/06 · v4.4): như tấm nhãn treo đầu phòng tranh, kính mờ, hai dòng.
  Hiện sau khi rèm mở đèn nâng; đóng khi bấm "Đã hiểu", Esc, bấm ra ngoài, hoặc cuộn lần đầu
  (cuộn vừa đóng thẻ vừa chuyển gian, vì người xem đã làm đúng điều được chỉ). Mỗi trình duyệt chỉ một lần.
-->
<script setup lang="ts">
/** Nhịp chờ sau khi rèm nâng, để tranh kịp bắt đầu tụ trước khi có chữ chỉ dẫn. */
const SHOW_DELAY_MS = 600
/** Ngưỡng con lăn giống `ExhibitionStage`, để rung tay nhẹ không bị tính là cuộn. */
const WHEEL_THRESHOLD = 22

const { t } = useI18n()
const route = useRoute()
const { isOpen, open, dismiss } = useWayfindingGuide()
const { isLifted: isVeilLifted } = useOpeningVeil()
const { isStageMode, activeIndex, next, prev } = useExhibitionStage()

const isSeen = useLocalStorage('cartera:guide-seen', false, { initOnMounted: true })
const isMounted = useMounted()
const isTouch = computed(() => isMounted.value && !hasFinePointer())
const dismissButton = ref<HTMLButtonElement | null>(null)
const titleId = useId()

let showTimer: ReturnType<typeof setTimeout> | undefined
let returnFocusTo: HTMLElement | null = null

watch([isMounted, isVeilLifted, isStageMode, isSeen], ([mounted, lifted, stage, seen]) => {
  clearTimeout(showTimer)
  if (mounted && lifted && stage && !seen && !isOpen.value) showTimer = setTimeout(open, SHOW_DELAY_MS)
}, { immediate: true })

watch(isOpen, async (opened, wasOpen) => {
  if (opened) {
    returnFocusTo = document.activeElement instanceof HTMLElement ? document.activeElement : null
    await nextTick()
    dismissButton.value?.focus({ preventScroll: true })
    return
  }
  if (wasOpen) {
    isSeen.value = true
    if (returnFocusTo?.isConnected) returnFocusTo.focus({ preventScroll: true })
    returnFocusTo = null
  }
})

// Người xem tự bấm `›` hay chọn gian trên thước nghĩa là đã hiểu: cất thẻ đi.
watch([activeIndex, () => route.path], () => {
  if (isOpen.value) dismiss()
})

function handleWheel(event: WheelEvent) {
  if (Math.abs(event.deltaY) < WHEEL_THRESHOLD) return
  dismiss()
  if (event.deltaY > 0) next()
  else prev()
}

useEventListener('keydown', (event: KeyboardEvent) => {
  if (isOpen.value && event.key === 'Escape') dismiss()
})

onBeforeUnmount(() => clearTimeout(showTimer))
</script>

<template>
  <Transition name="guide">
    <div
      v-if="isOpen"
      class="guide fixed inset-0 z-75 flex items-end justify-center px-6 pb-[14vh]"
      @click.self="dismiss"
      @wheel.prevent="handleWheel"
    >
      <section
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titleId"
        class="guide__panel museum-slate w-full max-w-sm px-6 py-5 sm:px-7"
      >
        <p
          :id="titleId"
          class="label-mono text-accent"
        >
          {{ t('guide.eyebrow') }}
        </p>

        <ul class="mt-4 space-y-3 text-sm leading-relaxed text-body">
          <li class="flex items-center gap-4">
            <WayfindingGlyph :kind="isTouch ? 'swipe' : 'wheel'" />
            <span>{{ isTouch ? t('guide.baysTouch') : t('guide.bays') }}</span>
          </li>
          <li class="flex items-center gap-4">
            <WayfindingGlyph kind="chevron" />
            <span>{{ t('guide.wings') }}</span>
          </li>
        </ul>

        <div class="mt-5 flex justify-end">
          <button
            ref="dismissButton"
            type="button"
            class="vintage-btn label-mono"
            @click="dismiss"
          >
            {{ t('guide.dismiss') }}
          </button>
        </div>
      </section>
    </div>
  </Transition>
</template>

<style scoped>
.guide {
  background-color: color-mix(in oklab, var(--color-obsidian) 25%, transparent);
  backdrop-filter: blur(2px);
}

.text-accent {
  color: var(--accent-primary);
}

.text-body {
  color: var(--text-body);
}

.guide-enter-active,
.guide-leave-active {
  transition: opacity 0.9s var(--ease-museum);
}

.guide-enter-active .guide__panel,
.guide-leave-active .guide__panel {
  transition: transform 0.9s var(--ease-museum);
}

.guide-enter-from,
.guide-leave-to {
  opacity: 0;
}

.guide-enter-from .guide__panel {
  transform: translateY(10px);
}

@media (prefers-reduced-motion: reduce) {
  .guide-enter-active,
  .guide-leave-active {
    transition-duration: 0.2s;
  }

  .guide-enter-from .guide__panel {
    transform: none;
  }
}
</style>
