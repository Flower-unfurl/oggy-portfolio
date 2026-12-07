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
  <div class="plaque atmosphere-surface">
    <span
      class="plaque__screw plaque__screw--left"
      aria-hidden="true"
    />
    <span
      class="plaque__screw plaque__screw--right"
      aria-hidden="true"
    />

    <component
      :is="headingTag"
      class="font-display text-2xl leading-snug text-primary"
    >
      {{ title }}<span class="text-muted">, {{ year }}</span>
    </component>

    <dl class="mt-4 grid gap-2 text-sm">
      <div class="flex flex-wrap gap-x-2">
        <dt class="text-muted italic">
          {{ t('gallery.medium') }}:
        </dt>
        <dd class="font-mono text-[0.8rem] text-accent">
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
  position: relative;
  border: 1px solid var(--surface-border);
  background-color: var(--surface-elevated);
  padding: 1.5rem 1.75rem;
  box-shadow: var(--shadow-museum);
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

.text-accent {
  color: var(--accent-primary);
}

.plaque__screw {
  position: absolute;
  top: 0.65rem;
  width: 6px;
  height: 6px;
  border-radius: 9999px;
  background: radial-gradient(circle at 35% 35%, var(--accent-secondary), var(--accent-primary));
}

.plaque__screw--left {
  left: 0.65rem;
}

.plaque__screw--right {
  right: 0.65rem;
}
</style>
