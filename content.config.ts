import { defineCollection, defineContentConfig, z } from '@nuxt/content'

const LOCALES = ['vi', 'en'] as const

const motif = z.enum(['swan', 'peacock'])

const workSchema = z.object({
  year: z.number().int(),
  order: z.number().int(),
  role: z.string(),
  medium: z.array(z.string()).min(1),
  dimensions: z.string(),
  motif,
  frame: z.enum(['ornate', 'simple', 'oval']).default('ornate'),
  video: z.string().optional(),
  poster: z.string().optional(),
  repo: z.string().url().optional(),
  demo: z.string().url().optional(),
})

const stageSchema = z.object({
  order: z.number().int(),
  event: z.string(),
  date: z.string(),
  location: z.string(),
  audience: z.string(),
  role: z.string(),
  topics: z.array(z.string()).min(1),
  poster: z.string().optional(),
  slidesUrl: z.string().url().optional(),
  videoUrl: z.string().url().optional(),
})

const journalSchema = z.object({
  date: z.date(),
  tags: z.array(z.string()).default([]),
})

/** Mỗi ngôn ngữ một collection, đường dẫn giống nhau ở cả hai ngôn ngữ. */
function localeCollections() {
  return Object.fromEntries(
    LOCALES.flatMap(locale => [
      [`about_${locale}`, defineCollection({
        type: 'page',
        source: { include: `${locale}/about.md`, prefix: '/portrait' },
      })],
      [`stages_${locale}`, defineCollection({
        type: 'page',
        source: { include: `${locale}/stages/*.md`, prefix: '/stage' },
        schema: stageSchema,
      })],
      [`gallery_${locale}`, defineCollection({
        type: 'page',
        source: { include: `${locale}/gallery/*.md`, prefix: '/gallery' },
        schema: workSchema,
      })],
      [`journal_${locale}`, defineCollection({
        type: 'page',
        source: { include: `${locale}/journal/*.md`, prefix: '/journal' },
        schema: journalSchema,
      })],
    ]),
  )
}

export default defineContentConfig({
  collections: {
    ...localeCollections(),
    verses: defineCollection({
      type: 'data',
      source: 'verses/*.yml',
      schema: z.object({
        quote: z.string(),
        lang: z.string(),
        author: z.string(),
        work: z.string(),
        year: z.number().int().optional(),
        motif,
        placement: z.array(z.enum(['salon', 'interlude'])),
        order: z.number().int(),
        translation: z.object({
          vi: z.string(),
          en: z.string().optional(),
        }),
      }),
    }),
  },
})
