<script setup lang="ts">
const { locale, locales, t } = useI18n()
const switchLocalePath = useSwitchLocalePath()
</script>

<template>
  <nav
    :aria-label="t('lang.label')"
    class="flex items-center gap-2 font-mono text-xs tracking-[0.18em]"
  >
    <template
      v-for="(item, index) in locales"
      :key="item.code"
    >
      <span
        v-if="index > 0"
        class="text-subtle"
        aria-hidden="true"
      >·</span>
      <NuxtLink
        :to="switchLocalePath(item.code)"
        :lang="item.code"
        :title="item.name"
        :aria-current="item.code === locale ? 'true' : undefined"
        class="uppercase transition-colors duration-200"
        :class="item.code === locale ? 'text-accent' : 'text-muted hover:text-primary'"
      >
        {{ item.code }}
      </NuxtLink>
    </template>
  </nav>
</template>

<style scoped>
.text-primary {
  color: var(--text-primary);
}

.text-muted {
  color: var(--text-muted);
}

.text-subtle {
  color: var(--text-subtle);
}

.text-accent {
  color: var(--accent-primary);
}
</style>
