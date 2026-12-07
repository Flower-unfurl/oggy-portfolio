<script setup lang="ts">
const { t } = useI18n()
const { status, toggle } = useAmbientAudio()

const isPlaying = computed(() => status.value === 'playing')
const isUnavailable = computed(() => status.value === 'unavailable')

const label = computed(() => {
  if (isUnavailable.value) return t('audio.unavailable')
  return isPlaying.value ? t('audio.pause') : t('audio.play')
})
</script>

<template>
  <button
    type="button"
    class="audio-btn inline-flex size-9 items-center justify-center transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-45"
    :class="isPlaying ? 'text-accent' : 'text-muted hover:text-primary'"
    :aria-pressed="isPlaying"
    :aria-label="label"
    :title="label"
    :disabled="isUnavailable"
    @click="toggle"
  >
    <Icon
      :name="isPlaying ? 'ph:vinyl-record-light' : 'ph:speaker-simple-slash-light'"
      class="size-[18px]"
      :class="{ 'gramophone-spin': isPlaying }"
      aria-hidden="true"
    />
  </button>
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

.gramophone-spin {
  animation: spin 6s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@media (prefers-reduced-motion: reduce) {
  .gramophone-spin {
    animation: none;
  }
}
</style>
