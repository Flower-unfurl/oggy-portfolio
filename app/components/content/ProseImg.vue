<!--
  Ghi đè ProseImg mặc định của Nuxt Content (ảnh trong file Markdown).

  Ảnh SVG đi thẳng tới file gốc, không qua @nuxt/image (IPX) để giữ nguyên <foreignObject>
  (chữ trong sơ đồ draw.io), đồng thời đặt trong khung Architectural Plate dịu mắt kèm
  Lightbox phóng to để người xem đọc rõ từng thành phần hệ thống.
-->
<script setup lang="ts">
interface Props {
  src?: string
  alt?: string
  width?: string | number
  height?: string | number
}

const props = withDefaults(defineProps<Props>(), {
  src: '',
  alt: '',
  width: undefined,
  height: undefined,
})

const { locale } = useI18n()
const isSvg = computed(() => /\.svg(?:[?#].*)?$/i.test(props.src))
const isZoomed = ref(false)
const zoomScale = ref(1)

const zoomLabel = computed(() => (locale.value === 'en' ? 'Inspect diagram' : 'Phóng to sơ đồ'))
const closeLabel = computed(() => (locale.value === 'en' ? 'Close' : 'Đóng'))

function openLightbox() {
  zoomScale.value = 1
  isZoomed.value = true
}

function closeLightbox() {
  isZoomed.value = false
}

function adjustZoom(delta: number) {
  zoomScale.value = Math.min(2.4, Math.max(1, Number((zoomScale.value + delta).toFixed(2))))
}

onKeyStroke('Escape', () => {
  if (isZoomed.value) closeLightbox()
})
</script>

<template>
  <span
    v-if="isSvg"
    class="svg-plate museum-slate my-6 block"
  >
    <span class="svg-plate__bar flex items-center justify-between gap-3 px-4 py-2.5">
      <span class="truncate font-mono text-[0.68rem] tracking-[0.16em] text-muted uppercase">
        {{ alt || 'Architecture Diagram' }}
      </span>
      <button
        type="button"
        class="svg-plate__zoom inline-flex shrink-0 items-center gap-1.5 font-mono text-[0.66rem] tracking-[0.16em] uppercase"
        @click="openLightbox"
      >
        <Icon
          name="ph:arrows-out-simple-light"
          class="size-3.5"
          aria-hidden="true"
        />
        <span>{{ zoomLabel }}</span>
      </button>
    </span>
    <span
      class="museum-hairline block"
      aria-hidden="true"
    />

    <button
      type="button"
      class="svg-plate__canvas group relative block w-full cursor-zoom-in overflow-hidden p-3 text-left sm:p-4"
      :aria-label="`${zoomLabel}: ${alt}`"
      @click="openLightbox"
    >
      <img
        :src="src"
        :alt="alt"
        :width="width"
        :height="height"
        class="svg-plate__img block h-auto w-full transition-transform duration-500 ease-(--ease-museum) group-hover:scale-[1.01]"
        loading="lazy"
        decoding="async"
      >
    </button>

    <Teleport to="body">
      <Transition name="lightbox-fade">
        <div
          v-if="isZoomed"
          class="svg-lightbox fixed inset-0 z-[70] flex flex-col"
          role="dialog"
          aria-modal="true"
          :aria-label="alt || zoomLabel"
          @click.self="closeLightbox"
        >
          <div class="svg-lightbox__bar flex items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
            <p class="truncate font-mono text-xs tracking-[0.18em] text-primary uppercase">
              {{ alt || 'Architecture Diagram' }}
            </p>
            <div class="flex shrink-0 items-center gap-2">
              <button
                type="button"
                class="svg-lightbox__btn font-mono text-xs"
                :disabled="zoomScale <= 1"
                aria-label="Zoom out"
                @click="adjustZoom(-0.35)"
              >
                −
              </button>
              <span class="min-w-12 text-center font-mono text-xs text-accent">
                {{ Math.round(zoomScale * 100) }}%
              </span>
              <button
                type="button"
                class="svg-lightbox__btn font-mono text-xs"
                :disabled="zoomScale >= 2.4"
                aria-label="Zoom in"
                @click="adjustZoom(0.35)"
              >
                +
              </button>
              <button
                type="button"
                class="svg-lightbox__btn ml-2 inline-flex items-center gap-1.5 px-3 font-mono text-[0.68rem] tracking-[0.16em] uppercase"
                @click="closeLightbox"
              >
                <span>{{ closeLabel }}</span>
                <Icon
                  name="ph:x-light"
                  class="size-3.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          <div
            class="min-h-0 flex-1 overflow-auto p-4 sm:p-8"
            @click.self="closeLightbox"
          >
            <div
              class="mx-auto transition-[width] duration-300 ease-(--ease-museum)"
              :style="{ width: `${Math.round(zoomScale * 100)}%`, maxWidth: zoomScale === 1 ? '1280px' : 'none' }"
            >
              <img
                :src="src"
                :alt="alt"
                class="svg-lightbox__img block h-auto w-full"
              >
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </span>

  <NuxtImg
    v-else
    :src="src"
    :alt="alt"
    :width="width"
    :height="height"
    class="prose-photo"
  />
</template>

<style scoped>
.svg-plate__bar {
  background-color: color-mix(in oklab, var(--surface-elevated) 42%, transparent);
}

.svg-plate__zoom {
  color: var(--accent-primary);
  transition: opacity 160ms var(--ease-ui);
}

.svg-plate__zoom:hover {
  opacity: 0.82;
}

.svg-plate__img {
  border: 0 !important;
  margin: 0 !important;
  border-radius: 0.125rem;
  filter: brightness(0.94) contrast(1.03);
}

.svg-lightbox {
  background-color: rgb(6 9 14 / 0.9);
  backdrop-filter: blur(10px);
}

.svg-lightbox__bar {
  border-bottom: 1px solid var(--surface-border);
  background-color: color-mix(in oklab, var(--color-obsidian) 92%, transparent);
}

.svg-lightbox__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2rem;
  height: 2rem;
  border: 1px solid var(--surface-border);
  color: var(--text-primary);
  transition: border-color 150ms var(--ease-ui), color 150ms var(--ease-ui);
}

.svg-lightbox__btn:hover:not(:disabled) {
  border-color: var(--accent-primary);
  color: var(--accent-primary);
}

.svg-lightbox__btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.svg-lightbox__img {
  border-radius: 0.25rem;
  box-shadow: 0 24px 64px rgb(0 0 0 / 0.75);
}

.text-primary {
  color: var(--text-primary);
}

.text-muted {
  color: var(--text-muted);
}

.text-accent {
  color: var(--accent-primary);
}

.lightbox-fade-enter-active,
.lightbox-fade-leave-active {
  transition: opacity 280ms var(--ease-museum);
}

.lightbox-fade-enter-from,
.lightbox-fade-leave-to {
  opacity: 0;
}
</style>
