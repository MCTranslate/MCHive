import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const idPattern = /^[a-z0-9][a-z0-9-]*$/

const sectionSchema = z.object({
  id: z.string().regex(idPattern),
  name: z.string().min(1),
  file: z.string().regex(/\.md$/),
  description: z.string().optional(),
})

const downloadSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  path: z.string().regex(/^\//),
})

const guides = defineCollection({
  loader: glob({
    pattern: '*.md',
    base: './content/guides',
    generateId: ({ data, entry }) =>
      typeof data.id === 'string' ? data.id : entry.replace(/\.md$/, ''),
  }),
  schema: z.object({
    id: z.string().regex(idPattern),
    title: z.string().min(1),
    description: z.string().min(1),
    icon: z.string().optional(),
    tags: z.array(z.string().min(1)).optional(),
    order: z.number().optional(),
  }),
})

const plugins = defineCollection({
  loader: glob({
    // _template is the contributor starting point, never a published plugin.
    pattern: ['*/tutorial.md', '!_template/tutorial.md'],
    base: './content/plugins',
    generateId: ({ data, entry }) =>
      typeof data.id === 'string' ? data.id : entry.split('/')[0],
  }),
  schema: z.object({
    id: z.string().regex(idPattern),
    name: z.string().min(1),
    description: z.string().min(1),
    category: z.string().min(1),
    // Mandatory disclosure: paid/freemium/unknown must never be concealed.
    pricing: z.enum(['free', 'paid', 'freemium', 'unknown']),
    version: z.string().optional(),
    tags: z.array(z.string().min(1)).optional(),
    sections: z.array(sectionSchema).optional(),
    downloads: z.array(downloadSchema).optional(),
  }),
})

export const collections = { guides, plugins }
