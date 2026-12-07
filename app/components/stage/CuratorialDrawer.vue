<script setup lang="ts">
const { t } = useI18n()
const route = useRoute()
const { payload, isDrawerOpen, closeDrawer } = useCuratorialDrawer()

onKeyStroke('Escape', closeDrawer)
watch(() => route.path, closeDrawer)

const workData = computed(() => (payload.value?.kind === 'work' ? payload.value.item : null))
const stageData = computed(() => (payload.value?.kind === 'stage' ? payload.value.item : null))
const noteData = computed(() => (payload.value?.kind === 'note' ? payload.value.item : null))
const storyData = computed(() => (payload.value?.kind === 'story' ? payload.value.item : null))
</script>

<template>
  <Transition name="drawer-backdrop">
    <div
      v-if="isDrawerOpen && payload"
      class="drawer-scrim fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      :aria-label="payload.title"
      @click.self="closeDrawer"
    >
      <div
        class="drawer-panel flex h-full w-full max-w-3xl flex-col"
        data-drawer-scroll
      >
        <!-- Thanh đầu ngăn kéo cố định -->
        <header class="flex items-center justify-between gap-4 border-b border-token px-6 py-4 sm:px-8">
          <div class="min-w-0">
            <p
              v-if="payload.subtitle"
              class="label-mono truncate text-accent"
            >
              {{ payload.subtitle }}
            </p>
            <h2 class="mt-1 truncate font-display text-2xl text-primary">
              {{ payload.title }}
            </h2>
          </div>

          <div class="flex shrink-0 items-center gap-2">
            <NuxtLinkLocale
              v-if="payload.permalink"
              :to="payload.permalink"
              class="drawer-tool label-mono hidden sm:inline-flex"
              @click="closeDrawer"
            >
              <span>{{ t('drawer.openFullPage') }}</span>
              <Icon
                name="ph:arrow-up-right-light"
                class="size-4"
                aria-hidden="true"
              />
            </NuxtLinkLocale>

            <button
              type="button"
              class="drawer-tool label-mono"
              :aria-label="t('drawer.close')"
              @click="closeDrawer"
            >
              <span>{{ t('nav.close') }}</span>
              <Icon
                name="ph:x-light"
                class="size-4"
                aria-hidden="true"
              />
            </button>
          </div>
        </header>

        <!-- Nội dung cuộn độc lập bên trong Drawer -->
        <div class="min-h-0 flex-1 overflow-y-auto px-6 py-8 sm:px-10">
          <!-- LOẠI 1: DỰ ÁN & BẢN VẼ BLUEPRINT -->
          <template v-if="workData">
            <FramedVideo
              :title="String(workData.title ?? '')"
              :src="typeof workData.video === 'string' ? workData.video : undefined"
              :poster="typeof workData.poster === 'string' ? workData.poster : undefined"
              :variant="getGalleryWorkFrame(Number(workData.order ?? 1) - 1)"
              slot-id="drawer-work-video"
            />

            <div class="mt-8 flex flex-col gap-6 border-b border-token pb-8 sm:flex-row sm:items-start sm:justify-between">
              <MuseumPlaque
                class="flex-1"
                :title="String(workData.title ?? '')"
                :year="Number(workData.year ?? 2026)"
                :medium="Array.isArray(workData.medium) ? workData.medium.map(String) : []"
                :role="typeof workData.role === 'string' ? workData.role : undefined"
                :dimensions="typeof workData.dimensions === 'string' ? workData.dimensions : undefined"
                heading-tag="h3"
              />
              <div class="flex flex-wrap gap-3">
                <a
                  v-if="typeof workData.repo === 'string'"
                  :href="workData.repo"
                  target="_blank"
                  rel="noopener"
                  class="vintage-btn label-mono"
                >
                  <Icon
                    name="ph:github-logo-light"
                    class="size-4"
                    aria-hidden="true"
                  />
                  <span>{{ t('gallery.repo') }}</span>
                </a>
                <a
                  v-if="typeof workData.demo === 'string'"
                  :href="workData.demo"
                  target="_blank"
                  rel="noopener"
                  class="museum-btn-primary label-mono"
                >
                  <span>{{ t('gallery.demo') }}</span>
                </a>
              </div>
            </div>

            <ContentRenderer :value="workData" />
          </template>

          <!-- LOẠI 2: MY STAGE — RECAP SỰ KIỆN SPEAKER -->
          <template v-else-if="stageData">
            <EngravingFrame
              variant="vine"
              aspect="16 / 9"
            >
              <MediaSpecimenSlot
                kind="screenshot"
                :src="typeof stageData.poster === 'string' ? stageData.poster : undefined"
                :label="String(stageData.event ?? stageData.title ?? '')"
                slot-id="drawer-stage-photo"
                aspect="16 / 9"
              />
            </EngravingFrame>

            <dl class="mt-8 grid gap-4 border-y border-token py-6 sm:grid-cols-3">
              <div>
                <dt class="label-mono text-muted">
                  {{ t('stage.locationLabel') }}
                </dt>
                <dd class="mt-1 text-sm text-primary">
                  {{ stageData.location }}
                </dd>
              </div>
              <div>
                <dt class="label-mono text-muted">
                  {{ t('stage.audienceLabel') }}
                </dt>
                <dd class="mt-1 text-sm text-primary">
                  {{ stageData.audience }}
                </dd>
              </div>
              <div>
                <dt class="label-mono text-muted">
                  {{ t('stage.roleLabel') }}
                </dt>
                <dd class="mt-1 text-sm text-accent">
                  {{ stageData.role }}
                </dd>
              </div>
            </dl>

            <div class="mt-8">
              <ContentRenderer
                :value="stageData"
                class="prose-museum"
              />
            </div>
          </template>

          <!-- LOẠI 3: GHI CHÉP KỸ THUẬT -->
          <template v-else-if="noteData">
            <p class="font-verse text-2xl leading-relaxed text-muted italic">
              {{ noteData.description }}
            </p>
            <OrnamentDivider class="my-8" />
            <ContentRenderer
              :value="noteData"
              class="prose-museum"
            />
          </template>

          <!-- LOẠI 4: TỰ SỰ 7 CHƯƠNG (ABOUT.MD) -->
          <template v-else-if="storyData">
            <p class="font-verse text-2xl leading-relaxed text-muted italic">
              {{ t('drawer.storySubtitle') }}
            </p>
            <div class="mt-6">
              <ContentRenderer :value="storyData" />
            </div>
          </template>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.drawer-scrim {
  background-color: rgb(6 9 14 / 0.72);
  backdrop-filter: blur(4px);
}

.drawer-panel {
  border-left: 1px solid var(--surface-border);
  background-color: var(--color-obsidian);
  box-shadow: -24px 0 64px rgb(0 0 0 / 0.65);
}

.border-token {
  border-color: var(--surface-border);
}

.text-primary {
  color: var(--text-primary);
}

.text-muted {
  color: var(--text-muted);
}

.text-accent {
  color: var(--accent-primary);
}

.drawer-tool {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.25rem;
  padding: 0.35rem 0.75rem;
  border: 1px solid var(--surface-border);
  font-size: 0.68rem;
  color: var(--text-muted);
  transition: color 150ms var(--ease-ui), border-color 150ms var(--ease-ui);
}

.drawer-tool:hover {
  color: var(--accent-primary);
  border-color: var(--accent-primary);
}

.drawer-backdrop-enter-active,
.drawer-backdrop-leave-active {
  transition: opacity 0.35s var(--ease-museum);
}

.drawer-backdrop-enter-active .drawer-panel,
.drawer-backdrop-leave-active .drawer-panel {
  transition: transform 0.45s var(--ease-museum);
}

.drawer-backdrop-enter-from,
.drawer-backdrop-leave-to {
  opacity: 0;
}

.drawer-backdrop-enter-from .drawer-panel,
.drawer-backdrop-leave-to .drawer-panel {
  transform: translateX(100%);
}

.drawer-panel :deep(.codex-stage) {
  padding-inline: 0;
}

.drawer-panel :deep(.codex-bar) {
  top: 0;
}
</style>
