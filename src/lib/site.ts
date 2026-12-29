/**
 * Base-aware URL helpers for GitHub Pages project sites.
 *
 * Astro exposes the configured base as import.meta.env.BASE_URL
 * ("/" locally, "/MCHive/" for MCTranslate/MCHive on GitHub Pages).
 * Every internal link, download, favicon and search-index URL must go
 * through here so the subpath is applied exactly once.
 */
export const BASE_URL: string = import.meta.env.BASE_URL || '/'

const baseWithoutSlash = BASE_URL.replace(/\/$/, '')

export function withBase(path: string): string {
  if (!path) return BASE_URL
  if (/^(https?:)?\/\//.test(path) || path.startsWith('mailto:') || path.startsWith('#')) return path
  const clean = path.startsWith('/') ? path : `/${path}`
  if (!baseWithoutSlash) return clean
  if (clean === baseWithoutSlash || clean.startsWith(`${baseWithoutSlash}/`)) return clean
  return `${baseWithoutSlash}${clean}`
}

/** Internal page link with the directory-format trailing slash Pages serves. */
export function href(path: string): string {
  const [pathnameAndQuery, hash = ''] = path.split('#', 2)
  const [pathname, query = ''] = pathnameAndQuery.split('?', 2)
  const withSlash =
    pathname === '/' || pathname.endsWith('/') || /\.[a-z0-9]+$/i.test(pathname)
      ? pathname
      : `${pathname}/`
  return withBase(`${withSlash}${query ? `?${query}` : ''}${hash ? `#${hash}` : ''}`)
}

export function asset(path: string): string {
  return withBase(path)
}

export const REPOSITORY = 'https://github.com/MCTranslate/MCHive'
