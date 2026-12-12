// 视觉微效果：卡片指针光晕、首页数字计数、背景色晕滚动视差。
// 全部轻量（rAF 节流、只写 CSS 变量 / textContent），尊重
// prefers-reduced-motion；指针光晕仅桌面精细指针，移动端自动降级。

const GLOW_SELECTOR = [
  '.audience-item', '.step-card', '.category-card', '.latest-row',
  '.plugin-card', '.resource-row', '.result-row', '.related-card',
  '.contribution-card', '.sequence-item', '.download-item'
].join(',')

let started = false

export function initEffects() {
  if (started || typeof window === 'undefined') return
  started = true

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced) return

  initPointerGlow()
  initCountUp()
  initWashParallax()
}

// 卡片 hover 光晕跟随指针：把指针在卡片内的百分比位置写进 --mx/--my，
// CSS 侧用径向渐变画柔光。事件委托 + rAF 合并，滚动时不触发。
function initPointerGlow() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
  let frame = 0
  let pending = null
  document.addEventListener('pointermove', event => {
    const card = event.target.closest?.(GLOW_SELECTOR)
    if (!card) return
    pending = { card, x: event.clientX, y: event.clientY }
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      if (!pending) return
      const rect = pending.card.getBoundingClientRect()
      if (rect.width && rect.height) {
        pending.card.style.setProperty('--mx', `${((pending.x - rect.left) / rect.width) * 100}%`)
        pending.card.style.setProperty('--my', `${((pending.y - rect.top) / rect.height) * 100}%`)
      }
      pending = null
    })
  }, { passive: true })
}

// 首页 hero 统计数字进入视野时从 0 计数到真实值，只跑一次。
// MutationObserver 兜住路由切回首页时重新挂载的节点。
function initCountUp() {
  if (!('IntersectionObserver' in window)) return
  const done = new WeakSet()
  const animate = el => {
    const target = Number.parseInt(el.textContent, 10)
    if (!Number.isFinite(target) || target <= 0) return
    const duration = 950
    const start = performance.now()
    const tick = now => {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      el.textContent = String(Math.round(target * eased))
      if (progress < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting || done.has(entry.target)) continue
      done.add(entry.target)
      observer.unobserve(entry.target)
      animate(entry.target)
    }
  }, { threshold: 0.4 })
  const scan = root => {
    if (root.nodeType !== 1) return
    if (root.matches?.('.hero-stats strong')) observer.observe(root)
    root.querySelectorAll?.('.hero-stats strong').forEach(el => observer.observe(el))
  }
  scan(document.body)
  let queued = false
  const mutation = new MutationObserver(records => {
    if (queued) return
    queued = true
    requestAnimationFrame(() => {
      queued = false
      for (const record of records) record.addedNodes.forEach(scan)
    })
  })
  mutation.observe(document.body, { childList: true, subtree: true })
}

// 背景色晕随滚动极轻微反向漂移（视差），幅度封顶避免晕眩。
// 只写一个 CSS 变量，transform 在合成层完成。
function initWashParallax() {
  if (window.matchMedia('(max-width: 700px)').matches) return
  const root = document.documentElement
  let frame = 0
  const update = () => {
    frame = 0
    const shift = Math.max(-46, Math.min(0, window.scrollY * -0.035))
    root.style.setProperty('--wash-y', `${shift.toFixed(1)}px`)
  }
  window.addEventListener('scroll', () => {
    if (!frame) frame = requestAnimationFrame(update)
  }, { passive: true })
  update()
}
