<!--
  Nút chuyển trang cạnh phải tối giản cố định (Phương án B — Nhịp đọc Tự nhiên):
  - Ẩn hoàn toàn (opacity: 0) khi mới vào slide để tôn trọng sự tĩnh lặng thưởng lãm.
  - Sau nhịp đọc tự nhiên (2.4s–4.2s), chỉ hiện duy nhất mũi tên mảnh `›` nằm cố định (không chạy theo chuột, không đường gạch thừa, không quầng đè rìa).
  - Khi hover (hoặc người đọc nhanh rà chuột vào cạnh phải): tách mượt thành `››` kèm chú thích ngang chỉ phần kế tiếp hoặc cánh triển lãm kế tiếp.
  - Tự blur sau khi click chuột để không bao giờ bị dính khung focus khi chuyển trang liên tục.
  - Gian cuối của cánh (plan/06 · v4.5): sau nhịp ngắn, nút tự mở trạng thái hover — `››` sáng đồng,
    chú thích "Sang cánh …" hiện sẵn, hai mũi tên khẽ vẫy mỗi ~2.8s — để người xem biết đây là lối sang cánh mới.
-->
<script setup lang="ts">
const { t } = useI18n()
const route = useRoute()
const localePath = useLocalePath()
const {
  slides,
  activeIndex,
  isStageMode,
  isFirst,
  isLast,
  next,
  prev,
} = useExhibitionStage()

/** Ở gian cuối, lối sang cánh mới cần lên tiếng sớm hơn nhịp đọc thường. */
const FINAL_BAY_DELAY_MS = 1600

const currentRoom = computed(() => findRoom(stripLocalePrefix(route.path)) ?? ROOMS[0]!)
const nextWing = computed(() => nextRoom(currentRoom.value.key))
const backdropPainting = computed(() => PAINTINGS[BACKDROPS[currentRoom.value.key].painting])
const nextSlide = computed(() => slides.value[activeIndex.value + 1])

const beaconCaption = computed(() => {
  if (!isStageMode.value || isLast.value) {
    return `${t('compass.nextWing')} ${nextWing.value.wingCode} · ${t(`rooms.${nextWing.value.key}.short`)}`
  }
  const num = String(activeIndex.value + 2).padStart(2, '0')
  return `${num} · ${nextSlide.value?.label ?? t('compass.next')}`
})

const isFinalBay = computed(() => isStageMode.value && isLast.value)
const isRevealed = ref(false)
const isHovered = ref(false)
let readTimer: ReturnType<typeof setTimeout> | undefined

/** Tính nhịp đọc tự nhiên theo mật độ chữ của slide hiện tại (2.4s đến 4.2s). */
function computeReadingDelayMs(): number {
  if (!import.meta.client) return 2600
  const main = document.getElementById('main')
  const words = (main?.innerText ?? '').trim().split(/\s+/).filter(Boolean).length
  const ms = 2000 + Math.round(words * 16)
  return Math.min(4200, Math.max(2400, ms))
}

function armReadingCadence() {
  clearTimeout(readTimer)
  isRevealed.value = false
  if (!import.meta.client) return

  // Đợi chuyển slide hoàn tất một nhịp rồi mới đo chữ và hẹn giờ hé sáng.
  readTimer = setTimeout(() => {
    const delay = prefersReducedMotion() ? 600 : isFinalBay.value ? FINAL_BAY_DELAY_MS : computeReadingDelayMs()
    readTimer = setTimeout(() => {
      isRevealed.value = true
    }, delay)
  }, 220)
}

watch([activeIndex, () => route.path], armReadingCadence)

onMounted(armReadingCadence)
onBeforeUnmount(() => clearTimeout(readTimer))

const isVisible = computed(() => isRevealed.value || isHovered.value)
const isSummoning = computed(() => isFinalBay.value && isRevealed.value)

function handleAdvance(event: MouseEvent) {
  // Bỏ trạng thái focus khi click chuột để tránh dính khung viền khi chuyển trang liên tục.
  if (event.detail > 0) {
    (event.currentTarget as HTMLElement | null)?.blur()
  }
  if (!isStageMode.value || isLast.value) {
    void navigateTo(localePath(nextWing.value.path))
    return
  }
  next()
}

function handlePrev(event: MouseEvent) {
  if (event.detail > 0) {
    (event.currentTarget as HTMLElement | null)?.blur()
  }
  prev()
}

function handlePointerEnter() {
  isHovered.value = true
}

function handlePointerLeave() {
  isHovered.value = false
}
</script>

<template>
  <!-- DESKTOP (md+): Nút cố định cạnh phải, bình thường chỉ hiện `›`, hover hiện `››` + chữ dọc trong suốt ngay phía trên cùng trục -->
  <button
    type="button"
    class="edge-beacon group fixed top-1/2 right-4 z-30 hidden -translate-y-1/2 items-center justify-center p-2 md:flex"
    :class="{
      'edge-beacon--visible': isVisible,
      'edge-beacon--glow': isRevealed,
      'edge-beacon--wing': !isStageMode || isLast,
      'edge-beacon--summon': isSummoning,
    }"
    :aria-label="beaconCaption"
    @click="handleAdvance"
    @pointerenter="handlePointerEnter"
    @pointerleave="handlePointerLeave"
  >
    <span class="edge-inner relative flex items-center justify-center">
      <!-- Chú thích dọc trong suốt, không khung, không nền — xếp thẳng trục ngay phía trên `››` -->
      <span class="edge-tooltip font-mono text-[0.64rem] tracking-[0.22em] whitespace-nowrap uppercase">
        {{ beaconCaption }}
      </span>

      <!-- Biểu tượng `›` (bình thường) → `››` (khi hover), đứng cố định tuyệt đối -->
      <span
        class="chevron-wrap relative inline-flex h-7 w-6 items-center justify-center"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 12 24"
          class="chevron-echo absolute h-5 w-3"
          fill="none"
          stroke="currentColor"
          stroke-width="1.2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M2.5 2.5L9.5 12L2.5 21.5" />
        </svg>
        <svg
          viewBox="0 0 12 24"
          class="chevron-main relative h-5 w-3"
          fill="none"
          stroke="currentColor"
          stroke-width="1.25"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M2.5 2.5L9.5 12L2.5 21.5" />
        </svg>
      </span>
    </span>
  </button>

  <!-- MOBILE (< md): Nét gãy `‹` và `›` tinh gọn, bỏ đường gạch vàng ngang -->
  <div
    class="pointer-events-none fixed inset-x-5 bottom-4 z-30 flex items-center justify-between md:hidden"
  >
    <button
      v-if="isStageMode && !isFirst"
      type="button"
      class="mobile-cue pointer-events-auto text-muted"
      :aria-label="t('compass.prev')"
      @click="handlePrev"
    >
      <svg
        viewBox="0 0 12 24"
        class="h-4 w-2.5"
        fill="none"
        stroke="currentColor"
        stroke-width="1.35"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M9.5 2.5L2.5 12L9.5 21.5" />
      </svg>
    </button>
    <span v-else />

    <button
      type="button"
      class="mobile-cue mobile-cue--next"
      :class="[
        isVisible ? 'mobile-cue--visible pointer-events-auto' : 'pointer-events-none opacity-0',
        { 'mobile-cue--summon': isSummoning },
      ]"
      :tabindex="isVisible ? 0 : -1"
      :aria-label="beaconCaption"
      @click="handleAdvance"
    >
      <span class="font-mono text-[0.65rem] tracking-[0.16em] uppercase">
        {{ beaconCaption }}
      </span>
      <span
        class="mobile-cue__chevrons inline-flex"
        aria-hidden="true"
      >
        <svg
          v-if="isSummoning"
          viewBox="0 0 12 24"
          class="-mr-1 h-4 w-2.5 opacity-60"
          fill="none"
          stroke="currentColor"
          stroke-width="1.35"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M2.5 2.5L9.5 12L2.5 21.5" />
        </svg>
        <svg
          viewBox="0 0 12 24"
          class="h-4 w-2.5"
          fill="none"
          stroke="currentColor"
          stroke-width="1.35"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M2.5 2.5L9.5 12L2.5 21.5" />
        </svg>
      </span>
    </button>
  </div>

  <!-- Một dòng ghi công họa sĩ siêu mảnh ở góc dưới trái (desktop) -->
  <p class="pointer-events-none fixed bottom-4 left-5 z-20 hidden font-mono text-[0.6rem] tracking-[0.18em] text-credit uppercase lg:block">
    {{ t('compass.paintingCredit', { artist: backdropPainting.artist }) }}
  </p>
</template>

<style scoped>
.edge-beacon {
  color: var(--accent-primary);
  background: transparent;
  border: 0;
  outline: none;
  cursor: pointer;
}

.edge-beacon:focus-visible .chevron-wrap {
  outline: 1px solid color-mix(in oklab, var(--accent-primary) 75%, transparent);
  outline-offset: 4px;
  border-radius: 2px;
}

.edge-inner {
  opacity: 0;
  transition: opacity 0.85s var(--ease-museum);
}

.edge-beacon--visible .edge-inner {
  opacity: 1;
}

/* Chú thích dọc trong suốt, không khung, không nền — xếp thẳng trục ngay phía trên `››` */
.edge-tooltip {
  position: absolute;
  bottom: calc(100% + 0.9rem);
  left: 50%;
  writing-mode: vertical-rl;
  background: transparent;
  border: 0;
  color: color-mix(in oklab, var(--text-primary) 88%, transparent);
  text-shadow: 0 1px 10px rgb(8 11 16 / 0.92);
  opacity: 0;
  transform: translateX(-50%) rotate(180deg) translateY(-6px);
  pointer-events: none;
  transition:
    opacity 240ms var(--ease-museum),
    transform 280ms var(--ease-museum),
    color 200ms var(--ease-ui);
}

.edge-beacon--wing .edge-tooltip {
  color: var(--accent-primary);
}

.edge-beacon:hover .edge-tooltip,
.edge-beacon:focus-visible .edge-tooltip {
  opacity: 1;
  transform: translateX(-50%) rotate(180deg) translateY(0);
}

.chevron-wrap {
  color: var(--accent-primary);
}

.chevron-main {
  opacity: 0.82;
  transition:
    transform 260ms var(--ease-museum),
    opacity 220ms var(--ease-ui);
}

.chevron-echo {
  opacity: 0;
  transform: translateX(0);
  transition:
    opacity 260ms var(--ease-museum),
    transform 280ms var(--ease-museum);
}

.edge-beacon--glow .chevron-main {
  animation: chevron-breathe 3.2s ease-in-out infinite;
}

/* Hover: `›` tách gọn thành `››` rõ nét */
.edge-beacon:hover .chevron-main,
.edge-beacon:focus-visible .chevron-main {
  opacity: 1;
  transform: translateX(3.5px);
  animation: none;
}

.edge-beacon:hover .chevron-echo,
.edge-beacon:focus-visible .chevron-echo {
  opacity: 0.75;
  transform: translateX(-3.5px);
}

@keyframes chevron-breathe {
  0%, 100% { opacity: 0.52; }
  50% { opacity: 1; }
}

.mobile-cue {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-height: 2.25rem;
  padding: 0.3rem 0.65rem;
  background-color: color-mix(in oklab, var(--color-obsidian) 82%, transparent);
  backdrop-filter: blur(8px);
  color: var(--accent-primary);
  outline: none;
  transition: opacity 0.8s var(--ease-museum);
}

.mobile-cue--visible {
  opacity: 1;
}

.text-muted {
  color: var(--text-muted);
}

.text-credit {
  color: color-mix(in oklab, var(--text-muted) 48%, transparent);
}

/*
  Gian cuối: giữ sẵn trạng thái hover (`››` + chú thích), sáng đồng hơn, quầng mờ quanh nét,
  và cả cặp mũi tên khẽ vẫy về phía cánh kế tiếp — đủ gây chú ý mà không nhấp nháy ồn ào.
*/
.edge-beacon--summon .chevron-wrap {
  color: var(--color-gilt-light);
  filter: drop-shadow(0 0 6px color-mix(in oklab, var(--accent-primary) 55%, transparent));
  animation: beacon-summon 2.8s var(--ease-museum) infinite;
}

.edge-beacon--summon .chevron-main {
  opacity: 1;
  transform: translateX(3.5px);
  animation: none;
}

.edge-beacon--summon .chevron-echo {
  opacity: 0.75;
  transform: translateX(-3.5px);
}

.edge-beacon--summon .edge-tooltip {
  opacity: 1;
  transform: translateX(-50%) rotate(180deg) translateY(0);
}

.mobile-cue--summon {
  color: var(--color-gilt-light);
  filter: drop-shadow(0 0 5px color-mix(in oklab, var(--accent-primary) 50%, transparent));
}

.mobile-cue--summon .mobile-cue__chevrons {
  animation: beacon-summon 2.8s var(--ease-museum) infinite;
}

@keyframes beacon-summon {
  0%, 55%, 100% { transform: translateX(0); }
  28% { transform: translateX(4px); }
}

@media (prefers-reduced-motion: reduce) {
  .edge-beacon--glow .chevron-main {
    animation: none;
    opacity: 0.9;
  }

  .edge-beacon--summon .chevron-wrap,
  .mobile-cue--summon .mobile-cue__chevrons {
    animation: none;
  }
}
</style>
