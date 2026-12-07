/**
 * Rèm mở đèn của lần tải đầu. Server và lần hydrate đầu luôn thấy rèm đang hạ;
 * `OpeningVeil` nâng rèm khi sân khấu đã sẵn sàng. Điều hướng sau đó không hạ rèm lại.
 */
export function useOpeningVeil() {
  const isLifted = useState<boolean>('cartera:veil-lifted', () => false)

  function lift() {
    isLifted.value = true
  }

  return { isLifted: readonly(isLifted), lift }
}
