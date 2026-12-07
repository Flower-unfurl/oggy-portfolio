<script setup lang="ts">
interface PaletteItem {
  id: string
  group: 'rooms' | 'works' | 'actions'
  label: string
  sublabel?: string
  icon: string
  run: () => void
}

const { t, locale } = useI18n()
const route = useRoute()
const localePath = useLocalePath()
const switchLocalePath = useSwitchLocalePath()
const { isCommandOpen, openCommand, closeCommand, openFloorplan } = useMuseumNav()
const { openDrawer } = useCuratorialDrawer()
const { toggle: toggleAudio } = useAmbientAudio()

const query = ref('')
const activeIndex = ref(0)
const inputRef = ref<HTMLInputElement | null>(null)
const emailCopied = ref(false)

const { data: works } = await useAsyncData(
  () => `cmd-gallery-${locale.value}`,
  () => queryCollection(localeCollection('gallery', locale.value)).order('order', 'ASC').all(),
)

const { data: stages } = await useAsyncData(
  () => `cmd-stages-${locale.value}`,
  () => queryCollection(localeCollection('stages', locale.value)).order('order', 'ASC').all(),
)

async function copyEmail() {
  if (!import.meta.client) return
  try {
    await navigator.clipboard.writeText(SITE.email)
    emailCopied.value = true
    setTimeout(() => {
      emailCopied.value = false
    }, 1800)
  }
  catch {
    window.location.href = `mailto:${SITE.email}`
  }
}

function downloadFile(href: string) {
  if (!import.meta.client) return
  const link = document.createElement('a')
  link.href = href
  link.setAttribute('download', '')
  document.body.appendChild(link)
  link.click()
  link.remove()
}

const allItems = computed<PaletteItem[]>(() => {
  const roomItems: PaletteItem[] = ROOMS.map(room => ({
    id: `room-${room.key}`,
    group: 'rooms',
    label: `${room.wingCode} · ${t(`rooms.${room.key}.name`)}`,
    sublabel: t(`rooms.${room.key}.alt`),
    icon: 'ph:compass-light',
    run: () => {
      closeCommand()
      void navigateTo(localePath(room.path))
    },
  }))

  const stageItems: PaletteItem[] = (stages.value ?? []).map(item => ({
    id: `stage-${item.path}`,
    group: 'works',
    label: item.title,
    sublabel: `${item.event} · ${item.date}`,
    icon: 'ph:microphone-stage-light',
    run: () => {
      closeCommand()
      openDrawer({
        kind: 'stage',
        title: item.title,
        subtitle: `${item.event} · ${item.date}`,
        item: item as unknown as Record<string, unknown>,
      })
    },
  }))

  const workItems: PaletteItem[] = (works.value ?? []).map(work => ({
    id: `work-${work.path}`,
    group: 'works',
    label: work.title,
    sublabel: work.medium.slice(0, 3).join(' · '),
    icon: 'ph:frame-corners-light',
    run: () => {
      closeCommand()
      openDrawer({
        kind: 'work',
        title: work.title,
        subtitle: `${work.year} · ${work.role}`,
        permalink: work.path,
        item: work as unknown as Record<string, unknown>,
      })
    },
  }))

  const nextLocale = locale.value === 'vi' ? 'en' : 'vi'

  const actionItems: PaletteItem[] = [
    {
      id: 'act-floorplan',
      group: 'actions',
      label: t('command.openFloorplan'),
      icon: 'ph:map-trifold-light',
      run: () => openFloorplan(),
    },
    {
      id: 'act-email',
      group: 'actions',
      label: emailCopied.value ? t('command.copied') : t('command.copyEmail'),
      sublabel: SITE.email,
      icon: 'ph:envelope-simple-light',
      run: () => { void copyEmail() },
    },
    {
      id: 'act-cv-vi',
      group: 'actions',
      label: t('command.downloadCvVi'),
      icon: 'ph:file-arrow-down-light',
      run: () => {
        downloadFile(SITE.cv.vi)
        closeCommand()
      },
    },
    {
      id: 'act-cv-en',
      group: 'actions',
      label: t('command.downloadCvEn'),
      icon: 'ph:file-arrow-down-light',
      run: () => {
        downloadFile(SITE.cv.en)
        closeCommand()
      },
    },
    {
      id: 'act-audio',
      group: 'actions',
      label: t('command.toggleAudio'),
      icon: 'ph:vinyl-record-light',
      run: () => toggleAudio(),
    },
    {
      id: 'act-locale',
      group: 'actions',
      label: t('command.toggleLocale'),
      icon: 'ph:translate-light',
      run: () => {
        closeCommand()
        void navigateTo(switchLocalePath(nextLocale))
      },
    },
  ]

  return [...roomItems, ...stageItems, ...workItems, ...actionItems]
})

const filteredItems = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return allItems.value
  return allItems.value.filter(item =>
    item.label.toLowerCase().includes(q)
    || (item.sublabel?.toLowerCase().includes(q) ?? false),
  )
})

watch(filteredItems, () => {
  activeIndex.value = 0
})

watch(isCommandOpen, async (open) => {
  if (open) {
    query.value = ''
    activeIndex.value = 0
    await nextTick()
    inputRef.value?.focus()
  }
})

watch(() => route.path, closeCommand)

useEventListener('keydown', (event: KeyboardEvent) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    if (isCommandOpen.value) closeCommand()
    else openCommand()
    return
  }

  if (!isCommandOpen.value) return

  if (event.key === 'Escape') {
    event.preventDefault()
    closeCommand()
  }
  else if (event.key === 'ArrowDown') {
    event.preventDefault()
    if (filteredItems.value.length) {
      activeIndex.value = (activeIndex.value + 1) % filteredItems.value.length
    }
  }
  else if (event.key === 'ArrowUp') {
    event.preventDefault()
    if (filteredItems.value.length) {
      activeIndex.value = (activeIndex.value - 1 + filteredItems.value.length) % filteredItems.value.length
    }
  }
  else if (event.key === 'Enter') {
    const selected = filteredItems.value[activeIndex.value]
    if (selected) {
      event.preventDefault()
      selected.run()
    }
  }
})
</script>

<template>
  <Transition name="cmd-fade">
    <div
      v-if="isCommandOpen"
      class="cmd-backdrop fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]"
      role="dialog"
      aria-modal="true"
      :aria-label="t('nav.command')"
      @click.self="closeCommand"
    >
      <div class="cmd-panel w-full max-w-2xl overflow-hidden">
        <div class="flex items-center gap-3 border-b border-token px-5 py-4">
          <Icon
            name="ph:magnifying-glass-light"
            class="size-5 shrink-0 text-accent"
            aria-hidden="true"
          />
          <input
            ref="inputRef"
            v-model="query"
            type="text"
            class="w-full bg-transparent font-body text-base text-primary outline-none placeholder:text-muted"
            :placeholder="t('command.placeholder')"
            :aria-label="t('command.placeholder')"
          >
          <button
            type="button"
            class="shrink-0 border border-token px-2 py-1 font-mono text-[0.65rem] tracking-[0.15em] text-muted uppercase hover:text-primary"
            @click="closeCommand"
          >
            {{ t('command.escHint') }}
          </button>
        </div>

        <ul
          v-if="filteredItems.length"
          class="max-h-[56vh] overflow-y-auto p-3"
          role="listbox"
        >
          <li
            v-for="(item, idx) in filteredItems"
            :key="item.id"
          >
            <button
              type="button"
              class="cmd-item flex w-full items-center justify-between gap-4 px-4 py-3 text-left"
              :class="{ 'cmd-item--active': idx === activeIndex }"
              @mouseenter="activeIndex = idx"
              @click="item.run()"
            >
              <span class="flex items-center gap-3">
                <Icon
                  :name="item.icon"
                  class="size-4 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <span class="text-sm text-primary">{{ item.label }}</span>
              </span>
              <span
                v-if="item.sublabel"
                class="hidden font-mono text-xs text-muted sm:inline"
              >
                {{ item.sublabel }}
              </span>
            </button>
          </li>
        </ul>

        <p
          v-else
          class="px-6 py-10 text-center font-verse text-xl text-muted italic"
        >
          {{ t('command.empty') }}
        </p>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.cmd-backdrop {
  background-color: rgb(6 9 14 / 0.65);
  backdrop-filter: blur(4px);
}

.cmd-panel {
  border: 1px solid var(--surface-border);
  background-color: var(--color-obsidian);
  box-shadow: var(--shadow-museum);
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

.cmd-item {
  border-radius: 2px;
  transition: background-color 140ms var(--ease-ui);
}

.cmd-item--active {
  background-color: var(--accent-soft);
}

.cmd-fade-enter-active,
.cmd-fade-leave-active {
  transition: opacity 0.2s var(--ease-museum);
}

.cmd-fade-enter-from,
.cmd-fade-leave-to {
  opacity: 0;
}
</style>
