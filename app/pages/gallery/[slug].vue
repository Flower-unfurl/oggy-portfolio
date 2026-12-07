<script setup lang="ts">
const { t, locale } = useI18n()
const { setAtmosphere } = useAtmosphere()
const { clearStage } = useExhibitionStage()
const { isHeadingHidden } = useStagePixelTransition()
const route = useRoute()
const reading = ref<HTMLElement | null>(null)
const readProgress = ref(0)

const slug = computed(() => String(route.params.slug))

const { data: work } = await useAsyncData(
  () => `gallery-${locale.value}-${slug.value}`,
  () => queryCollection(localeCollection('gallery', locale.value)).path(`/gallery/${slug.value}`).first(),
)

if (!work.value) {
  throw createError({ statusCode: 404, statusMessage: t('gallery.notFound'), fatal: true })
}

const workFrame = computed(() => getGalleryWorkFrame((work.value?.order ?? 1) - 1))

function updateProgress() {
  const doc = document.documentElement
  const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight)
  readProgress.value = Math.min(1, Math.max(0, window.scrollY / maxScroll))
}

useEventListener('scroll', updateProgress, { passive: true })
useEventListener('resize', updateProgress, { passive: true })

useHead({ title: () => work.value?.title ?? t('rooms.gallery.name') })
useSeoMeta({ description: () => work.value?.description })
useReveal(reading)

onMounted(() => {
  clearStage()
  setAtmosphere('gallery')
  updateProgress()
})
</script>

<template>
  <article
    v-if="work"
    class="gallery-detail relative pb-28"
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

    <!-- PHẦN ĐẦU THOÁNG RỘNG ĐỒNG BỘ /stage/[slug] — KHÔNG ĐÓNG HỘP THÔ -->
    <header class="mx-auto max-w-4xl px-6 pt-28 pb-8 sm:px-8 md:pt-36">
      <div
        class="detail-reveal"
        :class="{ 'detail-reveal--waiting': isHeadingHidden }"
      >
        <NuxtLinkLocale
          to="/gallery?s=2"
          class="museum-link inline-flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-muted uppercase hover:text-accent"
        >
          <span aria-hidden="true">‹</span>
          <span>{{ t('gallery.back') }}</span>
        </NuxtLinkLocale>

        <p class="mt-8 font-mono text-xs tracking-[0.22em] text-accent uppercase">
          III · {{ work.year }} · {{ work.role }}
        </p>
      </div>

      <!-- Tiêu đề đích nhận hội tụ hạt pixel từ /gallery?s=2 -->
      <h1
        data-stage-heading
        class="detail-heading mt-4 font-display text-3xl leading-[1.16] text-primary sm:text-5xl md:text-[3.25rem]"
        :class="isHeadingHidden ? 'opacity-0' : 'opacity-100'"
      >
        {{ work.title }}
      </h1>

      <div
        class="detail-reveal detail-reveal--body"
        :class="{ 'detail-reveal--waiting': isHeadingHidden }"
      >
        <p class="mt-6 max-w-3xl font-verse text-xl leading-relaxed text-body italic sm:text-2xl">
          {{ work.description }}
        </p>

        <!-- Dải thông số trải ngang thanh mảnh -->
        <dl class="mt-8 grid gap-6 border-y border-token py-6 sm:grid-cols-3">
          <div>
            <dt class="label-mono text-muted">
              {{ t('gallery.role') }}
            </dt>
            <dd class="mt-1.5 text-sm text-accent">
              {{ work.role }}
            </dd>
          </div>
          <div>
            <dt class="label-mono text-muted">
              {{ t('gallery.dimensions') }}
            </dt>
            <dd class="mt-1.5 text-sm text-primary">
              {{ work.dimensions }}
            </dd>
          </div>
          <div>
            <dt class="label-mono text-muted">
              {{ t('gallery.year') }}
            </dt>
            <dd class="mt-1.5 font-mono text-sm text-body">
              {{ work.year }}
            </dd>
          </div>
        </dl>

        <!-- Nhãn công nghệ & liên kết mã nguồn / bản chạy thử -->
        <div class="mt-6 flex flex-wrap items-center justify-between gap-4">
          <ul class="flex flex-wrap gap-2">
            <li
              v-for="item in work.medium"
              :key="item"
              class="medium-chip font-mono text-xs"
            >
              {{ item }}
            </li>
          </ul>

          <div
            v-if="work.repo || work.demo"
            class="flex flex-wrap gap-3"
          >
            <a
              v-if="work.repo"
              :href="work.repo"
              target="_blank"
              rel="noopener"
              class="vintage-btn label-mono"
            >
              <Icon
                name="ph:github-logo-light"
                class="size-4"
                aria-hidden="true"
              />
              <span>{{ t('gallery.repo') }}</span>
            </a>
            <a
              v-if="work.demo"
              :href="work.demo"
              target="_blank"
              rel="noopener"
              class="museum-btn-primary label-mono"
            >
              <Icon
                name="ph:arrow-up-right-light"
                class="size-4"
                aria-hidden="true"
              />
              <span>{{ t('gallery.demo') }}</span>
            </a>
          </div>
        </div>

        <!-- Duy nhất ảnh/video đại diện đầu trang mang khung khắc (3 dragon / 4 vine / 7 seraph) -->
        <div class="mt-10">
          <FramedVideo
            :title="work.title"
            :src="work.video"
            :poster="work.poster"
            :variant="workFrame"
            :slot-id="`detail-${slug}`"
          />
        </div>
      </div>
    </header>

    <!-- NỘI DUNG 2 MẶT: MẶT TRANH (CÂU CHUYỆN) ↔ BẢN VẼ (KIẾN TRÚC) -->
    <div
      ref="reading"
      class="detail-reveal detail-reveal--body relative z-20"
      :class="{ 'detail-reveal--waiting': isHeadingHidden }"
    >
      <ContentRenderer :value="work" />

      <div class="mx-auto mt-14 max-w-4xl border-t border-token px-6 pt-8 sm:px-8">
        <NuxtLinkLocale
          to="/gallery?s=2"
          class="museum-link inline-flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-muted uppercase hover:text-accent"
        >
          <span aria-hidden="true">‹</span>
          <span>{{ t('gallery.back') }}</span>
        </NuxtLinkLocale>
      </div>
    </div>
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

.detail-heading {
  transition: opacity 0.42s var(--ease-museum);
}

.detail-reveal {
  opacity: 1;
  transform: translateY(0);
  transition:
    opacity 0.65s var(--ease-museum),
    transform 0.75s var(--ease-museum);
}

.detail-reveal--body {
  transition-delay: 140ms;
}

.detail-reveal--waiting {
  opacity: 0;
  transform: translateY(14px);
}

.medium-chip {
  padding: 0.25rem 0.65rem;
  border: 1px solid var(--surface-border);
  background-color: color-mix(in oklab, var(--surface-elevated) 70%, transparent);
  color: var(--accent-tech);
}

@media (prefers-reduced-motion: reduce) {
  .detail-heading,
  .detail-reveal {
    transition: none;
    transform: none;
  }
}
</style>
