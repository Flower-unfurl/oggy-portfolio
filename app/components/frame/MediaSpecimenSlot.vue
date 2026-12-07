<script setup lang="ts">
interface Props {
  kind: 'portrait' | 'video' | 'screenshot'
  src?: string
  poster?: string
  label: string
  slotId: string
  aspect?: string
}

const props = withDefaults(defineProps<Props>(), {
  src: undefined,
  poster: undefined,
  aspect: '4 / 5',
})

const { t } = useI18n()

const embedUrl = computed(() => (props.kind === 'video' ? youtubeEmbedUrl(props.src) : undefined))

const tagKey = computed(() => {
  if (props.kind === 'portrait') return 'specimen.portraitTag'
  if (props.kind === 'video') return 'specimen.videoTag'
  return 'specimen.screenshotTag'
})

const noteKey = computed(() => {
  if (props.kind === 'portrait') return 'specimen.portraitNote'
  if (props.kind === 'video') return 'specimen.videoNote'
  return 'specimen.screenshotNote'
})

const fallbackBg = computed(() => {
  if (props.poster) return props.poster
  if (props.kind === 'portrait') return '/paintings/swan-hands.webp'
  if (props.kind === 'video') return '/paintings/Krimsly-bridge-in-inclement-weather-Savrasov.jpg'
  return '/paintings/white-peacock.webp'
})
</script>

<template>
  <div
    class="specimen relative overflow-hidden"
    :style="{ aspectRatio: aspect }"
    :data-specimen-slot="slotId"
  >
    <iframe
      v-if="embedUrl"
      class="size-full border-0"
      :src="embedUrl"
      :title="label"
      loading="lazy"
      referrerpolicy="strict-origin-when-cross-origin"
      allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowfullscreen
    />

    <video
      v-else-if="kind === 'video' && src"
      class="size-full object-cover"
      controls
      playsinline
      preload="none"
      :poster="poster"
      :aria-label="label"
    >
      <source
        :src="src"
        type="video/mp4"
      >
    </video>

    <img
      v-else-if="src"
      :src="src"
      :alt="label"
      class="size-full object-cover"
      decoding="async"
    >

    <!-- Trạng thái mẫu nghệ thuật khi chưa gắn ảnh/video cá nhân -->
    <div
      v-else
      class="relative flex size-full flex-col justify-between px-8 pt-12 pb-7 sm:px-10 sm:pt-14 sm:pb-9"
    >
      <img
        :src="fallbackBg"
        alt=""
        aria-hidden="true"
        class="specimen__backdrop absolute inset-0 size-full object-cover"
        decoding="async"
      >
      <div
        class="specimen__veil absolute inset-0"
        aria-hidden="true"
      />

      <div class="relative z-10 flex items-center justify-between gap-2">
        <span class="specimen__pill label-mono">
          {{ t(tagKey) }}
        </span>
        <Icon
          :name="kind === 'video' ? 'ph:film-strip-light' : kind === 'portrait' ? 'ph:frame-corners-light' : 'ph:monitor-light'"
          class="size-5 text-accent"
          aria-hidden="true"
        />
      </div>

      <div class="relative z-10 max-w-xs">
        <p class="font-display text-xl leading-snug text-primary sm:text-2xl">
          {{ label }}
        </p>
        <p class="mt-2 font-mono text-[0.7rem] tracking-[0.14em] text-muted uppercase">
          {{ t(noteKey) }}
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.specimen {
  border: 1px solid var(--surface-border);
  background-color: var(--surface-elevated);
  transition:
    background-color 1.1s var(--ease-museum),
    border-color 0.9s var(--ease-museum);
}

.specimen__backdrop {
  opacity: 0.24;
  filter: sepia(0.35) contrast(0.95);
}

.specimen__veil {
  background: linear-gradient(
    180deg,
    color-mix(in oklab, var(--surface-bg) 55%, transparent) 0%,
    color-mix(in oklab, var(--surface-bg) 88%, transparent) 100%
  );
}

.specimen__pill {
  padding: 0.25rem 0.6rem;
  border: 1px solid var(--surface-border);
  background-color: var(--surface-glass);
  font-size: 0.65rem;
  color: var(--accent-primary);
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
