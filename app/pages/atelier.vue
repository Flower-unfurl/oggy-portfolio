<script setup lang="ts">
import type { EngravingVariant, FrameVariant, Motif } from '~/types/museum'

const { t } = useI18n()
const { atmosphere, toggleAtmosphere } = useAtmosphere()
const { clearStage } = useExhibitionStage()

const FONTS = [
  { token: 'display', name: 'Playfair Display', className: 'font-display text-4xl' },
  { token: 'body', name: 'Lora', className: 'font-body text-lg' },
  { token: 'verse', name: 'Cormorant Garamond', className: 'font-verse text-3xl italic' },
  { token: 'script', name: 'Pinyon Script', className: 'font-script text-5xl' },
  { token: 'mono', name: 'JetBrains Mono', className: 'font-mono text-base' },
] as const

const COLORS = [
  'obsidian', 'abyss', 'slate-gallery', 'slate-elevated', 'slate-border',
  'ivory', 'alabaster', 'pewter', 'mist',
  'brass', 'gilt-light', 'gilt', 'gilt-deep',
  'cyan-trace', 'emerald-live', 'blueprint', 'blueprint-line',
] as const

const FRAMES: readonly FrameVariant[] = ['ornate', 'simple', 'oval']
const REUSABLE_ENGRAVINGS: readonly EngravingVariant[] = ['dragon', 'vine', 'floral', 'rose', 'seraph']
const MOTIFS: readonly (Motif | 'plain')[] = ['plain', 'swan', 'peacock']

const { data: sampleVerse } = await useAsyncData('atelier-verse', () =>
  queryCollection('verses').order('order', 'ASC').first(),
)

useHead({ title: () => t('atelier.title') })
useSeoMeta({ robots: 'noindex, nofollow' })

onMounted(() => {
  clearStage()
})
</script>

<template>
  <div class="mx-auto max-w-6xl px-6 pt-36 pb-24">
    <div class="flex flex-wrap items-end justify-between gap-6 border-b border-token pb-8">
      <div>
        <h1 class="font-display text-5xl text-primary">
          {{ t('atelier.title') }}
        </h1>
        <p class="mt-3 font-verse text-2xl text-muted italic">
          {{ t('atelier.intro') }}
        </p>
      </div>

      <button
        type="button"
        class="vintage-btn label-mono"
        @click="toggleAtmosphere"
      >
        <Icon
          name="ph:sun-horizon-light"
          class="size-4"
          aria-hidden="true"
        />
        <span>{{ atmosphere === 'sanctum' ? t('atmosphere.dark') : t('atmosphere.light') }}</span>
      </button>
    </div>

    <section class="mt-16">
      <h2 class="label-mono text-accent">
        {{ t('atelier.fonts') }}
      </h2>
      <ul class="mt-8 grid gap-10">
        <li
          v-for="font in FONTS"
          :key="font.token"
          class="border-b border-token pb-8"
        >
          <p class="font-mono text-xs text-muted">
            font-{{ font.token }} · {{ font.name }}
          </p>
          <p
            class="mt-3 text-body"
            :class="font.className"
          >
            {{ t('atelier.specimen') }}
          </p>
        </li>
      </ul>
    </section>

    <section class="mt-20">
      <h2 class="label-mono text-accent">
        {{ t('atelier.colors') }}
      </h2>
      <ul class="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-5">
        <li
          v-for="color in COLORS"
          :key="color"
        >
          <div
            class="h-20 border border-token"
            :style="{ backgroundColor: `var(--color-${color})` }"
          />
          <p class="mt-2 font-mono text-xs text-muted">
            {{ color }}
          </p>
        </li>
      </ul>
    </section>

    <section class="mt-20">
      <h2 class="label-mono text-accent">
        {{ t('atelier.components') }}
      </h2>
      <p class="mt-3 text-sm text-muted">
        {{ t('atelier.singleUseNote') }}
      </p>

      <div class="mt-10 grid gap-12 md:grid-cols-3">
        <div
          v-for="variant in REUSABLE_ENGRAVINGS"
          :key="variant"
        >
          <EngravingFrame
            :variant="variant"
            aspect="4 / 5"
          >
            <div class="grid size-full place-items-center border border-token bg-elevated p-8 font-mono text-xs text-muted">
              engraving: {{ variant }}
            </div>
          </EngravingFrame>
        </div>
      </div>

      <div class="mt-16 grid gap-16 md:grid-cols-3">
        <div
          v-for="variant in FRAMES"
          :key="variant"
        >
          <GildedFrame
            :variant="variant"
            aspect="4 / 5"
          >
            <div class="grid size-full place-items-center font-mono text-xs text-muted">
              {{ variant }}
            </div>
          </GildedFrame>
        </div>
      </div>

      <div class="mt-16 grid gap-10">
        <OrnamentDivider
          v-for="motif in MOTIFS"
          :key="motif"
          :motif="motif"
        />
      </div>

      <div class="mt-16 grid items-start gap-12 md:grid-cols-2">
        <MuseumPlaque
          title="Cartera"
          :year="2026"
          :medium="['Nuxt', 'TypeScript', 'Tailwind CSS', 'Vercel']"
          role="Designer · Developer"
          dimensions="5 wings · 2 languages"
        />
        <MediaSpecimenSlot
          kind="portrait"
          label="Portrait Specimen"
          slot-id="atelier-specimen"
          aspect="4 / 3"
        />
      </div>

      <div class="mt-16 grid gap-12 md:grid-cols-2">
        <Signature animated />
        <Motto />
      </div>

      <VerseCard
        v-if="sampleVerse"
        class="mt-16"
        :verse="sampleVerse"
        variant="interlude"
      />
    </section>
  </div>
</template>

<style scoped>
.border-token {
  border-color: var(--surface-border);
}

.bg-elevated {
  background-color: var(--surface-elevated);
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
</style>
