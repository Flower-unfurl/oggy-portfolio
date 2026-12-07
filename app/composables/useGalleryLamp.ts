import type { Ref } from 'vue'

/** Thời gian (giây) để quầng đèn đuổi kịp con trỏ: đủ chậm để giống đèn rọi được xoay tay. */
const LAMP_FOLLOW_SECONDS = 0.22
const LAMP_REST_EPSILON = 0.0015

/**
 * Đèn trưng bày: quầng sáng đi theo con trỏ trên một bức tranh, có độ trễ mềm.
 * Ghi toạ độ vào biến CSS `--lamp-x`, `--lamp-y` của chính phần tử được truyền vào;
 * vòng lặp chỉ chạy khi đèn còn đang di chuyển. Tắt trên cảm ứng và khi giảm chuyển động.
 */
export function useGalleryLamp(target: Ref<HTMLElement | null>, enabled: Ref<boolean>) {
  const isLit = ref(false)

  const current = { x: 0.5, y: 0.5 }
  const goal = { x: 0.5, y: 0.5 }
  let frame = 0
  let lastTime = 0

  function canLight(): boolean {
    return enabled.value && hasFinePointer() && !prefersReducedMotion()
  }

  function paint() {
    const el = target.value
    if (!el) return
    el.style.setProperty('--lamp-x', `${(current.x * 100).toFixed(2)}%`)
    el.style.setProperty('--lamp-y', `${(current.y * 100).toFixed(2)}%`)
  }

  function tick(now: number) {
    const dt = Math.min((now - lastTime) / 1000, 0.05)
    lastTime = now
    const follow = 1 - Math.exp(-dt / LAMP_FOLLOW_SECONDS)
    current.x += (goal.x - current.x) * follow
    current.y += (goal.y - current.y) * follow
    paint()

    const resting = Math.abs(goal.x - current.x) < LAMP_REST_EPSILON
      && Math.abs(goal.y - current.y) < LAMP_REST_EPSILON
    frame = resting ? 0 : requestAnimationFrame(tick)
  }

  function startLoop() {
    if (frame) return
    lastTime = performance.now()
    frame = requestAnimationFrame(tick)
  }

  function aim(event: PointerEvent) {
    const el = target.value
    if (!el) return
    const rect = el.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    goal.x = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1)
    goal.y = Math.min(Math.max((event.clientY - rect.top) / rect.height, 0), 1)
  }

  useEventListener(target, 'pointerenter', (event: PointerEvent) => {
    if (!canLight()) return
    aim(event)
    // Đèn bật ngay tại điểm con trỏ bước vào, không trượt từ giữa tranh ra.
    current.x = goal.x
    current.y = goal.y
    paint()
    isLit.value = true
  })

  useEventListener(target, 'pointermove', (event: PointerEvent) => {
    if (!isLit.value) return
    aim(event)
    startLoop()
  })

  useEventListener(target, 'pointerleave', () => {
    isLit.value = false
  })

  watch(enabled, (on) => {
    if (!on) isLit.value = false
  })

  onScopeDispose(() => {
    cancelAnimationFrame(frame)
  })

  return { isLit: readonly(isLit) }
}
