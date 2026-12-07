<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps<{ error: NuxtError }>()

const { t } = useI18n()
const localePath = useLocalePath()

useHead({ title: () => t('error.title') })

function goHome() {
  clearError({ redirect: localePath('/') })
}
</script>

<template>
  <NuxtLayout>
    <section class="mx-auto grid min-h-[80dvh] max-w-2xl place-items-center px-6 pt-32 text-center">
      <div>
        <p class="label-mono text-accent">
          {{ error.statusCode }}
        </p>
        <h1 class="mt-4 font-display text-4xl text-primary md:text-5xl">
          {{ t('error.title') }}
        </h1>
        <OrnamentDivider
          class="my-10"
          motif="swan"
        />
        <p class="font-verse text-2xl text-muted italic">
          {{ t('error.body') }}
        </p>
        <button
          type="button"
          class="vintage-btn mt-12 label-mono"
          @click="goHome"
        >
          {{ t('error.back') }}
        </button>
      </div>
    </section>
  </NuxtLayout>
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
</style>
