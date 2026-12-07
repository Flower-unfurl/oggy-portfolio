<!--
  Khoảng lặng bằng thơ giữa các chương, điểm xuyết hoa văn góc 5.webp.
  Dùng trong Markdown: ::verse-interlude{verse="rilke-swan"}
-->
<script setup lang="ts">
interface Props {
  verse: string
}

const props = defineProps<Props>()

const { data } = await useAsyncData(`verse-${props.verse}`, () =>
  queryCollection('verses').where('stem', '=', `verses/${props.verse}`).first(),
)
</script>

<template>
  <aside
    v-if="data"
    class="py-12 md:py-16"
    data-reveal
  >
    <EngravingFrame
      variant="floral"
      class="verse-interlude-box mx-auto max-w-4xl px-7 py-12 md:px-14 md:py-16"
    >
      <OrnamentDivider
        :motif="data.motif"
        class="mb-10"
      />
      <VerseCard
        :verse="data"
        variant="interlude"
      />
    </EngravingFrame>
  </aside>
</template>

<style scoped>
.verse-interlude-box {
  border: 1px solid var(--surface-border);
  background-color: var(--surface-elevated);
}
</style>
