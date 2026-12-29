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

  function apply() {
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
  }

  function resetVisibleAndApply() {
    state.visible = PAGE_SIZE
    apply()
  }

  root.querySelectorAll<HTMLInputElement>('[data-filter="q"]').forEach((el) => {
    el.addEventListener('input', () => { state.q = el.value; resetVisibleAndApply() })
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
    btn.addEventListener('click', () => { state.view = btn.dataset.view || 'list'; apply() })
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
    state.visible += PAGE_SIZE
    apply()
    if (loadMoreWrap?.hidden) summaryEl?.focus()
  })

  const sheetClose = overlay?.querySelector<HTMLButtonElement>('.filter-sheet-close')
  const setOverlay = (open: boolean, returnFocus = true) => {
    if (!overlay || overlay.hidden === !open) return
    overlay.hidden = !open
    fab?.setAttribute('aria-expanded', String(open))
    document.body.style.overflow = open ? 'hidden' : ''
    fab?.classList.toggle('is-visible', !open && panel ? panel.getBoundingClientRect().bottom < 70 : false)
    // 打开时焦点进浮层（关闭按钮，不弹键盘）；关闭时回到 FAB。
    if (open) sheetClose?.focus()
    else if (returnFocus) fab?.focus()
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
    const setCompact = (compact: boolean) => {
      if (panel.classList.contains('is-compact') === compact) return
      panel.classList.toggle('is-compact', compact)
      // 收起时移出 Tab 顺序与指针命中，避免焦点落在不可见 chip 上；
      // 键盘 Tab 进工具条时 focusin 会先展开，chip 随即恢复可达。
      if (chipsEl) chipsEl.inert = compact
      travel = 0
      lockedUntil = performance.now() + 220
    }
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
