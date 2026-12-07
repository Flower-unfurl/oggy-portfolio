<script setup lang="ts">
import type { EngravingVariant } from '~/types/museum'

interface Props {
  variant?: EngravingVariant
  /** Tỉ lệ khung cho chế độ Outer L-Mount chứa ảnh/video (vd: '16 / 10', '4 / 5'). */
  aspect?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'vine',
  aspect: undefined,
})

const meta = computed(() => ENGRAVING_FRAMES[props.variant])
const isEnclosed = computed(() => props.variant === 'baroque' || props.variant === 'gothic')
const isOuterMount = computed(() => !isEnclosed.value && Boolean(props.aspect))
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
    :class="`engraving-mount--${variant}`"
  >
    <img
      :src="meta.src"
      alt=""
      aria-hidden="true"
      class="engraving-art engraving-mount__ornament pointer-events-none absolute top-0 left-0 z-10 h-auto object-contain object-top-left"
      :class="`engraving-mount__ornament--${variant}`"
      decoding="async"
    >
    <div
      class="engraving-mount__inner relative z-0 overflow-hidden"
      :style="{ aspectRatio: aspect }"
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
  filter: var(--frame-filter);
  transition: filter 1.1s var(--ease-museum);
}

.engraving-aperture {
  background-color: var(--surface-elevated);
  transition: background-color 1.1s var(--ease-museum);
}

.engraving-aperture--baroque {
  border-top-left-radius: 3.25rem;
  border-top-right-radius: 3.25rem;
}

/* Gờ khung ôm ngoài: padding tạo rãnh tối vừa đúng độ dày thân chữ L của từng hoạ tiết */
.engraving-mount--vine {
  padding: clamp(1.75rem, 6.2%, 2.45rem) 0 0 clamp(1.75rem, 6.2%, 2.45rem);
}

.engraving-mount--rose {
  padding: clamp(1.5rem, 5.2%, 2.05rem) 0 0 clamp(1.5rem, 5.2%, 2.05rem);
}

.engraving-mount--seraph {
  padding: clamp(1.75rem, 6%, 2.35rem) 0 0 clamp(1.75rem, 6%, 2.35rem);
}

.engraving-mount--floral {
  padding: clamp(1.5rem, 5.4%, 2.1rem) 0 0 clamp(1.5rem, 5.4%, 2.1rem);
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
</style>
