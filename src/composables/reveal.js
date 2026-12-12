// 滚动逐层浮现：元素进入视野时交错浮现，只浮现一次。
// IntersectionObserver 负责触发，MutationObserver 负责路由切换 /
// 筛选 / 搜索 / 加载更多后新出现的元素。尊重 prefers-reduced-motion；
// 任何异常路径都直接显示，绝不让元素永久停留在 opacity: 0。

const SELECTOR = [
  // 首页
  '.hero-inner > *',
  '.section-heading',
  '.audience-item',
  '.step-card',
  '.category-card',
  '.latest-row',
  '.plugin-card',
  '.contribute-panel',
  // 列表页（插件中心 / 指南 / 搜索）
  '.index-header',
  '.filter-panel',
  '.resource-row',
  '.search-header',
  '.result-row',
  '.tools-note',
  // 核心选择页
  '.core-header',
  '.core-wizard',
  '.core-filters',
  '.core-card',
  '.empty-state',
  // 详情页
  '.detail-header',
  '.guide-header',
  '.pricing-banner',
  '.plugin-tabs',
  '.markdown-body > *',
  '.related-card',
  '.sequence-item',
  '.download-item',
  // 贡献页 / 脚本生成 / 404
  '.page-heading',
  '.contribution-card',
  '.workflow-intro',
  '.workflow-list > li',
  '.citation-note',
  '.contribute-footer',
  '.sg-header',
  '.sg-form',
  '.sg-output',
  '.not-found-card',
  // 页脚
  '.footer-inner > *',
  '.footer-bottom'
].join(',')

// 这些容器内部的元素不参与浮现（浮层、弹窗、吸顶头本身有自己的动画）
const EXCLUDED_ANCESTOR = '.filter-overlay, .search-backdrop, .site-header, .mobile-nav'

const STAGGER_MS = 70
const STAGGER_MAX = 8
const REVEAL_MS = 760

let started = false

export function initReveal() {
  if (started || typeof window === 'undefined') return
  started = true

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced || !('IntersectionObserver' in window)) return // 直接显示，不加任何隐藏类

  document.documentElement.classList.add('js-reveal')

  const reveal = (el, delay) => {
    el.style.setProperty('--rv-delay', `${delay}ms`)
    // 强制回流，确保过渡从隐藏态开始（同批元素也要逐个浮现）
    void el.offsetHeight
    el.classList.add('rv-in')
    window.setTimeout(() => {
      el.classList.add('rv-done')
      el.style.removeProperty('--rv-delay')
    }, delay + REVEAL_MS + 60)
  }

  const observer = new IntersectionObserver(entries => {
    const entering = entries
      .filter(entry => entry.isIntersecting)
      .sort((a, b) => {
        const ra = a.boundingClientRect
        const rb = b.boundingClientRect
        return ra.top - rb.top || ra.left - rb.left
      })
    entering.forEach((entry, index) => {
      observer.unobserve(entry.target)
      reveal(entry.target, Math.min(index, STAGGER_MAX) * STAGGER_MS)
    })
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 })

  const prepare = el => {
    if (el.dataset.rv || el.closest(EXCLUDED_ANCESTOR)) return
    el.dataset.rv = '1'
    el.classList.add('rv')
    observer.observe(el)
    // 兜底：已在视野内却没被观察器触发时，下一帧直接浮现
    requestAnimationFrame(() => {
      if (el.classList.contains('rv-in')) return
      const rect = el.getBoundingClientRect()
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        observer.unobserve(el)
        reveal(el, 0)
      }
    })
  }

  const scan = root => {
    if (root.nodeType !== 1) return
    if (root.matches?.(SELECTOR)) prepare(root)
    root.querySelectorAll?.(SELECTOR).forEach(prepare)
  }

  scan(document.body)

  let queued = false
  const mutation = new MutationObserver(records => {
    if (queued) return
    queued = true
    requestAnimationFrame(() => {
      queued = false
      for (const record of records) {
        record.addedNodes.forEach(scan)
      }
    })
  })
  mutation.observe(document.body, { childList: true, subtree: true })
}
