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

function closeMenu() {
  const nav = document.querySelector<HTMLElement>('.mobile-nav')
  const trigger = document.querySelector<HTMLButtonElement>('.menu-trigger')
  if (nav) nav.hidden = true
  trigger?.setAttribute('aria-expanded', 'false')
  trigger?.setAttribute('aria-label', '打开导航菜单')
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

  // 全局搜索 React 岛意图懒加载：hover/focus 预加载，点击/⌘K mount 并打开。
  // 加载失败回退搜索页链接，不让用户点到死按钮。
  document.addEventListener('mchive:close-mobile-nav', closeMenu)
  const searchTrigger = document.getElementById('global-search-trigger') as HTMLAnchorElement | null
  const searchRoot = document.getElementById('global-search-root')
  let searchState: 'idle' | 'loading' | 'mounted' = 'idle'
  const loadSearch = (autoOpen: boolean) => {
    if (!searchTrigger || !searchRoot || searchState !== 'idle') return
    searchState = 'loading'
    import('../components/react/mountGlobalSearch')
      .then((mod) => {
        searchState = 'mounted'
        mod.mountGlobalSearch(searchRoot, searchTrigger.href, searchTrigger.id, autoOpen)
      })
      .catch(() => {
        searchState = 'idle'
        if (autoOpen) window.location.href = searchTrigger.href
      })
  }
  searchTrigger?.addEventListener('pointerenter', () => loadSearch(false), { once: true })
  searchTrigger?.addEventListener('focus', () => loadSearch(false), { once: true })
  searchTrigger?.addEventListener('click', (event) => {
    if (searchState === 'mounted') return // 组件自己拦截
    event.preventDefault()
    loadSearch(true)
  })
  document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && searchState !== 'mounted') {
      event.preventDefault()
      loadSearch(true)
    }
  })

  // ---------- 主题菜单（非 modal：不困焦点，Tab 可自然离开并关闭） ----------
  const themeTrigger = document.querySelector<HTMLButtonElement>('.theme-trigger')
  const themeMenu = document.querySelector<HTMLElement>('.theme-menu')
  const themeItems = () =>
    [...document.querySelectorAll<HTMLButtonElement>('[data-theme-mode]')]
  const openThemeMenu = (focus: 'current' | 'last' | null) => {
    if (!themeMenu || !themeTrigger) return
    themeMenu.hidden = false
    themeTrigger.setAttribute('aria-expanded', 'true')
    if (focus) {
      const items = themeItems()
      const target =
        focus === 'last' ? items[items.length - 1] : items[themeModes.indexOf(theme)] || items[0]
      target?.focus()
    }
  }
  themeTrigger?.addEventListener('click', (event) => {
    event.stopPropagation()
    if (!themeMenu) return
    if (themeMenu.hidden) openThemeMenu(null)
    else closeThemeMenu()
  })
  themeTrigger?.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      openThemeMenu(event.key === 'ArrowDown' ? 'current' : 'last')
    } else if (event.key === 'Escape' && themeMenu && !themeMenu.hidden) {
      event.preventDefault()
      closeThemeMenu()
    }
  })
  themeMenu?.addEventListener('keydown', (event) => {
    const items = themeItems()
    const index = items.indexOf(document.activeElement as HTMLButtonElement)
    if (event.key === 'Escape') {
      event.preventDefault()
      closeThemeMenu()
      themeTrigger?.focus()
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const dir = event.key === 'ArrowDown' ? 1 : -1
      items[(index + dir + items.length) % items.length]?.focus()
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault()
      items[event.key === 'Home' ? 0 : items.length - 1]?.focus()
    } else if (event.key === 'Tab') {
      // 非 modal：不拦截 Tab，只关闭菜单，焦点按自然顺序走。
      closeThemeMenu()
    }
  })
  themeItems().forEach((btn) => {
    btn.addEventListener('click', (event) => {
      applyTheme(btn.dataset.themeMode as ThemeMode, event)
      themeTrigger?.focus()
    })
  })
  document.querySelector('[data-mobile-theme]')?.addEventListener('click', (event) => {
    const next = themeModes[(themeModes.indexOf(theme) + 1) % themeModes.length]
    applyTheme(next, event)
  })
  document.addEventListener('click', (event) => {
    if (!(event.target as Element).closest('.theme-control')) closeThemeMenu()
  })

  // ---------- 移动菜单（非 modal：不困焦点） ----------
  const menuTrigger = document.querySelector<HTMLButtonElement>('.menu-trigger')
  menuTrigger?.addEventListener('click', () => {
    const nav = document.querySelector<HTMLElement>('.mobile-nav')
    if (!nav) return
    nav.hidden = !nav.hidden
    menuTrigger.setAttribute('aria-expanded', String(!nav.hidden))
    menuTrigger.setAttribute('aria-label', nav.hidden ? '打开导航菜单' : '关闭导航菜单')
    menuTrigger.querySelectorAll<HTMLElement>('[data-menu-icon]').forEach((el) => {
      el.hidden = el.dataset.menuIcon !== (nav.hidden ? 'menu' : 'x')
    })
  })

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || event.defaultPrevented) return
    // 搜索弹窗的 Esc 由 React 岛自己处理；这里只关非 modal 的菜单，
    // 且仅在菜单打开时把焦点还给对应触发器。
    const nav = document.querySelector<HTMLElement>('.mobile-nav')
    if (nav && !nav.hidden) {
      closeMenu()
      menuTrigger?.focus()
    }
    if (themeMenu && !themeMenu.hidden) {
      closeThemeMenu()
      themeTrigger?.focus()
    }
  })
}
