<script setup lang="ts">
interface Props {
  src: string
  alt: string
  /** Tỉ lệ rộng / cao của tranh. */
  aspect?: number
  /** 'load': tự tụ khi mở trang + gợn theo con trỏ; 'scroll': tụ dần khi cuộn tới. */
  mode?: 'load' | 'scroll'
}

interface Shard {
  hx: number
  hy: number
  sx: number
  sy: number
  w: number
  h: number
  color: string
  delay: number
  phase: number
}

const props = withDefaults(defineProps<Props>(), {
  aspect: 0.8,
  mode: 'load',
})

const { t } = useI18n()
const { y: scrollY } = useWindowScroll()
const { height: viewportHeight } = useWindowSize()

const container = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const isVisible = useElementVisibility(container)
const isReady = ref(false)
const isScattered = ref(false)
const settled = ref(false)
const canAnimate = ref(false)

let shards: Shard[] = []
let logicalW = 0
let logicalH = 0
let currentProgress = 0
let targetProgress = 0
let loadProgress = 0
let pointerX = -9999
let pointerY = -9999
let pointerActive = false
let frameId = 0
let resizeObserver: ResizeObserver | undefined
let loadedImage: HTMLImageElement | null = null

function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - x, 3)
}

function buildShards() {
  if (!container.value || !canvas.value || !loadedImage) return
  const rect = container.value.getBoundingClientRect()
  if (rect.width < 20 || rect.height < 20) return

  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  logicalW = rect.width
  logicalH = rect.height
  canvas.value.width = Math.round(logicalW * dpr)
  canvas.value.height = Math.round(logicalH * dpr)

  const ctx = canvas.value.getContext('2d')
  if (!ctx) return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

  // Lấy mẫu trên canvas phụ kích thước vừa phải để tạo ~2,200–2,800 mảnh sắc tố.
  const targetCount = logicalW < 420 ? 1200 : 2400
  const cols = Math.max(24, Math.round(Math.sqrt(targetCount * (logicalW / logicalH))))
  const rows = Math.max(24, Math.round(cols * (logicalH / logicalW)))

  const offscreen = document.createElement('canvas')
  offscreen.width = cols
  offscreen.height = rows
  const octx = offscreen.getContext('2d', { willReadFrequently: true })
  if (!octx) return

  octx.drawImage(loadedImage, 0, 0, cols, rows)
  const pixels = octx.getImageData(0, 0, cols, rows).data

  const cellW = logicalW / cols
  const cellH = logicalH / rows
  const cx = logicalW * 0.5
  const cy = logicalH * 0.5
  const maxDist = Math.hypot(cx, cy) || 1

  const nextShards: Shard[] = []
  const GOLDEN_ANGLE = 2.399963229728653

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const idx = (row * cols + col) * 4
      const a = pixels[idx + 3] ?? 255
      if (a < 20) continue
      const r = pixels[idx] ?? 0
      const g = pixels[idx + 1] ?? 0
      const b = pixels[idx + 2] ?? 0

      const hx = col * cellW
      const hy = row * cellH
      const i = row * cols + col

      // Rải hạt hữu cơ theo góc vàng, luôn nằm gọn trong vùng 6%–94% của div.
      const angle = i * GOLDEN_ANGLE + (row % 5) * 0.27
      const normRadius = ((i * 73) % 997) / 997
      const spreadX = cx + Math.cos(angle) * (logicalW * 0.42) * normRadius
      const spreadY = cy + Math.sin(angle) * (logicalH * 0.42) * normRadius

      const sx = Math.min(Math.max(spreadX, logicalW * 0.05), logicalW * 0.93)
      const sy = Math.min(Math.max(spreadY, logicalH * 0.05), logicalH * 0.93)

      const distRatio = Math.hypot(hx - cx, hy - cy) / maxDist
      const delay = distRatio * 0.36

      nextShards.push({
        hx,
        hy,
        sx,
        sy,
        w: cellW + 0.75,
        h: cellH + 0.75,
        color: `rgb(${r} ${g} ${b})`,
        delay,
        phase: (i % 64) * 0.1,
      })
    }
  }

  shards = nextShards
  isReady.value = true
}

function updateScrollTarget() {
  if (props.mode !== 'scroll' || !container.value || !viewportHeight.value) return
  const rect = container.value.getBoundingClientRect()
  const vh = viewportHeight.value
  // Bắt đầu tụ khi tranh vào 90% đáy màn hình, hoàn chỉnh khi tâm tranh tới 52% màn hình.
  const center = rect.top + rect.height * 0.5
  const raw = (vh * 0.96 - center) / (vh * 0.46)
  targetProgress = Math.min(Math.max(raw, 0.06), 1)
}

watch([scrollY, viewportHeight], updateScrollTarget)

function drawFrame(time: number) {
  frameId = requestAnimationFrame(drawFrame)
  if (!isReady.value || !canvas.value || !isVisible.value) return

  const ctx = canvas.value.getContext('2d')
  if (!ctx) return

  if (isScattered.value) {
    targetProgress = 0.05
  }
  else if (props.mode === 'load') {
    loadProgress = Math.min(1, loadProgress + 0.015)
    targetProgress = easeOutCubic(loadProgress)
  }
  else {
    updateScrollTarget()
  }

  currentProgress += (targetProgress - currentProgress) * 0.12
  const isComplete = !isScattered.value && currentProgress > 0.965 && !pointerActive
  settled.value = isComplete

  // Khi ảnh đã tụ xong và không có con trỏ khuấy sắc tố, ảnh gốc nét hiện lên thay canvas.
  if (isComplete) return

  ctx.clearRect(0, 0, logicalW, logicalH)
  const tSec = time * 0.001
  const rippleRadius = Math.min(logicalW, logicalH) * 0.22

  for (let i = 0; i < shards.length; i++) {
    const shard = shards[i]!
    const localP = Math.min(1, Math.max(0, (currentProgress - shard.delay) / (1 - shard.delay)))
    const eased = easeOutCubic(localP)

    const drift = (1 - eased) * 6
    const driftX = Math.sin(tSec * 1.4 + shard.phase) * drift
    const driftY = Math.cos(tSec * 1.1 + shard.phase) * drift

    let x = shard.sx + (shard.hx - shard.sx) * eased + driftX
    let y = shard.sy + (shard.hy - shard.sy) * eased + driftY

    // Tương tác gợn sắc tố dịu nhẹ khi con trỏ đi qua bức tranh.
    if (pointerActive && eased > 0.65) {
      const dx = x - pointerX
      const dy = y - pointerY
      const dist = Math.hypot(dx, dy)
      if (dist < rippleRadius && dist > 1) {
        const force = (1 - dist / rippleRadius) * 18 * eased
        x += (dx / dist) * force
        y += (dy / dist) * force
      }
    }

    const scale = 0.72 + 0.28 * eased
    ctx.globalAlpha = 0.35 + 0.65 * eased
    ctx.fillStyle = shard.color
    ctx.fillRect(x, y, shard.w * scale, shard.h * scale)
  }
  ctx.globalAlpha = 1
}

function toggleScatter() {
  isScattered.value = !isScattered.value
  if (!isScattered.value && props.mode === 'load') {
    loadProgress = 0.08
    currentProgress = 0.08
  }
  settled.value = false
}

function handlePointerMove(event: PointerEvent) {
  if (!canvas.value || !hasFinePointer()) return
  const rect = canvas.value.getBoundingClientRect()
  pointerX = event.clientX - rect.left
  pointerY = event.clientY - rect.top
  pointerActive = true
  settled.value = false
}

function handlePointerLeave() {
  pointerActive = false
}

onMounted(() => {
  if (prefersReducedMotion()) return
  canAnimate.value = true

  const image = new Image()
  image.crossOrigin = 'anonymous'
  image.onload = () => {
    loadedImage = image
    buildShards()
    if (props.mode === 'load') {
      currentProgress = 0.06
      loadProgress = 0.06
    }
    else {
      updateScrollTarget()
      currentProgress = targetProgress
    }
    frameId = requestAnimationFrame(drawFrame)
  }
  image.src = props.src

  resizeObserver = new ResizeObserver(() => {
    if (loadedImage) buildShards()
  })
  if (container.value) resizeObserver.observe(container.value)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(frameId)
  resizeObserver?.disconnect()
})
</script>

<template>
  <div
    ref="container"
    class="particle-canvas relative size-full overflow-hidden"
    :style="{ aspectRatio: String(aspect) }"
    @pointermove="handlePointerMove"
    @pointerleave="handlePointerLeave"
  >
    <img
      :src="src"
      :alt="alt"
      class="size-full object-cover transition-opacity duration-500 ease-(--ease-museum)"
      :class="canAnimate && isReady && !settled ? 'opacity-0' : 'opacity-100'"
      decoding="async"
    >
    <canvas
      v-if="canAnimate"
      ref="canvas"
      class="pointer-events-none absolute inset-0 size-full transition-opacity duration-300"
      :class="settled ? 'opacity-0' : 'opacity-100'"
      aria-hidden="true"
    />

    <button
      v-if="canAnimate && isReady"
      type="button"
      class="particle-toggle"
      :aria-pressed="isScattered"
      :title="isScattered ? t('particle.assemble') : t('particle.scatter')"
      @click="toggleScatter"
    >
      <Icon
        :name="isScattered ? 'ph:arrows-in-simple-light' : 'ph:sparkle-light'"
        class="size-4"
        aria-hidden="true"
      />
      <span>{{ isScattered ? t('particle.assemble') : t('particle.scatter') }}</span>
    </button>
  </div>
</template>

<style scoped>
.particle-toggle {
  position: absolute;
  right: 0.75rem;
  bottom: 0.75rem;
  z-index: 20;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2rem;
  padding: 0.25rem 0.65rem;
  border: 1px solid var(--surface-border);
  background-color: var(--surface-glass);
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 0.65rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  opacity: 0.86;
  transition:
    color 150ms var(--ease-ui),
    border-color 150ms var(--ease-ui),
    opacity 150ms var(--ease-ui),
    transform 150ms var(--ease-ui);
}

.particle-toggle:hover {
  opacity: 1;
  color: var(--accent-primary);
  border-color: var(--accent-primary);
  transform: translateY(-1px);
}
</style>
