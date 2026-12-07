<script setup lang="ts">
import type { Room, RoomKey } from '~/utils/rooms'

const { t } = useI18n()
const route = useRoute()
const localePath = useLocalePath()
const { isFloorplanOpen, closeFloorplan, openCommand } = useMuseumNav()

const currentRoom = computed(() => findRoom(stripLocalePrefix(route.path)))
const previewKey = ref<RoomKey>('portrait')

const previewRoom = computed<Room>(() =>
  ROOMS.find(r => r.key === previewKey.value) ?? ROOMS[0]!,
)

const previewPainting = computed(() => PAINTINGS[previewRoom.value.painting])

watch(isFloorplanOpen, (open) => {
  if (open) previewKey.value = currentRoom.value?.key ?? 'portrait'
})

watch(() => route.path, closeFloorplan)
onKeyStroke('Escape', closeFloorplan)
</script>

<template>
  <Transition name="floorplan-fade">
    <div
      v-if="isFloorplanOpen"
      id="museum-floorplan"
      class="floorplan-overlay fixed inset-0 z-50 overflow-y-auto px-6 py-8 md:px-10 md:py-12"
      role="dialog"
      aria-modal="true"
      :aria-label="t('floorplan.title')"
    >
      <div class="mx-auto max-w-6xl">
        <div class="flex items-start justify-between gap-6 border-b border-token pb-6">
          <div>
            <p class="label-mono text-accent">
              {{ t('floorplan.eyebrow') }}
            </p>
            <h2 class="mt-2 font-display text-3xl text-primary md:text-4xl">
              {{ t('floorplan.title') }}
            </h2>
            <p class="mt-2 max-w-xl text-sm text-muted">
              {{ t('floorplan.subtitle') }}
            </p>
          </div>

          <div class="flex items-center gap-3">
            <button
              type="button"
              class="floorplan-close label-mono hidden sm:inline-flex"
              @click="openCommand"
            >
              <Icon
                name="ph:command-light"
                class="size-4"
                aria-hidden="true"
              />
              <span>Ctrl + K</span>
            </button>

            <button
              type="button"
              class="floorplan-close label-mono"
              @click="closeFloorplan"
            >
              <span>{{ t('nav.close') }}</span>
              <Icon
                name="ph:x-light"
                class="size-4"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        <div class="mt-10 grid items-center gap-10 lg:grid-cols-[1.35fr_1fr]">
          <!-- Sơ đồ mặt bằng SVG 4 cánh Tứ phương đối xứng -->
          <div class="floorplan-board p-4 sm:p-6">
            <svg
              viewBox="0 0 640 400"
              class="w-full"
              role="navigation"
              :aria-label="t('floorplan.title')"
            >
              <!-- Hành lang chữ thập nối 4 cánh quanh Sân Thiên nga & Công -->
              <g
                fill="none"
                stroke="currentColor"
                stroke-dasharray="4 4"
                stroke-opacity="0.4"
                class="text-muted"
              >
                <line
                  x1="320"
                  y1="126"
                  x2="320"
                  y2="274"
                />
                <line
                  x1="232"
                  y1="200"
                  x2="408"
                  y2="200"
                />
              </g>

              <!-- Sân Thiên nga & Chim công trung tâm -->
              <circle
                cx="320"
                cy="200"
                r="38"
                class="courtyard-ring"
              />
              <text
                x="320"
                y="196"
                text-anchor="middle"
                class="courtyard-text"
              >
                ✦
              </text>
              <text
                x="320"
                y="213"
                text-anchor="middle"
                class="courtyard-sub"
              >
                {{ t('floorplan.courtyard') }}
              </text>

              <!-- 4 Cánh đối xứng I · II · III · IV -->
              <g
                v-for="room in ROOMS"
                :key="room.key"
                class="wing-box"
                :class="{
                  'wing-box--dark': room.atmosphere === 'sanctum',
                  'wing-box--active': previewKey === room.key,
                  'wing-box--current': currentRoom?.key === room.key,
                }"
                tabindex="0"
                role="link"
                :aria-label="`${room.wingCode} · ${t(`rooms.${room.key}.name`)}`"
                @mouseenter="previewKey = room.key"
                @focus="previewKey = room.key"
                @click="navigateTo(localePath(room.path)); closeFloorplan()"
                @keydown.enter.prevent="navigateTo(localePath(room.path)); closeFloorplan()"
              >
                <rect
                  :x="room.floorplan.x"
                  :y="room.floorplan.y"
                  :width="room.floorplan.w"
                  :height="room.floorplan.h"
                  rx="2"
                  class="wing-box__rect"
                />
                <text
                  :x="room.floorplan.x + 14"
                  :y="room.floorplan.y + 24"
                  class="wing-box__code"
                >
                  {{ room.wingCode }}
                </text>
                <text
                  :x="room.floorplan.x + room.floorplan.w / 2"
                  :y="room.floorplan.y + room.floorplan.h / 2 + 5"
                  text-anchor="middle"
                  class="wing-box__name"
                >
                  {{ t(`rooms.${room.key}.name`) }}
                </text>
                <text
                  v-if="currentRoom?.key === room.key"
                  :x="room.floorplan.x + room.floorplan.w - 14"
                  :y="room.floorplan.y + 24"
                  text-anchor="end"
                  class="wing-box__here"
                >
                  ●
                </text>
              </g>
            </svg>
          </div>

          <!-- Thẻ xem trước cánh đang chọn -->
          <div class="floorplan-preview p-6 sm:p-8">
            <div class="flex items-center justify-between gap-3">
              <span class="label-mono text-accent">
                {{ previewRoom.wingCode }} · {{ previewRoom.atmosphere === 'sanctum' ? t('floorplan.darkWing') : t('floorplan.lightWing') }}
              </span>
              <span
                v-if="currentRoom?.key === previewRoom.key"
                class="font-mono text-[0.65rem] tracking-[0.18em] text-live uppercase"
              >
                ● {{ t('floorplan.current') }}
              </span>
            </div>

            <h3 class="mt-3 font-display text-3xl text-primary">
              {{ t(`rooms.${previewRoom.key}.name`) }}
            </h3>
            <p class="mt-1 font-verse text-lg text-muted italic">
              {{ t(`rooms.${previewRoom.key}.alt`) }}
            </p>

            <div class="mt-5 aspect-[16/9] overflow-hidden border border-token">
              <img
                :src="previewPainting.src"
                :alt="t(`rooms.${previewRoom.key}.name`)"
                class="size-full object-cover transition-transform duration-500 ease-(--ease-museum) hover:scale-[1.03]"
              >
            </div>

            <p class="mt-5 text-sm leading-relaxed text-body">
              {{ t(`rooms.${previewRoom.key}.summary`) }}
            </p>

            <div class="mt-6 flex flex-wrap items-center gap-4">
              <NuxtLinkLocale
                :to="previewRoom.path"
                class="museum-btn-primary label-mono"
                @click="closeFloorplan"
              >
                <span>{{ t('floorplan.enterWing') }}</span>
                <span aria-hidden="true">→</span>
              </NuxtLinkLocale>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.floorplan-overlay {
  background-color: color-mix(in oklab, var(--surface-bg) 97%, transparent);
}

.border-token {
  border-color: var(--surface-border);
}

.text-primary {
  color: var(--text-primary);
}

.text-body {
  color: var(--text-body);
}

.text-muted {
  color: var(--text-muted);
}

.text-accent {
  color: var(--accent-primary);
}

.text-live {
  color: var(--accent-live);
}

.floorplan-close {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.5rem;
  padding: 0.45rem 0.9rem;
  border: 1px solid var(--surface-border);
  color: var(--text-muted);
  transition: color 150ms var(--ease-ui), border-color 150ms var(--ease-ui);
}

.floorplan-close:hover {
  color: var(--text-primary);
  border-color: var(--accent-primary);
}

.floorplan-board,
.floorplan-preview {
  border: 1px solid var(--surface-border);
  background-color: var(--surface-elevated);
}

.courtyard-ring {
  fill: var(--surface-bg);
  stroke: var(--surface-border);
  stroke-width: 1;
}

.courtyard-text {
  fill: var(--accent-primary);
  font-size: 13px;
}

.courtyard-sub {
  fill: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 7px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.wing-box {
  cursor: pointer;
}

.wing-box__rect {
  fill: var(--surface-bg);
  stroke: var(--surface-border);
  stroke-width: 1.25;
  transition: stroke 180ms var(--ease-ui), fill 180ms var(--ease-ui);
}

.wing-box--dark .wing-box__rect {
  fill: var(--color-abyss);
  stroke: var(--color-brass);
  stroke-opacity: 0.55;
}

.wing-box--active .wing-box__rect,
.wing-box:hover .wing-box__rect {
  stroke: var(--accent-primary);
  stroke-width: 2;
  stroke-opacity: 1;
}

.wing-box__code {
  fill: var(--accent-primary);
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.2em;
}

.wing-box__name {
  fill: var(--text-primary);
  font-family: var(--font-display);
  font-size: 13px;
}

.wing-box__here {
  fill: var(--accent-live);
  font-size: 10px;
}

.floorplan-fade-enter-active,
.floorplan-fade-leave-active {
  transition: opacity 0.35s var(--ease-museum);
}

.floorplan-fade-enter-from,
.floorplan-fade-leave-to {
  opacity: 0;
}
</style>
