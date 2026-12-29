import type { APIRoute } from 'astro'
import { getGuides, getPlugins, pluginSections } from '../lib/content'
import { href } from '../lib/site'
import { pricingLabel } from '../lib/icons'

export const prerender = true

function plainText(markdown: string | undefined, limit = 260): string {
  return (markdown ?? '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*_`|[\]()!-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, limit)
}

/**
 * Compact metadata index for the global search dialog and as a fallback
 * when Pagefind is unavailable (dev server). Full-body search in production
 * is Pagefind over the built plugin/guide HTML; pricing is carried here so
 * paid/freemium/unknown is always labelled in results.
 */
export const GET: APIRoute = async () => {
  const [guides, plugins] = await Promise.all([getGuides(), getPlugins()])
  const entries = [
    ...guides.map((guide) => ({
      id: guide.data.id,
      type: '教程',
      name: guide.data.title,
      description: guide.data.description,
      category: guide.data.tags?.[0] ?? '教程',
      pricing: '',
      pricingLabel: '',
      tags: guide.data.tags ?? [],
      url: href(`/guide/${guide.data.id}`),
      text: plainText(guide.body),
    })),
    ...plugins.map((plugin) => ({
      id: plugin.data.id,
      type: '插件',
      name: plugin.data.name,
      description: plugin.data.description,
      category: plugin.data.category,
      pricing: plugin.data.pricing,
      pricingLabel: plugin.data.pricing === 'free' ? '' : pricingLabel(plugin.data.pricing),
      tags: plugin.data.tags ?? [],
      url: href(`/plugin/${plugin.data.id}`),
      text: plainText(
        [
          plugin.body,
          ...pluginSections(plugin)
            .filter((s) => s.id !== 'tutorial')
            .map((s) => `${s.name} ${s.file}`),
        ].join(' '),
      ),
    })),
  ]
  return new Response(JSON.stringify(entries), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  })
}
