<script setup lang="ts">
const { t } = useI18n()
const head = useLocaleHead()

useHead({
  htmlAttrs: { lang: () => head.value.htmlAttrs.lang },
  link: () => head.value.link ?? [],
  meta: () => head.value.meta ?? [],
  titleTemplate: title => (title ? `${title} · ${SITE.alias}` : `${SITE.alias} · ${SITE.role}`),
})

useSeoMeta({
  description: () => t('portrait.intro'),
})
</script>

<template>
  <NuxtRouteAnnouncer />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
