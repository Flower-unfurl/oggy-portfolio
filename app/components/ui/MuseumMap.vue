<script setup lang="ts">
import type { Room } from '~/utils/rooms'

const { t } = useI18n()
const route = useRoute()
const { openFloorplan } = useMuseumNav()
const { goTo } = useExhibitionStage()

const currentRoom = computed(() => findRoom(stripLocalePrefix(route.path)))

function isCurrent(room: Room) {
  return currentRoom.value?.key === room.key
}

function handleLogoClick() {
  if (currentRoom.value?.key === 'portrait') {
    goTo(0)
  }
}
</script>

<template>
  <header class="museum-header atmosphere-surface fixed inset-x-0 top-0 z-30">
    <div class="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-6">
      <!-- TRÁI: Chữ ký OggyKhang về đầu cánh I -->
      <NuxtLinkLocale
        to="/"
        class="font-script text-[1.9rem] leading-none text-accent transition-opacity duration-200 hover:opacity-85"
        :aria-label="t('nav.home')"
        @click="handleLogoClick"
      >
        {{ SITE.alias }}
      </NuxtLinkLocale>

      <!-- GIỮA: 4 Cánh ngắn gọn, khoảng thở rộng rãi -->
      <nav
        class="hidden md:block"
        :aria-label="t('nav.map')"
      >
        <ul class="flex items-center gap-9 lg:gap-11">
          <li
            v-for="room in MENU_ROOMS"
            :key="room.key"
          >
            <NuxtLinkLocale
              :to="room.path"
              class="room-link"
              :class="{ 'room-link--current': isCurrent(room) }"
              :aria-current="isCurrent(room) ? 'page' : undefined"
            >
              <span class="font-mono text-[0.65rem] tracking-[0.18em] text-accent/85">{{ room.numeral }}</span>
              <span>{{ t(`rooms.${room.key}.short`) }}</span>
            </NuxtLinkLocale>
          </li>
        </ul>
      </nav>

      <!-- PHẢI: Đúng 3 điểm chạm tinh giản không viền -->
      <div class="flex items-center gap-4 sm:gap-5">
        <button
          type="button"
          class="header-action"
          :aria-label="t('nav.openMap')"
          :title="t('nav.openMap')"
          @click="openFloorplan"
        >
          <Icon
            name="ph:compass-light"
            class="size-[18px]"
            aria-hidden="true"
          />
          <span class="hidden lg:inline">{{ t('nav.map') }}</span>
        </button>

        <Gramophone />
        <LanguageSwitch />
      </div>
    </div>

    <div
      class="header-hairline h-px w-full"
      aria-hidden="true"
    />
  </header>
</template>

<style scoped>
/*
  Sương mỏng trên trần phòng tranh (plan/06 · v4.3): tối ở mép trên để chữ dễ đọc, tan dần về trong suốt.
  Lớp làm mờ nằm ở ::before và cũng tan theo mặt nạ, nên không còn mép cắt cứng giữa header và tranh nền.
*/
.museum-header {
  isolation: isolate;
  background: linear-gradient(
    180deg,
    color-mix(in oklab, var(--surface-bg) 72%, transparent) 0%,
    color-mix(in oklab, var(--surface-bg) 38%, transparent) 62%,
    transparent 100%
  );
}

.museum-header::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  backdrop-filter: blur(6px);
  mask-image: linear-gradient(180deg, black 0%, black 45%, transparent 100%);
  pointer-events: none;
}

.header-hairline {
  background: linear-gradient(
    90deg,
    transparent 0%,
    color-mix(in oklab, var(--surface-border) 45%, transparent) 30%,
    color-mix(in oklab, var(--surface-border) 45%, transparent) 70%,
    transparent 100%
  );
}

.text-accent {
  color: var(--accent-primary);
}

.text-accent\/85 {
  color: color-mix(in oklab, var(--accent-primary) 85%, transparent);
}

.room-link {
  position: relative;
  display: inline-flex;
  align-items: baseline;
  gap: 0.5rem;
  padding-block: 0.45rem;
  white-space: nowrap;
  font-size: 0.92rem;
  letter-spacing: 0.02em;
  color: var(--text-muted);
  transition: color 180ms var(--ease-ui);
}

.room-link::after {
  content: "";
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 1.5px;
  background: linear-gradient(90deg, var(--accent-primary), var(--accent-secondary));
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 320ms var(--ease-museum);
}

.room-link:hover,
.room-link--current {
  color: var(--text-primary);
}

.room-link--current::after,
.room-link:hover::after {
  transform: scaleX(1);
}

.header-action {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.25rem;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--text-muted);
  transition: color 180ms var(--ease-ui);
}

.header-action:hover {
  color: var(--accent-primary);
}
</style>
