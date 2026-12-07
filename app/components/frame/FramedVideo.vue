<script setup lang="ts">
interface Props {
  title: string
  src?: string
  poster?: string
  slotId?: string
}

withDefaults(defineProps<Props>(), {
  src: undefined,
  poster: undefined,
  slotId: 'work-video',
})
</script>

<template>
  <EngravingFrame
    variant="vine"
    aspect="16 / 9"
  >
    <MediaSpecimenSlot
      kind="video"
      :src="src"
      :poster="poster"
      :label="title"
      :slot-id="slotId"
      aspect="16 / 9"
    />
  </EngravingFrame>
</template>
