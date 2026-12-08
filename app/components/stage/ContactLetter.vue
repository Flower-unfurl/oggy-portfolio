<script setup lang="ts">
import type { SiteLocale } from '~/utils/site'

/**
 * Lá thư ngỏ ở Gian 2 của Cánh IV: lời chào, thư, chữ ký và hai việc chính
 * (gửi email, tải CV) đặt ngay dưới thư để nhà tuyển dụng không phải tìm.
 * Các đoạn thư thấm mực lần lượt mỗi lần gian được mở (slide được mount lại theo key).
 */
const { t, locale } = useI18n()
const copied = ref(false)

const cvHref = computed(() => SITE.cv[locale.value as SiteLocale] ?? SITE.cv.vi)

async function copyAddress() {
  if (!import.meta.client) return
  try {
    await navigator.clipboard.writeText(SITE.email)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 1800)
  }
  catch {
    window.location.href = `mailto:${SITE.email}`
  }
}
</script>

<template>
  <EngravingFrame
    variant="rose"
    mount
    bleed
  >
    <div class="museum-slate p-6 sm:p-8">
      <WingEyebrow room="archive" />
      <h2 class="mask-reveal mt-2 font-display text-3xl text-primary sm:text-4xl">
        {{ t('slides.archive.contact') }}
      </h2>

      <p
        class="ink-line mt-5 font-verse text-2xl text-primary italic"
        style="--ink-step: 0"
      >
        {{ t('correspondence.salutation') }}
      </p>
      <p
        class="ink-line mt-3 text-sm leading-relaxed text-body sm:text-base"
        style="--ink-step: 1"
      >
        {{ t('correspondence.letter') }}
      </p>
      <p
        class="ink-line mt-4 font-verse text-2xl text-accent italic"
        style="--ink-step: 2"
      >
        {{ t('correspondence.signoff') }} {{ SITE.name }}
      </p>
      <svg
        class="letter-flourish mt-1 h-2 w-40 text-accent"
        viewBox="0 0 160 8"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M1 5.5 C 40 1.5, 90 1.5, 130 4.5 S 152 6.5, 159 3"
          stroke="currentColor"
          stroke-width="1.1"
          vector-effect="non-scaling-stroke"
          stroke-linecap="round"
          pathLength="1"
        />
      </svg>

      <div
        class="ink-line mt-6 flex flex-wrap items-center gap-3"
        style="--ink-step: 3"
      >
        <a
          :href="`mailto:${SITE.email}`"
          class="museum-btn-primary label-mono w-full justify-center sm:w-auto"
        >
          <Icon
            name="ph:envelope-simple-light"
            class="size-4"
            aria-hidden="true"
          />
          <span>{{ t('correspondence.write') }}</span>
        </a>
        <a
          :href="cvHref"
          download
          class="vintage-btn label-mono w-full justify-center sm:w-auto"
        >
          <Icon
            name="ph:file-arrow-down-light"
            class="size-4"
            aria-hidden="true"
          />
          <span>{{ t('correspondence.downloadCv') }}</span>
        </a>
        <button
          type="button"
          class="museum-link label-mono mx-auto text-muted hover:text-primary sm:mx-0 sm:ml-1"
          @click="copyAddress"
        >
          <Icon
            :name="copied ? 'ph:check-light' : 'ph:copy-light'"
            class="size-4"
            aria-hidden="true"
          />
          <span aria-live="polite">{{ copied ? t('correspondence.copiedEmail') : t('correspondence.copyEmail') }}</span>
        </button>
      </div>

      <div
        class="ink-line mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-token pt-4"
        style="--ink-step: 4"
      >
        <span class="label-mono text-muted">{{ t('correspondence.elsewhere') }}</span>
        <a
          v-for="social in SITE.socials"
          :key="social.key"
          :href="social.href"
          target="_blank"
          rel="noopener noreferrer"
          class="museum-link text-sm text-body hover:text-primary"
        >
          <Icon
            :name="social.icon"
            class="size-4 text-accent"
            aria-hidden="true"
          />
          <span>{{ social.label }}</span>
          <span
            class="text-xs text-muted"
            aria-hidden="true"
          >↗</span>
          <span class="sr-only">({{ t('correspondence.newTab') }})</span>
        </a>
      </div>
    </div>
  </EngravingFrame>
</template>

<style scoped>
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

/* Mực thấm: mờ và nhòe như nét bút vừa chạm giấy, rồi rõ dần theo thứ tự đọc. */
.ink-line {
  animation: ink-bleed 0.9s var(--ease-museum) backwards;
  animation-delay: calc(380ms + var(--ink-step, 0) * 140ms);
}

/* Nét gạch dưới chữ ký vẽ sau cùng, khớp lúc tranh bên phải tụ pixel xong. */
.letter-flourish path {
  stroke-dasharray: 1;
  stroke-dashoffset: 0;
  animation: flourish-draw 1.1s var(--ease-museum) 1.9s backwards;
}

@keyframes ink-bleed {
  from {
    opacity: 0;
    filter: blur(4px);
    transform: translateY(6px);
  }
}

@keyframes flourish-draw {
  from {
    stroke-dashoffset: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ink-line,
  .letter-flourish path {
    animation: none;
  }
}
</style>
