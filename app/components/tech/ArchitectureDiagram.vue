<script setup lang="ts">
const { t } = useI18n()

type NodeId = 'ci' | 'container' | 'iac' | 'compute' | 'data'

interface ArchNode {
  id: NodeId
  x: number
  y: number
  icon: string
}

const NODES: readonly ArchNode[] = [
  { id: 'ci', x: 76, y: 120, icon: 'ph:git-branch-light' },
  { id: 'container', x: 218, y: 120, icon: 'ph:cube-light' },
  { id: 'iac', x: 360, y: 120, icon: 'ph:blueprint-light' },
  { id: 'compute', x: 502, y: 120, icon: 'ph:cpu-light' },
  { id: 'data', x: 644, y: 120, icon: 'ph:database-light' },
]

const METRIC_KEYS = ['deploy', 'rollback', 'drift', 'rebuild'] as const

const activeId = ref<NodeId>('iac')
const isPaused = ref(false)

onMounted(() => {
  if (prefersReducedMotion()) isPaused.value = true
})
</script>

<template>
  <div class="arch-board atmosphere-surface">
    <div class="flex flex-wrap items-center justify-between gap-4 border-b border-token pb-5">
      <div>
        <p class="label-mono text-accent">
          {{ t('architecture.eyebrow') }}
        </p>
        <h3 class="mt-2 font-display text-2xl text-primary sm:text-3xl">
          {{ t('architecture.title') }}
        </h3>
      </div>

      <button
        type="button"
        class="arch-pause label-mono"
        :aria-pressed="isPaused"
        @click="isPaused = !isPaused"
      >
        <Icon
          :name="isPaused ? 'ph:play-light' : 'ph:pause-light'"
          class="size-4"
          aria-hidden="true"
        />
        <span>{{ isPaused ? t('architecture.play') : t('architecture.pause') }}</span>
      </button>
    </div>

    <!-- Sơ đồ SVG với xung dữ liệu chạy dọc đường kết nối -->
    <div class="mt-5 overflow-x-auto pb-1">
      <svg
        viewBox="0 0 720 200"
        class="max-h-[210px] min-w-[580px] w-full"
        role="img"
        :aria-label="t('architecture.title')"
      >
        <defs>
          <pattern
            id="arch-grid"
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="currentColor"
              stroke-opacity="0.08"
              stroke-width="1"
            />
          </pattern>
        </defs>

        <rect
          width="720"
          height="220"
          fill="url(#arch-grid)"
          class="text-tech"
        />

        <!-- Đường mạch chính nối 5 tầng -->
        <line
          x1="76"
          y1="120"
          x2="644"
          y2="120"
          class="arch-track"
        />

        <!-- Xung ánh sáng di chuyển dọc pipeline -->
        <circle
          v-if="!isPaused"
          r="4"
          cy="120"
          class="arch-pulse"
        />
        <circle
          v-if="!isPaused"
          r="3"
          cy="120"
          class="arch-pulse arch-pulse--delayed"
        />

        <!-- Nhánh VPC & Availability Zones minh họa ở nút IaC -> Compute -> Data -->
        <rect
          x="306"
          y="42"
          width="392"
          height="146"
          rx="4"
          fill="none"
          stroke="currentColor"
          stroke-dasharray="4 4"
          stroke-opacity="0.35"
          class="text-tech"
        />
        <text
          x="320"
          y="60"
          class="arch-zone-label"
        >
          AWS VPC · 2 AZ · PRIVATE SUBNET
        </text>

        <!-- Các nút kiến trúc có thể chọn -->
        <g
          v-for="(node, idx) in NODES"
          :key="node.id"
          class="arch-node"
          :class="{ 'arch-node--active': activeId === node.id }"
          tabindex="0"
          role="button"
          :aria-pressed="activeId === node.id"
          :aria-label="t(`architecture.nodes.${node.id}.title`)"
          @click="activeId = node.id"
          @mouseenter="activeId = node.id"
          @keydown.enter.prevent="activeId = node.id"
          @keydown.space.prevent="activeId = node.id"
        >
          <rect
            :x="node.x - 54"
            :y="node.y - 34"
            width="108"
            height="68"
            rx="3"
            class="arch-node__box"
          />
          <text
            :x="node.x"
            :y="node.y - 8"
            text-anchor="middle"
            class="arch-node__step"
          >
            0{{ idx + 1 }}
          </text>
          <text
            :x="node.x"
            :y="node.y + 14"
            text-anchor="middle"
            class="arch-node__name"
          >
            {{ node.id.toUpperCase() }}
          </text>
        </g>
      </svg>
    </div>

    <!-- Chi tiết tầng đang chọn + 4 chỉ số vận hành thực tế -->
    <div class="mt-6 grid gap-8 border-t border-token pt-6 lg:grid-cols-[1.3fr_1fr]">
      <div>
        <div class="flex items-center gap-3">
          <span class="label-mono text-tech">
            {{ t(`architecture.nodes.${activeId}.tag`) }}
          </span>
          <span class="text-subtle">·</span>
          <span class="font-display text-xl text-primary">
            {{ t(`architecture.nodes.${activeId}.title`) }}
          </span>
        </div>
        <p class="mt-3 max-w-2xl text-body">
          {{ t(`architecture.nodes.${activeId}.detail`) }}
        </p>
        <p class="mt-3 font-mono text-xs text-muted">
          {{ t('architecture.inspectHint') }}
        </p>
      </div>

      <dl class="grid grid-cols-2 gap-4">
        <div
          v-for="key in METRIC_KEYS"
          :key="key"
          class="border-l border-token pl-4"
        >
          <dt class="font-mono text-[0.7rem] tracking-[0.16em] text-muted uppercase">
            {{ t(`architecture.metrics.${key}`) }}
          </dt>
          <dd class="mt-1 font-display text-xl text-primary">
            {{ t(`architecture.metrics.${key}Val`) }}
          </dd>
        </div>
      </dl>
    </div>
  </div>
</template>

<style scoped>
.arch-board {
  padding: clamp(1.25rem, 2.5vw, 2rem);
  border: 1px solid var(--surface-border);
  background-color: var(--surface-elevated);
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

.text-subtle {
  color: var(--text-subtle);
}

.text-accent {
  color: var(--accent-primary);
}

.text-tech {
  color: var(--accent-tech);
}

.arch-pause {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.25rem;
  padding: 0.35rem 0.9rem;
  border: 1px solid var(--surface-border);
  color: var(--text-muted);
  font-size: 0.7rem;
  transition: color 150ms var(--ease-ui), border-color 150ms var(--ease-ui);
}

.arch-pause:hover {
  color: var(--accent-primary);
  border-color: var(--accent-primary);
}

.arch-track {
  stroke: var(--accent-tech);
  stroke-width: 1.5;
  stroke-opacity: 0.45;
}

.arch-pulse {
  fill: var(--accent-live);
  animation: pulse-travel 3.4s linear infinite;
}

.arch-pulse--delayed {
  fill: var(--accent-tech);
  animation-delay: -1.7s;
}

@keyframes pulse-travel {
  0% {
    cx: 76px;
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  90% {
    opacity: 1;
  }
  100% {
    cx: 644px;
    opacity: 0;
  }
}

.arch-zone-label {
  fill: var(--accent-tech);
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.2em;
}

.arch-node {
  cursor: pointer;
}

.arch-node__box {
  fill: var(--surface-bg);
  stroke: var(--surface-border);
  stroke-width: 1.25;
  transition: stroke 180ms var(--ease-ui), fill 180ms var(--ease-ui);
}

.arch-node:hover .arch-node__box,
.arch-node--active .arch-node__box {
  stroke: var(--accent-primary);
  fill: var(--surface-card);
}

.arch-node__step {
  fill: var(--accent-primary);
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.18em;
}

.arch-node__name {
  fill: var(--text-primary);
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.14em;
}

@media (prefers-reduced-motion: reduce) {
  .arch-pulse {
    animation: none;
    display: none;
  }
}
</style>
