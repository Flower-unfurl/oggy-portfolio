<script setup lang="ts">
const { t, locale } = useI18n()
const { setAtmosphere } = useAtmosphere()
const { openDrawer } = useCuratorialDrawer()

const { data: letters } = await useAsyncData(
  () => `archive-journal-${locale.value}`,
  () => queryCollection(localeCollection('journal', locale.value)).order('date', 'DESC').all(),
)

const dateFormat = computed(() => new Intl.DateTimeFormat(locale.value, { dateStyle: 'long' }))

const slides = computed(() => [
  { id: 'notes', label: t('slides.archive.notes') },
  { id: 'contact', label: t('slides.archive.contact') },
  { id: 'oracle', label: t('slides.archive.oracle') },
])

function openNote(letter: Record<string, unknown>) {
  openDrawer({
    kind: 'note',
    title: String(letter.title ?? ''),
    subtitle: t('journal.readingRoom'),
    permalink: typeof letter.path === 'string' ? letter.path : undefined,
    item: letter,
  })
}

useHead({ title: () => t('rooms.archive.name') })

onMounted(() => {
  setAtmosphere('gallery')
})
</script>

<template>
  <ExhibitionStage :slides="slides">
    <!-- SLIDE 1: GHI CHÉP KỸ THUẬT (MỞ DRAWER ĐỌC BÀI) -->
    <template #slide-1>
      <div>
        <div class="flex flex-wrap items-end justify-between gap-4 border-b border-token pb-6">
          <div>
            <WingEyebrow room="archive" />
            <h1 class="mask-reveal mt-2 font-display text-4xl text-primary sm:text-5xl">
              {{ t('slides.archive.notes') }}
            </h1>
          </div>
          <p class="max-w-md font-verse text-xl text-muted italic">
            {{ t('journal.intro') }}
          </p>
        </div>

        <p
          v-if="!letters?.length"
          class="mt-12 text-center font-verse text-2xl text-muted italic"
        >
          {{ t('journal.empty') }}
        </p>

        <div
          v-else
          class="mt-6 divide-y border-b border-token divide-token"
        >
          <article
            v-for="letter in letters"
            :key="letter.path"
            class="grid gap-5 py-7 md:grid-cols-[12rem_1fr_auto] md:items-center md:gap-10"
          >
            <time
              :datetime="new Date(letter.date).toISOString()"
              class="block font-mono text-xs tracking-[0.14em] text-muted uppercase"
            >
              {{ dateFormat.format(new Date(letter.date)) }}
            </time>

            <div>
              <h2 class="font-display text-2xl text-primary sm:text-3xl">
                <button
                  type="button"
                  class="text-left transition-colors hover:text-accent"
                  @click="openNote(letter as unknown as Record<string, unknown>)"
                >
                  {{ letter.title }}
                </button>
              </h2>
              <p class="mt-2 max-w-2xl font-verse text-lg text-body italic">
                {{ letter.description }}
              </p>
            </div>

            <div>
              <button
                type="button"
                class="vintage-btn group label-mono"
                @click="openNote(letter as unknown as Record<string, unknown>)"
              >
                <span>{{ t('journal.read') }}</span>
                <span
                  class="transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                >→</span>
              </button>
            </div>
          </article>
        </div>
      </div>
    </template>

    <!-- SLIDE 2: THƯ NGỎ (LIÊN HỆ & CV) & PARTICLE SWAN HANDS -->
    <template #slide-2>
      <div class="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
        <ContactLetter />

        <div class="mx-auto w-full max-w-[300px] sm:max-w-[345px]">
          <!-- Khung Gothic 2.webp: SỬ DỤNG DUY NHẤT 1 LẦN TRÊN TOÀN BỘ WEBSITE -->
          <EngravingFrame variant="gothic">
            <ParticleCanvas
              :src="PAINTINGS['swan-hands'].src"
              :alt="t('correspondence.paintingAlt')"
              :aspect="0.68"
              mode="load"
            />
          </EngravingFrame>
        </div>
      </div>
    </template>

    <!-- SLIDE 3: PHÒNG CHIÊM NGHIỆM — TRÒ CHƠI LẬT 4 KHUNG TRANH -->
    <template #slide-3>
      <PaintingOracleGame />
    </template>
  </ExhibitionStage>
</template>

<style scoped>
.border-token,
.divide-token > :not(:first-child) {
  border-color: var(--surface-border);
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
