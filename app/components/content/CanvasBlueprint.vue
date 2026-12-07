<!--
  Hai mặt của một tác phẩm: Câu chuyện (Mặt tranh) & Kiến trúc (Bản vẽ).
  Chuyển đổi theo Phương án 1 — Architectural Blueprint Wipe (quét vệt sáng mảnh + clip-path trái/phải).
  Dùng trong Markdown:
  ::canvas-blueprint
  #canvas ...
  #blueprint ...
  ::
-->
<script setup lang="ts">
type Side = 'canvas' | 'blueprint'

const { t } = useI18n()
const { setAtmosphere } = useAtmosphere()
const side = ref<Side>('canvas')
const sweepDir = ref<'to-blueprint' | 'to-canvas' | null>(null)
const sweepKey = ref(0)
let sweepTimer: ReturnType<typeof setTimeout> | undefined

const SIDES = [
  { key: 'canvas', numeral: '01', labelKey: 'gallery.canvas', hintKey: 'gallery.flipToCanvas' },
  { key: 'blueprint', numeral: '02', labelKey: 'gallery.blueprint', hintKey: 'gallery.flipToBlueprint' },
] as const satisfies readonly { key: Side, numeral: string, labelKey: string, hintKey: string }[]

const transitionName = computed(() => (side.value === 'blueprint' ? 'blueprint-wipe' : 'canvas-wipe'))

function selectSide(next: Side, event?: MouseEvent) {
  if (event && event.detail > 0) {
    (event.currentTarget as HTMLElement | null)?.blur()
  }
  if (side.value === next) return

  side.value = next
  setAtmosphere(next === 'blueprint' ? 'sanctum' : 'gallery')

  if (!prefersReducedMotion()) {
    sweepDir.value = next === 'blueprint' ? 'to-blueprint' : 'to-canvas'
    sweepKey.value += 1
    if (sweepTimer) clearTimeout(sweepTimer)
    sweepTimer = setTimeout(() => {
      sweepDir.value = null
    }, 680)
  }
}

onBeforeUnmount(() => {
  if (sweepTimer) clearTimeout(sweepTimer)
})
</script>

<template>
  <section class="codex-stage mx-auto max-w-4xl px-6 pt-4 pb-8 sm:px-8">
    <!-- Thanh chuyển đổi hai mặt dùng phiến kính khói + 4 dấu góc đồng thau (Phương án A) -->
    <div class="codex-bar sticky top-20 z-20 flex justify-center py-3">
      <div
        class="codex-switch museum-slate relative inline-grid grid-cols-2 p-1"
        role="tablist"
        :aria-label="`${t('gallery.canvas')} / ${t('gallery.blueprint')}`"
      >
        <span
          class="codex-switch__thumb pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-0.25rem)]"
          :class="{ 'codex-switch__thumb--right': side === 'blueprint' }"
          aria-hidden="true"
        />

        <button
          v-for="option in SIDES"
          :key="option.key"
          type="button"
          role="tab"
          class="codex-tab relative z-10 flex items-center justify-center gap-2 px-4 py-2.5 sm:px-6"
          :class="{ 'codex-tab--active': side === option.key }"
          :aria-selected="side === option.key"
          :title="t(option.hintKey)"
          @click="selectSide(option.key, $event)"
        >
          <span class="codex-tab__num">{{ option.numeral }}</span>
          <span class="whitespace-nowrap">{{ t(option.labelKey) }}</span>
        </button>
      </div>
    </div>

    <!-- Vùng nội dung mở, không nhốt trong hộp chữ nhật thô cứng -->
    <div class="codex-viewport relative mt-8 overflow-x-clip">
      <!-- Tia sáng vén màn (Architectural Blueprint Wipe) quét nhẹ theo chiều chuyển tab -->
      <div
        v-if="sweepDir"
        :key="sweepKey"
        class="codex-scan-beam pointer-events-none absolute inset-y-0 z-20 w-24"
        :class="sweepDir === 'to-blueprint' ? 'codex-scan-beam--ltr' : 'codex-scan-beam--rtl'"
        aria-hidden="true"
      />

      <Transition
        :name="transitionName"
        mode="out-in"
      >
        <div
          v-if="side === 'canvas'"
          key="canvas"
          role="tabpanel"
          class="codex-surface codex-surface--canvas"
        >
          <div class="prose-museum gallery-article-prose">
            <slot name="canvas" />
          </div>
        </div>

        <div
          v-else
          key="blueprint"
          role="tabpanel"
          class="codex-surface codex-surface--blueprint relative"
        >
          <!-- Lưới chấm tọa độ siêu mảnh phai dần ra rìa -->
          <div
            class="codex-dot-field pointer-events-none absolute -inset-x-4 -inset-y-6 -z-10 sm:-inset-x-8"
            aria-hidden="true"
          />

          <div class="mb-8 flex items-center gap-4 pb-4">
            <span class="font-mono text-[0.7rem] tracking-[0.26em] text-accent uppercase">
              02 / 02 · {{ t('gallery.blueprint') }}
            </span>
            <span
              class="museum-hairline flex-1"
              aria-hidden="true"
            />
          </div>

          <div class="prose-museum gallery-article-prose prose-blueprint">
            <slot name="blueprint" />
          </div>
        </div>
      </Transition>
    </div>
  </section>
</template>

<style scoped>
.codex-bar {
  background: linear-gradient(
    180deg,
    color-mix(in oklab, var(--surface-bg) 78%, transparent) 0%,
    color-mix(in oklab, var(--surface-bg) 42%, transparent) 72%,
    transparent 100%
  );
}

.codex-switch__thumb {
  border: 1px solid color-mix(in oklab, var(--accent-primary) 48%, transparent);
  background: linear-gradient(
    180deg,
    color-mix(in oklab, var(--accent-primary) 15%, transparent) 0%,
    color-mix(in oklab, var(--accent-primary) 5%, transparent) 100%
  );
  transition: transform 440ms var(--ease-museum);
}

.codex-switch__thumb--right {
  transform: translateX(100%);
}

.codex-tab {
  min-height: 2.5rem;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--text-muted);
  outline: none;
  transition: color 220ms var(--ease-ui);
}

.codex-tab:hover {
  color: var(--text-primary);
}

.codex-tab:focus-visible {
  color: var(--accent-primary);
}

.codex-tab--active {
  color: var(--accent-primary);
}

.codex-tab__num {
  font-size: 0.62rem;
  opacity: 0.65;
}

/* Tia sáng quét ngang theo chiều vén màn (Architectural Blueprint Wipe) */
.codex-scan-beam {
  opacity: 0;
  will-change: transform, opacity;
}

.codex-scan-beam--ltr {
  left: 0;
  background: linear-gradient(
    90deg,
    transparent 0%,
    color-mix(in oklab, var(--accent-tech) 16%, transparent) 42%,
    color-mix(in oklab, var(--accent-primary) 34%, transparent) 78%,
    transparent 100%
  );
  animation: beam-ltr 640ms var(--ease-museum) forwards;
}

.codex-scan-beam--rtl {
  right: 0;
  background: linear-gradient(
    270deg,
    transparent 0%,
    color-mix(in oklab, var(--accent-primary) 18%, transparent) 42%,
    color-mix(in oklab, var(--accent-secondary) 30%, transparent) 78%,
    transparent 100%
  );
  animation: beam-rtl 640ms var(--ease-museum) forwards;
}

@keyframes beam-ltr {
  0% {
    opacity: 0;
    transform: translateX(-100%);
  }
  20% {
    opacity: 0.85;
  }
  80% {
    opacity: 0.55;
  }
  100% {
    opacity: 0;
    transform: translateX(920%);
  }
}

@keyframes beam-rtl {
  0% {
    opacity: 0;
    transform: translateX(100%);
  }
  20% {
    opacity: 0.85;
  }
  80% {
    opacity: 0.55;
  }
  100% {
    opacity: 0;
    transform: translateX(-920%);
  }
}

.codex-dot-field {
  background-image: radial-gradient(
    circle,
    color-mix(in oklab, var(--accent-tech) 26%, transparent) 1px,
    transparent 1px
  );
  background-size: 26px 26px;
  opacity: 0.52;
  mask-image: radial-gradient(ellipse 85% 85% at 50% 42%, #000 35%, transparent 100%);
  -webkit-mask-image: radial-gradient(ellipse 85% 85% at 50% 42%, #000 35%, transparent 100%);
  animation: dot-field-unveil 520ms var(--ease-museum) both;
}

@keyframes dot-field-unveil {
  from {
    opacity: 0;
    transform: scale(0.96);
  }
  to {
    opacity: 0.52;
    transform: scale(1);
  }
}

.text-accent {
  color: var(--accent-primary);
}

/* Chuyển Mặt tranh -> Bản vẽ: vén màn từ trái sang phải */
.blueprint-wipe-leave-active,
.canvas-wipe-leave-active {
  transition:
    opacity 220ms var(--ease-museum),
    filter 220ms var(--ease-museum),
    transform 240ms var(--ease-museum);
}

.blueprint-wipe-enter-active,
.canvas-wipe-enter-active {
  transition:
    opacity 460ms var(--ease-museum),
    clip-path 520ms var(--ease-museum),
    filter 420ms var(--ease-museum),
    transform 460ms var(--ease-museum);
}

.blueprint-wipe-leave-to {
  opacity: 0;
  filter: blur(3px);
  transform: translateX(-10px);
}

.blueprint-wipe-enter-from {
  opacity: 0;
  clip-path: inset(0 100% 0 0);
  filter: blur(2px);
  transform: translateX(12px);
}

.blueprint-wipe-enter-to,
.canvas-wipe-enter-to {
  opacity: 1;
  clip-path: inset(0 0 0 0);
  filter: blur(0);
  transform: translateX(0);
}

/* Chuyển Bản vẽ -> Mặt tranh: vén màn ngược từ phải sang trái */
.canvas-wipe-leave-to {
  opacity: 0;
  filter: blur(3px);
  transform: translateX(10px);
}

.canvas-wipe-enter-from {
  opacity: 0;
  clip-path: inset(0 0 0 100%);
  filter: blur(2px);
  transform: translateX(-12px);
}

@media (prefers-reduced-motion: reduce) {
  .codex-switch__thumb,
  .blueprint-wipe-enter-active,
  .blueprint-wipe-leave-active,
  .canvas-wipe-enter-active,
  .canvas-wipe-leave-active {
    transition: opacity 150ms ease;
  }

  .codex-scan-beam {
    display: none;
  }

  .codex-dot-field {
    animation: none;
  }

  .blueprint-wipe-enter-from,
  .blueprint-wipe-leave-to,
  .canvas-wipe-enter-from,
  .canvas-wipe-leave-to {
    clip-path: none;
    filter: none;
    transform: none;
  }
}
</style>
