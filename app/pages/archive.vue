<script setup lang="ts">
const { t, locale } = useI18n()
const { setAtmosphere } = useAtmosphere()
const { openDrawer } = useCuratorialDrawer()
const { goTo } = useExhibitionStage()
const copied = ref(false)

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

const CV_LINKS = [
  { locale: 'vi', href: SITE.cv.vi, labelKey: 'correspondence.cvVi' },
  { locale: 'en', href: SITE.cv.en, labelKey: 'correspondence.cvEn' },
] as const

function openNote(letter: Record<string, unknown>) {
  openDrawer({
    kind: 'note',
    title: String(letter.title ?? ''),
    subtitle: t('journal.readingRoom'),
    permalink: typeof letter.path === 'string' ? letter.path : undefined,
    item: letter,
  })
}

async function copyAddress() {
  if (!import.meta.client) return
  try {
    await navigator.clipboard.writeText(SITE.email)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 1800)
  }
  catch {
    window.location.href = `mailto:${SITE.email}`
  }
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
            <p class="label-mono text-accent">
              IV · 01 / 03 · {{ t('rooms.archive.alt') }}
            </p>
            <h1 class="mask-reveal mt-2 font-display text-4xl text-primary sm:text-5xl">
              {{ t('rooms.archive.name') }}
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
            v-for="(letter, idx) in letters"
            :key="letter.path"
            class="grid gap-5 py-7 md:grid-cols-[12rem_1fr_auto] md:items-center md:gap-10"
          >
            <div>
              <span class="font-mono text-xs text-accent">{{ toRoman(idx + 1) }}</span>
              <time
                :datetime="new Date(letter.date).toISOString()"
                class="mt-1 block font-mono text-xs tracking-[0.14em] text-muted uppercase"
              >
                {{ dateFormat.format(new Date(letter.date)) }}
              </time>
            </div>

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

        <div class="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            class="museum-btn-primary label-mono"
            @click="goTo(1)"
          >
            <span>02 · {{ t('slides.archive.contact') }}</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </template>

    <!-- SLIDE 2: LIÊN HỆ, CV & PARTICLE SWAN HANDS -->
    <template #slide-2>
      <div class="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
        <div class="space-y-6">
          <EngravingFrame
            variant="rose"
            mount
            bleed
          >
            <div class="museum-slate p-6 sm:p-8">
              <p class="label-mono text-accent">
                IV · 02 / 03
              </p>
              <p class="mt-3 font-verse text-2xl text-primary italic">
                {{ t('correspondence.salutation') }}
              </p>
              <p class="mt-3 text-sm leading-relaxed text-body sm:text-base">
                {{ t('correspondence.letter') }}
              </p>
              <p class="mt-4 font-verse text-2xl text-accent italic">
                {{ t('correspondence.signoff') }} {{ SITE.name }}
              </p>

              <div class="mt-6 flex flex-wrap gap-3">
                <a
                  :href="`mailto:${SITE.email}`"
                  class="museum-btn-primary label-mono w-full justify-center sm:w-auto"
                >
                  <Icon
                    name="ph:envelope-simple-light"
                    class="size-4"
                    aria-hidden="true"
                  />
                  <span>{{ t('correspondence.write') }}</span>
                </a>

                <button
                  type="button"
                  class="vintage-btn label-mono w-full justify-center sm:w-auto"
                  @click="copyAddress"
                >
                  <Icon
                    :name="copied ? 'ph:check-light' : 'ph:copy-light'"
                    class="size-4"
                    aria-hidden="true"
                  />
                  <span>{{ copied ? t('correspondence.copiedEmail') : t('correspondence.copyEmail') }}</span>
                </button>
              </div>
            </div>
          </EngravingFrame>

          <div class="grid gap-6 border-t border-token pt-5 sm:grid-cols-2">
            <div>
              <h3 class="label-mono text-accent">
                {{ t('correspondence.cv') }}
              </h3>
              <ul class="mt-3 grid gap-2.5 text-sm">
                <li
                  v-for="cv in CV_LINKS"
                  :key="cv.locale"
                >
                  <a
                    :href="cv.href"
                    download
                    class="museum-link text-body hover:text-primary"
                  >
                    <Icon
                      name="ph:file-arrow-down-light"
                      class="size-4 text-accent"
                      aria-hidden="true"
                    />
                    <span>{{ t(cv.labelKey) }}</span>
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 class="label-mono text-accent">
                {{ t('correspondence.elsewhere') }}
              </h3>
              <ul class="mt-3 grid gap-2.5 text-sm">
                <li
                  v-for="social in SITE.socials"
                  :key="social.key"
                >
                  <a
                    :href="social.href"
                    target="_blank"
                    rel="noopener"
                    class="museum-link text-body hover:text-primary"
                  >
                    <Icon
                      :name="social.icon"
                      class="size-4 text-accent"
                      aria-hidden="true"
                    />
                    <span>{{ social.label }}</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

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
