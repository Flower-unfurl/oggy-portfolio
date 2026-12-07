export interface RouteHandoff {
  /** Lượt điều hướng kế tiếp không chạy hiệu ứng mờ chuyển phòng. */
  skipPageTransition: boolean
  /** Lượt điều hướng kế tiếp giữ nguyên vị trí cuộn thay vì cuộn lên đầu. */
  keepScroll: boolean
}

const PAGE_READY_TIMEOUT_MS = 6000

/**
 * Lời dặn cho đúng một lượt điều hướng kế tiếp, dùng chung bởi chuyển cảnh tách hạt
 * (My Stage → Recap) và đổi ngôn ngữ tại chỗ. Middleware `route-handoff.global` đọc và xoá lời dặn.
 */
export function useRouteHandoff() {
  const handoff = useState<RouteHandoff>('cartera:route-handoff', () => ({
    skipPageTransition: false,
    keepScroll: false,
  }))
  const nuxtApp = useNuxtApp()

  function prepare(next: Partial<RouteHandoff>) {
    handoff.value = { ...handoff.value, ...next }
  }

  /** Lấy một lời dặn rồi xoá nó, để lượt điều hướng sau trở lại bình thường. */
  function take(key: keyof RouteHandoff): boolean {
    const value = handoff.value[key]
    if (value) handoff.value = { ...handoff.value, [key]: false }
    return value
  }

  /**
   * Chờ trang đích render xong (`page:finish`). Phải gọi trước khi điều hướng.
   * Trả về `false` nếu quá thời gian (điều hướng bị huỷ hoặc trùng trang).
   */
  function waitForPageReady(timeoutMs = PAGE_READY_TIMEOUT_MS): Promise<boolean> {
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        unhook()
        resolve(false)
      }, timeoutMs)
      const unhook = nuxtApp.hooks.hookOnce('page:finish', () => {
        clearTimeout(timer)
        resolve(true)
      })
    })
  }

  return { prepare, take, waitForPageReady }
}
