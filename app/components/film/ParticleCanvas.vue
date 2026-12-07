<!--
  Tranh sắc tố tự tụ hạt khi cuộn/chuyển tới (không có nút Tách hạt / Tụ tranh):
  - Tự tụ từ các mảnh pixel trong khung thành ảnh sắc nét, sau đó dừng hẳn vòng lặp rAF (0% CPU).
  - Khi rê chuột lên ảnh đã tụ: phát gợn sóng đồng tâm siêu nhẹ bằng CSS (transform + opacity GPU),
    độ trễ gần bằng 0 và cực kỳ nhẹ cho trình duyệt.
-->
<script setup lang="ts">
interface Props {
  src: string
  alt: string
  /** Tỉ lệ rộng / cao của tranh. */
  aspect?: number
  /** 'load': tự tụ khi mở/chuyển tới slide; 'scroll': tụ dần khi cuộn tới. */
  mode?: 'load' | 'scroll'
  /** Điểm tiêu cự ngang (0..1) dùng cho object-position và cắt mẫu hạt. */
  focalX?: number
  /** Điểm tiêu cự dọc (0..1) dùng cho object-position và cắt mẫu hạt. */
  focalY?: number
  /** Hệ số phóng ảnh (>= 1) để căn chủ thể vào trung tâm khung. */
  zoom?: number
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

interface WaterRipple {
  id: number
  x: number
  y: number
}

const props = withDefaults(defineProps<Props>(), {
  aspect: 0.8,
  mode: 'load',
  focalX: 0.5,
  focalY: 0.5,
  zoom: 1,
})

const clampedFocalX = computed(() => Math.min(Math.max(props.focalX, 0), 1))
const clampedFocalY = computed(() => Math.min(Math.max(props.focalY, 0), 1))
const clampedZoom = computed(() => Math.max(props.zoom, 1))

const imageStyle = computed(() => {
  const pos = `${(clampedFocalX.value * 100).toFixed(2)}% ${(clampedFocalY.value * 100).toFixed(2)}%`
  return {
    objectPosition: pos,
    ...(clampedZoom.value > 1
      ? {
          transform: `scale(${clampedZoom.value})`,
          transformOrigin: pos,
        }
      : {}),
  }
})

const { y: scrollY } = useWindowScroll()
const { height: viewportHeight } = useWindowSize()

const container = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const isVisible = useElementVisibility(container)
const isReady = ref(false)
const settled = ref(false)
const canAnimate = ref(false)
const ripples = ref<WaterRipple[]>([])

let shards: Shard[] = []
let logicalW = 0
let logicalH = 0
let currentProgress = 0
let targetProgress = 0
let loadProgress = 0
let frameId = 0
let resizeObserver: ResizeObserver | undefined
let loadedImage: HTMLImageElement | null = null
let rippleSeq = 0
let lastRippleAt = 0
let lastRippleX = -999
let lastRippleY = -999

function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - x, 3)
}

function stopLoop() {
  if (frameId) {
    cancelAnimationFrame(frameId)
    frameId = 0
  }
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

  // Lấy mẫu vừa phải (~1,100–2,000 mảnh) để tụ mượt 60fps trên mọi thiết bị.
  const targetCount = logicalW < 420 ? 1100 : 1950
  const cols = Math.max(24, Math.round(Math.sqrt(targetCount * (logicalW / logicalH))))
  const rows = Math.max(24, Math.round(cols * (logicalH / logicalW)))

  const offscreen = document.createElement('canvas')
  offscreen.width = cols
  offscreen.height = rows
  const octx = offscreen.getContext('2d', { willReadFrequently: true })
  if (!octx) return

  // Cắt phủ (object-cover + focal + zoom) khớp tuyệt đối với ảnh <img> bên dưới để không bị giật khi kết thúc.
  const imgRatio = loadedImage.naturalWidth / Math.max(1, loadedImage.naturalHeight)
  const boxRatio = cols / Math.max(1, rows)
  let baseSx = 0
  let baseSy = 0
  let baseSw = loadedImage.naturalWidth
  let baseSh = loadedImage.naturalHeight
  if (imgRatio > boxRatio) {
    baseSw = loadedImage.naturalHeight * boxRatio
    baseSx = (loadedImage.naturalWidth - baseSw) * clampedFocalX.value
  }
  else {
    baseSh = loadedImage.naturalWidth / boxRatio
    baseSy = (loadedImage.naturalHeight - baseSh) * clampedFocalY.value
  }

  const swCrop = baseSw / clampedZoom.value
  const shCrop = baseSh / clampedZoom.value
  const sxCrop = baseSx + (baseSw - swCrop) * clampedFocalX.value
  const syCrop = baseSy + (baseSh - shCrop) * clampedFocalY.value

  octx.drawImage(loadedImage, sxCrop, syCrop, swCrop, shCrop, 0, 0, cols, rows)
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
      const delay = distRatio * 0.34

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
  const center = rect.top + rect.height * 0.5
  const raw = (vh * 0.96 - center) / (vh * 0.46)
  targetProgress = Math.min(Math.max(raw, 0.06), 1)
}

watch([scrollY, viewportHeight], updateScrollTarget)

function drawFrame(time: number) {
  if (!isReady.value || !canvas.value) {
    frameId = requestAnimationFrame(drawFrame)
    return
  }

  if (!isVisible.value) {
    frameId = requestAnimationFrame(drawFrame)
    return
  }

  const ctx = canvas.value.getContext('2d')
  if (!ctx) return

  if (props.mode === 'load') {
    loadProgress = Math.min(1, loadProgress + 0.016)
    targetProgress = easeOutCubic(loadProgress)
  }
  else {
    updateScrollTarget()
  }

  currentProgress += (targetProgress - currentProgress) * 0.13
  if (currentProgress > 0.972) {
    // Tụ xong hoàn toàn -> hiện ảnh gốc sắc nét và dừng hẳn vòng lặp rAF để tiết kiệm CPU/GPU.
    settled.value = true
    stopLoop()
    return
  }

  ctx.clearRect(0, 0, logicalW, logicalH)
  const tSec = time * 0.001

  for (let i = 0; i < shards.length; i++) {
    const shard = shards[i]!
    const localP = Math.min(1, Math.max(0, (currentProgress - shard.delay) / (1 - shard.delay)))
    const eased = easeOutCubic(localP)

    const drift = (1 - eased) * 5.5
    const driftX = Math.sin(tSec * 1.4 + shard.phase) * drift
    const driftY = Math.cos(tSec * 1.1 + shard.phase) * drift

    const x = shard.sx + (shard.hx - shard.sx) * eased + driftX
    const y = shard.sy + (shard.hy - shard.sy) * eased + driftY

    const scale = 0.72 + 0.28 * eased
    ctx.globalAlpha = 0.35 + 0.65 * eased
    ctx.fillStyle = shard.color
    ctx.fillRect(x, y, shard.w * scale, shard.h * scale)
  }
  ctx.globalAlpha = 1
  frameId = requestAnimationFrame(drawFrame)
}

function loadSource(src: string) {
  stopLoop()
  isReady.value = false
  settled.value = false
  loadProgress = 0.06
  currentProgress = 0.06
  targetProgress = 0.06

  const image = new Image()
  image.crossOrigin = 'anonymous'
  image.onload = () => {
    loadedImage = image
    buildShards()
    if (props.mode === 'scroll') {
      updateScrollTarget()
      currentProgress = targetProgress
    }
    frameId = requestAnimationFrame(drawFrame)
  }
  image.src = src
}

/** Gợn sóng siêu nhẹ bằng CSS khi rê chuột trên ảnh đã tụ (giới hạn tần suất để cực nhẹ). */
function spawnRipple(event: PointerEvent) {
  if (!settled.value || !container.value || prefersReducedMotion() || !hasFinePointer()) return
  const now = performance.now()
  if (now - lastRippleAt < 210) return

  const rect = container.value.getBoundingClientRect()
  const x = event.clientX - rect.left
  const y = event.clientY - rect.top
  if (Math.hypot(x - lastRippleX, y - lastRippleY) < 28) return

  lastRippleAt = now
  lastRippleX = x
  lastRippleY = y

  const id = ++rippleSeq
  ripples.value = [...ripples.value.slice(-2), { id, x, y }]
  setTimeout(() => {
    ripples.value = ripples.value.filter(r => r.id !== id)
  }, 900)
}

watch(() => props.src, (nextSrc) => {
  if (!canAnimate.value) return
  loadSource(nextSrc)
})

onMounted(() => {
  if (prefersReducedMotion()) return
  canAnimate.value = true
  loadSource(props.src)

  resizeObserver = new ResizeObserver(() => {
    if (loadedImage && !settled.value) buildShards()
  })
  if (container.value) resizeObserver.observe(container.value)
})

onBeforeUnmount(() => {
  stopLoop()
  resizeObserver?.disconnect()
})
</script>

<template>
  <div
    ref="container"
    class="particle-canvas relative size-full overflow-hidden"
    :style="{ aspectRatio: String(aspect) }"
    @pointerenter="spawnRipple"
    @pointermove="spawnRipple"
  >
    <img
      :src="src"
      :alt="alt"
      class="size-full object-cover transition-opacity duration-500 ease-(--ease-museum)"
      :class="canAnimate && isReady && !settled ? 'opacity-0' : 'opacity-100'"
      :style="imageStyle"
      decoding="async"
    >
    <canvas
      v-if="canAnimate && !settled"
      ref="canvas"
      class="pointer-events-none absolute inset-0 size-full"
      aria-hidden="true"
    />

    <!-- Lớp gợn sóng siêu nhẹ thuần CSS khi rê chuột qua tranh -->
    <span
      v-for="ripple in ripples"
      :key="ripple.id"
      class="water-ripple pointer-events-none absolute"
      :style="{ left: `${ripple.x}px`, top: `${ripple.y}px` }"
      aria-hidden="true"
    />
  </div>
</template>

<style scoped>
.water-ripple {
  width: 150px;
  height: 150px;
  margin-top: -75px;
  margin-left: -75px;
  border-radius: 9999px;
  border: 1px solid color-mix(in oklab, var(--accent-primary) 32%, transparent);
  background: radial-gradient(
    circle,
    transparent 52%,
    color-mix(in oklab, var(--text-primary) 10%, transparent) 78%,
    transparent 100%
  );
  animation: water-ripple-expand 880ms var(--ease-museum) forwards;
  will-change: transform, opacity;
}

@keyframes water-ripple-expand {
  0% {
    opacity: 0.55;
    transform: scale(0.14);
  }
  100% {
    opacity: 0;
    transform: scale(1.15);
  }
}

@media (prefers-reduced-motion: reduce) {
  .water-ripple {
    display: none;
  }
}
</style>
