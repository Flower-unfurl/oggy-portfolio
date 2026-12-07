<script setup lang="ts">
interface Props {
  title: string
  year: number
  medium: string[]
  role?: string
  dimensions?: string
  /** Thẻ tiêu đề, để giữ đúng thứ bậc heading của từng trang. */
  headingTag?: 'h2' | 'h3'
}

withDefaults(defineProps<Props>(), {
  role: undefined,
  dimensions: undefined,
  headingTag: 'h3',
})

const { t } = useI18n()
</script>

<template>
  <div class="museum-slate plaque atmosphere-surface">
    <div class="flex items-baseline justify-between gap-3">
      <component
        :is="headingTag"
        class="font-display text-2xl leading-snug text-primary"
      >
        {{ title }}
      </component>
      <span class="shrink-0 font-mono text-xs tracking-[0.16em] text-muted">
        {{ year }}
      </span>
    </div>

    <div
      class="museum-hairline my-4"
      aria-hidden="true"
    />

    <dl class="grid gap-2 text-sm">
      <div class="flex flex-wrap gap-x-2">
        <dt class="text-muted italic">
          {{ t('gallery.medium') }}:
        </dt>
        <dd class="font-mono text-[0.8rem] text-tech">
          {{ medium.join(' · ') }}
        </dd>
      </div>
      <div
        v-if="role"
        class="flex flex-wrap gap-x-2"
      >
        <dt class="text-muted italic">
          {{ t('gallery.role') }}:
        </dt>
        <dd class="text-body">
          {{ role }}
        </dd>
      </div>
      <div
        v-if="dimensions"
        class="flex flex-wrap gap-x-2"
      >
        <dt class="text-muted italic">
          {{ t('gallery.dimensions') }}:
        </dt>
        <dd class="text-body">
          {{ dimensions }}
        </dd>
      </div>
    </dl>
  </div>
</template>

<style scoped>
.plaque {
  padding: 1.5rem 1.75rem;
}

.text-primary {
  color: var(--text-primary);
}

.text-body {
  color: var(--text-body);
}

.text-muted {
  color: var(--text-muted);
}

.text-tech {
  color: var(--accent-tech);
}
</style>
