<script setup lang="ts">
/** Rèm không bao giờ che quá mức này, kể cả khi mạng chậm: thà ảnh hiện dần còn hơn màn đen. */
const MAX_WAIT_MS = 1200

const { isLifted, lift } = useOpeningVeil()

// Khi tắt JavaScript, rèm không thể tự nâng: ẩn hẳn để nội dung SSR vẫn đọc được.
useHead({
  noscript: [{ innerHTML: '<style>.opening-veil{display:none}</style>' }],
})

/** Ảnh chính (đánh dấu `fetchpriority="high"`) đang nằm trong khung nhìn. */
function heroImagesInView(): HTMLImageElement[] {
  const images = document.querySelectorAll<HTMLImageElement>('#main img[fetchpriority="high"]')
  return Array.from(images).filter((img) => {
    const rect = img.getBoundingClientRect()
    return rect.width > 0 && rect.bottom > 0 && rect.top < window.innerHeight
  })
}

function decodeQuietly(img: HTMLImageElement): Promise<void> {
  return img.decode().catch(() => undefined)
}

function nextFrame(): Promise<void> {
  return new Promise(resolve => requestAnimationFrame(() => resolve()))
}

onMounted(async () => {
  if (isLifted.value) return

  // Chờ trang kịp đồng bộ slide theo `?s` rồi mới chọn ảnh cần đợi, để rèm che đúng cú nhảy đó.
  await nextTick()
  await nextFrame()

  const stageReady = Promise.all([
    document.fonts.ready,
    ...heroImagesInView().map(decodeQuietly),
  ])
  const timeout = new Promise(resolve => setTimeout(resolve, MAX_WAIT_MS))
  await Promise.race([stageReady, timeout])

  await nextFrame()
  lift()
})
</script>

<template>
  <Transition name="opening-veil">
    <div
      v-if="!isLifted"
      class="opening-veil"
      aria-hidden="true"
    >
      <span class="opening-veil__hairline" />
    </div>
  </Transition>
</template>

<style scoped>
.opening-veil {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: grid;
  place-items: center;
  background-color: var(--color-obsidian);
  pointer-events: none;
}

/* Một vệt sáng mảnh như khe đèn dưới mép rèm: báo trang đang lên đèn, không phải trang lỗi. */
.opening-veil__hairline {
  width: min(12rem, 40vw);
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent,
    color-mix(in oklab, var(--accent-primary) 70%, transparent),
    transparent
  );
  opacity: 0.55;
  animation: opening-veil-breathe 1.6s var(--ease-museum) infinite alternate;
}

@keyframes opening-veil-breathe {
  from { opacity: 0.2; transform: scaleX(0.6); }
  to { opacity: 0.6; transform: scaleX(1); }
}

.opening-veil-leave-active {
  transition: opacity 0.9s var(--ease-museum);
}

.opening-veil-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .opening-veil__hairline {
    animation: none;
  }

  .opening-veil-leave-active {
    transition-duration: 0.2s;
  }
}
</style>
