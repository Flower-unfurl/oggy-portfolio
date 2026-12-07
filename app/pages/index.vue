<script setup lang="ts">
const { t, locale } = useI18n()
const { setAtmosphere } = useAtmosphere()
const { openFloorplan } = useMuseumNav()
const { openDrawer } = useCuratorialDrawer()

useHead({ title: '' })

const slides = computed(() => [
  { id: 'hero', label: t('slides.portrait.hero') },
  { id: 'duality', label: t('slides.portrait.duality') },
  { id: 'skills', label: t('slides.portrait.skills') },
  { id: 'chapters', label: t('slides.portrait.chapters') },
])

const { data: verses } = await useAsyncData('home-verses', () =>
  queryCollection('verses').order('order', 'ASC').all(),
)

const { data: about } = await useAsyncData(
  () => `home-about-${locale.value}`,
  () => queryCollection(localeCollection('about', locale.value)).first(),
)

const featuredVerse = computed(() => (verses.value ?? [])[0])

const CHAPTER_PREVIEWS = [
  { numeral: 'I', vi: 'Khúc dạo đầu', en: 'Prelude' },
  { numeral: 'II', vi: 'Chân dung', en: 'Self-portrait' },
  { numeral: 'III', vi: 'Dưới mặt hồ', en: 'Beneath the Water' },
  { numeral: 'IV', vi: 'Hai nửa', en: 'Logic & Longing' },
  { numeral: 'V', vi: 'Bộ lông công', en: 'Plumage' },
  { numeral: 'VI', vi: 'Chân trời', en: 'The Horizon' },
] as const

function openFullStory() {
  if (!about.value) return
  openDrawer({
    kind: 'story',
    title: t('drawer.storyTitle'),
    subtitle: `I · ${t('rooms.portrait.name')}`,
    item: about.value as unknown as Record<string, unknown>,
  })
}

onMounted(() => {
  setAtmosphere('gallery')
})
</script>

<template>
  <ExhibitionStage :slides="slides">
    <!-- SLIDE 1: TIỀN SẢNH HERO — KHUNG BAROQUE 1 DUY NHẤT + PARTICLE CANVAS -->
    <template #slide-1>
      <div class="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
        <div>
          <p class="label-mono text-accent">
            I · {{ t('vestibule.eyebrow') }}
          </p>

          <h1 class="mask-reveal mt-4 font-display text-4xl leading-[1.03] text-primary sm:text-6xl xl:text-7xl">
            {{ SITE.name }}
          </h1>

          <Signature
            animated
            class="mt-1 -ml-3 max-w-[260px] sm:max-w-xs"
          />

          <p class="mt-1 max-w-xl font-verse text-xl leading-snug text-body italic sm:text-2xl">
            {{ t('vestibule.headlineRole') }}
          </p>

          <p class="mt-3 font-mono text-xs tracking-[0.2em] text-muted uppercase">
            {{ SITE.role }} · {{ SITE.focus }}
          </p>

          <blockquote
            lang="en"
            class="mt-5 border-l border-accent pl-4 font-verse text-lg text-primary italic"
          >
            {{ SITE.motto.en }}
            <span
              lang="vi"
              class="mt-0.5 block text-base text-muted"
            >{{ SITE.motto.vi }}</span>
          </blockquote>

          <div class="mt-6 flex flex-wrap items-center gap-3">
            <NuxtLinkLocale
              to="/stage"
              class="museum-btn-primary group label-mono"
            >
              <span>{{ t('vestibule.enter') }}</span>
              <span
                class="transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              >→</span>
            </NuxtLinkLocale>

            <button
              type="button"
              class="vintage-btn label-mono"
              @click="openFloorplan"
            >
              <Icon
                name="ph:compass-light"
                class="size-4"
                aria-hidden="true"
              />
              <span>{{ t('vestibule.openFloorplan') }}</span>
            </button>
          </div>
        </div>

        <!-- Khung Baroque 1.webp: SỬ DỤNG DUY NHẤT 1 LẦN TRÊN TOÀN BỘ WEBSITE -->
        <div class="mx-auto w-full max-w-[290px] sm:max-w-[350px] lg:ml-auto lg:max-w-[385px]">
          <EngravingFrame variant="baroque">
            <ParticleCanvas
              :src="PAINTINGS['white-peacock'].src"
              :alt="t('vestibule.paintingAlt')"
              :aspect="0.72"
              mode="load"
            />
          </EngravingFrame>
        </div>
      </div>
    </template>

    <!-- SLIDE 2: ẨN DỤ THIÊN NGA & CHIM CÔNG -->
    <template #slide-2>
      <div class="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        <div>
          <p class="label-mono text-accent">
            I · 02 / 04 · {{ t('vestibule.salonEyebrow') }}
          </p>
          <h2 class="mask-reveal mt-3 font-display text-3xl leading-tight text-primary sm:text-4xl md:text-5xl">
            {{ t('vestibule.salonTitle') }}
          </h2>
          <p class="mt-4 max-w-lg font-verse text-xl leading-relaxed text-muted italic">
            {{ t('vestibule.hint') }}
          </p>

          <div class="hairline-draw mt-7 h-px w-full bg-token" />

          <div class="mt-7 grid gap-6 sm:grid-cols-2">
            <div>
              <p class="font-mono text-xs tracking-[0.18em] text-accent uppercase">
                01 · Swan → III. Systems
              </p>
              <h3 class="mt-2 font-display text-2xl text-primary">
                {{ t('vestibule.swanTitle') }}
              </h3>
              <p class="mt-2 text-sm leading-relaxed text-body">
                {{ t('vestibule.swanDesc') }}
              </p>
            </div>

            <div>
              <p class="font-mono text-xs tracking-[0.18em] text-accent uppercase">
                02 · Peacock → II. My Stage
              </p>
              <h3 class="mt-2 font-display text-2xl text-primary">
                {{ t('vestibule.peacockTitle') }}
              </h3>
              <p class="mt-2 text-sm leading-relaxed text-body">
                {{ t('vestibule.peacockDesc') }}
              </p>
            </div>
          </div>
        </div>

        <EngravingFrame
          v-if="featuredVerse"
          variant="floral"
          class="salon-spread p-7 sm:p-10"
        >
          <OrnamentDivider
            :motif="featuredVerse.motif"
            class="mb-6"
          />
          <VerseCard
            :verse="featuredVerse"
            variant="salon"
          />
        </EngravingFrame>
      </div>
    </template>

    <!-- SLIDE 3: HỒ SƠ TUYỂN DỤNG & MA TRẬN KỸ NĂNG DEVOPS/WEB -->
    <template #slide-3>
      <div class="space-y-6">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <dl class="grid grid-cols-3 gap-6 sm:gap-10">
            <div>
              <dt class="label-mono text-muted">
                {{ t('portrait.summaryRole') }}
              </dt>
              <dd class="mt-1 font-display text-lg text-primary sm:text-xl">
                {{ t('portrait.summaryRoleValue') }}
              </dd>
            </div>
            <div>
              <dt class="label-mono text-muted">
                {{ t('portrait.summaryExp') }}
              </dt>
              <dd class="mt-1 font-display text-lg text-primary sm:text-xl">
                {{ t('portrait.summaryExpValue') }}
              </dd>
            </div>
            <div>
              <dt class="label-mono text-muted">
                {{ t('portrait.summaryValues') }}
              </dt>
              <dd class="mt-1 font-display text-lg text-accent sm:text-xl">
                {{ t('portrait.summaryValuesValue') }}
              </dd>
            </div>
          </dl>

          <div class="flex flex-wrap gap-3">
            <a
              :href="SITE.cv.vi"
              download
              class="museum-btn-primary label-mono"
            >
              <Icon
                name="ph:file-arrow-down-light"
                class="size-4"
                aria-hidden="true"
              />
              <span>CV VI</span>
            </a>
            <a
              :href="SITE.cv.en"
              download
              class="vintage-btn label-mono"
            >
              <span>CV EN</span>
            </a>
          </div>
        </div>

        <TechStackShowcase />
      </div>
    </template>

    <!-- SLIDE 4: KHUNG CHÂN DUNG MẪU & MỤC LỤC 7 CHƯƠNG TỰ SỰ (MỞ DRAWER) -->
    <template #slide-4>
      <div class="grid items-center gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:gap-14">
        <div class="mx-auto w-full max-w-[290px] sm:max-w-[330px]">
          <EngravingFrame
            variant="rose"
            aspect="4 / 5"
          >
            <MediaSpecimenSlot
              kind="portrait"
              :src="SAMPLE_MEDIA_SLOTS.portraitSelf?.src"
              :label="SITE.name"
              slot-id="portrait-page-self"
              aspect="4 / 5"
            />
          </EngravingFrame>
        </div>

        <div>
          <p class="label-mono text-accent">
            I · 04 / 04 · {{ t('portrait.specimenTitle') }}
          </p>
          <h2 class="mask-reveal mt-2 font-display text-3xl text-primary sm:text-4xl">
            {{ t('portrait.storyHeading') }}
          </h2>
          <p class="mt-3 max-w-xl font-verse text-xl text-body italic">
            {{ t('portrait.storyLead') }}
          </p>

          <ol class="mt-6 grid gap-3 sm:grid-cols-2">
            <li
              v-for="ch in CHAPTER_PREVIEWS"
              :key="ch.numeral"
            >
              <button
                type="button"
                class="chapter-card flex w-full items-baseline justify-between gap-3 px-4 py-3 text-left"
                @click="openFullStory"
              >
                <span class="font-display text-xl text-accent">{{ ch.numeral }}</span>
                <span class="flex-1">
                  <span class="block font-display text-base text-primary">{{ locale === 'en' ? ch.en : ch.vi }}</span>
                  <span class="block font-mono text-[0.62rem] tracking-[0.16em] text-muted uppercase">{{ locale === 'en' ? ch.vi : ch.en }}</span>
                </span>
                <span
                  class="text-accent"
                  aria-hidden="true"
                >→</span>
              </button>
            </li>
          </ol>

          <div class="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              class="museum-btn-primary label-mono"
              @click="openFullStory"
            >
              <Icon
                name="ph:book-open-text-light"
                class="size-4"
                aria-hidden="true"
              />
              <span>{{ t('portrait.openStory') }}</span>
            </button>
          </div>
        </div>
      </div>
    </template>
  </ExhibitionStage>
</template>

<style scoped>
.bg-token {
  background-color: var(--surface-border);
}

.border-accent {
  border-color: var(--accent-primary);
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

.salon-spread {
  border: 1px solid var(--surface-border);
  background-color: var(--surface-elevated);
}

.chapter-card {
  border: 1px solid var(--surface-border);
  background-color: var(--surface-elevated);
  transition:
    transform 160ms var(--ease-ui),
    border-color 160ms var(--ease-ui);
}

.chapter-card:hover {
  transform: translateY(-2px);
  border-color: var(--accent-primary);
}
</style>
