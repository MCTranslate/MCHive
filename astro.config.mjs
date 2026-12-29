// @ts-check
import { defineConfig } from 'astro/config'
import react from '@astrojs/react'

// GitHub Pages project sites live under /<repo>/; user/organization sites
// (<owner>.github.io) live at the root. GITHUB_REPOSITORY is provided by
// GitHub Actions as "owner/repo". Local builds default to the root.
const repository = process.env.GITHUB_REPOSITORY || ''
const [owner = '', repo = ''] = repository.split('/')
const isUserSite = repo.toLowerCase().endsWith('.github.io')
const base = repo && !isUserSite ? `/${repo}` : '/'
const site = owner ? `https://${owner.toLowerCase()}.github.io` : undefined

/** @param {string} path */
function withBase(path) {
  const clean = path.startsWith('/') ? path : `/${path}`
  if (base === '/') return clean
  if (clean === base || clean.startsWith(`${base}/`)) return clean
  return `${base}${clean}`
}

/** @param {string} path */
function cleanInternalPath(path) {
  const [pathnameAndQuery, hash = ''] = path.split('#', 2)
  const [pathname, query = ''] = pathnameAndQuery.split('?', 2)
  const withSlash = pathname === '/' || pathname.endsWith('/') || /\.[a-z0-9]+$/i.test(pathname)
    ? pathname
    : `${pathname}/`
  return `${withSlash}${query ? `?${query}` : ''}${hash ? `#${hash}` : ''}`
}

/**
 * Content authored for the old hash router contains links such as
 * `#/plugin/coreprotect` and `#/guide/quick-start`. Rewrite those (and
 * root-relative internal links) at build time so Markdown stays untouched
 * while the rendered site uses clean, base-aware URLs on GitHub Pages.
 */
function remarkLegacyLinks() {
  /** @param {any} node */
  const visit = (node) => {
    if (!node || typeof node !== 'object') return
    if ((node.type === 'link' || node.type === 'definition') && typeof node.url === 'string') {
      if (node.url.startsWith('#/')) {
        node.url = withBase(cleanInternalPath(node.url.slice(1)))
      } else if (
        node.url.startsWith('/') &&
        !node.url.startsWith('//') &&
        !node.url.startsWith('/downloads/')
      ) {
        node.url = withBase(cleanInternalPath(node.url))
      } else if (node.url.startsWith('/downloads/')) {
        node.url = withBase(node.url)
      }
    }
    if (Array.isArray(node.children)) node.children.forEach(visit)
  }
  return (/** @type {any} */ tree) => visit(tree)
}

export default defineConfig({
  site,
  base,
  output: 'static',
  integrations: [react()],
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  markdown: {
    remarkPlugins: [remarkLegacyLinks],
    shikiConfig: {
      themes: { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' },
      defaultColor: false,
      wrap: false,
    },
  },
})
