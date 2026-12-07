<script setup lang="ts">
const { t, locale } = useI18n()
const route = useRoute()
const { setAtmosphere } = useAtmosphere()
const { clearStage } = useExhibitionStage()
const { isHeadingHidden } = useStagePixelTransition()

const slug = computed(() => String(route.params.slug))
const articleRef = ref<HTMLElement | null>(null)
const readProgress = ref(0)

const { data: stage } = await useAsyncData(
  () => `stage-detail-${locale.value}-${slug.value}`,
  () => queryCollection(localeCollection('stages', locale.value)).path(`/stage/${slug.value}`).first(),
)

if (!stage.value) {
  throw createError({ statusCode: 404, statusMessage: t('stage.notFound'), fatal: true })
}

function updateProgress() {
  const doc = document.documentElement
  const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight)
  readProgress.value = Math.min(1, Math.max(0, window.scrollY / maxScroll))
}

useEventListener('scroll', updateProgress, { passive: true })
useEventListener('resize', updateProgress, { passive: true })

useHead({ title: () => stage.value?.title ?? t('rooms.stage.name') })
useSeoMeta({ description: () => stage.value?.description })

onMounted(() => {
  clearStage()
  setAtmosphere('gallery')
  updateProgress()
})
</script>

<template>
  <article
    v-if="stage"
    ref="articleRef"
    class="stage-detail relative pb-28"
  >
    <!-- Thanh tiến độ đọc siêu mảnh dọc dưới header -->
    <div
      class="reading-track pointer-events-none fixed inset-x-0 top-16 z-30 h-px"
      aria-hidden="true"
    >
      <div
        class="reading-track__bar h-full origin-left"
        :style="{ transform: `scaleX(${readProgress})` }"
      />
    </div>

    <!-- PHẦN ĐẦU THOÁNG RỘNG — KHÔNG ĐÓNG KHUNG/CARD -->
    <header class="mx-auto max-w-4xl px-6 pt-28 pb-10 sm:px-8 md:pt-36">
      <div
        class="stage-reveal"
        :class="{ 'stage-reveal--waiting': isHeadingHidden }"
      >
        <NuxtLinkLocale
          to="/stage?s=2"
          class="museum-link inline-flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-muted uppercase hover:text-accent"
        >
          <span aria-hidden="true">‹</span>
          <span>{{ t('stage.backToStage') }}</span>
        </NuxtLinkLocale>

        <p class="mt-8 font-mono text-xs tracking-[0.22em] text-accent uppercase">
          {{ stage.event }} · {{ stage.date }}
        </p>
      </div>

      <!-- Tiêu đề đích nơi các hạt pixel từ trang My Stage chậm rãi hội tụ thành từng nét chữ -->
      <h1
        data-stage-heading
        class="stage-heading mt-4 font-display text-3xl leading-[1.16] text-primary sm:text-5xl md:text-[3.25rem]"
        :class="isHeadingHidden ? 'opacity-0' : 'opacity-100'"
      >
        {{ stage.title }}
      </h1>

      <div
        class="stage-reveal stage-reveal--body"
        :class="{ 'stage-reveal--waiting': isHeadingHidden }"
      >
        <p class="mt-6 max-w-3xl font-verse text-xl leading-relaxed text-body italic sm:text-2xl">
          {{ stage.description }}
        </p>

        <!-- Thông số sự kiện trải ngang bằng đường kẻ mảnh, không đóng hộp -->
        <dl class="mt-8 grid gap-6 border-y border-token py-6 sm:grid-cols-3">
          <div>
            <dt class="label-mono text-muted">
              {{ t('stage.roleLabel') }}
            </dt>
            <dd class="mt-1.5 text-sm text-accent">
              {{ stage.role }}
            </dd>
          </div>
          <div>
            <dt class="label-mono text-muted">
              {{ t('stage.audienceLabel') }}
            </dt>
            <dd class="mt-1.5 text-sm text-primary">
              {{ stage.audience }}
            </dd>
          </div>
          <div>
            <dt class="label-mono text-muted">
              {{ t('stage.locationLabel') }}
            </dt>
            <dd class="mt-1.5 text-sm text-body">
              {{ stage.location }}
            </dd>
          </div>
        </dl>

        <ul class="mt-6 flex flex-wrap gap-2">
          <li
            v-for="topic in stage.topics"
            :key="topic"
            class="topic-chip font-mono text-xs"
          >
            {{ topic }}
          </li>
        </ul>

        <!-- Ảnh sân khấu mở rộng trọn chiều ngang đọc -->
        <div
          v-if="stage.poster"
          class="mt-10"
        >
          <EngravingFrame
            variant="vine"
            aspect="16 / 9"
          >
            <MediaSpecimenSlot
              kind="screenshot"
              :src="stage.poster"
              :label="stage.title"
              :slot-id="`stage-detail-${slug}`"
              aspect="16 / 9"
            />
          </EngravingFrame>
        </div>
      </div>
    </header>

    <!-- NỘI DUNG BÀI RECAP HIỂN THỊ TỰ DO, THOẢI MÁI, KHÔNG GÓI TRONG KHUNG/CARD -->
    <section
      class="stage-reveal stage-reveal--body mx-auto max-w-4xl px-6 pt-4 sm:px-8"
      :class="{ 'stage-reveal--waiting': isHeadingHidden }"
    >
      <ContentRenderer
        :value="stage"
        class="prose-museum stage-article-prose"
      />

      <div class="mt-16 border-t border-token pt-8">
        <NuxtLinkLocale
          to="/stage?s=2"
          class="museum-link inline-flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-muted uppercase hover:text-accent"
        >
          <span aria-hidden="true">‹</span>
          <span>{{ t('stage.backToStage') }}</span>
        </NuxtLinkLocale>
      </div>
    </section>
  </article>
</template>

<style scoped>
.border-token {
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

.reading-track {
  background-color: color-mix(in oklab, var(--surface-border) 45%, transparent);
}

.reading-track__bar {
  background: linear-gradient(90deg, var(--accent-primary), var(--accent-secondary));
  transition: transform 80ms linear;
}

.stage-heading {
  transition: opacity 0.42s var(--ease-museum);
}

.stage-reveal {
  opacity: 1;
  transform: translateY(0);
  transition:
    opacity 0.65s var(--ease-museum),
    transform 0.75s var(--ease-museum);
}

.stage-reveal--body {
  transition-delay: 140ms;
}

.stage-reveal--waiting {
  opacity: 0;
  transform: translateY(14px);
}

.topic-chip {
  padding: 0.25rem 0.65rem;
  border: 1px solid var(--surface-border);
  background-color: color-mix(in oklab, var(--surface-elevated) 70%, transparent);
  color: var(--accent-tech);
}

@media (prefers-reduced-motion: reduce) {
  .stage-heading,
  .stage-reveal {
    transition: none;
    transform: none;
  }
}
</style>
