<script setup lang="ts">
const { t } = useI18n()
const {
  slides,
  activeIndex,
  isStageMode,
  isFirst,
  progressRatio,
  goTo,
  prev,
} = useExhibitionStage()

const pad = (n: number) => String(n).padStart(2, '0')
const activeSlide = computed(() => slides.value[activeIndex.value])

function handlePrev(event: MouseEvent) {
  if (event.detail > 0) (event.currentTarget as HTMLElement | null)?.blur()
  prev()
}

function handleGoTo(idx: number, event: MouseEvent) {
  if (event.detail > 0) (event.currentTarget as HTMLElement | null)?.blur()
  goTo(idx)
}
</script>

<template>
  <!-- DESKTOP (lg+): Thước phân cấp dọc tối giản cố định mép trái -->
  <aside
    v-if="isStageMode && slides.length > 0"
    class="corridor-rail fixed top-1/2 left-5 z-30 hidden -translate-y-1/2 flex-col items-start gap-5 lg:flex"
    :aria-label="t('compass.label')"
  >
    <!-- Nét gãy mảnh `‹` quay lại phần trước (đồng bộ với `›` cạnh phải) -->
    <button
      type="button"
      class="rail-back group"
      :class="isFirst ? 'pointer-events-none opacity-0' : 'opacity-65 hover:opacity-100'"
      :tabindex="isFirst ? -1 : 0"
      :aria-label="t('compass.prev')"
      :title="t('compass.prev')"
      @click="handlePrev"
    >
      <svg
        viewBox="0 0 12 24"
        class="h-5 w-3 transition-transform duration-200 group-hover:-translate-x-0.5"
        fill="none"
        stroke="currentColor"
        stroke-width="1.2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M9.5 2.5L2.5 12L9.5 21.5" />
      </svg>
    </button>

    <!-- Trục tiến độ dọc + các vạch chia mục lục -->
    <nav class="relative pl-4">
      <div
        class="rail-spine absolute top-1 bottom-1 left-0 w-px"
        aria-hidden="true"
      >
        <div
          class="rail-spine__fill w-full"
          :style="{ height: `${progressRatio * 100}%` }"
        />
      </div>

      <ol class="flex flex-col gap-3.5">
        <li
          v-for="(slide, idx) in slides"
          :key="slide.id"
        >
          <button
            type="button"
            class="rail-item group flex items-center gap-3 text-left"
            :class="{
              'rail-item--active': idx === activeIndex,
              'rail-item--done': idx < activeIndex,
            }"
            :aria-current="idx === activeIndex ? 'step' : undefined"
            @click="handleGoTo(idx, $event)"
          >
            <span class="rail-tick" />
            <span class="font-mono text-[0.68rem] tracking-[0.2em] tabular-nums">
              {{ pad(idx + 1) }}
            </span>
            <span class="rail-label font-mono text-[0.66rem] tracking-[0.16em] uppercase">
              {{ slide.label }}
            </span>
          </button>
        </li>
      </ol>
    </nav>

    <p class="pl-4 font-mono text-[0.62rem] tracking-[0.22em] text-muted/80 tabular-nums">
      {{ pad(activeIndex + 1) }} / {{ pad(slides.length) }}
    </p>
  </aside>

  <!-- MOBILE / TABLET (< lg): Dải chỉ mục siêu mảnh ngay dưới Header -->
  <div
    v-if="isStageMode && slides.length > 1"
    class="mobile-rail fixed inset-x-0 top-16 z-25 flex items-center justify-between gap-4 px-6 py-2.5 lg:hidden"
    :aria-label="t('compass.label')"
  >
    <p class="font-mono text-[0.65rem] tracking-[0.18em] text-accent uppercase tabular-nums">
      {{ pad(activeIndex + 1) }} / {{ pad(slides.length) }}
      <span
        v-if="activeSlide"
        class="ml-2 text-primary"
      >· {{ activeSlide.label }}</span>
    </p>

    <div class="flex items-center gap-1.5">
      <button
        v-for="(slide, idx) in slides"
        :key="slide.id"
        type="button"
        class="mobile-seg"
        :class="{
          'mobile-seg--active': idx === activeIndex,
          'mobile-seg--done': idx < activeIndex,
        }"
        :aria-label="`${pad(idx + 1)} ${slide.label}`"
        :aria-current="idx === activeIndex ? 'step' : undefined"
        @click="goTo(idx)"
      />
    </div>
  </div>
</template>

<style scoped>
.rail-back {
  margin-left: 0.7rem;
  color: var(--accent-primary);
  transition: opacity 220ms var(--ease-ui), transform 220ms var(--ease-ui);
}

.rail-back:hover {
  transform: translateX(-2px);
}

.rail-spine {
  background-color: color-mix(in oklab, var(--surface-border) 75%, transparent);
}

.rail-spine__fill {
  background: linear-gradient(180deg, var(--accent-primary), var(--accent-secondary));
  transition: height 0.65s var(--ease-museum);
}

.rail-item {
  min-height: 1.75rem;
  color: var(--text-muted);
  transition: color 180ms var(--ease-ui);
}

.rail-item:hover {
  color: var(--text-primary);
}

.rail-item--done {
  color: color-mix(in oklab, var(--text-body) 82%, transparent);
}

.rail-item--active {
  color: var(--accent-primary);
}

.rail-tick {
  display: inline-block;
  width: 10px;
  height: 1px;
  background-color: currentColor;
  transition: width 320ms var(--ease-museum), background-color 220ms var(--ease-ui);
}

.rail-item:hover .rail-tick {
  width: 16px;
}

.rail-item--active .rail-tick {
  width: 22px;
  height: 1.5px;
  background-color: var(--accent-primary);
}

.rail-label {
  max-width: 7.25rem;
  line-height: 1.3;
  white-space: normal;
  opacity: 0;
  transform: translateX(-4px);
  transition:
    opacity 240ms var(--ease-museum),
    transform 240ms var(--ease-museum);
}

.rail-item--active .rail-label {
  opacity: 1;
  transform: translateX(0);
  color: var(--text-primary);
}

.rail-item:hover .rail-label,
.rail-item:focus-visible .rail-label {
  opacity: 1;
  transform: translateX(0);
}

.text-muted\/80 {
  color: color-mix(in oklab, var(--text-muted) 80%, transparent);
}

.mobile-rail {
  background: linear-gradient(
    180deg,
    color-mix(in oklab, var(--surface-bg) 84%, transparent) 0%,
    transparent 100%
  );
}

.text-accent {
  color: var(--accent-primary);
}

.text-primary {
  color: var(--text-primary);
}

.mobile-seg {
  width: 18px;
  height: 2px;
  background-color: var(--surface-border);
  transition: width 280ms var(--ease-museum), background-color 220ms var(--ease-ui);
}

.mobile-seg--done {
  background-color: color-mix(in oklab, var(--accent-primary) 48%, transparent);
}

.mobile-seg--active {
  width: 30px;
  background-color: var(--accent-primary);
}
</style>
