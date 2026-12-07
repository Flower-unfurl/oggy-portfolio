<script setup lang="ts">
import type { Motif } from '~/types/museum'

interface Props {
  /** Biểu tượng ở giữa: thoi (mặc định), cổ thiên nga, hoặc mắt lông công. */
  motif?: Motif | 'plain'
}

withDefaults(defineProps<Props>(), {
  motif: 'plain',
})
</script>

<template>
  <div
    class="ornament flex items-center justify-center gap-4"
    aria-hidden="true"
  >
    <span class="ornament__line ornament__line--left h-px w-16 md:w-28" />
    <svg
      viewBox="0 0 120 24"
      class="h-6 w-28"
      fill="none"
      stroke="currentColor"
      stroke-width="1.2"
    >
      <path d="M2 12c14 0 18-8 30-8 8 0 10 8 4 8M118 12c-14 0-18-8-30-8-8 0-10 8-4 8" />
      <path d="M2 12c14 0 18 8 30 8 8 0 10-8 4-8M118 12c-14 0-18 8-30 8-8 0-10-8-4-8" />

      <path
        v-if="motif === 'swan'"
        d="M66 20c-10 0-12-6-8-9 3-2 4-6 1-8-3-1-5 1-5 3"
        stroke-width="1.6"
      />
      <g v-else-if="motif === 'peacock'">
        <ellipse
          cx="60"
          cy="12"
          rx="7"
          ry="9"
        />
        <ellipse
          cx="60"
          cy="13"
          rx="3.5"
          ry="4.5"
          fill="currentColor"
        />
      </g>
      <path
        v-else
        d="M60 4l6 8-6 8-6-8z"
        fill="currentColor"
      />
    </svg>
    <span class="ornament__line ornament__line--right h-px w-16 md:w-28" />
  </div>
</template>

<style scoped>
.ornament {
  color: var(--accent-secondary);
}

.ornament__line--left {
  background: linear-gradient(90deg, transparent, var(--accent-secondary));
}

.ornament__line--right {
  background: linear-gradient(270deg, transparent, var(--accent-secondary));
}
</style>
