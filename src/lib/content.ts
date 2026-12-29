import { getCollection, type CollectionEntry } from 'astro:content'
import fs from 'node:fs'
import path from 'node:path'

export type GuideEntry = CollectionEntry<'guides'>
export type PluginEntry = CollectionEntry<'plugins'>

export interface PluginSection {
  id: string
  name: string
  file: string
  description?: string
  /** Raw file body for non-tutorial sections (rendered as a code block). */
  body?: string
}

const zh = (a: string, b: string) => a.localeCompare(b, 'zh-CN')

export async function getGuides(): Promise<GuideEntry[]> {
  const guides = await getCollection('guides')
  return guides.sort((a, b) => {
    const ao = a.data.order ?? Number.MAX_SAFE_INTEGER
    const bo = b.data.order ?? Number.MAX_SAFE_INTEGER
    return ao - bo || zh(a.data.id, b.data.id)
  })
}

export async function getPlugins(): Promise<PluginEntry[]> {
  const plugins = await getCollection('plugins')
  return plugins.sort(
    (a, b) => zh(a.data.category, b.data.category) || zh(a.data.name, b.data.name),
  )
}

export function materialScore(plugin: PluginEntry): number {
  return (plugin.data.sections?.length ?? 0) * 2 + (plugin.data.downloads?.length ? 3 : 0)
}

export function pluginBadges(plugin: PluginEntry): string[] {
  const sectionIds = new Set((plugin.data.sections ?? []).map((s) => s.id))
  return [
    sectionIds.has('lang') ? 'Lang 汉化' : null,
    sectionIds.has('config') ? 'Config 说明' : null,
    plugin.data.downloads?.length ? '可下载文件' : null,
  ].filter((v): v is string => Boolean(v))
}

/**
 * Sections come from frontmatter when declared; otherwise they are derived
 * from the Markdown files in the plugin directory (tutorial first), matching
 * the old runtime behaviour. Non-tutorial bodies are read from disk at build
 * time and shown as copyable code blocks, exactly as before.
 */
export function pluginSections(plugin: PluginEntry): PluginSection[] {
  const dir = path.join(process.cwd(), 'content', 'plugins', plugin.data.id)
  let sections: PluginSection[] = (plugin.data.sections ?? []).map((s) => ({ ...s }))
  if (!sections.length && fs.existsSync(dir)) {
    const files = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith('.md'))
      .sort((a, b) => (a === 'tutorial.md' ? -1 : b === 'tutorial.md' ? 1 : zh(a, b)))
    sections = files.map((file) => {
      const base = file.replace(/\.md$/, '')
      return base === 'tutorial'
        ? { id: 'tutorial', name: '安装教程', file }
        : { id: base, name: `${base} 汉化`, file }
    })
  }
  return sections.map((section) => {
    if (section.id === 'tutorial') return section
    const filePath = path.join(dir, section.file)
    const body = fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf8') : ''
    return { ...section, body }
  })
}

export function relatedPlugins(plugin: PluginEntry, all: PluginEntry[], limit = 6): PluginEntry[] {
  const tags = new Set(plugin.data.tags ?? [])
  return all
    .filter((item) => item.data.id !== plugin.data.id)
    .map((item) => {
      const shared = (item.data.tags ?? []).filter((t) => tags.has(t)).length
      const score =
        (item.data.category === plugin.data.category ? 10 : 0) +
        shared * 3 +
        (item.data.sections?.length ?? 0) +
        (item.data.downloads?.length ? 2 : 0)
      return { item, score }
    })
    .sort((a, b) => b.score - a.score || zh(a.item.data.name, b.item.data.name))
    .slice(0, limit)
    .map(({ item }) => item)
}

export function readingMinutes(body: string | undefined): number {
  const chars = (body ?? '').replace(/\s/g, '').length
  return Math.max(1, Math.round(chars / 350))
}
