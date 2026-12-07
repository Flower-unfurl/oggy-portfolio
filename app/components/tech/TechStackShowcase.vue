<script setup lang="ts">
const { t } = useI18n()

type GroupKey = 'cloud' | 'cicd' | 'reliability' | 'web'

const GROUPS: readonly { key: GroupKey, icon: string, items: readonly string[] }[] = [
  {
    key: 'cloud',
    icon: 'ph:cloud-light',
    items: ['AWS VPC & IAM', 'Amazon ECS / ECR', 'Amazon RDS', 'Terraform IaC'],
  },
  {
    key: 'cicd',
    icon: 'ph:git-merge-light',
    items: ['GitHub Actions', 'Docker Multi-stage', 'Blue/Green Deploy', 'S3 & CloudFront'],
  },
  {
    key: 'reliability',
    icon: 'ph:terminal-window-light',
    items: ['Linux & Shell', 'CloudWatch Logs', 'Zero-Drift State', 'Rollback < 60s'],
  },
  {
    key: 'web',
    icon: 'ph:compass-tool-light',
    items: ['Nuxt 4 & Vue 3', 'TypeScript Strict', 'Tailwind CSS v4', 'Canvas & GSAP'],
  },
]
</script>

<template>
  <section class="w-full py-2">
    <div class="flex flex-col gap-4 border-b border-token pb-8 md:flex-row md:items-end md:justify-between">
      <div>
        <p class="label-mono text-accent">
          {{ t('portrait.skillsEyebrow') }}
        </p>
        <h2 class="mt-3 font-display text-3xl text-primary md:text-4xl">
          {{ t('portrait.skillsTitle') }}
        </h2>
      </div>
      <p class="font-mono text-xs tracking-[0.2em] text-muted uppercase">
        {{ SITE.focus }}
      </p>
    </div>

    <div class="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
      <article
        v-for="group in GROUPS"
        :key="group.key"
        class="skill-col pt-6"
      >
        <div class="flex items-center gap-3 text-accent">
          <Icon
            :name="group.icon"
            class="size-5"
            aria-hidden="true"
          />
          <h3 class="font-display text-xl text-primary">
            {{ t(`skills.${group.key}.title`) }}
          </h3>
        </div>

        <p class="mt-4 text-sm leading-relaxed text-body">
          {{ t(`skills.${group.key}.note`) }}
        </p>

        <ul class="mt-5 flex flex-wrap gap-2">
          <li
            v-for="item in group.items"
            :key="item"
            class="skill-tag font-mono text-xs"
          >
            {{ item }}
          </li>
        </ul>
      </article>
    </div>
  </section>
</template>

<style scoped>
.border-token {
  border-color: var(--surface-border);
}

.skill-col {
  border-top: 1px solid var(--surface-border);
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

.skill-tag {
  padding: 0.3rem 0.65rem;
  border: 1px solid var(--surface-border);
  background-color: var(--surface-elevated);
  color: var(--text-primary);
}
</style>
