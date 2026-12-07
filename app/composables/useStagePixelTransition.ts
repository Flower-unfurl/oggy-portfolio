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

/**
 * Điều phối chuyển cảnh tách hạt pixel từ trang My Stage sang trang chi tiết /stage/[slug],
 * sau đó các hạt chậm rãi hội tụ thành đúng tiêu đề <h1> của sự kiện.
 */
export function useStagePixelTransition() {
  const state = useState<StagePixelState>('stage-pixel-transition', () => ({
    phase: 'idle',
    title: '',
    originRect: null,
    runId: 0,
  }))

  let navTimer: ReturnType<typeof setTimeout> | undefined
  let safetyTimer: ReturnType<typeof setTimeout> | undefined

  function clearTimers() {
    if (navTimer) clearTimeout(navTimer)
    if (safetyTimer) clearTimeout(safetyTimer)
    navTimer = undefined
    safetyTimer = undefined
  }

  function finishTransition() {
    clearTimers()
    state.value.phase = 'idle'
    state.value.originRect = null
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

    clearTimers()

    const rect = payload.originEl?.getBoundingClientRect()
    const runId = state.value.runId + 1

    state.value = {
      phase: 'dispersing',
      title: payload.title,
      originRect: rect
        ? { left: rect.left, top: rect.top, width: rect.width, height: rect.height }
        : {
            left: window.innerWidth * 0.48,
            top: window.innerHeight * 0.34,
            width: Math.min(520, window.innerWidth * 0.42),
            height: 120,
          },
      runId,
    }

    // Chậm rãi để các hạt pixel tách rời và toả ra trong không gian rồi mới đổi sang /[slug].
    navTimer = setTimeout(async () => {
      if (state.value.runId !== runId) return
      await navigateTo(payload.to)
      if (state.value.runId !== runId) return
      state.value.phase = 'converging'
    }, 640)

    // Chốt an toàn để không bao giờ kẹt trạng thái ẩn heading nếu điều hướng bị ngắt.
    safetyTimer = setTimeout(() => {
      if (state.value.runId === runId && state.value.phase !== 'idle') {
        finishTransition()
      }
    }, 3400)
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
