<script setup lang="ts">
const { t, locale } = useI18n()
const localePath = useLocalePath()
const { setAtmosphere } = useAtmosphere()
const { openDrawer } = useCuratorialDrawer()
const { triggerStageTransition } = useStagePixelTransition()

const viewMode = ref<'exhibition' | 'matrix'>('exhibition')

const { data: works } = await useAsyncData(
  () => `gallery-${locale.value}`,
  () => queryCollection(localeCollection('gallery', locale.value)).order('order', 'ASC').all(),
)

const slides = computed(() => [
  { id: 'topology', label: t('slides.gallery.topology') },
  { id: 'flagship', label: t('slides.gallery.flagship') },
])

const worksList = computed(() => works.value ?? [])
const featuredWorks = computed(() => worksList.value.slice(0, GALLERY_WORK_FRAMES.length))
const workIndex = ref(0)
const workTitleRef = ref<HTMLElement | null>(null)
const activeWork = computed(() => featuredWorks.value[workIndex.value] ?? featuredWorks.value[0])
const activeWorkFrame = computed(() => getGalleryWorkFrame(workIndex.value))

function prevWork() {
  if (!featuredWorks.value.length) return
  workIndex.value = (workIndex.value - 1 + featuredWorks.value.length) % featuredWorks.value.length
}

function nextWork() {
  if (!featuredWorks.value.length) return
  workIndex.value = (workIndex.value + 1) % featuredWorks.value.length
}

function openWorkDetail(work: { path: string, title: string }, originEl?: HTMLElement | null) {
  void triggerStageTransition({
    to: localePath(work.path),
    title: work.title,
    originEl: originEl ?? null,
  })
}

function openWorkDrawer(work: Record<string, unknown>) {
  openDrawer({
    kind: 'work',
    title: String(work.title ?? ''),
    subtitle: `${work.year ?? 2026} · ${work.role ?? ''}`,
    permalink: typeof work.path === 'string' ? work.path : undefined,
    item: work,
  })
}

useHead({ title: () => t('rooms.gallery.name') })

onMounted(() => {
  setAtmosphere('sanctum')
})
</script>

<template>
  <ExhibitionStage :slides="slides">
    <!-- SLIDE 1: BẢN VẼ SỐNG AWS & CI/CD TOPOLOGY -->
    <template #slide-1>
      <div>
        <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p class="label-mono text-accent">
              III · {{ t('rooms.gallery.alt') }}
            </p>
            <h1 class="mask-reveal mt-2 font-display text-3xl text-primary sm:text-4xl md:text-5xl">
              {{ t('rooms.gallery.name') }}
            </h1>
          </div>
          <p class="max-w-md font-verse text-lg text-muted italic sm:text-xl">
            {{ t('gallery.intro') }}
          </p>
        </div>

        <EngravingFrame variant="dragon">
          <ArchitectureDiagram />
        </EngravingFrame>
      </div>
    </template>

    <!-- SLIDE 2: 3 DỰ ÁN TIÊU BIỂU (KHUNG 3, 4, 7) + CHUYỂN ĐỔI BẢNG THÔNG SỐ -->
    <template #slide-2>
      <div v-if="activeWork">
        <div class="flex flex-wrap items-end justify-between gap-4 border-b border-token pb-4">
          <div>
            <p class="label-mono text-accent">
              III · 02 / 02 · {{ t('gallery.showcaseEyebrow') }}
            </p>
            <h2 class="mt-1.5 font-display text-2xl text-primary sm:text-3xl">
              {{ t('gallery.showcaseTitle') }}
            </h2>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <div
              class="museum-slate inline-flex"
              role="group"
              :aria-label="t('rooms.gallery.name')"
            >
              <button
                type="button"
                class="mode-btn label-mono whitespace-nowrap"
                :class="{ 'mode-btn--active': viewMode === 'exhibition' }"
                :aria-pressed="viewMode === 'exhibition'"
                @click="viewMode = 'exhibition'"
              >
                {{ t('gallery.viewExhibition') }}
              </button>
              <button
                type="button"
                class="mode-btn label-mono whitespace-nowrap"
                :class="{ 'mode-btn--active': viewMode === 'matrix' }"
                :aria-pressed="viewMode === 'matrix'"
                @click="viewMode = 'matrix'"
              >
                {{ t('gallery.viewMatrix') }}
              </button>
            </div>

            <div
              v-if="viewMode === 'exhibition'"
              class="flex items-center gap-2"
              role="group"
              :aria-label="t('gallery.showcaseTitle')"
            >
              <button
                type="button"
                class="carousel-btn"
                :aria-label="t('gallery.prevWork')"
                @click="prevWork"
              >
                <Icon
                  name="ph:arrow-left-light"
                  class="size-4"
                  aria-hidden="true"
                />
              </button>

              <button
                v-for="(item, idx) in featuredWorks"
                :key="item.path"
                type="button"
                class="carousel-dot font-mono text-xs"
                :class="{ 'carousel-dot--active': idx === workIndex }"
                :aria-pressed="idx === workIndex"
                @click="workIndex = idx"
              >
                0{{ idx + 1 }}
              </button>

              <button
                type="button"
                class="carousel-btn"
                :aria-label="t('gallery.nextWork')"
                @click="nextWork"
              >
                <Icon
                  name="ph:arrow-right-light"
                  class="size-4"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </div>

        <Transition
          name="work-fade"
          mode="out-in"
        >
          <!-- Chế độ Trưng bày 3 dự án (Khung 3 dragon -> 4 vine -> 7 seraph) -->
          <div
            v-if="viewMode === 'exhibition'"
            key="mode-exhibition"
          >
            <Transition
              name="work-fade"
              mode="out-in"
            >
              <article
                :key="activeWork.path"
                class="mt-6 grid items-center gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12"
              >
                <div class="mx-auto w-full max-w-[480px] lg:mx-0">
                  <EngravingFrame
                    :variant="activeWorkFrame"
                    aspect="16 / 10"
                  >
                    <ParticleCanvas
                      v-if="activeWork.poster"
                      :key="activeWork.poster"
                      :src="activeWork.poster"
                      :alt="activeWork.title"
                      :aspect="16 / 10"
                      mode="load"
                    />
                    <MediaSpecimenSlot
                      v-else
                      kind="screenshot"
                      :label="activeWork.title"
                      :slot-id="`gallery-work-${activeWork.order}`"
                      aspect="16 / 10"
                    />
                  </EngravingFrame>
                </div>

                <div>
                  <span class="label-mono text-accent">
                    {{ toRoman(workIndex + 1) }} / {{ toRoman(featuredWorks.length) }} · {{ activeWork.year }} · {{ activeWork.role }}
                  </span>
                  <h3
                    ref="workTitleRef"
                    class="mt-2 font-display text-3xl leading-tight text-primary sm:text-4xl"
                  >
                    {{ activeWork.title }}
                  </h3>
                  <p class="mt-3 max-w-xl font-verse text-lg leading-relaxed text-body italic sm:text-xl">
                    {{ activeWork.description }}
                  </p>

                  <MuseumPlaque
                    class="mt-5 max-w-lg"
                    :title="activeWork.title"
                    :year="activeWork.year"
                    :medium="activeWork.medium"
                    :role="activeWork.role"
                    :dimensions="activeWork.dimensions"
                    heading-tag="h3"
                  />

                  <div class="mt-6 flex flex-wrap items-center gap-3">
                    <NuxtLinkLocale
                      :to="activeWork.path"
                      class="museum-btn-primary group label-mono"
                      @click.prevent="openWorkDetail(activeWork, workTitleRef)"
                    >
                      <span>{{ t('gallery.openDetail') }}</span>
                      <span
                        class="transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      >→</span>
                    </NuxtLinkLocale>

                    <button
                      type="button"
                      class="vintage-btn label-mono"
                      @click="openWorkDrawer(activeWork as unknown as Record<string, unknown>)"
                    >
                      <span>{{ t('gallery.quickPreview') }}</span>
                    </button>
                  </div>
                </div>
              </article>
            </Transition>
          </div>

          <!-- Chế độ Bảng thông số kỹ thuật (đối chiếu nhanh cho nhà tuyển dụng) -->
          <div
            v-else
            key="mode-matrix"
            class="museum-slate mt-6 overflow-x-auto"
          >
            <table class="w-full border-collapse text-left">
              <thead>
                <tr class="border-b border-token bg-elevated font-mono text-xs tracking-[0.2em] text-muted uppercase">
                  <th class="px-5 py-3.5">
                    {{ t('gallery.matrixColWork') }}
                  </th>
                  <th class="px-5 py-3.5">
                    {{ t('gallery.matrixColStack') }}
                  </th>
                  <th class="px-5 py-3.5">
                    {{ t('gallery.matrixColScale') }}
                  </th>
                  <th class="px-5 py-3.5">
                    {{ t('gallery.matrixColAction') }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(work, index) in worksList"
                  :key="work.path"
                  class="border-b border-token transition-colors last:border-b-0 hover:bg-elevated"
                >
                  <td class="px-5 py-4">
                    <p class="font-mono text-xs text-accent">
                      {{ toRoman(index + 1) }} · {{ work.year }}
                    </p>
                    <NuxtLinkLocale
                      :to="work.path"
                      class="mt-0.5 block font-display text-xl text-primary transition-colors hover:text-accent"
                    >
                      {{ work.title }}
                    </NuxtLinkLocale>
                  </td>
                  <td class="px-5 py-4 font-mono text-xs text-tech">
                    {{ work.medium.join(' · ') }}
                  </td>
                  <td class="px-5 py-4 text-sm text-body">
                    {{ work.dimensions }}
                  </td>
                  <td class="px-5 py-4">
                    <div class="flex flex-wrap items-center gap-4">
                      <NuxtLinkLocale
                        :to="work.path"
                        class="museum-link label-mono"
                      >
                        <span>{{ t('gallery.openDetail') }}</span>
                        <span aria-hidden="true">→</span>
                      </NuxtLinkLocale>
                      <button
                        type="button"
                        class="museum-link label-mono text-muted hover:text-accent"
                        @click="openWorkDrawer(work as unknown as Record<string, unknown>)"
                      >
                        <span>{{ t('gallery.quickPreview') }}</span>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </Transition>

        <!-- Liên kết ẩn giúp Nitro prerender nhận diện đủ mọi trang /gallery/[slug] -->
        <nav
          class="sr-only"
          aria-hidden="true"
        >
          <NuxtLinkLocale
            v-for="item in worksList"
            :key="`crawl-${item.path}`"
            :to="item.path"
            tabindex="-1"
          >
            {{ item.title }}
          </NuxtLinkLocale>
        </nav>
      </div>
    </template>
  </ExhibitionStage>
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

.text-tech {
  color: var(--accent-tech);
}

.mode-btn {
  min-height: 2.4rem;
  padding: 0.4rem 0.9rem;
  font-size: 0.66rem;
  letter-spacing: 0.16em;
  color: var(--text-muted);
  transition: color 150ms var(--ease-ui), background-color 150ms var(--ease-ui);
}

.mode-btn:hover {
  color: var(--text-primary);
}

.mode-btn--active {
  background-color: var(--accent-soft);
  color: var(--accent-primary);
}

.carousel-btn,
.carousel-dot {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2.25rem;
  height: 2.25rem;
  padding-inline: 0.5rem;
  border: 1px solid var(--surface-border);
  color: var(--text-muted);
  transition:
    color 150ms var(--ease-ui),
    border-color 150ms var(--ease-ui),
    background-color 150ms var(--ease-ui);
}

.carousel-btn:hover,
.carousel-dot:hover {
  color: var(--text-primary);
  border-color: var(--accent-primary);
}

.carousel-dot--active {
  border-color: var(--accent-primary);
  background-color: var(--accent-soft);
  color: var(--accent-primary);
}

.work-fade-enter-active,
.work-fade-leave-active {
  transition:
    opacity 0.36s var(--ease-museum),
    transform 0.36s var(--ease-museum);
}

.work-fade-enter-from {
  opacity: 0;
  transform: translateX(14px);
}

.work-fade-leave-to {
  opacity: 0;
  transform: translateX(-14px);
}

@media (prefers-reduced-motion: reduce) {
  .work-fade-enter-active,
  .work-fade-leave-active {
    transition-duration: 0.15s;
  }

  .work-fade-enter-from,
  .work-fade-leave-to {
    transform: none;
  }
}
</style>
