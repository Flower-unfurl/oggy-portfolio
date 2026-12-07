<!--
  Dòng gợi ý cuộn cho lần ghé đầu (plan/06 · v4.5): khắc thẳng lên tường, không khung, không làm mờ trang,
  không bắt click. Desktop/tablet nằm giữa ngay dưới header; điện thoại xuống đáy màn, trên nút `›`
  (dưới header đã có dải Cánh · Gian, không còn chỗ). Tan đi khi người xem chuyển gian hoặc đổi cánh lần đầu.
-->
<script setup lang="ts">
/** Nhịp chờ sau khi rèm nâng, để tranh kịp bắt đầu tụ trước khi có chữ chỉ dẫn. */
const SHOW_DELAY_MS = 600

const { t } = useI18n()
const route = useRoute()
const { isLifted: isVeilLifted } = useOpeningVeil()
const { isStageMode, slides, activeIndex } = useExhibitionStage()

const isSeen = useLocalStorage('cartera:guide-seen', false, { initOnMounted: true })
const isMounted = useMounted()
const isTouch = computed(() => isMounted.value && !hasFinePointer())
const isShown = ref(false)
let showTimer: ReturnType<typeof setTimeout> | undefined

watch([isMounted, isVeilLifted, isStageMode, isSeen], ([mounted, lifted, stage, seen]) => {
  clearTimeout(showTimer)
  if (mounted && lifted && stage && !seen && slides.value.length > 1) {
    showTimer = setTimeout(() => {
      isShown.value = true
    }, SHOW_DELAY_MS)
  }
}, { immediate: true })

// Người xem đã tự đi tiếp (cuộn, bấm thước, bấm `›`, đổi cánh): bài học đã thuộc, cất đi mãi mãi.
// Bỏ qua lần đồng bộ `?s=` lúc tải trang: việc đó diễn ra dưới rèm, chưa phải người xem tự đi.
watch([activeIndex, () => route.path], () => {
  if (!isMounted.value || !isVeilLifted.value) return
  clearTimeout(showTimer)
  isShown.value = false
  isSeen.value = true
})

onBeforeUnmount(() => clearTimeout(showTimer))
</script>

<template>
  <Transition name="scroll-cue">
    <p
      v-if="isShown"
      class="scroll-cue pointer-events-none fixed bottom-16 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 font-mono text-[0.62rem] tracking-[0.22em] whitespace-nowrap uppercase md:top-[4.65rem] md:bottom-auto"
    >
      <WayfindingGlyph :kind="isTouch ? 'swipe' : 'wheel'" />
      <span>{{ isTouch ? t('scrollCue.touch') : t('scrollCue.wheel') }}</span>
    </p>
  </Transition>
</template>

<style scoped>
.scroll-cue {
  color: color-mix(in oklab, var(--text-primary) 78%, transparent);
  text-shadow: 0 1px 10px rgb(8 11 16 / 0.9);
}

.scroll-cue-enter-active {
  transition: opacity 0.9s var(--ease-museum);
}

.scroll-cue-leave-active {
  transition: opacity 0.6s var(--ease-museum);
}

.scroll-cue-enter-from,
.scroll-cue-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .scroll-cue-enter-active,
  .scroll-cue-leave-active {
    transition-duration: 0.2s;
  }
}
</style>
