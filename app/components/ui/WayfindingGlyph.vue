<!--
  Ký hiệu nét mảnh: con lăn chuột (chấm sáng trượt xuống) hoặc vuốt (chấm trượt lên),
  cho dòng gợi ý cuộn lần ghé đầu. Chuyển động chậm, lặp nhẹ; tắt khi giảm chuyển động.
-->
<script setup lang="ts">
defineProps<{ kind: 'wheel' | 'swipe' }>()
</script>

<template>
  <svg
    viewBox="0 0 24 32"
    class="glyph h-6 w-[18px] shrink-0"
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

    <template v-else>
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

@media (prefers-reduced-motion: reduce) {
  .glyph__dot--down,
  .glyph__dot--up {
    animation: none;
  }
}
</style>
