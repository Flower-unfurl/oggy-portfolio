/**
 * Thẻ chú giải cho lần ghé đầu (plan/06 · v4.4): dạy cách cuộn qua từng Gian và chạm `›`
 * ở Gian cuối để sang Cánh mới. Trạng thái mở dùng chung để thước Gian và nút `›`
 * cùng sáng lên trong lúc thẻ hiện; việc lên lịch và ghi nhớ "đã xem" do `WayfindingGuide` lo.
 */
export function useWayfindingGuide() {
  const isOpen = useState<boolean>('cartera:guide-open', () => false)

  function open() {
    isOpen.value = true
  }

  function dismiss() {
    isOpen.value = false
  }

  return { isOpen: readonly(isOpen), open, dismiss }
}
