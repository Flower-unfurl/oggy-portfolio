<!--
  Lớp bụi sáng bảo tàng siêu nhẹ (Ambient Dust Motes):
  ~28 hạt ánh vàng đồng siêu nhỏ trôi lững lờ trong không gian tối.
  Tự dừng khi ẩn tab hoặc bật prefers-reduced-motion.
-->
<script setup lang="ts">
interface Mote {
  x: number
  y: number
  r: number
  vy: number
  drift: number
  phase: number
  alpha: number
}

const canvas = ref<HTMLCanvasElement | null>(null)
const visibility = useDocumentVisibility()
const isEnabled = ref(false)

let frameId = 0
let motes: Mote[] = []
let width = 0
let height = 0

function resize() {
  if (!canvas.value) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  width = window.innerWidth
  height = window.innerHeight
  canvas.value.width = Math.round(width * dpr)
  canvas.value.height = Math.round(height * dpr)
  const ctx = canvas.value.getContext('2d')
  ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
}

function seedMotes() {
  const count = width < 768 ? 16 : 28
  motes = Array.from({ length: count }, (_, i) => ({
    x: ((i * 193) % 997) / 997 * width,
    y: ((i * 409) % 991) / 991 * height,
    r: 0.7 + (i % 4) * 0.35,
    vy: 0.12 + (i % 5) * 0.045,
    drift: 0.18 + (i % 3) * 0.08,
    phase: i * 0.7,
    alpha: 0.1 + (i % 5) * 0.045,
  }))
}

function render(time: number) {
  frameId = requestAnimationFrame(render)
  if (visibility.value === 'hidden' || !canvas.value) return
  const ctx = canvas.value.getContext('2d')
  if (!ctx) return

  ctx.clearRect(0, 0, width, height)
  const t = time * 0.0005

  for (let i = 0; i < motes.length; i++) {
    const m = motes[i]!
    m.y -= m.vy
    const x = m.x + Math.sin(t + m.phase) * 18 * m.drift
    if (m.y < -12) m.y = height + 12

    const twinkle = 0.65 + 0.35 * Math.sin(t * 2.2 + m.phase)
    ctx.fillStyle = `rgba(214, 176, 103, ${(m.alpha * twinkle).toFixed(3)})`
    ctx.beginPath()
    ctx.arc(x, m.y, m.r, 0, Math.PI * 2)
    ctx.fill()
  }
}

onMounted(() => {
  if (prefersReducedMotion()) return
  isEnabled.value = true
  nextTick(() => {
    resize()
    seedMotes()
    frameId = requestAnimationFrame(render)
  })
})

useEventListener('resize', () => {
  if (!isEnabled.value) return
  resize()
  seedMotes()
})

onBeforeUnmount(() => {
  cancelAnimationFrame(frameId)
})
</script>

<template>
  <canvas
    v-if="isEnabled"
    ref="canvas"
    class="pointer-events-none fixed inset-0 z-[5] size-full"
    aria-hidden="true"
  />
</template>
