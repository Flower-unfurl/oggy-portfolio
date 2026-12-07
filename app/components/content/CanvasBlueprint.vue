<!--
  Hai mặt của một tác phẩm: Câu chuyện & Bản vẽ kỹ thuật. Dùng trong Markdown:
  ::canvas-blueprint
  #canvas ...
  #blueprint ...
  ::
-->
<script setup lang="ts">
type Side = 'canvas' | 'blueprint'

const { t } = useI18n()
const side = ref<Side>('canvas')

const SIDES = [
  { key: 'canvas', labelKey: 'gallery.canvas', hintKey: 'gallery.flipToCanvas' },
  { key: 'blueprint', labelKey: 'gallery.blueprint', hintKey: 'gallery.flipToBlueprint' },
] as const satisfies readonly { key: Side, labelKey: string, hintKey: string }[]
</script>

<template>
  <section class="mx-auto max-w-5xl px-6 py-14">
    <div
      class="flex flex-wrap justify-center gap-3"
      role="group"
      :aria-label="`${t('gallery.canvas')} / ${t('gallery.blueprint')}`"
    >
      <button
        v-for="option in SIDES"
        :key="option.key"
        type="button"
        class="toggle"
        :class="{ 'toggle--active': side === option.key }"
        :aria-pressed="side === option.key"
        :title="t(option.hintKey)"
        @click="side = option.key"
      >
        {{ t(option.labelKey) }}
      </button>
    </div>

    <div class="relative mt-10">
      <Transition
        name="turn"
        mode="out-in"
      >
        <div
          v-if="side === 'canvas'"
          key="canvas"
          class="sheet sheet--canvas"
        >
          <div class="prose-museum mx-auto">
            <slot name="canvas" />
          </div>
        </div>

        <div
          v-else
          key="blueprint"
          class="sheet sheet--blueprint"
        >
          <p class="mb-8 font-mono text-xs tracking-[0.28em] text-blueprint-line uppercase">
            {{ t('gallery.blueprint') }} · 02 / 02
          </p>
          <div class="prose-museum prose-blueprint mx-auto">
            <slot name="blueprint" />
          </div>
        </div>
      </Transition>
    </div>
  </section>
</template>

<style scoped>
.toggle {
  min-height: 2.75rem;
  border: 1px solid var(--surface-border);
  padding: 0.55rem 1.4rem;
  font-family: var(--font-mono);
  font-size: 0.74rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--text-muted);
  transition:
    color 150ms var(--ease-ui),
    border-color 150ms var(--ease-ui),
    background-color 150ms var(--ease-ui);
}

.toggle:hover {
  color: var(--text-primary);
  border-color: var(--accent-primary);
}

.toggle--active {
  border-color: var(--accent-primary);
  background-color: var(--accent-soft);
  color: var(--accent-primary);
}

.sheet {
  padding: clamp(1.5rem, 5vw, 3.5rem);
}

.sheet--canvas {
  border: 1px solid var(--surface-border);
  background-color: var(--surface-elevated);
}

.sheet--blueprint {
  position: relative;
  border: 1px solid color-mix(in oklab, var(--color-blueprint-line) 45%, transparent);
  background-color: var(--color-blueprint);
  background-image:
    linear-gradient(color-mix(in oklab, var(--color-blueprint-line) 10%, transparent) 1px, transparent 1px),
    linear-gradient(90deg, color-mix(in oklab, var(--color-blueprint-line) 10%, transparent) 1px, transparent 1px);
  background-size: 24px 24px;
}

.turn-enter-active,
.turn-leave-active {
  transition:
    opacity 0.4s var(--ease-museum),
    transform 0.4s var(--ease-museum);
}

.turn-enter-from {
  opacity: 0;
  transform: perspective(1200px) rotateY(-6deg);
}

.turn-leave-to {
  opacity: 0;
  transform: perspective(1200px) rotateY(6deg);
}

@media (prefers-reduced-motion: reduce) {
  .turn-enter-from,
  .turn-leave-to {
    transform: none;
  }
}
</style>
