<script setup lang="ts">
const { locale, locales, t } = useI18n()
const { pathFor, switchTo } = useLocaleSwap()

/** Giữ hành vi gốc của trình duyệt cho Ctrl/⌘-click, chuột giữa (mở tab mới). */
function isPlainClick(event: MouseEvent): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
}

function onSelect(event: MouseEvent, code: typeof locale.value) {
  if (!isPlainClick(event)) return
  event.preventDefault()
  if (code === locale.value) return
  switchTo(code)
}
</script>

<template>
  <nav
    :aria-label="t('lang.label')"
    class="flex items-center gap-2 font-mono text-xs tracking-[0.18em]"
  >
    <template
      v-for="(item, index) in locales"
      :key="item.code"
    >
      <span
        v-if="index > 0"
        class="text-subtle"
        aria-hidden="true"
      >·</span>
      <a
        :href="pathFor(item.code)"
        :lang="item.code"
        :hreflang="item.code"
        :title="item.name"
        :aria-current="item.code === locale ? 'true' : undefined"
        class="uppercase transition-colors duration-200"
        :class="item.code === locale ? 'text-accent' : 'text-muted hover:text-primary'"
        @click="onSelect($event, item.code)"
      >
        {{ item.code }}
      </a>
    </template>
  </nav>
</template>

<style scoped>
.text-primary {
  color: var(--text-primary);
}

.text-muted {
  color: var(--text-muted);
}

.text-subtle {
  color: var(--text-subtle);
}

.text-accent {
  color: var(--accent-primary);
}
</style>
