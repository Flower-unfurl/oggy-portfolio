<script setup lang="ts">
const { t, locale } = useI18n()
const { setAtmosphere } = useAtmosphere()
const { openDrawer } = useCuratorialDrawer()

const viewMode = ref<'exhibition' | 'matrix'>('exhibition')

const { data: works } = await useAsyncData(
  () => `works-${locale.value}`,
  () => queryCollection(localeCollection('works', locale.value)).order('order', 'ASC').all(),
)

const slides = computed(() => [
  { id: 'topology', label: t('slides.gallery.topology') },
  { id: 'flagship', label: t('slides.gallery.flagship') },
  { id: 'exhibits', label: t('slides.gallery.exhibits') },
])

const worksList = computed(() => works.value ?? [])
const flagshipWork = computed(() => worksList.value[0])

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

    <!-- SLIDE 2: TÁC PHẨM #1 — KHUNG GOTHIC 2.webp DUY NHẤT + PARTICLE MOSAIC -->
    <template #slide-2>
      <article
        v-if="flagshipWork"
        class="grid items-center gap-8 lg:grid-cols-[0.88fr_1.12fr] lg:gap-14"
      >
        <div class="mx-auto w-full max-w-[330px] sm:max-w-[390px]">
          <!-- Khung Gothic 2.webp: SỬ DỤNG DUY NHẤT 1 LẦN TRÊN TOÀN BỘ WEBSITE -->
          <EngravingFrame variant="gothic">
            <ParticleCanvas
              :src="flagshipWork.poster || PAINTINGS.weenix.src"
              :alt="flagshipWork.title"
              :aspect="0.82"
              mode="load"
            />
          </EngravingFrame>
        </div>

        <div>
          <span class="label-mono text-accent">
            III · 02 / 03 · {{ t('gallery.flagshipBadge') }}
          </span>
          <h2 class="mask-reveal mt-3 font-display text-3xl leading-tight text-primary sm:text-4xl md:text-5xl">
            {{ flagshipWork.title }}
          </h2>
          <p class="mt-4 max-w-xl font-verse text-xl leading-relaxed text-body italic sm:text-2xl">
            {{ flagshipWork.description }}
          </p>

          <MuseumPlaque
            class="mt-6 max-w-lg"
            :title="flagshipWork.title"
            :year="flagshipWork.year"
            :medium="flagshipWork.medium"
            :role="flagshipWork.role"
            :dimensions="flagshipWork.dimensions"
            heading-tag="h3"
          />

          <div class="mt-7 flex flex-wrap items-center gap-4">
            <button
              type="button"
              class="museum-btn-primary group label-mono"
              @click="openWorkDrawer(flagshipWork as unknown as Record<string, unknown>)"
            >
              <span>{{ t('gallery.view') }}</span>
              <span
                class="transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              >→</span>
            </button>

            <NuxtLinkLocale
              :to="flagshipWork.path"
              class="vintage-btn label-mono"
            >
              <span>{{ t('drawer.openFullPage') }}</span>
            </NuxtLinkLocale>
          </div>
        </div>
      </article>
    </template>

    <!-- SLIDE 3: BỘ SƯU TẬP HIỆN VẬT & BẢNG THÔNG SỐ KỸ THUẬT -->
    <template #slide-3>
      <div>
        <div class="flex flex-wrap items-end justify-between gap-4 border-b border-token pb-5">
          <div>
            <p class="label-mono text-accent">
              III · 03 / 03 · {{ t('gallery.collectionEyebrow') }}
            </p>
            <h2 class="mt-2 font-display text-3xl text-primary sm:text-4xl">
              {{ t('gallery.collectionTitle') }}
            </h2>
          </div>

          <div
            class="inline-flex border border-token"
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
        </div>

        <!-- Chế độ Thẻ Hiện vật (mở Drawer Blueprint) -->
        <div
          v-if="viewMode === 'exhibition'"
          class="mt-8 grid gap-6 md:grid-cols-3"
        >
          <article
            v-for="(work, index) in worksList"
            :key="work.path"
            class="museum-slate museum-slate--interactive group relative flex flex-col justify-between overflow-hidden p-7"
          >
            <span
              class="museum-watermark absolute top-3 right-4"
              aria-hidden="true"
            >{{ toRoman(index + 1) }}</span>

            <div class="relative z-10">
              <div class="flex items-center justify-between gap-2 font-mono text-xs text-muted">
                <span class="tracking-[0.2em] text-accent">{{ toRoman(index + 1) }}</span>
                <span class="tracking-[0.16em]">{{ work.year }}</span>
              </div>
              <h3 class="mt-4 font-display text-2xl leading-snug text-primary transition-colors duration-200 group-hover:text-accent">
                {{ work.title }}
              </h3>
              <p class="mt-3 text-sm leading-relaxed text-body">
                {{ work.description }}
              </p>
            </div>

            <div class="relative z-10 mt-6 pt-5">
              <div
                class="museum-hairline mb-4"
                aria-hidden="true"
              />
              <p class="font-mono text-xs text-tech">
                {{ work.medium.slice(0, 3).join(' · ') }}
              </p>
              <p class="mt-1.5 font-mono text-[0.68rem] tracking-[0.14em] text-muted uppercase">
                {{ work.dimensions }}
              </p>
              <button
                type="button"
                class="museum-link mt-5 label-mono"
                @click="openWorkDrawer(work as unknown as Record<string, unknown>)"
              >
                <span>{{ t('gallery.view') }}</span>
                <span
                  class="transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                >→</span>
              </button>
            </div>
          </article>
        </div>

        <!-- Chế độ Bảng thông số kỹ thuật -->
        <div
          v-else
          class="mt-8 overflow-x-auto border border-token"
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
                class="border-b border-token transition-colors hover:bg-elevated"
              >
                <td class="px-5 py-4">
                  <p class="font-mono text-xs text-accent">
                    {{ toRoman(index + 1) }} · {{ work.year }}
                  </p>
                  <p class="mt-0.5 font-display text-xl text-primary">
                    {{ work.title }}
                  </p>
                </td>
                <td class="px-5 py-4 font-mono text-xs text-tech">
                  {{ work.medium.join(' · ') }}
                </td>
                <td class="px-5 py-4 text-sm text-body">
                  {{ work.dimensions }}
                </td>
                <td class="px-5 py-4">
                  <button
                    type="button"
                    class="museum-link label-mono"
                    @click="openWorkDrawer(work as unknown as Record<string, unknown>)"
                  >
                    <span>{{ t('gallery.view') }}</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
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
</style>
