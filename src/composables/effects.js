// 视觉微效果：只保留首页数字计数（素雅、一次）。
// 指针光晕与背景视差已按克制原则移除；尊重 prefers-reduced-motion。

let started = false

export function initEffects() {
  if (started || typeof window === 'undefined') return
  started = true

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced) return

  initCountUp()
}

// 首页 hero 统计数字进入视野时从 0 计数到真实值，只跑一次。
// MutationObserver 兜住路由切回首页时重新挂载的节点。
function initCountUp() {
  if (!('IntersectionObserver' in window)) return
  const done = new WeakSet()
  const animate = el => {
    const target = Number.parseInt(el.textContent, 10)
    if (!Number.isFinite(target) || target <= 0) return
    const duration = 700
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
