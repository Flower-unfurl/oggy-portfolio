<!--
  Tranh sắc tố tự tụ hạt (plan/06 · v4.1):
  - Các mảnh pixel tụ chậm từ tâm ra mép như mực thấm giấy, tính theo thời gian thật nên mọi
    màn hình (60Hz hay 120Hz) đều chạy cùng một nhịp. Tụ xong thì hoà dần vào ảnh gốc và dừng rAF.
  - Ở lần tải đầu, chỉ bắt đầu tụ sau khi rèm mở đèn (`OpeningVeil`) đã nâng.
  - Khi rê chuột lên tranh đã tụ: đèn trưng bày (`useGalleryLamp`) rọi theo con trỏ.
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

/** waiting: chờ ảnh / rèm · assembling: đang tụ · revealing: hoà vào ảnh gốc · settled: xong. */
type AssemblyPhase = 'waiting' | 'assembling' | 'revealing' | 'settled'

const props = withDefaults(defineProps<Props>(), {
  aspect: 0.8,
  mode: 'load',
  focalX: 0.5,
  focalY: 0.5,
  zoom: 1,
})

/** Thời lượng tụ trọn vẹn một bức tranh (ms). */
const ASSEMBLE_MS = 2600
/** Thời lượng hoà từ lớp hạt sang ảnh gốc (ms), khớp với transition CSS bên dưới. */
const REVEAL_MS = 700
/** Phần thời gian dành cho làn sóng lan từ tâm ra mép (0..1). */
const SPREAD = 0.5
/** Độ lệch ngẫu nhiên thêm vào để mép làn sóng không tròn đều như compa. */
const JITTER = 0.08
/** Biên độ trôi (px) của hạt khi còn lơ lửng. */
const DRIFT_PX = 6
/** Hằng số thời gian (giây) để chế độ 'scroll' đuổi kịp vị trí cuộn. */
const SCROLL_FOLLOW_SECONDS = 0.4
/** Bước thời gian tối đa mỗi khung (ms): tránh nhảy cóc sau khi tab bị ẩn. */
const MAX_FRAME_MS = 50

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

const { height: viewportHeight } = useWindowSize()
const { isLifted: isVeilLifted } = useOpeningVeil()

const container = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const isVisible = useElementVisibility(container)
const canAnimate = ref(false)
const phase = ref<AssemblyPhase>('waiting')

const isImageShown = computed(() => !canAnimate.value || phase.value === 'revealing' || phase.value === 'settled')
const isLampEnabled = computed(() => !canAnimate.value || phase.value === 'settled')
const { isLit } = useGalleryLamp(container, isLampEnabled)

let shards: Shard[] = []
let logicalW = 0
let logicalH = 0
let progress = 0
let elapsedMs = 0
let lastFrameAt = 0
let frameId = 0
let revealTimer: ReturnType<typeof setTimeout> | undefined
let resizeObserver: ResizeObserver | undefined
let loadedImage: HTMLImageElement | null = null
let pendingImage: HTMLImageElement | null = null

function easeInOutCubic(x: number): number {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

function stopLoop() {
  if (frameId) cancelAnimationFrame(frameId)
  frameId = 0
}

/** Cắt phủ (object-cover + focal + zoom) khớp tuyệt đối với ảnh <img> để không giật khi hoà. */
function coverCrop(image: HTMLImageElement, boxRatio: number) {
  const imgRatio = image.naturalWidth / Math.max(1, image.naturalHeight)
  let sx = 0
  let sy = 0
  let sw = image.naturalWidth
  let sh = image.naturalHeight
  if (imgRatio > boxRatio) {
    sw = image.naturalHeight * boxRatio
    sx = (image.naturalWidth - sw) * clampedFocalX.value
  }
  else {
    sh = image.naturalWidth / boxRatio
    sy = (image.naturalHeight - sh) * clampedFocalY.value
  }
  const cropW = sw / clampedZoom.value
  const cropH = sh / clampedZoom.value
  return {
    x: sx + (sw - cropW) * clampedFocalX.value,
    y: sy + (sh - cropH) * clampedFocalY.value,
    w: cropW,
    h: cropH,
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
  canvas.value.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0)

  // Lấy mẫu vừa phải (~1,100–2,000 mảnh) để tụ mượt 60fps trên mọi thiết bị.
  const targetCount = logicalW < 420 ? 1100 : 1950
  const cols = Math.max(24, Math.round(Math.sqrt(targetCount * (logicalW / logicalH))))
  const rows = Math.max(24, Math.round(cols * (logicalH / logicalW)))

  const offscreen = document.createElement('canvas')
  offscreen.width = cols
  offscreen.height = rows
  const octx = offscreen.getContext('2d', { willReadFrequently: true })
  if (!octx) return

  const crop = coverCrop(loadedImage, cols / Math.max(1, rows))
  octx.drawImage(loadedImage, crop.x, crop.y, crop.w, crop.h, 0, 0, cols, rows)
  const pixels = octx.getImageData(0, 0, cols, rows).data

  const cellW = logicalW / cols
  const cellH = logicalH / rows
  const cx = logicalW * 0.5
  const cy = logicalH * 0.5
  const maxDist = Math.hypot(cx, cy) || 1
  const GOLDEN_ANGLE = 2.399963229728653

  const nextShards: Shard[] = []
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const idx = (row * cols + col) * 4
      if ((pixels[idx + 3] ?? 255) < 20) continue

      const hx = col * cellW
      const hy = row * cellH
      const i = row * cols + col

      // Rải hạt hữu cơ theo góc vàng, luôn nằm gọn trong vùng 5%–93% của khung.
      const angle = i * GOLDEN_ANGLE + (row % 5) * 0.27
      const normRadius = ((i * 73) % 997) / 997
      const sx = Math.min(Math.max(cx + Math.cos(angle) * logicalW * 0.42 * normRadius, logicalW * 0.05), logicalW * 0.93)
      const sy = Math.min(Math.max(cy + Math.sin(angle) * logicalH * 0.42 * normRadius, logicalH * 0.05), logicalH * 0.93)

      // Làn sóng mực: tâm khung tụ trước, mép tụ sau, thêm chút lệch để mép sóng không đều tăm tắp.
      const distRatio = Math.hypot(hx - cx, hy - cy) / maxDist
      const jitter = (((i * 37) % 101) / 101) * JITTER

      nextShards.push({
        hx,
        hy,
        sx,
        sy,
        w: cellW + 0.75,
        h: cellH + 0.75,
        color: `rgb(${pixels[idx] ?? 0} ${pixels[idx + 1] ?? 0} ${pixels[idx + 2] ?? 0})`,
        delay: distRatio * SPREAD + jitter,
        phase: (i % 64) * 0.1,
      })
    }
  }

  shards = nextShards
}

function scrollTargetProgress(): number {
  if (!container.value || !viewportHeight.value) return 0
  const rect = container.value.getBoundingClientRect()
  const vh = viewportHeight.value
  const center = rect.top + rect.height * 0.5
  return Math.min(Math.max((vh * 0.96 - center) / (vh * 0.46), 0.06), 1)
}

/** Tiến độ chung của bức tranh (0..1), tính theo thời gian thật đã trôi khi tranh đang hiển thị. */
function advance(dtMs: number) {
  if (props.mode === 'load') {
    elapsedMs += dtMs
    progress = Math.min(1, elapsedMs / ASSEMBLE_MS)
    return
  }
  const follow = 1 - Math.exp(-dtMs / 1000 / SCROLL_FOLLOW_SECONDS)
  progress += (scrollTargetProgress() - progress) * follow
  if (progress > 0.985) progress = 1
}

function drawShards(timeMs: number) {
  const ctx = canvas.value?.getContext('2d')
  if (!ctx) return
  ctx.clearRect(0, 0, logicalW, logicalH)
  const tSec = timeMs * 0.001

  for (const shard of shards) {
    const local = Math.min(1, Math.max(0, (progress - shard.delay) / (1 - shard.delay)))
    const eased = easeInOutCubic(local)
    const drift = (1 - eased) * DRIFT_PX
    const x = shard.sx + (shard.hx - shard.sx) * eased + Math.sin(tSec * 0.9 + shard.phase) * drift
    const y = shard.sy + (shard.hy - shard.sy) * eased + Math.cos(tSec * 0.7 + shard.phase) * drift
    const scale = 0.72 + 0.28 * eased

    ctx.globalAlpha = 0.3 + 0.7 * eased
    ctx.fillStyle = shard.color
    ctx.fillRect(x, y, shard.w * scale, shard.h * scale)
  }
  ctx.globalAlpha = 1
}

function beginReveal() {
  stopLoop()
  phase.value = 'revealing'
  revealTimer = setTimeout(() => {
    phase.value = 'settled'
  }, REVEAL_MS)
}

function drawFrame(now: number) {
  const dt = Math.min(now - lastFrameAt, MAX_FRAME_MS)
  lastFrameAt = now

  // Tranh nằm ngoài màn hình thì giữ nguyên tiến độ, không đốt thời gian tụ.
  if (isVisible.value) {
    advance(dt)
    drawShards(now)
    if (progress >= 1) {
      beginReveal()
      return
    }
  }
  frameId = requestAnimationFrame(drawFrame)
}

function startAssembly() {
  if (phase.value !== 'waiting' || !loadedImage || !isVeilLifted.value) return
  buildShards()
  if (!shards.length) return
  phase.value = 'assembling'
  if (props.mode === 'scroll') progress = scrollTargetProgress()
  lastFrameAt = performance.now()
  frameId = requestAnimationFrame(drawFrame)
}

function loadSource(src: string) {
  stopLoop()
  clearTimeout(revealTimer)
  phase.value = 'waiting'
  loadedImage = null
  shards = []
  progress = 0
  elapsedMs = 0

  const image = new Image()
  image.crossOrigin = 'anonymous'
  image.fetchPriority = 'high'
  pendingImage = image
  image.onload = () => {
    // Ảnh cũ tải xong muộn sau khi đã đổi sang tranh khác thì bỏ qua.
    if (image !== pendingImage) return
    loadedImage = image
    startAssembly()
  }
  // Không lấy được mẫu hạt thì hiện thẳng ảnh gốc, không để khung trống.
  image.onerror = () => {
    if (image === pendingImage) phase.value = 'settled'
  }
  image.src = src
}

watch(() => props.src, (nextSrc) => {
  if (canAnimate.value) loadSource(nextSrc)
})

watch(isVeilLifted, startAssembly)

onMounted(() => {
  if (prefersReducedMotion()) return
  canAnimate.value = true
  loadSource(props.src)

  resizeObserver = new ResizeObserver(() => {
    if (phase.value === 'assembling') buildShards()
  })
  if (container.value) resizeObserver.observe(container.value)
})

onBeforeUnmount(() => {
  stopLoop()
  clearTimeout(revealTimer)
  resizeObserver?.disconnect()
})
</script>

<template>
  <div
    ref="container"
    class="particle-canvas relative size-full overflow-hidden"
    :class="{ 'particle-canvas--lit': isLit }"
    :data-phase="canAnimate ? phase : 'settled'"
    :style="{ aspectRatio: String(aspect) }"
  >
    <span class="particle-canvas__plate block size-full">
      <img
        :src="src"
        :alt="alt"
        class="particle-canvas__image size-full object-cover"
        :class="isImageShown ? 'opacity-100' : 'opacity-0'"
        :style="imageStyle"
        fetchpriority="high"
        decoding="async"
      >
    </span>

    <canvas
      v-if="canAnimate && phase !== 'settled'"
      ref="canvas"
      class="particle-canvas__shards pointer-events-none absolute inset-0 size-full"
      :class="phase === 'revealing' ? 'opacity-0' : 'opacity-100'"
      aria-hidden="true"
    />

    <!-- Đèn trưng bày: quầng sáng đồng ấm theo con trỏ, rìa tranh chìm nhẹ vào bóng tối -->
    <span
      class="particle-canvas__lamp pointer-events-none absolute inset-0"
      aria-hidden="true"
    />
  </div>
</template>

<style scoped>
.particle-canvas__image,
.particle-canvas__shards {
  transition: opacity 700ms var(--ease-museum);
}

.particle-canvas__plate {
  transition: transform 1.2s var(--ease-museum);
}

.particle-canvas__lamp {
  opacity: 0;
  background:
    radial-gradient(
      circle at var(--lamp-x, 50%) var(--lamp-y, 50%),
      color-mix(in oklab, var(--accent-primary) 34%, transparent) 0%,
      color-mix(in oklab, var(--accent-primary) 12%, transparent) 26%,
      transparent 56%
    ),
    radial-gradient(
      circle at var(--lamp-x, 50%) var(--lamp-y, 50%),
      transparent 38%,
      color-mix(in oklab, var(--color-obsidian) 30%, transparent) 100%
    );
  mix-blend-mode: soft-light;
  transition: opacity 0.9s var(--ease-museum);
}

.particle-canvas--lit .particle-canvas__plate {
  transform: scale(1.015);
}

.particle-canvas--lit .particle-canvas__lamp {
  opacity: 1;
}

@media (prefers-reduced-motion: reduce) {
  .particle-canvas__plate,
  .particle-canvas__lamp {
    transition: none;
  }
}
</style>
