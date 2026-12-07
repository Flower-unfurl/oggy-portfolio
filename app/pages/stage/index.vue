<script setup lang="ts">
const { t, locale } = useI18n()
const localePath = useLocalePath()
const { setAtmosphere } = useAtmosphere()
const { goTo } = useExhibitionStage()
const { triggerStageTransition } = useStagePixelTransition()

const { data: stageEvents } = await useAsyncData(
  () => `stages-${locale.value}`,
  () => queryCollection(localeCollection('stages', locale.value)).order('order', 'ASC').all(),
)

const slides = computed(() => [
  { id: 'manifesto', label: t('slides.stage.manifesto') },
  { id: 'events', label: t('slides.stage.events') },
])

const eventIndex = ref(0)
const eventsList = computed(() => stageEvents.value ?? [])
const activeEvent = computed(() => eventsList.value[eventIndex.value] ?? eventsList.value[0])
const eventTitleRef = ref<HTMLElement | null>(null)

function prevEvent() {
  if (!eventsList.value.length) return
  eventIndex.value = (eventIndex.value - 1 + eventsList.value.length) % eventsList.value.length
}

function nextEvent() {
  if (!eventsList.value.length) return
  eventIndex.value = (eventIndex.value + 1) % eventsList.value.length
}

function openRecap() {
  if (!activeEvent.value) return
  void triggerStageTransition({
    to: localePath(activeEvent.value.path),
    title: activeEvent.value.title,
    originEl: eventTitleRef.value,
  })
}

useHead({ title: () => t('rooms.stage.name') })

onMounted(() => {
  setAtmosphere('gallery')
})
</script>

<template>
  <ExhibitionStage :slides="slides">
    <!-- SLIDE 1: TUYÊN NGÔN SÂN KHẤU & CỘNG ĐỒNG -->
    <template #slide-1>
      <div class="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
        <div>
          <p class="label-mono text-accent">
            {{ t('stage.eyebrow') }}
          </p>
          <h1 class="mask-reveal mt-4 font-display text-4xl leading-[1.08] text-primary sm:text-5xl md:text-6xl">
            {{ t('stage.title') }}
          </h1>
          <p class="mt-5 max-w-xl font-verse text-xl leading-relaxed text-body italic sm:text-2xl">
            {{ t('stage.intro') }}
          </p>

          <dl class="mt-8 grid gap-6 border-y border-token py-6 sm:grid-cols-3">
            <div>
              <dt class="label-mono text-muted">
                {{ t('stage.statTalks') }}
              </dt>
              <dd class="mt-1.5 font-display text-2xl text-primary">
                {{ t('stage.statTalksVal') }}
              </dd>
            </div>
            <div>
              <dt class="label-mono text-muted">
                {{ t('stage.statAudience') }}
              </dt>
              <dd class="mt-1.5 font-display text-2xl text-primary">
                {{ t('stage.statAudienceVal') }}
              </dd>
            </div>
            <div>
              <dt class="label-mono text-muted">
                {{ t('stage.statFocus') }}
              </dt>
              <dd class="mt-1.5 font-display text-2xl text-accent">
                {{ t('stage.statFocusVal') }}
              </dd>
            </div>
          </dl>

          <div class="mt-8 flex flex-wrap gap-4">
            <button
              type="button"
              class="museum-btn-primary group label-mono"
              @click="goTo(1)"
            >
              <span>{{ t('stage.exploreEvents') }}</span>
              <span
                class="transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              >→</span>
            </button>
          </div>
        </div>

        <EngravingFrame
          variant="floral"
          class="museum-slate p-8 sm:p-10"
        >
          <OrnamentDivider
            motif="peacock"
            class="mb-6"
          />
          <p class="font-verse text-2xl leading-relaxed text-primary italic">
            “{{ t('vestibule.peacockDesc') }}”
          </p>
          <p class="mt-6 font-mono text-xs tracking-[0.2em] text-accent uppercase">
            PEACOCK · COMMUNITY & SPEAKING
          </p>
        </EngravingFrame>
      </div>
    </template>

    <!-- SLIDE 2: CAROUSEL SỰ KIỆN SPEAKER & RECAP (CHUYỂN SANG /stage/[slug] BẰNG TÁCH HẠT PIXEL) -->
    <template #slide-2>
      <div v-if="activeEvent">
        <div class="flex flex-wrap items-end justify-between gap-4 border-b border-token pb-5">
          <div>
            <p class="label-mono text-accent">
              II · 02 / 02
            </p>
            <h2 class="mt-2 font-display text-3xl text-primary sm:text-4xl">
              {{ t('stage.carouselTitle') }}
            </h2>
          </div>

          <div class="flex items-center gap-2">
            <button
              type="button"
              class="carousel-btn"
              :aria-label="t('stage.prevEvent')"
              @click="prevEvent"
            >
              <Icon
                name="ph:arrow-left-light"
                class="size-4"
                aria-hidden="true"
              />
            </button>

            <button
              v-for="(ev, idx) in eventsList"
              :key="ev.path"
              type="button"
              class="carousel-dot font-mono text-xs"
              :class="{ 'carousel-dot--active': idx === eventIndex }"
              @click="eventIndex = idx"
            >
              0{{ idx + 1 }}
            </button>

            <button
              type="button"
              class="carousel-btn"
              :aria-label="t('stage.nextEvent')"
              @click="nextEvent"
            >
              <Icon
                name="ph:arrow-right-light"
                class="size-4"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        <Transition
          name="event-fade"
          mode="out-in"
        >
          <article
            :key="activeEvent.path"
            class="mt-8 grid items-center gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12"
          >
            <div>
              <EngravingFrame
                variant="vine"
                aspect="16 / 10"
              >
                <ParticleCanvas
                  v-if="activeEvent.poster"
                  :key="activeEvent.poster"
                  :src="activeEvent.poster"
                  :alt="activeEvent.event"
                  :aspect="16 / 10"
                />
                <MediaSpecimenSlot
                  v-else
                  kind="screenshot"
                  :label="activeEvent.event"
                  :slot-id="`stage-${activeEvent.order}`"
                  aspect="16 / 10"
                />
              </EngravingFrame>
            </div>

            <div>
              <p class="font-mono text-xs tracking-[0.2em] text-accent uppercase">
                {{ activeEvent.event }} · {{ activeEvent.date }}
              </p>
              <h3
                ref="eventTitleRef"
                class="mt-2 font-display text-3xl leading-snug text-primary sm:text-4xl"
              >
                {{ activeEvent.title }}
              </h3>
              <p class="mt-4 text-base leading-relaxed text-body">
                {{ activeEvent.description }}
              </p>

              <dl class="mt-6 grid grid-cols-2 gap-4 border-y border-token py-4 text-sm sm:grid-cols-3">
                <div>
                  <dt class="font-mono text-[0.66rem] tracking-[0.16em] text-muted uppercase">
                    {{ t('stage.roleLabel') }}
                  </dt>
                  <dd class="mt-1 text-accent">
                    {{ activeEvent.role }}
                  </dd>
                </div>
                <div>
                  <dt class="font-mono text-[0.66rem] tracking-[0.16em] text-muted uppercase">
                    {{ t('stage.audienceLabel') }}
                  </dt>
                  <dd class="mt-1 text-primary">
                    {{ activeEvent.audience }}
                  </dd>
                </div>
                <div class="col-span-2 sm:col-span-1">
                  <dt class="font-mono text-[0.66rem] tracking-[0.16em] text-muted uppercase">
                    {{ t('stage.locationLabel') }}
                  </dt>
                  <dd class="mt-1 text-body">
                    {{ activeEvent.location }}
                  </dd>
                </div>
              </dl>

              <ul class="mt-5 flex flex-wrap gap-2">
                <li
                  v-for="topic in activeEvent.topics"
                  :key="topic"
                  class="topic-chip font-mono text-xs"
                >
                  {{ topic }}
                </li>
              </ul>

              <div class="mt-7 flex flex-wrap gap-3">
                <NuxtLinkLocale
                  :to="activeEvent.path"
                  class="museum-btn-primary group label-mono"
                  @click.prevent="openRecap"
                >
                  <span>{{ t('stage.openRecap') }}</span>
                  <span
                    class="transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  >→</span>
                </NuxtLinkLocale>
              </div>
            </div>
          </article>
        </Transition>

        <!-- Liên kết ẩn giúp Nitro prerender nhận diện đủ mọi trang /stage/[slug] -->
        <nav
          class="sr-only"
          aria-hidden="true"
        >
          <NuxtLinkLocale
            v-for="ev in eventsList"
            :key="`crawl-${ev.path}`"
            :to="ev.path"
            tabindex="-1"
          >
            {{ ev.title }}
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

.topic-chip {
  padding: 0.25rem 0.65rem;
  border: 1px solid var(--surface-border);
  background-color: var(--surface-elevated);
  color: var(--accent-tech);
}

.event-fade-enter-active,
.event-fade-leave-active {
  transition: opacity 0.38s var(--ease-museum), transform 0.38s var(--ease-museum);
}

.event-fade-enter-from {
  opacity: 0;
  transform: translateX(14px);
}

.event-fade-leave-to {
  opacity: 0;
  transform: translateX(-14px);
}
</style>
