<script setup lang="ts">
import type { OracleCard } from '~/utils/oracle'

const { t, locale } = useI18n()

const deck = ref<OracleCard[]>([...ORACLE_CARDS])
const flippedIndex = ref<number | null>(null)
const revealedCard = ref<OracleCard | null>(null)
const copied = ref(false)
const burstActive = ref(false)

const SPARKS = Array.from({ length: 14 }, (_, idx) => {
  const angle = (idx / 14) * Math.PI * 2
  const dist = 54 + (idx % 3) * 18
  return {
    id: idx,
    tx: `${Math.round(Math.cos(angle) * dist)}px`,
    ty: `${Math.round(Math.sin(angle) * dist)}px`,
    delay: `${(idx % 4) * 35}ms`,
  }
})

function copyOf(card: OracleCard) {
  return locale.value === 'en' ? card.en : card.vi
}

function handleCardMove(event: PointerEvent) {
  if (!hasFinePointer()) return
  const el = event.currentTarget as HTMLElement | null
  if (!el) return
  const rect = el.getBoundingClientRect()
  const mx = ((event.clientX - rect.left) / rect.width) * 100
  const my = ((event.clientY - rect.top) / rect.height) * 100
  el.style.setProperty('--mx', `${mx.toFixed(1)}%`)
  el.style.setProperty('--my', `${my.toFixed(1)}%`)
}

function selectCard(index: number) {
  if (flippedIndex.value !== null) return
  const picked = deck.value[index]
  if (!picked) return
  flippedIndex.value = index
  burstActive.value = true

  const delay = prefersReducedMotion() ? 100 : 540
  setTimeout(() => {
    revealedCard.value = picked
  }, delay)
  setTimeout(() => {
    burstActive.value = false
  }, 1100)
}

function resetDeck() {
  revealedCard.value = null
  flippedIndex.value = null
  const nextDeck = [...ORACLE_CARDS]
  for (let i = nextDeck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = nextDeck[i]!
    nextDeck[i] = nextDeck[j]!
    nextDeck[j] = temp
  }
  deck.value = nextDeck
}

async function copyReflection() {
  if (!revealedCard.value || !import.meta.client) return
  const text = copyOf(revealedCard.value)
  try {
    await navigator.clipboard.writeText(`“${text.epigram}” — ${text.title}`)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 1800)
  }
  catch {
    copied.value = false
  }
}
</script>

<template>
  <div class="w-full">
    <Transition
      name="oracle-swap"
      mode="out-in"
    >
      <!-- PHA 1: 4 KHUNG TRANH ÚP MẶT VỚI ÁNH ĐỒNG CỔ SPECULAR SHEEN -->
      <div
        v-if="!revealedCard"
        key="deck"
      >
        <div class="mx-auto max-w-2xl text-center">
          <p class="label-mono text-accent">
            ✦ {{ t('oracle.eyebrow') }}
          </p>
          <h2 class="mask-reveal mt-3 font-display text-3xl text-primary sm:text-4xl md:text-5xl">
            {{ t('oracle.title') }}
          </h2>
          <p class="mt-3 font-verse text-lg text-muted italic sm:text-xl">
            {{ t('oracle.subtitle') }}
          </p>
        </div>

        <div class="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          <button
            v-for="(card, idx) in deck"
            :key="`${card.id}-${idx}`"
            type="button"
            class="oracle-slot group"
            :class="{ 'oracle-slot--flipped': flippedIndex === idx }"
            :aria-label="t('oracle.cardLabel', { numeral: toRoman(idx + 1) })"
            @pointermove="handleCardMove"
            @click="selectCard(idx)"
          >
            <div class="oracle-card-3d">
              <!-- Mặt úp cổ điển với vệt ánh sáng đồng cổ trượt theo chuột -->
              <div class="oracle-face oracle-face--back flex flex-col items-center justify-between overflow-hidden p-5 sm:p-7">
                <span
                  class="oracle-sheen pointer-events-none absolute inset-0"
                  aria-hidden="true"
                />

                <span class="relative z-10 font-mono text-xs tracking-[0.25em] text-accent">
                  {{ toRoman(idx + 1) }}
                </span>

                <!-- Ouroboros: vòng rắn tự nuốt đuôi, nét khắc đồng cổ; vệt sáng theo chuột lướt qua thân rắn -->
                <span
                  class="oracle-ouroboros relative z-10"
                  aria-hidden="true"
                />

                <span class="relative z-10 font-mono text-[0.65rem] tracking-[0.2em] text-muted uppercase transition-colors group-hover:text-accent">
                  {{ t('oracle.tapHint') }}
                </span>
              </div>

              <!-- Mặt ngửa lộ tranh -->
              <div class="oracle-face oracle-face--front overflow-hidden">
                <img
                  :src="PAINTINGS[card.id].src"
                  :alt="copyOf(card).title"
                  class="size-full object-cover"
                >
              </div>
            </div>

            <!-- Vòng bụi sáng đồng cổ nở nhẹ khi lật khung -->
            <span
              v-if="burstActive && flippedIndex === idx"
              class="pointer-events-none absolute top-1/2 left-1/2 z-30"
              aria-hidden="true"
            >
              <span
                v-for="spark in SPARKS"
                :key="spark.id"
                class="oracle-spark"
                :style="{ '--tx': spark.tx, '--ty': spark.ty, 'animationDelay': spark.delay }"
              />
            </span>
          </button>
        </div>
      </div>

      <!-- PHA 2: CHIÊM NGHIỆM BỨC TRANH VỪA LẬT -->
      <div
        v-else
        key="revealed"
        class="grid items-center gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14"
      >
        <div class="mx-auto w-full max-w-[300px] sm:max-w-[340px]">
          <EngravingFrame
            variant="seraph"
            aspect="4 / 5"
          >
            <img
              :src="PAINTINGS[revealedCard.id].src"
              :alt="copyOf(revealedCard).title"
              class="size-full object-cover"
            >
          </EngravingFrame>
        </div>

        <div>
          <p class="label-mono text-accent">
            ✦ {{ PAINTINGS[revealedCard.id].artist }} · {{ revealedCard.year }}
          </p>
          <h2 class="mask-reveal mt-2 font-display text-3xl text-primary sm:text-4xl">
            {{ copyOf(revealedCard).title }}
          </h2>

          <div class="hairline-draw mt-5 h-px w-full bg-token" />

          <div class="mt-5 grid gap-5 border-b border-token pb-6 sm:grid-cols-2">
            <div>
              <p class="label-mono text-muted">
                {{ t('oracle.artLabel') }}
              </p>
              <p class="mt-2 text-sm leading-relaxed text-body">
                {{ copyOf(revealedCard).artNote }}
              </p>
            </div>
            <div>
              <p class="label-mono text-accent">
                {{ t('oracle.lifeLabel') }}
              </p>
              <p class="mt-2 text-sm leading-relaxed text-primary">
                {{ copyOf(revealedCard).lifeReflection }}
              </p>
            </div>
          </div>

          <blockquote class="mt-6 font-verse text-2xl text-accent italic">
            “{{ copyOf(revealedCard).epigram }}”
          </blockquote>

          <div class="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              class="museum-btn-primary label-mono"
              @click="resetDeck"
            >
              <Icon
                name="ph:shuffle-light"
                class="size-4"
                aria-hidden="true"
              />
              <span>{{ t('oracle.pickAnother') }}</span>
            </button>

            <button
              type="button"
              class="vintage-btn label-mono"
              @click="copyReflection"
            >
              <Icon
                :name="copied ? 'ph:check-light' : 'ph:copy-light'"
                class="size-4"
                aria-hidden="true"
              />
              <span>{{ copied ? t('oracle.copiedQuote') : t('oracle.copyQuote') }}</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.border-token {
  border-color: var(--surface-border);
}

.bg-token {
  background-color: var(--surface-border);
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

.oracle-slot {
  --mx: 50%;
  --my: 40%;
  position: relative;
  aspect-ratio: 3 / 4;
  max-height: 46vh;
  width: 100%;
  perspective: 1200px;
  text-align: center;
}

.oracle-card-3d {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transition:
    transform 0.8s var(--ease-museum),
    box-shadow 220ms var(--ease-ui);
}

.oracle-slot:hover .oracle-card-3d {
  transform: translateY(-6px);
}

.oracle-slot--flipped .oracle-card-3d {
  transform: rotateY(180deg);
}

.oracle-face {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  border: 1px solid color-mix(in oklab, var(--accent-primary) 42%, var(--surface-border));
  background:
    radial-gradient(circle at 50% 35%, color-mix(in oklab, var(--accent-primary) 12%, transparent), transparent 68%),
    var(--surface-elevated);
  box-shadow: var(--shadow-museum);
}

.oracle-sheen {
  opacity: 0;
  background: radial-gradient(
    220px circle at var(--mx) var(--my),
    color-mix(in oklab, var(--accent-secondary) 24%, transparent) 0%,
    transparent 65%
  );
  transition: opacity 280ms var(--ease-ui);
}

.oracle-slot:hover .oracle-sheen {
  opacity: 1;
}

.oracle-slot:hover .oracle-face--back {
  border-color: var(--accent-primary);
}

.oracle-face--front {
  transform: rotateY(180deg);
}

/*
  Ảnh chỉ là khuôn (nét mực đã tách nền giấy, xem plan/06 · v4.3); màu đồng cổ do CSS tô,
  nên vệt sáng `--mx/--my` của thẻ cũng ánh lên chính các vảy rắn.
*/
.oracle-ouroboros {
  width: 56%;
  aspect-ratio: 493 / 516;
  background:
    radial-gradient(
      160px circle at var(--mx) var(--my),
      var(--color-gilt-light) 0%,
      transparent 70%
    ),
    linear-gradient(150deg, var(--accent-primary), var(--accent-secondary));
  mask: url('/paintings/processed/ouroboros-mask.webp') center / contain no-repeat;
  opacity: 0.62;
  transition:
    transform 1.6s var(--ease-museum),
    opacity 0.9s var(--ease-museum);
}

.oracle-slot:hover .oracle-ouroboros,
.oracle-slot:focus-visible .oracle-ouroboros {
  opacity: 0.95;
  transform: rotate(12deg);
}

.oracle-spark {
  position: absolute;
  width: 4px;
  height: 4px;
  border-radius: 9999px;
  background-color: var(--accent-secondary);
  animation: spark-bloom 0.85s var(--ease-museum) forwards;
}

@keyframes spark-bloom {
  0% {
    opacity: 0.95;
    transform: translate(-50%, -50%) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) scale(0.2);
  }
}

.oracle-swap-enter-active,
.oracle-swap-leave-active {
  transition: opacity 0.45s var(--ease-museum), transform 0.45s var(--ease-museum);
}

.oracle-swap-enter-from,
.oracle-swap-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

@media (prefers-reduced-motion: reduce) {
  .oracle-card-3d {
    transition: opacity 0.2s ease;
  }

  .oracle-slot:hover .oracle-card-3d {
    transform: none;
  }

  .oracle-spark {
    display: none;
  }

  .oracle-ouroboros {
    transition: opacity 0.2s ease;
  }

  .oracle-slot:hover .oracle-ouroboros {
    transform: none;
  }
}
</style>
