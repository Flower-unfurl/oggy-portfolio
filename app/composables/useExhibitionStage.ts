export interface StageSlideMeta {
  id: string
  label: string
  kicker?: string
}

/**
 * Điều khiển sân khấu SPA 100dvh (Phương án A — The Exhibition Camera):
 * chia sẻ tiến độ slide giữa ExhibitionStage, PaintingBackdrop (Panoramic Pan) và VernierCompass.
 */
export function useExhibitionStage() {
  const slides = useState<StageSlideMeta[]>('cartera:stage-slides', () => [])
  const activeIndex = useState<number>('cartera:stage-index', () => 0)
  const direction = useState<'next' | 'prev'>('cartera:stage-direction', () => 'next')
  const isStageMode = useState<boolean>('cartera:stage-mode', () => false)

  function syncUrl(index: number) {
    if (!import.meta.client) return
    const url = new URL(window.location.href)
    if (index <= 0) url.searchParams.delete('s')
    else url.searchParams.set('s', String(index + 1))
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`)
  }

  function registerSlides(list: StageSlideMeta[], requestedIndex?: number) {
    slides.value = list
    isStageMode.value = true

    let start = requestedIndex ?? 0
    if (import.meta.client && requestedIndex === undefined) {
      const param = new URLSearchParams(window.location.search).get('s')
      const parsed = param ? Number.parseInt(param, 10) - 1 : 0
      if (!Number.isNaN(parsed) && parsed >= 0 && parsed < list.length) {
        start = parsed
      }
    }
    activeIndex.value = Math.min(Math.max(start, 0), Math.max(0, list.length - 1))
  }

  function clearStage() {
    slides.value = []
    activeIndex.value = 0
    isStageMode.value = false
  }

  function goTo(index: number) {
    const max = slides.value.length - 1
    if (max < 0) return
    const clamped = Math.min(Math.max(index, 0), max)
    if (clamped === activeIndex.value) return
    direction.value = clamped > activeIndex.value ? 'next' : 'prev'
    activeIndex.value = clamped
    syncUrl(clamped)
  }

  function next() {
    goTo(activeIndex.value + 1)
  }

  function prev() {
    goTo(activeIndex.value - 1)
  }

  const isFirst = computed(() => activeIndex.value <= 0)
  const isLast = computed(() => slides.value.length > 0 && activeIndex.value >= slides.value.length - 1)
  const progressRatio = computed(() => {
    if (slides.value.length <= 1) return 1
    return (activeIndex.value + 1) / slides.value.length
  })

  return {
    slides: readonly(slides),
    activeIndex: readonly(activeIndex),
    direction: readonly(direction),
    isStageMode: readonly(isStageMode),
    isFirst,
    isLast,
    progressRatio,
    registerSlides,
    clearStage,
    goTo,
    next,
    prev,
  }
}
