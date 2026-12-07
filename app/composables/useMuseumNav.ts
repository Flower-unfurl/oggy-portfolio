/** Trạng thái mở/đóng cho Sơ đồ bảo tàng và Command Palette dùng chung toàn site. */
export function useMuseumNav() {
  const isFloorplanOpen = useState<boolean>('cartera:floorplan-open', () => false)
  const isCommandOpen = useState<boolean>('cartera:command-open', () => false)

  function openFloorplan() {
    isCommandOpen.value = false
    isFloorplanOpen.value = true
  }

  function closeFloorplan() {
    isFloorplanOpen.value = false
  }

  function openCommand() {
    isFloorplanOpen.value = false
    isCommandOpen.value = true
  }

  function closeCommand() {
    isCommandOpen.value = false
  }

  function closeAll() {
    isFloorplanOpen.value = false
    isCommandOpen.value = false
  }

  return {
    isFloorplanOpen,
    isCommandOpen,
    openFloorplan,
    closeFloorplan,
    openCommand,
    closeCommand,
    closeAll,
  }
}
