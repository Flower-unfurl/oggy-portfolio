<!--
  Ký hiệu nét mảnh cho thẻ chú giải: con lăn chuột (chấm sáng trượt xuống), vuốt (chấm trượt lên),
  và mũi tên `›` khẽ nhịp sang phải. Chuyển động chậm, lặp nhẹ; tắt khi giảm chuyển động.
-->
<script setup lang="ts">
defineProps<{ kind: 'wheel' | 'swipe' | 'chevron' }>()
</script>

<template>
  <svg
    viewBox="0 0 24 32"
    class="glyph h-8 w-6 shrink-0"
    fill="none"
    stroke="currentColor"
    stroke-width="1.1"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <template v-if="kind === 'wheel'">
      <rect
        x="5.5"
        y="2.5"
        width="13"
        height="22"
        rx="6.5"
      />
      <circle
        class="glyph__dot glyph__dot--down"
        cx="12"
        cy="9"
        r="1.3"
        fill="currentColor"
        stroke="none"
      />
    </template>

    <template v-else-if="kind === 'swipe'">
      <path d="M12 26V6" />
      <circle
        class="glyph__dot glyph__dot--up"
        cx="12"
        cy="22"
        r="1.6"
        fill="currentColor"
        stroke="none"
      />
    </template>

    <path
      v-else
      class="glyph__chevron"
      d="M9 7L16 16L9 25"
    />
  </svg>
</template>

<style scoped>
.glyph {
  color: var(--accent-primary);
}

.glyph__dot--down {
  animation: glyph-down 2s var(--ease-museum) infinite;
}

.glyph__dot--up {
  animation: glyph-up 2s var(--ease-museum) infinite;
}

.glyph__chevron {
  animation: glyph-nudge 2s var(--ease-museum) infinite;
}

@keyframes glyph-down {
  0% { opacity: 0; transform: translateY(0); }
  30% { opacity: 1; }
  100% { opacity: 0; transform: translateY(7px); }
}

@keyframes glyph-up {
  0% { opacity: 0; transform: translateY(0); }
  30% { opacity: 1; }
  100% { opacity: 0; transform: translateY(-14px); }
}

@keyframes glyph-nudge {
  0%, 100% { transform: translateX(0); opacity: 0.7; }
  50% { transform: translateX(3px); opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .glyph__dot--down,
  .glyph__dot--up,
  .glyph__chevron {
    animation: none;
  }
}
</style>
