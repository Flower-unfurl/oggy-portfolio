<script setup lang="ts">
import type { RoomKey } from '~/utils/rooms'

/**
 * Dòng chữ nhỏ trên tiêu đề mỗi gian: chỉ nói "đang ở cánh nào".
 * Số thứ tự gian thuộc về thước Gian (CorridorRail), nên không lặp lại ở đây.
 */
const props = defineProps<{ room: RoomKey }>()

const { t } = useI18n()
const numeral = computed(() => ROOMS.find(item => item.key === props.room)?.numeral ?? '')
</script>

<template>
  <p class="label-mono wing-eyebrow">
    {{ numeral }} · {{ t(`rooms.${room}.name`) }}
  </p>
</template>

<style scoped>
.wing-eyebrow {
  color: var(--accent-primary);
}
</style>
