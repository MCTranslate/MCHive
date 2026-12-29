export interface SearchEntry {
  id: string
  type: string
  name: string
  description: string
  category: string
  pricing: string
  pricingLabel: string
  tags: string[]
  url: string
  text: string
  excerpt?: string
  score: number
}

const base = import.meta.env.BASE_URL || '/'
let entriesPromise: Promise<SearchEntry[]> | null = null
let pagefindPromise: Promise<any | null> | null = null

export function loadEntries(): Promise<SearchEntry[]> {
  if (!entriesPromise) {
    entriesPromise = fetch(`${base}search-index.json`)
      .then((r) => (r.ok ? r.json() : []))
      .then((rows: any[]) => rows.map((row) => ({ ...row, score: 0 })))
      .catch(() => [])
  }
  return entriesPromise
}

async function loadPagefind(): Promise<any | null> {
  if (!pagefindPromise) {
    pagefindPromise = (async () => {
      try {
        const mod = await import(/* @vite-ignore */ `${base}pagefind/pagefind.js`)
        if (typeof mod.options === 'function') {
          await mod.options({ basePath: `${base}pagefind/` })
        }
        if (typeof mod.init === 'function') await mod.init()
        return mod
      } catch {
        return null // dev server / index not built yet: compact index still works
      }
    })()
  }
  return pagefindPromise
}

function normalizeUrl(url: string): string {
  let path = url
  try {
    path = new URL(url, window.location.origin).pathname
  } catch { /* keep raw */ }
  if (base !== '/' && !path.startsWith(base)) path = `${base.replace(/\/$/, '')}${path}`
  if (!path.endsWith('/') && !/\.[a-z0-9]+$/i.test(path)) path += '/'
  return path
}

function scoreEntry(entry: SearchEntry, tokens: string[]): number {
  const name = entry.name.toLocaleLowerCase()
  const haystack = [entry.id, entry.name, entry.description, entry.category, entry.pricingLabel, ...entry.tags, entry.text]
    .join(' ')
    .toLocaleLowerCase()
  let score = 0
  for (const token of tokens) {
    if (!haystack.includes(token)) return -1
    if (name === token) score += 100
    else if (name.includes(token)) score += 40
    if (entry.tags.some((t) => t.toLocaleLowerCase().includes(token))) score += 12
    if (entry.category.toLocaleLowerCase().includes(token)) score += 8
    if (entry.description.toLocaleLowerCase().includes(token)) score += 6
    score += 1
  }
  return score
}

/**
 * Merge compact-index substring matches (title/description/tags/category,
 * pricing labels) with Pagefind full-body matches over built HTML.
 */
export async function searchContent(query: string, limit = 60): Promise<SearchEntry[]> {
  const tokens = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean)
  const entries = await loadEntries()
  if (!tokens.length) return entries.slice(0, limit)

  const byUrl = new Map(entries.map((e) => [normalizeUrl(e.url), e]))
  const scored = new Map<string, SearchEntry>()
  for (const entry of entries) {
    const score = scoreEntry(entry, tokens)
    if (score >= 0) scored.set(normalizeUrl(entry.url), { ...entry, score })
  }

  const pagefind = await loadPagefind()
  if (pagefind?.search) {
    try {
      const result = await pagefind.search(query.trim())
      const rows = await Promise.all((result?.results ?? []).slice(0, 40).map((r: any) => r.data()))
      rows.forEach((row: any, index: number) => {
        const url = normalizeUrl(row.url || '')
        const known = byUrl.get(url)
        const excerpt = String(row.excerpt || '').replace(/<[^>]+>/g, '')
        if (known) {
          const existing = scored.get(url)
          scored.set(url, {
            ...(existing ?? known),
            excerpt: excerpt || existing?.excerpt,
            score: (existing?.score ?? 0) + 30 - index,
          })
        } else if (row.meta?.title) {
          scored.set(url, {
            id: url,
            type: row.meta.type || '内容',
            name: row.meta.title,
            description: row.meta.description || excerpt,
            category: row.meta.category || '',
            pricing: row.meta.pricing || '',
            pricingLabel: row.meta.pricing && row.meta.pricing !== '免费' ? row.meta.pricing : '',
            tags: [],
            url,
            text: '',
            excerpt,
            score: 20 - index,
          })
        }
      })
    } catch { /* fall through to compact results */ }
  }

  return [...scored.values()].sort((a, b) => b.score - a.score).slice(0, limit)
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch] as string))
}

export function highlight(text: string, query: string): string {
  const tokens = query.trim().split(/\s+/).filter(Boolean)
  let out = escapeHtml(text)
  for (const token of tokens) {
    const pattern = new RegExp(token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
    out = out.replace(pattern, (m) => `<mark>${m}</mark>`)
  }
  return out
}
