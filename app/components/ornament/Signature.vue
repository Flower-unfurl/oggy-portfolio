<script setup lang="ts">
interface Props {
  /** Bật hiệu ứng tự viết. Tự tắt khi người dùng chọn giảm chuyển động. */
  animated?: boolean
}

withDefaults(defineProps<Props>(), {
  animated: false,
})
</script>

<template>
  <svg
    class="signature"
    :class="{ 'signature--animated': animated }"
    viewBox="0 0 640 170"
    role="img"
    :aria-label="SITE.alias"
  >
    <text
      x="50%"
      y="118"
      text-anchor="middle"
    >{{ SITE.alias }}</text>
  </svg>
</template>

<style scoped>
.signature {
  width: 100%;
  overflow: visible;
}

.signature text {
  font-family: var(--font-script);
  font-size: 120px;
  fill: var(--accent-primary);
  stroke: var(--accent-primary);
  stroke-width: 0.6;
  transition: fill 0.9s var(--ease-museum), stroke 0.9s var(--ease-museum);
}

.signature--animated text {
  fill: transparent;
  stroke-dasharray: 900;
  stroke-dashoffset: 900;
  animation:
    sign 1.6s var(--ease-museum) 0.2s forwards,
    ink 0.8s ease 1.0s forwards;
}

@keyframes sign {
  to { stroke-dashoffset: 0; }
}

@keyframes ink {
  to { fill: var(--accent-primary); }
}

@media (prefers-reduced-motion: reduce) {
  .signature--animated text {
    fill: var(--accent-primary);
    stroke-dashoffset: 0;
    animation: none;
  }
}
</style>
