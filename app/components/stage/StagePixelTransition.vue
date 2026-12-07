<!--
  Lớp phủ Canvas chuyển cảnh tách hạt pixel (Phương án 2 cho II · My Stage):
  1. Dispersing (tối thiểu ~1.1s, tới khi trang đích render xong): Tách tiêu đề sự kiện hiện tại thành các hạt pixel màu ngà & đồng cổ
     chậm rãi toả ra trong không gian tối.
  2. Converging (~1.7s): Đo chính xác vị trí và từng dòng chữ của heading `[data-stage-heading]`
     trên trang `/stage/[slug]`, sau đó kéo các hạt pixel từ không trung hội tụ thành từng nét chữ.
  3. Settling (~0.65s): Heading thật mờ hiện đè khớp khít trong khi các hạt tan biến êm ái.
-->
<script setup lang="ts">
interface PixelParticle {
  x: number
  y: number
  startX: number
  startY: number
  vx: number
  vy: number
  targetX: number
  targetY: number
  size: number
  alpha: number
  color: string
  delay: number
  driftPhase: number
}

const { state, isTransitioning, finishTransition } = useStagePixelTransition()

const canvasRef = ref<HTMLCanvasElement | null>(null)
const canvasOpacity = ref(1)

let rafId = 0
let lastFrameAt = 0
let particles: PixelParticle[] = []
let convergeStart = 0
let settleStart = 0

const CONVERGE_DURATION_MS = 1700
const SETTLE_DURATION_MS = 650
/** Khung chuẩn (ms) mà vận tốc hạt được hiệu chỉnh theo; dùng để quy đổi về thời gian thật. */
const REFERENCE_FRAME_MS = 1000 / 60
/** Bước thời gian tối đa mỗi khung (ms): tránh nhảy cóc sau khi tab bị ẩn. */
const MAX_FRAME_MS = 50
const MAX_PARTICLES = 1500

function readPalette(): [string, string, string] {
  const styles = getComputedStyle(document.documentElement)
  const ivory = styles.getPropertyValue('--text-primary').trim() || 'rgb(242 236 225)'
  const brass = styles.getPropertyValue('--accent-primary').trim() || 'rgb(214 176 103)'
  const tech = styles.getPropertyValue('--accent-tech').trim() || 'rgb(122 196 224)'
  return [ivory, brass, tech]
}

/** Tách từng dòng hiển thị thật của một phần tử chữ theo word-wrap của trình duyệt. */
function measureRenderedLines(el: HTMLElement): Array<{ text: string, x: number, y: number, height: number }> {
  const fullText = (el.textContent ?? '').trim()
  if (!fullText) return []

  const textNode = [...el.childNodes].find(node => node.nodeType === Node.TEXT_NODE && node.textContent?.trim())
  if (!textNode || !textNode.textContent) {
    const rect = el.getBoundingClientRect()
    return [{ text: fullText, x: rect.left, y: rect.top, height: rect.height }]
  }

  const raw = textNode.textContent
  const range = document.createRange()
  const lines: Array<{ text: string, x: number, y: number, height: number }> = []

  const tokenRegex = /\S+/g
  let currentLine = ''
  let currentTop: number | null = null
  let currentLeft = 0
  let currentHeight = 0

  for (const match of raw.matchAll(tokenRegex)) {
    const start = match.index ?? 0
    const end = start + match[0].length
    range.setStart(textNode, start)
    range.setEnd(textNode, end)
    const rect = range.getBoundingClientRect()
    if (rect.width === 0 && rect.height === 0) continue

    if (currentTop === null) {
      currentTop = rect.top
      currentLeft = rect.left
      currentHeight = rect.height
      currentLine = match[0]
    }
    else if (Math.abs(rect.top - currentTop) > rect.height * 0.45) {
      lines.push({ text: currentLine, x: currentLeft, y: currentTop, height: currentHeight })
      currentTop = rect.top
      currentLeft = rect.left
      currentHeight = rect.height
      currentLine = match[0]
    }
    else {
      currentLine = `${currentLine} ${match[0]}`
    }
  }

  if (currentLine && currentTop !== null) {
    lines.push({ text: currentLine, x: currentLeft, y: currentTop, height: currentHeight })
  }

  return lines
}

/** Lấy tập toạ độ pixel chính xác từ chữ heading đã render. */
function sampleHeadingPixels(el: HTMLElement): Array<{ x: number, y: number }> {
  const rect = el.getBoundingClientRect()
  if (rect.width < 10 || rect.height < 10) return []

  const style = getComputedStyle(el)
  const lines = measureRenderedLines(el)
  if (!lines.length) return []

  const pad = 16
  const offW = Math.ceil(rect.width + pad * 2)
  const offH = Math.ceil(rect.height + pad * 2)
  const offscreen = document.createElement('canvas')
  offscreen.width = offW
  offscreen.height = offH
  const octx = offscreen.getContext('2d')
  if (!octx) return []

  octx.fillStyle = style.color || 'white'
  octx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
  octx.textBaseline = 'top'

  for (const line of lines) {
    const lx = line.x - rect.left + pad
    const ly = line.y - rect.top + pad + line.height * 0.08
    octx.fillText(line.text, lx, ly)
  }

  const data = octx.getImageData(0, 0, offW, offH).data
  const rawPoints: Array<{ x: number, y: number }> = []
  const step = offW > 700 ? 4 : 3

  for (let y = 0; y < offH; y += step) {
    for (let x = 0; x < offW; x += step) {
      const alpha = data[(y * offW + x) * 4 + 3] ?? 0
      if (alpha > 110) {
        rawPoints.push({
          x: rect.left + x - pad,
          y: rect.top + y - pad,
        })
      }
    }
  }

  if (rawPoints.length <= MAX_PARTICLES) return rawPoints

  const stride = rawPoints.length / MAX_PARTICLES
  const sampled: Array<{ x: number, y: number }> = []
  for (let i = 0; i < MAX_PARTICLES; i++) {
    const pt = rawPoints[Math.floor(i * stride)]
    if (pt) sampled.push(pt)
  }
  return sampled
}

function seedDispersingParticles() {
  const origin = state.value.originRect
  if (!origin) return

  const [ivory, brass, tech] = readPalette()
  const count = 980
  const cx = origin.left + origin.width / 2
  const cy = origin.top + origin.height / 2

  particles = []
  for (let i = 0; i < count; i++) {
    const sx = origin.left + Math.random() * origin.width
    const sy = origin.top + Math.random() * origin.height
    const angle = Math.atan2(sy - cy, sx - cx) + (Math.random() - 0.5) * 1.4
    const speed = 0.8 + Math.random() * 2.6
    const roll = Math.random()
    const color = roll < 0.52 ? ivory : roll < 0.9 ? brass : tech

    particles.push({
      x: sx,
      y: sy,
      startX: sx,
      startY: sy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.35,
      targetX: sx,
      targetY: sy,
      size: 1.8 + Math.random() * 1.6,
      alpha: 0.72 + Math.random() * 0.28,
      color,
      delay: Math.random() * 0.2,
      driftPhase: Math.random() * Math.PI * 2,
    })
  }
}

async function bindHeadingTargets(runId: number) {
  await document.fonts?.ready
  let heading: HTMLElement | null = null

  // Đợi tối đa ~12 frame cho trang /stage/[slug] mount hoàn chỉnh.
  for (let attempt = 0; attempt < 16; attempt++) {
    if (state.value.runId !== runId || state.value.phase !== 'converging') return
    heading = document.querySelector<HTMLElement>('[data-stage-heading]')
    if (heading && heading.getBoundingClientRect().width > 20) break
    await new Promise(resolve => requestAnimationFrame(resolve))
  }

  if (!heading || state.value.runId !== runId) {
    finishTransition()
    return
  }

  const targets = sampleHeadingPixels(heading)
  if (!targets.length) {
    finishTransition()
    return
  }

  const [ivory, brass] = readPalette()
  const vw = window.innerWidth
  const vh = window.innerHeight

  // Khớp số hạt đang lơ lửng với chính xác số pixel của heading đích.
  const nextParticles: PixelParticle[] = []
  for (let i = 0; i < targets.length; i++) {
    const target = targets[i]!
    const existing = particles[i]
    if (existing) {
      nextParticles.push({
        ...existing,
        startX: existing.x,
        startY: existing.y,
        targetX: target.x,
        targetY: target.y,
        delay: (i / targets.length) * 0.16 + Math.random() * 0.08,
      })
    }
    else {
      // Bổ sung hạt lơ lửng xung quanh khung hình để đủ mật độ nét chữ sắc sảo.
      const sx = target.x + (Math.random() - 0.5) * vw * 0.55
      const sy = target.y + (Math.random() - 0.5) * vh * 0.45
      nextParticles.push({
        x: sx,
        y: sy,
        startX: sx,
        startY: sy,
        vx: 0,
        vy: 0,
        targetX: target.x,
        targetY: target.y,
        size: 1.8 + Math.random() * 1.1,
        alpha: 0.78 + Math.random() * 0.22,
        color: Math.random() < 0.72 ? ivory : brass,
        delay: (i / targets.length) * 0.16 + Math.random() * 0.08,
        driftPhase: Math.random() * Math.PI * 2,
      })
    }
  }

  particles = nextParticles
  convergeStart = performance.now()
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function renderFrame(now: number) {
  const canvas = canvasRef.value
  if (!canvas || state.value.phase === 'idle') {
    rafId = 0
    return
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const w = window.innerWidth
  const h = window.innerHeight
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
  }

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)

  // Quy đổi về nhịp 60Hz để màn hình 120Hz không làm hạt bay nhanh gấp đôi.
  const step = Math.min(now - lastFrameAt, MAX_FRAME_MS) / REFERENCE_FRAME_MS
  lastFrameAt = now

  const phase = state.value.phase

  if (phase === 'dispersing') {
    for (const p of particles) {
      // Chuyển động toả hạt chậm rãi, giảm tốc dần tạo cảm giác bồng bềnh.
      const damping = Math.pow(0.985, step)
      p.vx *= damping
      p.vy *= damping
      p.x += (p.vx + Math.sin(now * 0.002 + p.driftPhase) * 0.24) * step
      p.y += (p.vy + Math.cos(now * 0.0017 + p.driftPhase) * 0.18) * step

      ctx.globalAlpha = p.alpha
      ctx.fillStyle = p.color
      ctx.fillRect(p.x, p.y, p.size, p.size)
    }
  }
  else if (phase === 'converging') {
    const rawElapsed = convergeStart > 0 ? (now - convergeStart) / CONVERGE_DURATION_MS : 0

    for (const p of particles) {
      if (convergeStart === 0) {
        // Giữ nhịp trôi êm trong lúc đợi heading đích mount.
        p.x += p.vx * 0.35 * step
        p.y += p.vy * 0.35 * step
      }
      else {
        const localT = Math.min(1, Math.max(0, (rawElapsed - p.delay) / (1 - p.delay)))
        const eased = easeInOutCubic(localT)
        // Quỹ đạo cong nhẹ trước khi khoá khít vào nét chữ.
        const arc = Math.sin(localT * Math.PI) * 14
        p.x = p.startX + (p.targetX - p.startX) * eased + Math.cos(p.driftPhase) * arc
        p.y = p.startY + (p.targetY - p.startY) * eased + Math.sin(p.driftPhase) * arc
      }

      ctx.globalAlpha = p.alpha
      ctx.fillStyle = p.color
      ctx.fillRect(p.x, p.y, p.size, p.size)
    }

    if (convergeStart > 0 && rawElapsed >= 1) {
      state.value.phase = 'settling'
      settleStart = now
    }
  }
  else if (phase === 'settling') {
    const settleProgress = Math.min(1, (now - settleStart) / SETTLE_DURATION_MS)
    canvasOpacity.value = 1 - settleProgress

    for (const p of particles) {
      ctx.globalAlpha = p.alpha * (1 - settleProgress)
      ctx.fillStyle = p.color
      ctx.fillRect(p.targetX, p.targetY, p.size, p.size)
    }

    if (settleProgress >= 1) {
      finishTransition()
      return
    }
  }

  rafId = requestAnimationFrame(renderFrame)
}

watch(
  () => [state.value.phase, state.value.runId] as const,
  ([phase, runId]) => {
    if (!import.meta.client) return

    if (phase === 'dispersing') {
      cancelAnimationFrame(rafId)
      convergeStart = 0
      settleStart = 0
      canvasOpacity.value = 1
      seedDispersingParticles()
      lastFrameAt = performance.now()
      rafId = requestAnimationFrame(renderFrame)
    }
    else if (phase === 'converging') {
      void bindHeadingTargets(runId)
    }
    else if (phase === 'idle') {
      cancelAnimationFrame(rafId)
      rafId = 0
      particles = []
      canvasOpacity.value = 1
    }
  },
)

onBeforeUnmount(() => {
  cancelAnimationFrame(rafId)
})
</script>

<template>
  <canvas
    v-show="isTransitioning"
    ref="canvasRef"
    class="stage-pixel-canvas pointer-events-none fixed inset-0 z-60 size-full"
    :style="{ opacity: canvasOpacity }"
    aria-hidden="true"
  />
</template>

<style scoped>
.stage-pixel-canvas {
  will-change: opacity;
}
</style>
