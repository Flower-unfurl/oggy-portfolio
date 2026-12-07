<script setup lang="ts">
const { t } = useI18n()
const { atmosphere, applyDom } = useAtmosphere()
const { isStageMode } = useExhibitionStage()
const { state: pixelTransition } = useStagePixelTransition()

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
      class="relative z-10 transition-[opacity,filter,transform] duration-500 ease-(--ease-museum)"
      :class="pixelTransition.phase === 'dispersing' ? 'opacity-0 blur-[5px] scale-[0.985]' : ''"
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
  </div>
</template>

<style scoped>
.skip-link {
  background-color: var(--accent-primary);
  color: var(--accent-on);
}
</style>
