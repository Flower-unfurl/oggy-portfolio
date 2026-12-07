export type StagePixelPhase = 'idle' | 'dispersing' | 'converging' | 'settling'

export interface StagePixelRect {
  left: number
  top: number
  width: number
  height: number
}

export interface StagePixelState {
  phase: StagePixelPhase
  title: string
  originRect: StagePixelRect | null
  runId: number
}

/** Thời gian tối thiểu để các hạt kịp toả ra, kể cả khi trang đích đã sẵn sàng sớm hơn. */
const MIN_DISPERSE_MS = 1100
/** Chốt an toàn: không bao giờ để tiêu đề trang đích bị ẩn mãi nếu điều hướng hỏng. */
const SAFETY_MS = 9000

/**
 * Điều phối chuyển cảnh tách hạt pixel từ trang My Stage sang trang chi tiết /stage/[slug].
 * Điều hướng chạy song song với lúc hạt toả ra; hạt chỉ bắt đầu hội tụ khi trang đích đã render
 * xong (`page:finish`), nên không còn đoán bằng bộ đếm thời gian.
 */
export function useStagePixelTransition() {
  const state = useState<StagePixelState>('stage-pixel-transition', () => ({
    phase: 'idle',
    title: '',
    originRect: null,
    runId: 0,
  }))
  const { prepare, waitForPageReady } = useRouteHandoff()

  let safetyTimer: ReturnType<typeof setTimeout> | undefined

  function finishTransition() {
    clearTimeout(safetyTimer)
    safetyTimer = undefined
    state.value.phase = 'idle'
    state.value.originRect = null
  }

  function originFrom(el?: HTMLElement | null): StagePixelRect {
    const rect = el?.getBoundingClientRect()
    if (rect) return { left: rect.left, top: rect.top, width: rect.width, height: rect.height }
    return {
      left: window.innerWidth * 0.48,
      top: window.innerHeight * 0.34,
      width: Math.min(520, window.innerWidth * 0.42),
      height: 120,
    }
  }

  async function triggerStageTransition(payload: {
    to: string
    title: string
    originEl?: HTMLElement | null
  }) {
    if (!import.meta.client || prefersReducedMotion()) {
      await navigateTo(payload.to)
      return
    }

    const runId = state.value.runId + 1
    state.value = {
      phase: 'dispersing',
      title: payload.title,
      originRect: originFrom(payload.originEl),
      runId,
    }

    clearTimeout(safetyTimer)
    safetyTimer = setTimeout(() => {
      if (state.value.runId === runId && state.value.phase !== 'idle') finishTransition()
    }, SAFETY_MS)

    // Lớp hạt đã che trang, nên bỏ nhịp mờ chuyển phòng để hai hiệu ứng không chồng lên nhau.
    prepare({ skipPageTransition: true })
    const pageReady = waitForPageReady()
    const minDisperse = new Promise(resolve => setTimeout(resolve, MIN_DISPERSE_MS))

    await navigateTo(payload.to)
    const [isReady] = await Promise.all([pageReady, minDisperse])
    if (state.value.runId !== runId) return
    if (!isReady) {
      finishTransition()
      return
    }
    state.value.phase = 'converging'
  }

  const isTransitioning = computed(() => state.value.phase !== 'idle')
  const isHeadingHidden = computed(
    () => state.value.phase === 'dispersing' || state.value.phase === 'converging',
  )

  return {
    state,
    isTransitioning,
    isHeadingHidden,
    triggerStageTransition,
    finishTransition,
  }
}
