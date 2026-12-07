<script setup lang="ts">
import type { VersesCollectionItem } from '@nuxt/content'

interface Props {
  verse: VersesCollectionItem
  /** interlude: khoảng lặng lớn giữa các phần. salon: thẻ triết lý. */
  variant?: 'interlude' | 'salon'
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'salon',
})

const { locale } = useI18n()

/** Bản dịch chỉ hiện khi ngôn ngữ của trang khác ngôn ngữ gốc của bài thơ. */
const translation = computed(() => {
  if (props.verse.lang === locale.value) return undefined
  return locale.value === 'en' ? props.verse.translation.en : props.verse.translation.vi
})

const source = computed(() =>
  [props.verse.author, props.verse.work, props.verse.year].filter(Boolean).join(' · '),
)
</script>

<template>
  <figure
    class="verse"
    :class="[`verse--${variant}`, `verse--${verse.motif}`]"
  >
    <blockquote
      :lang="verse.lang"
      class="verse__quote font-verse italic"
    >
      {{ verse.quote.trim() }}
    </blockquote>
    <p
      v-if="translation"
      class="verse__translation mt-5 font-verse text-muted"
    >
      {{ translation.trim() }}
    </p>
    <figcaption class="mt-6 font-mono text-xs tracking-[0.2em] text-muted uppercase">
      {{ source }}
    </figcaption>
  </figure>
</template>

<style scoped>
.text-muted {
  color: var(--text-muted);
}

.verse__quote,
.verse__translation {
  white-space: pre-line;
}

.verse--salon .verse__quote {
  font-size: 1.55rem;
  line-height: 1.45;
}

.verse--salon .verse__translation {
  font-size: 1.2rem;
  line-height: 1.5;
}

.verse--interlude {
  text-align: center;
}

.verse--interlude .verse__quote {
  font-size: clamp(1.65rem, 3.2vw, 2.35rem);
  line-height: 1.4;
}

.verse--interlude .verse__translation {
  font-size: 1.25rem;
  line-height: 1.5;
}

.verse--swan .verse__quote {
  color: var(--text-primary);
}

.verse--peacock .verse__quote {
  color: var(--accent-primary);
}
</style>
