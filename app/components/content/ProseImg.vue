<!--
  Ghi đè ProseImg mặc định của Nuxt Content (ảnh trong file Markdown).

  Ảnh SVG đi thẳng tới file gốc, không qua @nuxt/image (IPX). IPX chạy svgo và bộ lọc an toàn,
  xoá mọi <foreignObject>. Sơ đồ xuất từ draw.io để chữ trong <foreignObject>, nên qua IPX
  sơ đồ chỉ còn icon và mũi tên. Thẻ <img> vẫn chạy SVG trong chế độ an toàn (không chạy script).
-->
<script setup lang="ts">
interface Props {
  src?: string
  alt?: string
  width?: string | number
  height?: string | number
}

const props = withDefaults(defineProps<Props>(), {
  src: '',
  alt: '',
  width: undefined,
  height: undefined,
})

const isSvg = computed(() => /\.svg(?:[?#].*)?$/i.test(props.src))
</script>

<template>
  <img
    v-if="isSvg"
    :src="src"
    :alt="alt"
    :width="width"
    :height="height"
    loading="lazy"
    decoding="async"
  >
  <NuxtImg
    v-else
    :src="src"
    :alt="alt"
    :width="width"
    :height="height"
  />
</template>
