<script setup lang="ts">
const { t, locale } = useI18n()
const { setAtmosphere } = useAtmosphere()
const { clearStage } = useExhibitionStage()
const route = useRoute()
const reading = ref<HTMLElement | null>(null)

const slug = computed(() => String(route.params.slug))

const { data: work } = await useAsyncData(
  () => `work-${locale.value}-${slug.value}`,
  () => queryCollection(localeCollection('works', locale.value)).path(`/gallery/${slug.value}`).first(),
)

if (!work.value) {
  throw createError({ statusCode: 404, statusMessage: t('gallery.notFound'), fatal: true })
}

useHead({ title: () => work.value?.title ?? '' })
useSeoMeta({ description: () => work.value?.description })
useReveal(reading)

onMounted(() => {
  clearStage()
  setAtmosphere('sanctum')
})
</script>

<template>
  <article v-if="work">
    <header class="mx-auto max-w-5xl px-6 pt-32 pb-10 text-center md:pt-40">
      <NuxtLinkLocale
        to="/gallery"
        class="museum-link label-mono text-muted hover:text-accent"
      >
        ← {{ t('gallery.back') }}
      </NuxtLinkLocale>

      <h1 class="mt-6 font-display text-4xl leading-tight text-primary md:text-5xl">
        {{ work.title }}
      </h1>

      <p class="mx-auto mt-4 max-w-2xl font-verse text-2xl text-muted italic">
        {{ work.description }}
      </p>

      <div class="mx-auto mt-10 w-full max-w-3xl">
        <FramedVideo
          :title="work.title"
          :src="work.video"
          :poster="work.poster"
          :slot-id="`detail-${slug}`"
        />
      </div>
    </header>

    <div
      ref="reading"
      class="relative z-20 pb-20"
    >
      <section
        class="mx-auto mt-8 flex max-w-5xl flex-col items-start justify-between gap-8 border-y border-token px-6 py-10 md:flex-row md:items-center"
        data-reveal
      >
        <MuseumPlaque
          class="w-full max-w-md"
          :title="work.title"
          :year="work.year"
          :medium="work.medium"
          :role="work.role"
          :dimensions="work.dimensions"
          heading-tag="h2"
        />
        <ul class="flex flex-wrap gap-6">
          <li v-if="work.repo">
            <a
              :href="work.repo"
              target="_blank"
              rel="noopener"
              class="vintage-btn label-mono"
            >
              <Icon
                name="ph:github-logo-light"
                class="size-5"
                aria-hidden="true"
              />
              <span>{{ t('gallery.repo') }}</span>
            </a>
          </li>
          <li v-if="work.demo">
            <a
              :href="work.demo"
              target="_blank"
              rel="noopener"
              class="museum-btn-primary label-mono"
            >
              <Icon
                name="ph:arrow-up-right-light"
                class="size-5"
                aria-hidden="true"
              />
              <span>{{ t('gallery.demo') }}</span>
            </a>
          </li>
        </ul>
      </section>

      <ContentRenderer :value="work" />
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

.text-muted {
  color: var(--text-muted);
}

.text-accent {
  color: var(--accent-primary);
}
</style>
