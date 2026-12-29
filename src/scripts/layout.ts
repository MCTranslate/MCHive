import { searchContent, highlight, type SearchEntry } from './search'

const base = import.meta.env.BASE_URL || '/'
const themeModes = ['system', 'light', 'dark'] as const
type ThemeMode = (typeof themeModes)[number]
const themeLabels: Record<ThemeMode, string> = { system: '跟随系统', light: '浅色模式', dark: '深色模式' }

function readTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem('mchive-theme')
    return themeModes.includes(saved as ThemeMode) ? (saved as ThemeMode) : 'system'
  } catch {
    return 'system'
  }
}

let theme: ThemeMode = readTheme()

function syncThemeUi() {
  document.querySelectorAll<HTMLElement>('[data-theme-current]').forEach((el) => {
    el.textContent = themeLabels[theme]
  })
  document.querySelectorAll<HTMLButtonElement>('[data-theme-mode]').forEach((btn) => {
    const active = btn.dataset.themeMode === theme
    btn.classList.toggle('active', active)
    btn.querySelector('.menu-check')?.toggleAttribute('hidden', !active)
  })
  const trigger = document.querySelector<HTMLButtonElement>('.theme-trigger')
  trigger?.setAttribute('aria-label', `当前主题：${themeLabels[theme]}`)
  document.querySelectorAll<HTMLElement>('[data-theme-icon]').forEach((el) => {
    el.toggleAttribute('hidden', el.dataset.themeIcon !== theme)
  })
}

function applyTheme(value: ThemeMode, event?: Event) {
  const root = document.documentElement
  const commit = () => {
    theme = value
    root.dataset.theme = value
    root.style.colorScheme = value === 'system' ? '' : value
    try { localStorage.setItem('mchive-theme', value) } catch { /* private mode */ }
    closeThemeMenu()
    syncThemeUi()
  }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const startViewTransition = (document as any).startViewTransition?.bind(document)
  if (!event || reduced || typeof startViewTransition !== 'function') {
    commit()
    return
  }
  const target = (event.currentTarget as HTMLElement | null)?.getBoundingClientRect()
  const origin = target && (target.width || target.height)
    ? { x: target.left + target.width / 2, y: target.top + target.height / 2 }
    : { x: window.innerWidth - 96, y: 40 }
  const radius = Math.hypot(Math.max(origin.x, window.innerWidth - origin.x), Math.max(origin.y, window.innerHeight - origin.y))
  try {
    const transition = startViewTransition(() => commit())
    transition.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${origin.x}px ${origin.y}px)`, `circle(${radius}px at ${origin.x}px ${origin.y}px)`] },
        { duration: 560, easing: 'cubic-bezier(.22,.61,.36,1)', pseudoElement: '::view-transition-new(root)' },
      )
    }).catch(() => {})
    transition.finished.catch(() => {})
  } catch {
    commit()
  }
}

function closeThemeMenu() {
  const menu = document.querySelector<HTMLElement>('.theme-menu')
  const trigger = document.querySelector<HTMLButtonElement>('.theme-trigger')
  if (menu) menu.hidden = true
  trigger?.setAttribute('aria-expanded', 'false')
}

// ---------- search dialog ----------
let searchItems: SearchEntry[] = []
let activeIndex = 0
let searchSeq = 0

function readRecent(): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem('mchive-recent-searches') || '[]')
    return Array.isArray(parsed) ? parsed.filter((v) => typeof v === 'string').slice(0, 5) : []
  } catch { return [] }
}

function remember(keyword: string) {
  const value = keyword.trim()
  if (!value) return
  const next = [value, ...readRecent().filter((v) => v !== value)].slice(0, 5)
  try { localStorage.setItem('mchive-recent-searches', JSON.stringify(next)) } catch { /* ignore */ }
}

function renderSearch(query: string) {
  const list = document.querySelector<HTMLElement>('#global-search-results')
  const input = document.querySelector<HTMLInputElement>('#global-search')
  if (!list || !input) return
  const recent = readRecent()
  const recentHtml = !query.trim() && recent.length
    ? `<div class="recent-searches"><p class="search-caption">最近搜索</p><div>${recent.map((k) => `<button type="button" data-recent="${k.replace(/"/g, '&quot;')}">${k.replace(/</g, '&lt;')}</button>`).join('')}</div></div>`
    : ''
  const caption = `<p class="search-caption">${query.trim() ? '匹配内容' : '快速访问'}</p>`
  const rows = searchItems.map((item, index) => `
    <button type="button" id="search-option-${index}" class="search-result${index === activeIndex ? ' active' : ''}" role="option" aria-selected="${index === activeIndex}" data-search-index="${index}">
      <span class="result-type">${item.type}${item.pricingLabel ? `<em class="result-pricing">${item.pricingLabel}</em>` : ''}</span>
      <span class="result-copy"><strong>${highlight(item.name, query)}</strong><small>${highlight(item.excerpt || item.description, query)}</small></span>
      <span class="result-arrow" aria-hidden="true">↗</span>
    </button>`).join('')
  const empty = searchItems.length ? '' : '<div class="search-empty"><span class="search-empty-icon">◎</span>没有找到相关内容，试试插件名、关键词或问题描述。</div>'
  list.innerHTML = recentHtml + caption + rows + empty
  input.setAttribute('aria-activedescendant', searchItems[activeIndex] ? `search-option-${activeIndex}` : '')
  list.querySelectorAll<HTMLButtonElement>('[data-recent]').forEach((btn) => {
    btn.addEventListener('click', () => {
      input.value = btn.dataset.recent || ''
      void updateSearch()
      input.focus()
    })
  })
  list.querySelectorAll<HTMLButtonElement>('[data-search-index]').forEach((btn) => {
    btn.addEventListener('mouseenter', () => { activeIndex = Number(btn.dataset.searchIndex); renderSearch(input.value) })
    btn.addEventListener('click', () => goTo(searchItems[Number(btn.dataset.searchIndex)]))
  })
}

async function updateSearch() {
  const input = document.querySelector<HTMLInputElement>('#global-search')
  if (!input) return
  const seq = ++searchSeq
  const query = input.value
  const results = await searchContent(query, query.trim() ? 8 : 6)
  if (seq !== searchSeq) return
  searchItems = results
  activeIndex = 0
  renderSearch(query)
}

function goTo(item?: SearchEntry) {
  const input = document.querySelector<HTMLInputElement>('#global-search')
  if (input?.value.trim()) remember(input.value)
  if (item) window.location.href = item.url
}

function submitSearch() {
  const input = document.querySelector<HTMLInputElement>('#global-search')
  const query = input?.value.trim()
  if (!query) return
  remember(query)
  window.location.href = `${base}search/?q=${encodeURIComponent(query)}`
}

function openSearch() {
  const backdrop = document.querySelector<HTMLElement>('.search-backdrop')
  const input = document.querySelector<HTMLInputElement>('#global-search')
  closeMenu()
  if (backdrop) backdrop.hidden = false
  document.body.style.overflow = 'hidden'
  void updateSearch()
  requestAnimationFrame(() => { input?.focus(); input?.select() })
}

function closeSearch() {
  const backdrop = document.querySelector<HTMLElement>('.search-backdrop')
  if (backdrop) backdrop.hidden = true
  document.body.style.overflow = ''
}

function closeMenu() {
  const nav = document.querySelector<HTMLElement>('.mobile-nav')
  const trigger = document.querySelector<HTMLButtonElement>('.menu-trigger')
  if (nav) nav.hidden = true
  trigger?.setAttribute('aria-expanded', 'false')
  trigger?.querySelectorAll('[data-menu-icon]').forEach((el) => {
    ;(el as HTMLElement).hidden = (el as HTMLElement).dataset.menuIcon !== 'menu'
  })
}

// ---------- reveal + count-up (carried over, reduced-motion aware) ----------
function initReveal() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced || !('IntersectionObserver' in window)) return
  document.documentElement.classList.add('js-reveal')
  const selector = [
    '.hero-inner > *', '.section-heading', '.audience-item', '.step-card', '.category-card',
    '.latest-row', '.plugin-card', '.contribute-panel', '.index-header', '.filter-panel',
    '.resource-row', '.search-header', '.result-row', '.tools-note', '.core-header',
    '.core-wizard', '.core-filters', '.core-card', '.empty-state', '.detail-header',
    '.guide-header', '.pricing-banner', '.plugin-tabs', '.markdown-body > *', '.related-card',
    '.sequence-item', '.download-item', '.page-heading', '.contribution-card', '.workflow-intro',
    '.workflow-list > li', '.citation-note', '.contribute-footer', '.sg-header', '.sg-form',
    '.sg-output', '.not-found-card', '.footer-inner > *', '.footer-bottom',
  ].join(',')
  const observer = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
      .forEach((entry, index) => {
        const el = entry.target as HTMLElement
        observer.unobserve(el)
        const delay = Math.min(index, 8) * 70
        el.style.setProperty('--rv-delay', `${delay}ms`)
        void el.offsetHeight
        el.classList.add('rv-in')
        window.setTimeout(() => { el.classList.add('rv-done'); el.style.removeProperty('--rv-delay') }, delay + 820)
      })
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 })
  const prepare = (el: Element) => {
    const node = el as HTMLElement
    if (node.dataset.rv || node.closest('.filter-overlay, .search-backdrop, .site-header, .mobile-nav')) return
    node.dataset.rv = '1'
    node.classList.add('rv')
    observer.observe(node)
    requestAnimationFrame(() => {
      if (node.classList.contains('rv-in')) return
      const rect = node.getBoundingClientRect()
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        observer.unobserve(node)
        node.classList.add('rv-in', 'rv-done')
      }
    })
  }
  document.querySelectorAll(selector).forEach(prepare)
  const mutation = new MutationObserver((records) => {
    for (const record of records) record.addedNodes.forEach((node) => {
      if (node.nodeType !== 1) return
      const el = node as Element
      if (el.matches(selector)) prepare(el)
      el.querySelectorAll(selector).forEach(prepare)
    })
  })
  mutation.observe(document.body, { childList: true, subtree: true })
}

function initCountUp() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      const el = entry.target as HTMLElement
      observer.unobserve(el)
      const target = Number.parseInt(el.textContent || '', 10)
      if (!Number.isFinite(target) || target <= 0) continue
      const start = performance.now()
      const tick = (now: number) => {
        const p = Math.min((now - start) / 700, 1)
        el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))))
        if (p < 1) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    }
  }, { threshold: 0.4 })
  document.querySelectorAll('.hero-stats strong').forEach((el) => observer.observe(el))
}

function enhanceCodeBlocks() {
  document.querySelectorAll<HTMLElement>('.markdown-body pre').forEach((pre) => {
    if (pre.querySelector('.code-copy-btn')) return
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'code-copy-btn'
    button.textContent = '复制'
    button.setAttribute('aria-label', '复制代码')
    button.addEventListener('click', async () => {
      const code = pre.querySelector('code')?.textContent || ''
      try {
        await navigator.clipboard.writeText(code)
        button.textContent = '已复制'
      } catch {
        button.textContent = '复制失败'
      }
      window.setTimeout(() => { button.textContent = '复制' }, 1400)
    })
    pre.appendChild(button)
  })
}

export function initLayout() {
  document.documentElement.dataset.theme = theme
  syncThemeUi()
  initReveal()
  initCountUp()
  enhanceCodeBlocks()

  document.querySelector('.search-trigger')?.addEventListener('click', openSearch)
  document.querySelector('.close-search')?.addEventListener('click', closeSearch)
  document.querySelector('[data-search-submit]')?.addEventListener('click', submitSearch)
  const backdrop = document.querySelector<HTMLElement>('.search-backdrop')
  backdrop?.addEventListener('click', (event) => { if (event.target === backdrop) closeSearch() })
  const input = document.querySelector<HTMLInputElement>('#global-search')
  input?.addEventListener('input', () => void updateSearch())
  input?.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!searchItems.length) return
      const dir = event.key === 'ArrowDown' ? 1 : -1
      activeIndex = (activeIndex + dir + searchItems.length) % searchItems.length
      renderSearch(input.value)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      if (searchItems[activeIndex] && input.value.trim()) goTo(searchItems[activeIndex])
      else submitSearch()
    }
  })

  const themeTrigger = document.querySelector<HTMLButtonElement>('.theme-trigger')
  themeTrigger?.addEventListener('click', (event) => {
    event.stopPropagation()
    const menu = document.querySelector<HTMLElement>('.theme-menu')
    if (!menu) return
    menu.hidden = !menu.hidden
    themeTrigger.setAttribute('aria-expanded', String(!menu.hidden))
  })
  document.querySelectorAll<HTMLButtonElement>('[data-theme-mode]').forEach((btn) => {
    btn.addEventListener('click', (event) => applyTheme(btn.dataset.themeMode as ThemeMode, event))
  })
  document.querySelector('[data-mobile-theme]')?.addEventListener('click', (event) => {
    const next = themeModes[(themeModes.indexOf(theme) + 1) % themeModes.length]
    applyTheme(next, event)
  })
  document.addEventListener('click', (event) => {
    if (!(event.target as Element).closest('.theme-control')) closeThemeMenu()
  })

  const menuTrigger = document.querySelector<HTMLButtonElement>('.menu-trigger')
  menuTrigger?.addEventListener('click', () => {
    const nav = document.querySelector<HTMLElement>('.mobile-nav')
    if (!nav) return
    nav.hidden = !nav.hidden
    menuTrigger.setAttribute('aria-expanded', String(!nav.hidden))
    menuTrigger.querySelectorAll<HTMLElement>('[data-menu-icon]').forEach((el) => {
      el.hidden = el.dataset.menuIcon !== (nav.hidden ? 'menu' : 'x')
    })
  })

  document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      openSearch()
    }
    if (event.key === 'Escape') {
      closeSearch()
      closeMenu()
      closeThemeMenu()
    }
  })
}
