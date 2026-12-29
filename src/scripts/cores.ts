import { fadeSlideIn, popIn, popOut, pressFeedback } from './motion'

interface CoreLite { id: string; name: string; status: string }

const STATUS_LABELS: Record<string, string> = { active: '活跃', stale: '放缓', archived: '已归档' }
const STATUS_ORDER: Record<string, number> = { active: 0, stale: 1, archived: 2 }

const QUESTIONS = [
  { key: 'mod', options: ['none', 'forge', 'fabric', 'modonly'] },
  { key: 'play', options: ['survival', 'rpg', 'redstone', 'network', 'bedrock'] },
  { key: 'scale', options: ['normal', 'large', 'perf', 'cross'] },
]

export function initCores(coreById: Record<string, CoreLite>) {
  const root = document.querySelector<HTMLElement>('[data-cores-page]')
  if (!root) return
  const cards = [...root.querySelectorAll<HTMLElement>('.core-card')]
  const grid = root.querySelector<HTMLElement>('.core-grid')
  const empty = root.querySelector<HTMLElement>('.core-empty')
  const countEl = root.querySelector<HTMLElement>('[data-core-count]')

  const params = new URLSearchParams(window.location.search)
  const state = {
    q: params.get('q') || '',
    type: params.get('type') || 'all',
    status: params.get('status') || 'all',
    sort: params.get('sort') || 'recommended',
  }
  if (!['all', 'plugin', 'hybrid', 'mod', 'proxy', 'bedrock', 'independent'].includes(state.type)) state.type = 'all'
  if (!['all', 'active', 'stale', 'archived'].includes(state.status)) state.status = 'all'
  if (!['recommended', 'stars', 'recent'].includes(state.sort)) state.sort = 'recommended'

  function syncControls() {
    const search = root!.querySelector<HTMLInputElement>('[data-core-filter="q"]')
    if (search) search.value = state.q
    const status = root!.querySelector<HTMLSelectElement>('[data-core-filter="status"]')
    if (status) status.value = state.status
    const sort = root!.querySelector<HTMLSelectElement>('[data-core-filter="sort"]')
    if (sort) sort.value = state.sort
    root!.querySelectorAll<HTMLButtonElement>('[data-core-type]').forEach((btn) => {
      const active = btn.dataset.coreType === state.type
      btn.classList.toggle('active', active)
      btn.setAttribute('aria-pressed', String(active))
    })
    const clear = root!.querySelector<HTMLButtonElement>('[data-clear-core-query]')
    if (clear) clear.hidden = !state.q
  }

  function syncUrl() {
    const next = new URLSearchParams()
    if (state.q.trim()) next.set('q', state.q.trim())
    if (state.type !== 'all') next.set('type', state.type)
    if (state.status !== 'all') next.set('status', state.status)
    if (state.sort !== 'recommended') next.set('sort', state.sort)
    const query = next.toString()
    window.history.replaceState(null, '', query ? `${window.location.pathname}?${query}` : window.location.pathname)
  }

  function apply(animate = false) {
    const tokens = state.q.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean)
    const matched = cards.filter((card) => {
      if (state.type !== 'all' && card.dataset.type !== state.type) return false
      if (state.status !== 'all' && card.dataset.status !== state.status) return false
      if (!tokens.length) return true
      const haystack = (card.dataset.search || '').toLocaleLowerCase()
      return tokens.every((token) => haystack.includes(token))
    })
    const sorted = [...matched].sort((a, b) => {
      if (state.sort === 'stars') return Number(b.dataset.stars || -1) - Number(a.dataset.stars || -1)
      if (state.sort === 'recent') return (b.dataset.lastPush || '').localeCompare(a.dataset.lastPush || '')
      return (STATUS_ORDER[a.dataset.status || ''] ?? 9) - (STATUS_ORDER[b.dataset.status || ''] ?? 9) ||
        Number(b.dataset.stars || -1) - Number(a.dataset.stars || -1)
    })
    if (grid) sorted.forEach((card) => grid.appendChild(card))
    const visible = new Set(sorted)
    cards.forEach((card) => { card.hidden = !visible.has(card) })
    if (grid) grid.hidden = matched.length === 0
    if (empty) empty.hidden = matched.length > 0
    if (countEl) countEl.textContent = String(matched.length)
    syncControls()
    syncUrl()
    // 离散筛选切换交错淡入；文本输入逐字触发不动画。
    if (animate) fadeSlideIn(sorted, { y: 8 })
  }

  function clearFilters(animate = false) {
    state.q = ''; state.type = 'all'; state.status = 'all'; state.sort = 'recommended'
    apply(animate)
  }

  root.querySelector<HTMLInputElement>('[data-core-filter="q"]')?.addEventListener('input', (event) => {
    state.q = (event.target as HTMLInputElement).value
    apply()
  })
  root.querySelector('[data-clear-core-query]')?.addEventListener('click', () => {
    state.q = ''; apply(true)
    // 清除按钮随即隐藏，把焦点还给搜索框，避免落到 body。
    root.querySelector<HTMLInputElement>('[data-core-filter="q"]')?.focus()
  })
  root.querySelector<HTMLSelectElement>('[data-core-filter="status"]')?.addEventListener('change', (event) => {
    state.status = (event.target as HTMLSelectElement).value
    apply(true)
  })
  root.querySelector<HTMLSelectElement>('[data-core-filter="sort"]')?.addEventListener('change', (event) => {
    state.sort = (event.target as HTMLSelectElement).value
    apply(true)
  })
  root.querySelectorAll<HTMLButtonElement>('[data-core-type]').forEach((btn) => {
    btn.addEventListener('click', () => { state.type = btn.dataset.coreType || 'all'; apply(true) })
  })
  root.querySelector('[data-clear-core-filters]')?.addEventListener('click', () => {
    clearFilters(true)
    // 空状态随即隐藏，焦点移到结果数（aria-live 会播报新数量）。
    root.querySelector<HTMLElement>('[data-result-summary]')?.focus()
  })

  // ---------- three-question wizard ----------
  const answers: Record<string, string> = { mod: '', play: '', scale: '' }
  const wizard = root.querySelector<HTMLElement>('.core-wizard')
  const reopen = root.querySelector<HTMLButtonElement>('.wizard-reopen')
  const result = root.querySelector<HTMLElement>('.wizard-result')
  const hint = root.querySelector<HTMLElement>('.wizard-hint')
  let lastRecId = ''

  function recommendation() {
    const { mod, play, scale } = answers
    if (!mod || !play || !scale) return null
    const pick = (primary: string, alternatives: string[], reason: string) => ({
      primary: coreById[primary],
      alternatives: alternatives.map((id) => coreById[id]).filter(Boolean),
      reason,
    })
    if (play === 'bedrock') return pick('endstone', ['powernukkitx', 'nukkit'], '基岩版玩家为主就选原生基岩端：Endstone 是 BDS 官方服务端之上的插件层，兼容与性能最稳；PowerNukkitX / Nukkit 是独立实现，插件生态与之不同。若同时要 Java 版玩家进来，另看 Geyser 方案而不是换核心。')
    if (scale === 'cross' || play === 'network') return pick('velocity', ['paper', 'folia'], '群组服先定代理端：Velocity 是当前主流代理，后端子服再按玩法选 Paper（常规）或 Folia（单子服人多）。代理本身不跑世界，不要把插件都堆在代理上。')
    if (mod === 'forge') return pick('arclight', ['youer'], 'Forge/NeoForge Mod + Bukkit 插件的混合端首选 Arclight（生态与维护最成熟）；Youer 是新兴的 NeoForge 混合端，可作备选。混合端兼容坑多，Mod 与插件逐个在测试服验证再上线。')
    if (mod === 'fabric') return pick('cardboard', ['silkard'], 'Fabric Mod + Bukkit 插件走 Cardboard；Silkard 是更新的备选。注意 Fabric 混合端的插件兼容面比 Forge 混合端更窄，核心插件先逐个验证。')
    if (mod === 'modonly') return pick('neoforge', ['fabric', 'forge'], '只要 Mod 不要插件：新整合包优先 NeoForge，老包/轻量包看 Fabric，Forge 只在整合包明确要求时用。服务端核心与整合包的加载器必须一致。')
    if (play === 'redstone') return pick('leaves', ['lophine', 'mili'], '生电/红石要原版时序与特性还原：Leaves 专为生电服维护；Lophine 同为生电向 fork；Mili 也是生电向但更新已放缓，选前先确认你的 MC 版本有对应构建。')
    if (scale === 'large' || scale === 'perf') return pick('folia', ['canvas', 'pufferfish'], '单服人多、单核成瓶颈时 Folia 的区域化多线程收益最大，前提是插件都支持 Folia 调度；Canvas 是 Folia 系备选。Pufferfish 曾是性能向主流，但更新已放缓，新服慎选。')
    if (play === 'rpg') return pick('purpur', ['paper'], 'RPG/玩法服常用 Purpur 的大量可配置开关（生物、机制微调）；不需要这些开关就直接 Paper，生态与文档最省心。')
    return pick('paper', ['purpur', 'folia'], '普通插件服默认 Paper：性能、修复、API 与社区支持最均衡，绝大多数插件以它为基准。想要更多玩法开关看 Purpur，人多到单核瓶颈再考虑 Folia。')
  }

  function jumpToCore(id: string) {
    clearFilters()
    const el = document.getElementById(`core-${id}`)
    if (!el) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' })
    el.classList.add('is-highlighted')
    pressFeedback(el)
    window.setTimeout(() => el.classList.remove('is-highlighted'), 2400)
    // 焦点跟到卡片，键盘用户不用从向导重新 Tab 一遍；preventScroll 避免打断上面的滚动。
    el.focus({ preventScroll: true })
  }

  function renderWizard() {
    root!.querySelectorAll<HTMLButtonElement>('[data-wizard]').forEach((btn) => {
      const [key, value] = (btn.dataset.wizard || '').split(':')
      const active = answers[key] === value
      btn.classList.toggle('active', active)
      btn.setAttribute('aria-pressed', String(active))
    })
    root!.querySelectorAll<HTMLElement>('.wizard-question').forEach((fieldset, i) => {
      fieldset.classList.toggle('is-answered', Boolean(answers[QUESTIONS[i].key]))
    })
    const answered = Object.values(answers).filter(Boolean).length
    const rec = recommendation()
    if (hint) {
      hint.hidden = Boolean(rec)
      hint.textContent = `答完三问后显示首选和备选（已答 ${answered}/3）。`
    }
    if (!result) return
    if (!rec || !rec.primary) { result.hidden = true; lastRecId = ''; return }
    const recChanged = lastRecId !== rec.primary.id
    lastRecId = rec.primary.id
    result.hidden = false
    const coreButton = (core: CoreLite, alt = false) =>
      `<button type="button" class="result-core${alt ? ' alt' : ''}" data-jump-core="${core.id}">${core.name} <span class="status-badge status-${core.status}">${STATUS_LABELS[core.status] || core.status}</span></button>`
    result.innerHTML = `
      <div class="result-main">
        <span class="result-label">首选</span>${coreButton(rec.primary)}
        ${rec.alternatives.length ? `<span class="result-label">备选</span>${rec.alternatives.map((c) => coreButton(c, true)).join('')}` : ''}
      </div>
      <p class="result-reason">${rec.reason}</p>
      <p class="result-hint">点名称跳到下方卡片看版本、注意事项与官方链接。</p>`
    result.querySelectorAll<HTMLButtonElement>('[data-jump-core]').forEach((btn) => {
      btn.addEventListener('click', () => jumpToCore(btn.dataset.jumpCore || ''))
    })
    // 步骤切换导致首选变化时结果区淡入；同一首选只改理由不重播。
    if (recChanged) fadeSlideIn([result], { y: 8 })
  }

  root.querySelectorAll<HTMLButtonElement>('[data-wizard]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [key, value] = (btn.dataset.wizard || '').split(':')
      answers[key] = value
      renderWizard()
    })
    // 同一问内方向键移动并选中（单选语义），Home/End 跳首尾；Tab 仍可逐个到达。
    btn.addEventListener('keydown', (event) => {
      if (!['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return
      const group = [...(btn.closest('.wizard-question')?.querySelectorAll<HTMLButtonElement>('[data-wizard]') || [])]
      if (!group.length) return
      event.preventDefault()
      const index = group.indexOf(btn)
      const target = event.key === 'Home' ? 0
        : event.key === 'End' ? group.length - 1
        : (index + (event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : -1) + group.length) % group.length
      const next = group[target]
      const [key, value] = (next.dataset.wizard || '').split(':')
      answers[key] = value
      renderWizard()
      next.focus()
    })
  })
  root.querySelector('[data-wizard-reset]')?.addEventListener('click', () => {
    QUESTIONS.forEach((q) => { answers[q.key] = '' })
    if (wizard) { wizard.hidden = false; popIn(wizard, 8) }
    if (reopen) reopen.hidden = true
    renderWizard()
  })
  root.querySelector('[data-wizard-skip]')?.addEventListener('click', () => {
    if (reopen) { reopen.hidden = false; reopen.focus(); popIn(reopen, 6) }
    if (wizard) popOut(wizard, -8, () => { wizard.hidden = true })
  })
  reopen?.addEventListener('click', () => {
    if (wizard) { wizard.hidden = false; popIn(wizard, 8) }
    reopen.hidden = true
    root.querySelector<HTMLElement>('[data-wizard-title]')?.focus()
  })

  apply()
  renderWizard()
}
