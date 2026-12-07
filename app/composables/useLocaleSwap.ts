type LocaleCode = Parameters<ReturnType<typeof useSwitchLocalePath>>[0]

/**
 * Đổi ngôn ngữ ngay tại chỗ: giữ nguyên đoạn đang đọc, không chạy nhịp chuyển phòng,
 * chữ chỉ mờ đi rồi hiện lại như mực vừa thay (`isSwapping` điều khiển lớp mờ ở layout).
 */
export function useLocaleSwap() {
  const isSwapping = useState<boolean>('cartera:locale-swap', () => false)
  const switchLocalePath = useSwitchLocalePath()
  const { prepare, take, waitForPageReady } = useRouteHandoff()
  const { capture, restore } = useReadingAnchor()
  const { activeIndex, isStageMode } = useExhibitionStage()

  /**
   * Đường dẫn bản dịch của trang hiện tại, kèm đúng slide đang xem.
   * Sân khấu ghi `?s=` bằng `history.replaceState` (không qua router) để chuyển slide không tốn
   * một lượt điều hướng, nên `switchLocalePath` chỉ thấy query cũ: phải lấy slide từ trạng thái thật.
   */
  function pathFor(code: LocaleCode): string {
    const path = switchLocalePath(code)
    if (!path || !isStageMode.value) return path

    const [base = '', hash] = path.split('#')
    const [pathname = '', search = ''] = base.split('?')
    const params = new URLSearchParams(search)
    if (activeIndex.value > 0) params.set('s', String(activeIndex.value + 1))
    else params.delete('s')

    const query = params.toString()
    return `${pathname}${query ? `?${query}` : ''}${hash ? `#${hash}` : ''}`
  }

  async function switchTo(code: LocaleCode) {
    const target = pathFor(code)
    if (!target || isSwapping.value) return

    const anchor = capture()
    isSwapping.value = true
    prepare({ skipPageTransition: true, keepScroll: true })
    const pageReady = waitForPageReady()

    try {
      await navigateTo(target)
      await pageReady
      // Đợi một khung hình để bản dịch dàn trang xong rồi mới đo lại vị trí đoạn văn.
      await new Promise(resolve => requestAnimationFrame(resolve))
      restore(anchor)
    }
    finally {
      // Nếu điều hướng bị huỷ, middleware chưa kịp dùng các cờ này: dọn đi để lần sau không bị ảnh hưởng.
      take('skipPageTransition')
      take('keepScroll')
      isSwapping.value = false
    }
  }

  return { isSwapping: readonly(isSwapping), pathFor, switchTo }
}
