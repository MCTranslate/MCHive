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
      shownEl.textContent = `当前显示 ${Math.min(state.visible, matched.length)}`
    }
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
      state.q = ''; state.category = 'all'; state.material = 'all'; state.pricing = 'all'; state.sort = 'recommended'
      resetVisibleAndApply()
    })
  })
  loadMoreBtn?.addEventListener('click', () => { state.visible += PAGE_SIZE; apply() })

  const setOverlay = (open: boolean) => {
    if (!overlay) return
    overlay.hidden = !open
    fab?.setAttribute('aria-expanded', String(open))
    document.body.style.overflow = open ? 'hidden' : ''
    fab?.classList.toggle('is-visible', !open && panel ? panel.getBoundingClientRect().bottom < 70 : false)
  }
  fab?.addEventListener('click', () => setOverlay(true))
  root.querySelectorAll('[data-close-overlay]').forEach((el) => el.addEventListener('click', () => setOverlay(false)))
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') setOverlay(false) })

  // 桌面端筛选栏吸顶后，向下滚动收起分类候选栏；向上滚动或回到顶部展开。
  // 防抽搐：方向必须累计滚动一段距离才切换，切换后短暂锁定，
  // 快速上下切换/触控板抖动不会让候选栏反复展开收起。
  if (panel) {
    let lastY = window.scrollY
    let ticking = false
    let travel = 0
    let lockedUntil = 0
    const setCompact = (compact: boolean) => {
      if (panel.classList.contains('is-compact') === compact) return
      panel.classList.toggle('is-compact', compact)
      travel = 0
      lockedUntil = performance.now() + 400
    }
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        ticking = false
        const y = window.scrollY
        const delta = y - lastY
        lastY = y
        if (y < 260) { setCompact(false); return }
        if (performance.now() < lockedUntil) return
        if (Math.abs(delta) < 2) return
        travel = Math.sign(delta) === Math.sign(travel) ? travel + delta : delta
        const focused = document.activeElement as HTMLElement | null
        // 只有键盘焦点（:focus-visible）才阻止收起；鼠标点选分类后焦点会留在
        // chip 上，不能因此让候选栏永远展开。收起前移走鼠标焦点，避免焦点落在隐藏元素上。
        if (focused && panel.contains(focused) && focused.matches(':focus-visible')) {
          setCompact(false)
          return
        }
        const stuck = panel.getBoundingClientRect().top <= 73
        if (travel > 70 && stuck) {
          if (focused && panel.contains(focused)) focused.blur()
          setCompact(true)
        } else if (travel < -90) {
          setCompact(false)
        }
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    panel.addEventListener('focusin', () => setCompact(false))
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
