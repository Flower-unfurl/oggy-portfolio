export type DrawerKind = 'work' | 'stage' | 'note' | 'story'

export interface DrawerPayload {
  kind: DrawerKind
  title: string
  subtitle?: string
  permalink?: string
  item: Record<string, unknown>
}

/** Ngăn kéo đọc sâu trượt từ bên phải (Blueprint, Recap My Stage, Ghi chép, Tự sự). */
export function useCuratorialDrawer() {
  const payload = useState<DrawerPayload | null>('cartera:drawer-payload', () => null)

  const isDrawerOpen = computed(() => payload.value !== null)

  function openDrawer(nextPayload: DrawerPayload) {
    payload.value = nextPayload
  }

  function closeDrawer() {
    payload.value = null
  }

  return {
    payload: readonly(payload),
    isDrawerOpen,
    openDrawer,
    closeDrawer,
  }
}
