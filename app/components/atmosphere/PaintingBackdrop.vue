<!--
  Panoramic Camera Pan trên nền tranh sơn dầu:
  Giữ nguyên một bức tranh sắc nét cho mỗi Tab và lia ống kính mượt qua từng vùng tranh
  khi người xem chuyển slide (1 -> 2 -> 3), giữ tương phản cao nhờ lớp phủ chiaroscuro.
  Đổi cánh: giữ tranh cũ cho tới khi tranh mới đã giải mã xong rồi mới hoà sang (plan/06 · v4.2),
  và tải ngầm tranh của các cánh khác lúc trình duyệt rảnh.
-->
<script setup lang="ts">
import type { RoomKey } from '~/utils/rooms'

/** Chờ tranh mới tối đa chừng này; quá hạn thì vẫn chuyển, để nền không đứng yên ở cánh cũ. */
const BACKDROP_WAIT_MS = 1500

const route = useRoute()
const { atmosphere } = useAtmosphere()
const { activeIndex } = useExhibitionStage()
const { isLifted: isVeilLifted } = useOpeningVeil()
const { preloadWithin, warm } = useImagePreload()

function sourceOf(key: RoomKey): string {
  const target = BACKDROPS[key]
  const art = PAINTINGS[target.painting]
  return target.useBlur ? art.blurSrc : art.src
}

const roomKey = computed<RoomKey>(() => findRoom(stripLocalePrefix(route.path))?.key ?? 'portrait')

/** Cánh đang hiển thị trên nền; đi sau `roomKey` một nhịp, chờ tranh mới sẵn sàng. */
const shownKey = ref<RoomKey>(roomKey.value)
let swapTicket = 0

watch(roomKey, async (key) => {
  const ticket = ++swapTicket
  await preloadWithin(sourceOf(key), BACKDROP_WAIT_MS)
  // Người xem đã đi tiếp sang cánh khác trong lúc chờ: bỏ lượt đổi cũ.
  if (ticket === swapTicket) shownKey.value = key
})

// Tải trước tranh của các cánh còn lại, cánh kề bên trước, chỉ sau khi rèm đã nâng.
watch(isVeilLifted, (lifted) => {
  if (!lifted) return
  const key = roomKey.value
  const order = [nextRoom(key).key, prevRoom(key).key, ...ROOMS.map(room => room.key)]
  warm([...new Set(order)].filter(other => other !== key).map(sourceOf))
}, { immediate: true })

const backdrop = computed(() => BACKDROPS[shownKey.value])

const painting = computed(() => PAINTINGS[backdrop.value.painting])
const layerKey = computed(() => `${backdrop.value.painting}-${backdrop.value.focus}-${backdrop.value.tone}`)

const panStyle = computed(() => {
  const track = backdrop.value.panTrack
  const stop = track[Math.min(activeIndex.value, track.length - 1)] ?? { x: 0, y: 0, scale: 1.12 }
  return {
    objectPosition: backdrop.value.focus,
    transform: `scale(${stop.scale}) translate3d(${stop.x}%, ${stop.y}%, 0)`,
  }
})
</script>

<template>
  <div
    class="backdrop atmosphere-surface"
    :class="{ 'backdrop--sanctum': atmosphere === 'sanctum' }"
    aria-hidden="true"
  >
    <Transition name="backdrop">
      <div
        :key="layerKey"
        class="backdrop__layer"
      >
        <img
          :src="backdrop.useBlur ? painting.blurSrc : painting.src"
          alt=""
          class="backdrop__image"
          :class="{ 'backdrop__image--mono': backdrop.tone === 'mono' }"
          :style="panStyle"
          decoding="async"
        >
      </div>
    </Transition>
    <div
      class="backdrop__veil"
      :class="`backdrop__veil--${backdrop.veilSide}`"
    />
  </div>
</template>

<style scoped>
.backdrop {
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
  background-color: var(--surface-bg);
}

.backdrop__layer {
  position: absolute;
  inset: 0;
}

.backdrop__image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.38;
  filter: saturate(0.88) contrast(1.04) brightness(0.82);
  will-change: transform;
  transition:
    transform 1.35s var(--ease-museum),
    opacity 1s var(--ease-museum),
    filter 1s var(--ease-museum);
}

.backdrop--sanctum .backdrop__image {
  opacity: 0.3;
  filter: saturate(0.82) contrast(1.08) brightness(0.75);
}

.backdrop__image--mono {
  opacity: 0.34;
  filter: grayscale(0.45) sepia(0.18) contrast(1.05) brightness(0.8);
}

.backdrop__veil {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    color-mix(in oklab, var(--surface-bg) 78%, transparent) 0%,
    color-mix(in oklab, var(--surface-bg) 62%, transparent) 55%,
    color-mix(in oklab, var(--surface-bg) 86%, transparent) 100%
  );
  transition: background 1s var(--ease-museum);
}

@media (min-width: 1024px) {
  .backdrop__veil--left {
    background: linear-gradient(
      90deg,
      color-mix(in oklab, var(--surface-bg) 88%, transparent) 0%,
      color-mix(in oklab, var(--surface-bg) 74%, transparent) 44%,
      color-mix(in oklab, var(--surface-bg) 44%, transparent) 78%,
      color-mix(in oklab, var(--surface-bg) 32%, transparent) 100%
    );
  }

  .backdrop__veil--right {
    background: linear-gradient(
      270deg,
      color-mix(in oklab, var(--surface-bg) 88%, transparent) 0%,
      color-mix(in oklab, var(--surface-bg) 74%, transparent) 44%,
      color-mix(in oklab, var(--surface-bg) 44%, transparent) 78%,
      color-mix(in oklab, var(--surface-bg) 32%, transparent) 100%
    );
  }

  .backdrop__veil--center {
    background: radial-gradient(
      ellipse at center,
      color-mix(in oklab, var(--surface-bg) 80%, transparent) 0%,
      color-mix(in oklab, var(--surface-bg) 52%, transparent) 62%,
      color-mix(in oklab, var(--surface-bg) 38%, transparent) 100%
    );
  }
}

.backdrop-enter-active,
.backdrop-leave-active {
  transition: opacity 1.1s var(--ease-museum);
}

.backdrop-enter-from,
.backdrop-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .backdrop__image {
    transform: none !important;
    transition-duration: 0.2s;
  }

  .backdrop-enter-active,
  .backdrop-leave-active {
    transition-duration: 0.2s;
  }
}
</style>
