<script setup lang="ts">
const { t, locale } = useI18n()
const { setAtmosphere } = useAtmosphere()
const { clearStage } = useExhibitionStage()
const route = useRoute()
const router = useRouter()
const localePath = useLocalePath()
const root = ref<HTMLElement | null>(null)

const slug = computed(() => String(route.params.slug))

const { data: letter } = await useAsyncData(
  () => `letter-${locale.value}-${slug.value}`,
  () => queryCollection(localeCollection('journal', locale.value)).path(`/journal/${slug.value}`).first(),
)

if (!letter.value) {
  throw createError({ statusCode: 404, fatal: true })
}

const dateFormat = computed(() => new Intl.DateTimeFormat(locale.value, { dateStyle: 'long' }))
const exhibitPath = computed(() => localePath('/archive'))

function backToExhibit(event: MouseEvent) {
  const previous = window.history.state?.back
  if (typeof previous !== 'string' || previous !== exhibitPath.value) return
  event.preventDefault()
  router.back()
}

useHead({ title: () => letter.value?.title ?? '' })
useSeoMeta({ description: () => letter.value?.description })
useReveal(root)

onMounted(() => {
  clearStage()
  setAtmosphere('gallery')
})
</script>

<template>
  <article
    v-if="letter"
    ref="root"
    class="px-6 pb-24"
  >
    <header class="mx-auto max-w-3xl pt-32 text-center md:pt-40">
      <NuxtLink
        :to="exhibitPath"
        class="museum-link label-mono text-muted hover:text-accent"
        @click="backToExhibit"
      >
        ← {{ t('journal.backToExhibit') }}
      </NuxtLink>
      <p class="mt-10 label-mono text-muted">
        {{ t('journal.readingRoom') }}
      </p>
      <time
        :datetime="new Date(letter.date).toISOString()"
        class="mt-3 block label-mono text-accent"
      >
        {{ dateFormat.format(new Date(letter.date)) }}
      </time>
      <h1
        class="mt-4 font-display text-4xl leading-tight text-primary md:text-5xl"
        data-reveal
      >
        {{ letter.title }}
      </h1>
      <OrnamentDivider class="mt-10" />
    </header>

    <EngravingFrame
      variant="floral"
      class="reading-room__paper mx-auto mt-14 max-w-3xl"
    >
      <ContentRenderer
        :value="letter"
        class="prose-museum mx-auto"
      />
    </EngravingFrame>
  </article>
</template>

<style scoped>
.text-primary {
  color: var(--text-primary);
}

.text-muted {
  color: var(--text-muted);
}

.text-accent {
  color: var(--accent-primary);
}

.reading-room__paper {
  border: 1px solid var(--surface-border);
  background-color: var(--surface-elevated);
  padding: clamp(1.75rem, 6vw, 4rem);
  box-shadow: var(--shadow-museum);
}
</style>
