import {
  DUR, EASE_OUT, STAGGER_CAP, STAGGER_MS,
  initHoverLift, loadMotion, popIn, popOut, pressFeedback, reducedMotion,
} from './motion'
import type { Morph } from 'morphicons/dom'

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

// ---------- 状态图标变形（morphicons，MIT，锁版本 2.0.2） ----------
// 菜单 menu↔x、主题 monitor/sun/moon、代码复制 copy→check。
// dom 入口动态 import（约 9.3KB gzip），idle 或触发器 hover/focus 时
// 预加载，不进首屏关键路径；加载前/失败时直接写 path d 终态，
// 功能不依赖动画。reducedMotion 必须设 "user"（库默认 "never"）。
const MORPH_PATHS = {
  menu: 'M4 7h16M4 12h16M4 17h16',
  x: 'M6 6l12 12M18 6L6 18',
  system: 'M5 4h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z M8 21h8M12 17v4',
  light: 'M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8 M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  dark: 'M20.7 15.4A8.9 8.9 0 0 1 8.6 3.3a9 9 0 1 0 12.1 12.1Z',
  copy: 'M9 9h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1',
  check: 'm4 12.5 5 5L20 6.5',
} as const
type MorphKind = 'menu' | 'theme'
const morphState: Partial<Record<MorphKind, { path: SVGPathElement; ctrl: Morph | null; current: string }>> = {}
let morphModule: Promise<typeof import('morphicons/dom') | null> | null = null

function loadMorphicons() {
  morphModule ??= import('morphicons/dom').catch(() => null)
  return morphModule
}

function morphTarget(kind: MorphKind) {
  if (!morphState[kind]) {
    const path = document.querySelector<SVGPathElement>(`[data-morph-${kind}]`)
    if (!path) return null
    morphState[kind] = { path, ctrl: null, current: path.getAttribute('d') || '' }
    void loadMorphicons().then((mod) => {
      const state = morphState[kind]
      if (!mod || !state || state.ctrl) return
      state.ctrl = mod.createMorph(state.path, state.current, {
        reducedMotion: 'user',
        strokeWidth: 1.8,
      })
    })
  }
  return morphState[kind]!
}

function setMorphIcon(kind: MorphKind, d: string, animate = true) {
  const state = morphTarget(kind)
  if (!state || state.current === d) return
  state.current = d
  if (state.ctrl) {
    if (animate) state.ctrl.morphTo(d, 'snappy')
    else state.ctrl.set(d)
  } else {
    state.path.setAttribute('d', d)
  }
}

function preloadMorphicons() {
  morphTarget('menu')
  morphTarget('theme')
}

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
  setMorphIcon('theme', MORPH_PATHS[theme])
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
  const reduced = reducedMotion()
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
        { duration: 560, easing: `cubic-bezier(${EASE_OUT.join(',')})`, pseudoElement: '::view-transition-new(root)' },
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
  trigger?.setAttribute('aria-expanded', 'false')
  if (menu && !menu.hidden) popOut(menu, -6, () => { menu.hidden = true })
}

function closeMenu() {
  const nav = document.querySelector<HTMLElement>('.mobile-nav')
  const trigger = document.querySelector<HTMLButtonElement>('.menu-trigger')
  trigger?.setAttribute('aria-expanded', 'false')
  trigger?.setAttribute('aria-label', '打开导航菜单')
  setMorphIcon('menu', MORPH_PATHS.menu)
  if (nav && !nav.hidden) popOut(nav, -6, () => { nav.hidden = true })
}

// ---------- reveal（Motion mini animate + 交错，reduced-motion 直接可见） ----------
function initReveal() {
  if (reducedMotion() || !('IntersectionObserver' in window)) return
  document.documentElement.classList.add('js-reveal')
  const selector = [
    '.hero-inner > *', '.section-heading', '.audience-item', '.step-card', '.category-card',
    '.latest-row', '.plugin-card', '.contribute-panel', '.index-header', '.filter-panel',
    '.resource-row', '.search-header', '.tools-note', '.core-header',
    '.core-wizard', '.core-filters', '.core-card', '.empty-state', '.detail-header',
    '.guide-header', '.pricing-banner', '.plugin-tabs', '.markdown-body > *', '.related-card',
    '.sequence-item', '.download-item', '.page-heading', '.contribution-card', '.workflow-intro',
    '.workflow-list > li', '.citation-note', '.contribute-footer', '.sg-header', '.sg-form',
    '.sg-output', '.not-found-card', '.footer-inner > *', '.footer-bottom',
  ].join(',')
  const show = (els: HTMLElement[]) => {
    els.forEach((el) => el.classList.add('rv-in', 'rv-done'))
  }
  const observer = new IntersectionObserver((entries) => {
    const batch = entries.filter((e) => e.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
      .map((entry) => entry.target as HTMLElement)
    if (!batch.length) return
    batch.forEach((el) => observer.unobserve(el))
    // 先落终态类（opacity 由 Motion 内联动画接管），动画完清内联样式，
    // 之后 hover 上浮不受 reveal 残留 transform 影响。
    batch.forEach((el) => {
      el.style.opacity = '0'
      el.classList.add('rv-in', 'rv-done')
    })
    const fallback = window.setTimeout(() => {
      batch.forEach((el) => { el.style.removeProperty('opacity'); el.style.removeProperty('transform') })
    }, 1100)
    void loadMotion().then((animate) => {
      window.clearTimeout(fallback)
      if (!animate) {
        batch.forEach((el) => el.style.removeProperty('opacity'))
        return
      }
      batch.forEach((el, index) => {
        const controls = animate(
          el,
          { opacity: [0, 1], y: [12, 0] },
          {
            duration: DUR.enter,
            delay: (Math.min(index, STAGGER_CAP) * STAGGER_MS) / 1000,
            ease: EASE_OUT,
          },
        )
        const clear = () => {
          el.style.removeProperty('opacity')
          el.style.removeProperty('transform')
        }
        controls.then(clear, clear)
      })
    })
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 })
  const prepare = (el: Element) => {
    const node = el as HTMLElement
    if (node.dataset.rv || node.closest('.filter-overlay, .search-backdrop, .site-header, .mobile-nav')) return
    node.dataset.rv = '1'
    node.classList.add('rv')
    observer.observe(node)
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
  // 兜底：Motion chunk 加载失败时 1.2s 后全部显形，不留透明内容。
  window.setTimeout(() => {
    if (document.querySelector('.rv:not(.rv-done)')) {
      void loadMotion().then((animate) => {
        if (!animate) show([...document.querySelectorAll<HTMLElement>('.rv:not(.rv-done)')])
      })
    }
  }, 1200)
}

// ---------- 首页统计数字（原生 NumberFlow，可见时懒加载） ----------
// 首页不用 React 岛：React 运行时约 210 kB，为四个数字进首屏不值。
// 原生 number-flow 实测 15.8 kB raw / 5.2 kB gzip，且只在统计区
// 进入视口后动态 import；SSR 数字先可见，升级失败保持原样。
// React 岛内的数字（脚本生成器内存）用 @number-flow/react。
function initHeroStats() {
  const stats = [...document.querySelectorAll<HTMLElement>('.hero-stats strong')]
  if (!stats.length || reducedMotion() || !('IntersectionObserver' in window)) return
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return
    observer.disconnect()
    void Promise.all([import('number-flow'), import('number-flow/plugins')]).then(([, { continuous }]) => {
      stats.forEach((el) => {
        const target = Number.parseInt(el.textContent || '', 10)
        if (!Number.isFinite(target) || target <= 0) return
        const flow = document.createElement('number-flow')
        flow.plugins = [continuous]
        flow.transformTiming = { duration: DUR.number * 1000, easing: `cubic-bezier(${EASE_OUT.join(',')})` }
        flow.spinTiming = flow.transformTiming
        flow.opacityTiming = { duration: DUR.fast * 1000, easing: 'ease-out' }
        flow.setAttribute('aria-hidden', 'true')
        // 预留最终位数宽度，滚动过程不挤动后面的文字（无 CLS）。
        el.style.display = 'inline-block'
        el.style.minWidth = `${String(target).length}ch`
        el.setAttribute('aria-label', String(target))
        el.replaceChildren(flow)
        flow.update(0)
        requestAnimationFrame(() => flow.update(target))
      })
    }).catch(() => { /* SSR 数字保持可见 */ })
  }, { threshold: 0.4 })
  stats.forEach((el) => observer.observe(el))
}

function enhanceCodeBlocks() {
  document.querySelectorAll<HTMLElement>('.markdown-body pre').forEach((pre) => {
    if (pre.querySelector('.code-copy-btn')) return
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'code-copy-btn'
    button.setAttribute('aria-label', '复制代码')
    button.innerHTML =
      '<svg class="app-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      `<path d="${MORPH_PATHS.copy}" /></svg><span aria-live="polite">复制</span>`
    const label = button.querySelector('span')!
    const iconPath = button.querySelector('path')!
    let copyCtrl: Morph | null = null
    const setCopyIcon = (d: string) => {
      if (copyCtrl) copyCtrl.morphTo(d, 'snappy')
      else {
        iconPath.setAttribute('d', d)
        void loadMorphicons().then((mod) => {
          if (mod && !copyCtrl) {
            copyCtrl = mod.createMorph(iconPath, iconPath.getAttribute('d') || d, {
              reducedMotion: 'user',
              strokeWidth: 1.8,
            })
          }
        })
      }
    }
    let revertTimer = 0
    button.addEventListener('click', async () => {
      const code = pre.querySelector('code')?.textContent || ''
      let ok = true
      try {
        await navigator.clipboard.writeText(code)
      } catch {
        ok = false
      }
      label.textContent = ok ? '已复制' : '复制失败'
      button.classList.toggle('copied', ok)
      button.classList.toggle('failed', !ok)
      if (ok) setCopyIcon(MORPH_PATHS.check)
      pressFeedback(button)
      window.clearTimeout(revertTimer)
      revertTimer = window.setTimeout(() => {
        label.textContent = '复制'
        button.classList.remove('copied', 'failed')
        setCopyIcon(MORPH_PATHS.copy)
      }, 1400)
    })
    pre.appendChild(button)
  })
}

export function initLayout() {
  document.documentElement.dataset.theme = theme
  syncThemeUi()
  // morphicons idle 预加载，菜单/主题第一次点击就能变形；
  // 没加载完也不阻塞，setMorphIcon 会先写终态。
  const idle = (window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number
  }).requestIdleCallback
  if (idle) idle(preloadMorphicons, { timeout: 2000 })
  else window.setTimeout(preloadMorphicons, 800)
  document.querySelectorAll('.menu-trigger, .theme-trigger').forEach((el) => {
    el.addEventListener('pointerenter', preloadMorphicons, { once: true })
    el.addEventListener('focus', preloadMorphicons, { once: true })
  })
  initReveal()
  initHeroStats()
  initHoverLift()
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
    popIn(themeMenu, -6)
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
    // 用 aria-expanded 判断开关：退场动画期间 hidden 还没落下，
    // 快速连点应重开而不是再次关闭。
    if (themeTrigger.getAttribute('aria-expanded') !== 'true') openThemeMenu(null)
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
    const opening = menuTrigger.getAttribute('aria-expanded') !== 'true'
    menuTrigger.setAttribute('aria-expanded', String(opening))
    menuTrigger.setAttribute('aria-label', opening ? '关闭导航菜单' : '打开导航菜单')
    setMorphIcon('menu', opening ? MORPH_PATHS.x : MORPH_PATHS.menu)
    if (opening) {
      nav.hidden = false
      popIn(nav, -6)
    } else {
      popOut(nav, -6, () => { nav.hidden = true })
    }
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
