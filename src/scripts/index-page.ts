import {
  EASE_IN_OUT, fadeSlideIn, peekMotion, popIn, popOut, preloadMotion, reducedMotion, stopMotion,
} from './motion'

const PAGE_SIZE = 24

export function initIndexPage() {
  const root = document.querySelector<HTMLElement>('[data-index-page]')
  if (!root) return
  const kind = root.dataset.indexPage || ''
  const list = root.querySelector<HTMLElement>('.resource-list')
  const rows = [...root.querySelectorAll<HTMLElement>('.resource-row')]
  const empty = root.querySelector<HTMLElement>('.index-empty')
  const countEls = root.querySelectorAll<HTMLElement>('[data-result-count]')
  const shownEl = root.querySelector<HTMLElement>('[data-shown-count]')
  const liveEl = root.querySelector<HTMLElement>('[data-result-live]')
  const summaryEl = root.querySelector<HTMLElement>('[data-result-summary]')
  let liveTimer = 0
  let firstApply = true
  const loadMoreWrap = root.querySelector<HTMLElement>('.load-more')
  const loadMoreBtn = root.querySelector<HTMLButtonElement>('[data-load-more]')
  const remainingEl = root.querySelector<HTMLElement>('[data-remaining]')
  const fab = root.querySelector<HTMLButtonElement>('.filter-fab')
  const fabCount = root.querySelector<HTMLElement>('.filter-fab-count')
  const overlay = root.querySelector<HTMLElement>('.filter-overlay')
  const panel = root.querySelector<HTMLElement>('.filter-panel')

  const state = {
    q: '',
    category: 'all',
    material: 'all',
    pricing: 'all',
    sort: 'recommended',
    view: 'list',
    visible: PAGE_SIZE,
  }

  const params = new URLSearchParams(window.location.search)
  state.q = params.get('q') || ''
  state.category = params.get('category') || 'all'
  state.material = params.get('material') || 'all'
  state.pricing = params.get('pricing') || 'all'
  state.sort = params.get('sort') || 'recommended'
  state.view = params.get('view') === 'grid' ? 'grid' : 'list'

  function syncControls() {
    root!.querySelectorAll<HTMLInputElement>('[data-filter="q"]').forEach((el) => { el.value = state.q })
    root!.querySelectorAll<HTMLSelectElement>('[data-filter="material"]').forEach((el) => { el.value = state.material })
    root!.querySelectorAll<HTMLSelectElement>('[data-filter="pricing"]').forEach((el) => { el.value = state.pricing })
    root!.querySelectorAll<HTMLSelectElement>('[data-filter="sort"]').forEach((el) => { el.value = state.sort })
    root!.querySelectorAll<HTMLButtonElement>('[data-category]').forEach((btn) => {
      const active = btn.dataset.category === state.category
      btn.classList.toggle('active', active)
      btn.setAttribute('aria-pressed', String(active))
    })
    root!.querySelectorAll<HTMLButtonElement>('[data-view]').forEach((btn) => {
      const active = btn.dataset.view === state.view
      btn.classList.toggle('active', active)
      btn.setAttribute('aria-pressed', String(active))
    })
    root!.querySelectorAll<HTMLButtonElement>('[data-clear-query]').forEach((btn) => { btn.hidden = !state.q })
  }

  function syncUrl() {
    if (kind !== 'plugins') return
    const next = new URLSearchParams()
    if (state.q.trim()) next.set('q', state.q.trim())
    if (state.category !== 'all') next.set('category', state.category)
    if (state.material !== 'all') next.set('material', state.material)
    if (state.pricing !== 'all') next.set('pricing', state.pricing)
    if (state.sort !== 'recommended') next.set('sort', state.sort)
    if (state.view !== 'list') next.set('view', state.view)
    const query = next.toString()
    window.history.replaceState(null, '', query ? `${window.location.pathname}?${query}` : window.location.pathname)
  }

  function apply(animateMode: 'none' | 'filter' | 'more' | 'view' = 'none', previousVisible = 0) {
    const tokens = state.q.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean)
    const matched = rows.filter((row) => {
      if (kind === 'plugins' && state.category !== 'all' && row.dataset.category !== state.category) return false
      if (kind === 'plugins' && state.material !== 'all') {
        const materials = (row.dataset.material || '').split(' ')
        if (!materials.includes(state.material)) return false
      }
      if (kind === 'plugins' && state.pricing !== 'all' && row.dataset.pricing !== state.pricing) return false
      if (!tokens.length) return true
      const haystack = (row.dataset.search || '').toLocaleLowerCase()
      return tokens.every((token) => haystack.includes(token))
    })
    const sorted = [...matched].sort((a, b) => {
      if (state.sort === 'name') return (a.dataset.name || '').localeCompare(b.dataset.name || '', 'zh-CN')
      if (state.sort === 'category') {
        return (a.dataset.category || a.dataset.type || '').localeCompare(b.dataset.category || b.dataset.type || '', 'zh-CN') ||
          (a.dataset.name || '').localeCompare(b.dataset.name || '', 'zh-CN')
      }
      return Number(b.dataset.score || 0) - Number(a.dataset.score || 0) ||
        (a.dataset.name || '').localeCompare(b.dataset.name || '', 'zh-CN')
    })
    if (list) sorted.forEach((row) => list.appendChild(row))
    const visibleSet = new Set(sorted.slice(0, state.visible))
    rows.forEach((row) => { row.hidden = !visibleSet.has(row) })
    if (empty) {
      empty.hidden = matched.length > 0
      if (list && matched.length === 0) list.appendChild(empty)
    }
    countEls.forEach((el) => { el.textContent = String(matched.length) })
    if (shownEl) {
      shownEl.hidden = matched.length <= Math.min(state.visible, matched.length)
      shownEl.textContent = `，当前显示 ${Math.min(state.visible, matched.length)} 个`
    }
    if (liveEl && !firstApply) {
      // 结果数变化用完整短语播报；输入时防抖，避免逐字排队朗读。
      window.clearTimeout(liveTimer)
      const phrase = `筛选结果 ${matched.length} 个，当前显示 ${Math.min(state.visible, matched.length)} 个`
      liveTimer = window.setTimeout(() => { liveEl.textContent = phrase }, 350)
    }
    firstApply = false
    if (loadMoreWrap) loadMoreWrap.hidden = state.visible >= matched.length
    if (remainingEl) remainingEl.textContent = `${matched.length - Math.min(state.visible, matched.length)} 项未显示`
    list?.classList.toggle('grid-list', kind === 'plugins' && state.view === 'grid')
    const activeFilters = [
      state.category !== 'all', state.material !== 'all', state.pricing !== 'all',
      state.sort !== 'recommended', Boolean(state.q.trim()),
    ].filter(Boolean).length
    if (fabCount) {
      fabCount.hidden = activeFilters === 0
      fabCount.textContent = String(activeFilters)
    }
    syncControls()
    syncUrl()
    // 筛选结果变化：离散切换（分类/控件/视图）交错淡入；
    // 文本输入逐字触发不动画，避免打字时列表抽搐。
    if (animateMode === 'filter' || animateMode === 'view') {
      fadeSlideIn(sorted.slice(0, state.visible), { y: 8 })
    } else if (animateMode === 'more') {
      fadeSlideIn(sorted.slice(previousVisible, state.visible), { y: 8 })
    }
  }

  function resetVisibleAndApply(animateMode: 'none' | 'filter' = 'filter') {
    state.visible = PAGE_SIZE
    apply(animateMode)
  }

  root.querySelectorAll<HTMLInputElement>('[data-filter="q"]').forEach((el) => {
    el.addEventListener('input', () => { state.q = el.value; resetVisibleAndApply('none') })
  })
  root.querySelectorAll<HTMLButtonElement>('[data-clear-query]').forEach((btn) => {
    btn.addEventListener('click', () => { state.q = ''; resetVisibleAndApply() })
  })
  root.querySelectorAll<HTMLSelectElement>('[data-filter="material"]').forEach((el) => {
    el.addEventListener('change', () => { state.material = el.value; resetVisibleAndApply() })
  })
  root.querySelectorAll<HTMLSelectElement>('[data-filter="pricing"]').forEach((el) => {
    el.addEventListener('change', () => { state.pricing = el.value; resetVisibleAndApply() })
  })
  root.querySelectorAll<HTMLSelectElement>('[data-filter="sort"]').forEach((el) => {
    el.addEventListener('change', () => { state.sort = el.value; resetVisibleAndApply() })
  })
  root.querySelectorAll<HTMLButtonElement>('[data-category]').forEach((btn) => {
    btn.addEventListener('click', () => { state.category = btn.dataset.category || 'all'; resetVisibleAndApply() })
  })
  root.querySelectorAll<HTMLButtonElement>('[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => { state.view = btn.dataset.view || 'list'; apply('view') })
  })
  root.querySelectorAll<HTMLButtonElement>('[data-clear-filters]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fromEmpty = Boolean(btn.closest('.index-empty'))
      state.q = ''; state.category = 'all'; state.material = 'all'; state.pricing = 'all'; state.sort = 'recommended'
      resetVisibleAndApply()
      // 空状态隐藏后按钮随之消失，把焦点交给结果摘要，避免焦点丢失。
      if (fromEmpty) summaryEl?.focus()
    })
  })
  loadMoreBtn?.addEventListener('click', () => {
    const previousVisible = state.visible
    state.visible += PAGE_SIZE
    apply('more', previousVisible)
    if (loadMoreWrap?.hidden) summaryEl?.focus()
  })

  const sheetClose = overlay?.querySelector<HTMLButtonElement>('.filter-sheet-close')
  const setOverlay = (open: boolean, returnFocus = true) => {
    if (!overlay || overlay.hidden === !open) return
    fab?.setAttribute('aria-expanded', String(open))
    fab?.classList.toggle('is-visible', !open && panel ? panel.getBoundingClientRect().bottom < 70 : false)
    const backdrop = overlay.querySelector<HTMLElement>('.filter-overlay-backdrop')
    const sheet = overlay.querySelector<HTMLElement>('.filter-sheet')
    if (open) {
      overlay.hidden = false
      document.body.style.overflow = 'hidden'
      if (backdrop) popIn(backdrop, 0)
      if (sheet) popIn(sheet, 28)
      // 打开时焦点进浮层（关闭按钮，不弹键盘）。
      sheetClose?.focus()
    } else {
      if (returnFocus) fab?.focus()
      const finish = () => {
        overlay.hidden = true
        document.body.style.overflow = ''
      }
      if (sheet && backdrop) {
        popOut(backdrop, 0, () => {})
        popOut(sheet, 28, finish)
      } else {
        finish()
      }
    }
  }
  fab?.addEventListener('click', () => setOverlay(true))
  root.querySelectorAll('[data-close-overlay]').forEach((el) => el.addEventListener('click', () => setOverlay(false)))
  document.addEventListener('keydown', (event) => {
    if (!overlay || overlay.hidden) return
    if (event.key === 'Escape') { setOverlay(false); return }
    if (event.key !== 'Tab') return
    // 焦点困在浮层内循环，aria-modal 才名副其实。
    const focusable = [...overlay.querySelectorAll<HTMLElement>('button:not([hidden]), input, select')]
      .filter((el) => el.offsetParent !== null)
    if (!focusable.length) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
  })
  // 浮层打开时旋转/放大到桌面宽度：直接关闭，不把焦点塞回隐藏的 FAB。
  window.matchMedia('(min-width: 701px)').addEventListener('change', (event) => {
    if (event.matches) setOverlay(false, false)
  })

  // 桌面端筛选栏吸顶后，向下滚动收起分类候选栏；向上滚动或回到顶部展开。
  // 防抽搐：方向累计一小段就切换（向下 >12 收起、向上 >40 展开），
  // 切换后锁定 220ms，快速上下切换/触控板抖动不会让候选栏反复展开收起。
  //
  // 回归修复（9c98448）：上一版用 :focus-visible 判断“键盘焦点”来阻止收起，
  // 但鼠标/自动化点击后 chip 在部分浏览器仍匹配 :focus-visible，滚动处理每次
  // 都先命中该分支返回，travel 永远累计不到阈值，候选栏永不收起；同时
  // focusin 无条件展开并设置 400ms 锁定，鼠标点选也会重置 travel。
  // 改为输入模态：pointerdown 记 mouse，Tab 记 keyboard。只有 keyboard 模态
  // 且焦点在 panel 内才阻止收起；鼠标点选分类后主动 blur，滚动必然能收起。
  let inputModality: 'mouse' | 'keyboard' = 'mouse'
  document.addEventListener('pointerdown', () => { inputModality = 'mouse' }, { capture: true, passive: true })
  document.addEventListener('wheel', () => { inputModality = 'mouse' }, { capture: true, passive: true })
  document.addEventListener('touchstart', () => { inputModality = 'mouse' }, { capture: true, passive: true })
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') inputModality = 'keyboard'
  }, { capture: true })
  root.querySelectorAll<HTMLButtonElement>('[data-category]').forEach((btn) => {
    btn.addEventListener('click', () => { if (inputModality === 'mouse') btn.blur() })
  })

  if (panel) {
    const chipsEl = panel.querySelector<HTMLElement>('.category-chips')
    let lastY = window.scrollY
    let ticking = false
    let travel = 0
    let lockedUntil = 0
    // 候选栏高度动画由 Motion 驱动（200ms < 220ms 锁定，不重叠抽搐）；
    // 判定逻辑（travel/模态/stuck/锁定）与修复版逐字一致，只换动画机制。
    // Motion 未加载或 reduced-motion 时瞬时落终态，绝不等异步 chunk。
    const animateCompact = (compact: boolean) => {
      if (!chipsEl) return
      const animate = peekMotion()
      stopMotion(chipsEl)
      stopMotion(panel)
      const startHeight = chipsEl.offsetHeight
      const startMargin = Number.parseFloat(getComputedStyle(chipsEl).marginBottom) || 0
      const startPadTop = Number.parseFloat(getComputedStyle(panel).paddingTop) || 0
      const startPadBottom = Number.parseFloat(getComputedStyle(panel).paddingBottom) || 0
      // 先切 class 读终态尺寸，再用内联样式从当前值动画过去。
      panel.classList.toggle('is-compact', compact)
      if (!animate || reducedMotion()) {
        chipsEl.style.height = compact ? '0px' : ''
        chipsEl.style.marginBottom = compact ? '0px' : ''
        chipsEl.style.opacity = compact ? '0' : ''
        panel.style.removeProperty('padding-top')
        panel.style.removeProperty('padding-bottom')
        return
      }
      chipsEl.style.height = ''
      chipsEl.style.marginBottom = ''
      const endHeight = compact ? 0 : chipsEl.scrollHeight
      const endMargin = compact ? 0 : Number.parseFloat(getComputedStyle(chipsEl).marginBottom) || 0
      const endPadTop = Number.parseFloat(getComputedStyle(panel).paddingTop) || 0
      const endPadBottom = Number.parseFloat(getComputedStyle(panel).paddingBottom) || 0
      const options = { duration: 0.2, ease: EASE_IN_OUT }
      const chipsControls = animate(
        chipsEl,
        {
          height: [`${startHeight}px`, `${endHeight}px`],
          marginBottom: [`${startMargin}px`, `${endMargin}px`],
          opacity: compact ? [1, 0] : [0, 1],
        },
        options,
      )
      chipsControls.then(
        () => {
          chipsEl.style.height = compact ? '0px' : ''
          chipsEl.style.marginBottom = compact ? '0px' : ''
          chipsEl.style.opacity = compact ? '0' : ''
        },
        () => {},
      )
      const panelControls = animate(
        panel,
        {
          paddingTop: [`${startPadTop}px`, `${endPadTop}px`],
          paddingBottom: [`${startPadBottom}px`, `${endPadBottom}px`],
        },
        options,
      )
      panelControls.then(
        () => {
          panel.style.removeProperty('padding-top')
          panel.style.removeProperty('padding-bottom')
        },
        () => {},
      )
    }
    const setCompact = (compact: boolean) => {
      if (panel.classList.contains('is-compact') === compact) return
      // 收起时移出 Tab 顺序与指针命中，避免焦点落在不可见 chip 上；
      // 键盘 Tab 进工具条时 focusin 会先展开，chip 随即恢复可达。
      if (chipsEl) chipsEl.inert = compact
      animateCompact(compact)
      // animateCompact 内部已切 class；无 chips 时在这里切。
      if (!chipsEl) panel.classList.toggle('is-compact', compact)
      travel = 0
      lockedUntil = performance.now() + 220
    }
    preloadMotion()
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        ticking = false
        const y = window.scrollY
        const delta = y - lastY
        lastY = y
        if (y < 180) { setCompact(false); return }
        if (performance.now() < lockedUntil) return
        if (Math.abs(delta) < 2) return
        const focused = document.activeElement as HTMLElement | null
        // 键盘用户正在 panel 内操作：不收起，控件不从焦点下消失。
        // 鼠标模态不走此分支——点选后焦点即使还留在 chip 上也照常累计收起。
        if (inputModality === 'keyboard' && focused && panel.contains(focused)) {
          setCompact(false)
          travel = 0
          return
        }
        travel = Math.sign(delta) === Math.sign(travel) ? travel + delta : delta
        // 判定放宽：吸顶或已滚过页头区，任一成立即可收起，不再卡单一条件。
        const stuck = panel.getBoundingClientRect().top <= 96 || y > 240
        if (travel > 12 && stuck) {
          if (focused && panel.contains(focused)) focused.blur()
          setCompact(true)
        } else if (travel < -40) {
          setCompact(false)
        }
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    // 只有键盘 focusin 才展开；鼠标 focusin 不展开、不锁定、不重置 travel。
    panel.addEventListener('focusin', () => {
      if (inputModality === 'keyboard') setCompact(false)
    })
  }

  if (panel && fab && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      const visible = entries[0].isIntersecting
      fab.classList.toggle('is-visible', !visible && overlay?.hidden !== false)
    }, { rootMargin: '-70px 0px 0px 0px' })
    observer.observe(panel)
  }

  apply()
}
