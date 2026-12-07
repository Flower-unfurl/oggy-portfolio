<script setup lang="ts">
const { t } = useI18n()
const { atmosphere, applyDom } = useAtmosphere()
const { isStageMode } = useExhibitionStage()
const { state: pixelTransition } = useStagePixelTransition()
const { isSwapping } = useLocaleSwap()

/** Hai trạng thái loại trừ nhau: hạt pixel che trang khi mở recap, hoặc mực chữ nhạt đi khi đổi ngôn ngữ. */
const mainClass = computed(() => {
  if (pixelTransition.value.phase === 'dispersing') return 'duration-500 opacity-0 blur-[5px] scale-[0.985]'
  if (isSwapping.value) return 'duration-[320ms] opacity-35'
  return 'duration-[320ms]'
})

onMounted(() => {
  applyDom(atmosphere.value)
})

watch(atmosphere, (mode) => {
  applyDom(mode)
})
</script>

<template>
  <div
    class="atmosphere-surface relative overflow-x-clip"
    :class="isStageMode ? 'h-dvh overflow-hidden' : 'min-h-dvh pb-16'"
    :data-atmosphere="atmosphere"
  >
    <a
      href="#main"
      class="skip-link sr-only z-70 px-4 py-2 focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
    >
      {{ t('nav.skip') }}
    </a>

    <PaintingBackdrop />
    <DustMotes />

    <MuseumMap />
    <CorridorRail />

    <main
      id="main"
      class="relative z-10 transition-[opacity,filter,transform] ease-(--ease-museum) motion-reduce:transition-none"
      :class="mainClass"
    >
      <slot />
    </main>

    <EdgeBeacon />
    <StagePixelTransition />

    <CuratorialDrawer />
    <MuseumFloorplan />
    <CommandPalette />
    <CursorLight />
    <Vignette />
    <FilmGrain />
    <WayfindingGuide />
    <OpeningVeil />
  </div>
</template>

<style scoped>
.skip-link {
  background-color: var(--accent-primary);
  color: var(--accent-on);
}
</style>
