<script setup lang="ts">
import type { EngravingVariant } from '~/types/museum'

interface Props {
  title: string
  src?: string
  poster?: string
  slotId?: string
  variant?: EngravingVariant
}

const props = withDefaults(defineProps<Props>(), {
  src: undefined,
  poster: undefined,
  slotId: 'work-video',
  variant: 'vine',
})

const hasVideo = computed(() => Boolean(props.src))
</script>

<template>
  <EngravingFrame
    :variant="variant"
    aspect="16 / 9"
  >
    <MediaSpecimenSlot
      :kind="hasVideo ? 'video' : 'screenshot'"
      :src="hasVideo ? src : poster"
      :poster="poster"
      :label="title"
      :slot-id="slotId"
      aspect="16 / 9"
    />
  </EngravingFrame>
</template>
