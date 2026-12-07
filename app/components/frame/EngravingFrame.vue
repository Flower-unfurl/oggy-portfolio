<script setup lang="ts">
import type { EngravingVariant } from '~/types/museum'

interface Props {
  variant?: EngravingVariant
  /** Tỉ lệ khung cho chế độ Outer L-Mount chứa ảnh/video (vd: '16 / 10', '4 / 5'). */
  aspect?: string
  /** Dùng chế độ Outer L-Mount cho thẻ nội dung tự do (không ép aspect-ratio, tránh đè chữ). */
  mount?: boolean
  /**
   * Chỉ cho chế độ mount: thẻ bên trong rộng hết cột (thẳng hàng với các phần tử khác),
   * còn hoạ tiết lùi ra ngoài lề đúng bằng độ dày rãnh để góc chữ L vẫn ôm khít góc thẻ.
   */
  bleed?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'vine',
  aspect: undefined,
  mount: false,
  bleed: false,
})

const meta = computed(() => ENGRAVING_FRAMES[props.variant])
const isEnclosed = computed(() => props.variant === 'baroque' || props.variant === 'gothic')
const isOuterMount = computed(() => !isEnclosed.value && (Boolean(props.aspect) || props.mount))
</script>

<template>
  <!-- 1. Khung bao trọn: Baroque (1.webp, Hero duy nhất) & Gothic (2.webp, Flagship duy nhất) -->
  <div
    v-if="isEnclosed && meta.inset"
    class="engraving-enclosed relative w-full select-none"
    :style="{ aspectRatio: String(meta.aspect) }"
  >
    <div
      class="engraving-aperture absolute overflow-hidden"
      :class="`engraving-aperture--${variant}`"
      :style="meta.inset"
    >
      <div class="size-full">
        <slot />
      </div>
    </div>
    <img
      :src="meta.src"
      alt=""
      aria-hidden="true"
      class="engraving-art pointer-events-none relative z-10 size-full object-contain"
      decoding="async"
    >
  </div>

  <!-- 2. Gờ khung ôm ngoài (Outer L-Mount): chừa lề tối bên ngoài đúng bằng độ dày nét khắc, 0% chè lấn ảnh -->
  <div
    v-else-if="isOuterMount"
    class="engraving-mount relative overflow-visible"
    :class="[`engraving-mount--${variant}`, { 'engraving-mount--bleed': bleed && !aspect }]"
  >
    <img
      :src="meta.src"
      alt=""
      aria-hidden="true"
      class="engraving-art engraving-mount__ornament pointer-events-none absolute top-0 z-10 h-auto object-contain"
      :class="[
        `engraving-mount__ornament--${variant}`,
        variant === 'dragon' ? 'right-0 object-top-right' : 'left-0 object-top-left',
      ]"
      decoding="async"
    >
    <div
      :class="aspect ? 'engraving-mount__inner relative z-0 overflow-hidden' : 'relative z-0'"
      :style="aspect ? { aspectRatio: aspect } : undefined"
    >
      <slot />
    </div>
  </div>

  <!-- 3. Hoạ tiết bám góc cho thẻ chữ / sơ đồ (dragon trên-phải; floral / rose / seraph trên-trái) -->
  <div
    v-else
    class="engraving-corner relative"
  >
    <img
      :src="meta.src"
      alt=""
      aria-hidden="true"
      class="engraving-art pointer-events-none absolute z-10 h-auto object-contain opacity-85"
      :class="variant === 'dragon'
        ? '-top-4 -right-3 w-28 sm:w-36'
        : '-top-3 -left-3 w-24 sm:w-32'"
      decoding="async"
    >
    <slot />
  </div>
</template>

<style scoped>
.engraving-art {
  filter: var(--frame-filter) drop-shadow(0 0 0 transparent);
  transition: filter 1.1s var(--ease-museum);
}

/* Đèn trưng bày rọi vào tranh thì nét khắc của khung cũng ánh lên (plan/06 · v4.1). */
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .engraving-enclosed:has(.particle-canvas--lit) .engraving-art,
  .engraving-mount:has(.particle-canvas--lit) .engraving-art {
    filter: var(--frame-filter) drop-shadow(0 0 6px color-mix(in oklab, var(--accent-primary) 45%, transparent));
  }
}

.engraving-aperture {
  background-color: var(--surface-elevated);
  transition: background-color 1.1s var(--ease-museum);
}

.engraving-aperture--baroque {
  clip-path: polygon(
    28% 0%,
    72% 0%,
    80% 4%,
    83% 10%,
    87% 25%,
    89% 45%,
    96% 51%,
    100% 55%,
    100% 100%,
    0% 100%,
    0% 55%,
    4% 51%,
    11% 45%,
    13% 25%,
    17% 10%,
    20% 4%
  );
}

/* Gờ khung ôm ngoài: padding tạo rãnh tối vừa đúng độ dày thân chữ L của từng hoạ tiết */
.engraving-mount--dragon {
  --engraving-gutter: clamp(1.75rem, 6.2%, 2.45rem);
  padding: var(--engraving-gutter) var(--engraving-gutter) 0 0;
}

.engraving-mount--vine {
  --engraving-gutter: clamp(1.75rem, 6.2%, 2.45rem);
  padding: var(--engraving-gutter) 0 0 var(--engraving-gutter);
}

.engraving-mount--rose {
  --engraving-gutter: clamp(1.5rem, 5.2%, 2.05rem);
  padding: var(--engraving-gutter) 0 0 var(--engraving-gutter);
}

.engraving-mount--seraph {
  --engraving-gutter: clamp(1.75rem, 6%, 2.35rem);
  padding: var(--engraving-gutter) 0 0 var(--engraving-gutter);
}

.engraving-mount--floral {
  --engraving-gutter: clamp(1.5rem, 5.4%, 2.1rem);
  padding: var(--engraving-gutter) 0 0 var(--engraving-gutter);
}

/*
  Bleed: bỏ rãnh dọc để thẻ rộng hết cột, rồi đẩy hoạ tiết ra ngoài lề đúng bằng rãnh vừa bỏ.
  Góc chữ L vì thế vẫn trùng khít góc thẻ như bố cục gốc, chỉ là cả khung lấn ra lề trang.
*/
.engraving-mount--bleed {
  padding-inline: 0;
}

.engraving-mount--bleed .engraving-mount__ornament {
  left: calc(-1 * var(--engraving-gutter));
}

.engraving-mount--bleed.engraving-mount--dragon .engraving-mount__ornament {
  right: calc(-1 * var(--engraving-gutter));
  left: auto;
}

.engraving-mount__ornament--dragon {
  width: clamp(118px, 31%, 160px);
  max-height: 84%;
}

.engraving-mount__ornament--vine {
  width: clamp(132px, 38%, 192px);
  max-height: 82%;
}

.engraving-mount__ornament--rose {
  width: clamp(114px, 32%, 156px);
  max-height: 78%;
}

.engraving-mount__ornament--seraph {
  width: clamp(128px, 36%, 176px);
  max-height: 80%;
}

.engraving-mount__ornament--floral {
  width: clamp(118px, 34%, 162px);
  max-height: 78%;
}

.engraving-mount__inner {
  border: 1px solid var(--surface-border);
  background-color: var(--surface-elevated);
  transition:
    background-color 1.1s var(--ease-museum),
    border-color 0.9s var(--ease-museum);
}

/*
  Khi tranh còn đang tụ hạt, ô tranh trong suốt để hạt trôi thẳng trên tường, không lộ khối nền thô.
  Nền và gờ viền chỉ hiện cùng lúc hạt hoà vào ảnh, như đèn tủ trưng bày vừa bật (plan/06 · v4.2).
  Tắt ngay (không transition) để khối nền không mờ dần trước mắt người xem lúc mới vào slide.
*/
.engraving-aperture:has(> * > .particle-canvas:is([data-phase='waiting'], [data-phase='assembling'])),
.engraving-mount__inner:has(> .particle-canvas:is([data-phase='waiting'], [data-phase='assembling'])) {
  border-color: transparent;
  background-color: transparent;
  transition: none;
}
</style>
