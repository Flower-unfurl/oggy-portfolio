import type { Ref } from 'vue'
import type { Atmosphere } from '~/types/museum'

const THEME_COLORS: Record<Atmosphere, string> = {
  gallery: '#0D1117',
  sanctum: '#080B10',
}

/**
 * Trạng thái chiều sâu ánh sáng toàn bảo tàng (đồng nhất Dark Obsidian Gallery),
 * chuyển sắc êm dịu giữa 'gallery' (#0D1117) và 'sanctum' (#080B10) cho vùng kỹ thuật sâu.
 */
export function useAtmosphere() {
  const atmosphere = useState<Atmosphere>('cartera:atmosphere', () => 'gallery')

  function applyDom(mode: Atmosphere) {
    if (!import.meta.client) return
    document.documentElement.dataset.atmosphere = mode
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', THEME_COLORS[mode])
  }

  function setAtmosphere(mode: Atmosphere) {
    atmosphere.value = mode
    applyDom(mode)
  }

  function toggleAtmosphere() {
    setAtmosphere(atmosphere.value === 'gallery' ? 'sanctum' : 'gallery')
  }

  return {
    atmosphere: readonly(atmosphere),
    setAtmosphere,
    toggleAtmosphere,
    applyDom,
  }
}

/**
 * Chuyển sắc êm dịu giữa 'gallery' và 'sanctum' khi cuộn qua các chương trên Tiền sảnh.
 */
export function useScrollAtmosphere(root: Ref<HTMLElement | null>, fallback: Atmosphere) {
  const { setAtmosphere } = useAtmosphere()
  let observer: IntersectionObserver | undefined

  onMounted(() => {
    setAtmosphere(fallback)
    if (!root.value || typeof IntersectionObserver === 'undefined') return

    const sections = [...root.value.querySelectorAll<HTMLElement>('[data-section-atmosphere]')]
    if (!sections.length) return

    observer = new IntersectionObserver(
      (entries) => {
        const active = entries
          .filter(entry => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        const mode = active?.target.getAttribute('data-section-atmosphere')
        if (mode === 'gallery' || mode === 'sanctum') {
          setAtmosphere(mode)
        }
      },
      {
        rootMargin: '-38% 0px -38% 0px',
        threshold: [0, 0.25, 0.5],
      },
    )

    for (const section of sections) observer.observe(section)
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
  })
}
