/** Mỗi ảnh chỉ tải và giải mã một lần cho cả phiên, dù nhiều thành phần cùng xin. */
const decoded = new Map<string, Promise<void>>()

/**
 * Tải trước và giải mã ảnh để lúc gắn vào DOM là hiện ngay, không chớp khoảng trống.
 * Lỗi tải không bao giờ làm hỏng luồng gọi: promise luôn hoàn tất.
 */
export function useImagePreload() {
  function preload(src: string): Promise<void> {
    if (import.meta.server || !src) return Promise.resolve()

    const existing = decoded.get(src)
    if (existing) return existing

    const image = new Image()
    image.decoding = 'async'
    image.src = src
    const ready = image.decode().catch(() => undefined)
    decoded.set(src, ready)
    return ready
  }

  /** Như `preload` nhưng không chờ quá `timeoutMs`: mạng chậm thì thà hiện muộn còn hơn đứng hình. */
  function preloadWithin(src: string, timeoutMs: number): Promise<void> {
    return Promise.race([
      preload(src),
      new Promise<void>(resolve => setTimeout(resolve, timeoutMs)),
    ])
  }

  /** Tải lần lượt từng ảnh vào lúc trình duyệt rảnh, không tranh băng thông với nội dung đang xem. */
  function warm(sources: readonly string[]) {
    if (import.meta.server) return
    const queue = sources.filter(src => src && !decoded.has(src))
    // Safari chưa có requestIdleCallback; gọi qua `window` để không mất ngữ cảnh (Illegal invocation).
    const whenIdle = (task: () => void) => {
      if ('requestIdleCallback' in window) window.requestIdleCallback(task, { timeout: 3000 })
      else setTimeout(task, 200)
    }

    function next() {
      const src = queue.shift()
      if (!src) return
      whenIdle(() => {
        preload(src).then(next)
      })
    }
    next()
  }

  return { preload, preloadWithin, warm }
}
