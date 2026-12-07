<script setup lang="ts">
const localePath = useLocalePath()
await navigateTo({ path: localePath('/'), query: { s: '2' } }, { redirectCode: 301 })
</script>

<template>
  <div />
</template>
