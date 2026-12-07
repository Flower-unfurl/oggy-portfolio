export const AUDIO_SRC = '/audio/gymnopedie.mp3'
const STORAGE_KEY = 'cartera:audio'
const MAX_VOLUME = 0.35
const FADE_MS = 1500

export type AudioStatus = 'idle' | 'playing' | 'unavailable'

/**
 * Nhạc nền của bảo tàng (rule/06): mặc định tắt, nhớ lựa chọn, fade vào và ra,
 * tự dừng khi tab bị ẩn. Dùng chung trạng thái qua useState để Gramophone và CommandPalette đồng bộ.
 */
export function useAmbientAudio() {
  const enabled = useLocalStorage(STORAGE_KEY, false, { initOnMounted: true })
  const status = useState<AudioStatus>('cartera:audio-status', () => 'idle')
  const visibility = useDocumentVisibility()

  let audio: HTMLAudioElement | null = null
  let fadeFrame = 0

  function ensureAudio(): HTMLAudioElement {
    if (audio) return audio
    audio = new Audio(AUDIO_SRC)
    audio.loop = true
    audio.preload = 'none'
    audio.volume = 0
    audio.addEventListener('error', markUnavailable)
    return audio
  }

  function markUnavailable() {
    status.value = 'unavailable'
    enabled.value = false
  }

  function fadeTo(target: number, onDone?: () => void) {
    const element = audio
    if (!element) return
    cancelAnimationFrame(fadeFrame)
    const from = element.volume
    const start = performance.now()

    const step = (now: number) => {
      const progress = Math.min((now - start) / FADE_MS, 1)
      element.volume = from + (target - from) * progress
      if (progress < 1) fadeFrame = requestAnimationFrame(step)
      else onDone?.()
    }
    fadeFrame = requestAnimationFrame(step)
  }

  async function play() {
    const element = ensureAudio()
    try {
      await element.play()
      status.value = 'playing'
      fadeTo(MAX_VOLUME)
    }
    catch (error) {
      if (error instanceof DOMException && error.name === 'NotAllowedError') return
      markUnavailable()
    }
  }

  function pause() {
    status.value = 'idle'
    fadeTo(0, () => audio?.pause())
  }

  function toggle() {
    if (status.value === 'unavailable') return
    enabled.value = !enabled.value
    if (enabled.value) void play()
    else pause()
  }

  function resumeOnFirstGesture() {
    if (enabled.value) void play()
  }

  onMounted(() => {
    window.addEventListener('pointerdown', resumeOnFirstGesture, { once: true })
  })

  watch(visibility, (state) => {
    if (!audio || status.value !== 'playing') return
    if (state === 'hidden') audio.pause()
    else void audio.play().catch(() => undefined)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('pointerdown', resumeOnFirstGesture)
    cancelAnimationFrame(fadeFrame)
    audio?.pause()
    audio?.removeEventListener('error', markUnavailable)
    audio = null
  })

  return { enabled: readonly(enabled), status: readonly(status), toggle }
}
