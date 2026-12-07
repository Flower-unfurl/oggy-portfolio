<!--
  Một chương trong phần "Hồ sơ & Chân dung", hiển thị thoáng với đường kẻ kiến trúc.
  Dùng trong Markdown qua MDC: ::chapter{numeral="I" kicker="Prelude"}
-->
<script setup lang="ts">
interface Props {
  numeral: string
  kicker?: string
}

withDefaults(defineProps<Props>(), {
  kicker: undefined,
})
</script>

<template>
  <section
    class="chapter-row border-t border-token py-12 md:py-16"
    data-reveal
  >
    <div class="grid gap-6 md:grid-cols-[12rem_1fr] md:gap-14">
      <div class="md:pt-1">
        <p
          class="font-display text-4xl leading-none text-accent md:text-5xl"
          aria-hidden="true"
        >
          {{ numeral }}
        </p>
        <p
          v-if="kicker"
          class="mt-3 label-mono text-muted"
        >
          {{ kicker }}
        </p>
      </div>

      <div>
        <h2 class="font-display text-3xl leading-tight text-primary md:text-4xl">
          <slot
            name="title"
            mdc-unwrap="p"
          />
        </h2>
        <div class="prose-museum mt-6">
          <slot />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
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
</style>
