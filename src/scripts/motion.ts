/**
 * 全站动效层（2026-12-29 动效库重写）。
 *
 * 原生脚本用 Motion 官方的 mini 入口 `motion/mini` 的 animate()：
 * 它是 WAAPI 混合引擎，实测打包 8.6 kB raw / 3.3 kB gzip；
 * 完整版 `motion` 的 animate/inView/stagger 实测 82.5 kB raw /
 * 31.5 kB gzip，进每页首屏会明显膨胀，违反首屏约束，所以不用。
 * inView 语义用 IntersectionObserver、stagger 语义用 delay 阶梯
 * 在本文件实现，参数与 DESIGN.md 的 token 一致。
 * React 岛（意图/可见懒加载）用 motion/react，见两个岛组件。
 *
 * 本模块只被静态 import，Motion 本体动态 import：首屏 HTML 引用的
 * JS 不含 Motion，chunk 在 reveal/交互需要时异步加载；加载失败或
 * reduced-motion 时所有 helper 直接落到终态，内容不依赖动画可见。
 */

export const DUR = {
  fast: 0.15,
  base: 0.24,
  slow: 0.42,
  enter: 0.48,
  number: 0.7,
} as const

export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1]
export const EASE_IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1]
/** 小元素弹簧（弹窗、复制反馈）；大面积布局过渡用 tween，不用弹簧过冲。 */
export const SPRING = { type: 'spring', stiffness: 380, damping: 32 } as const
/** 入场交错：每项 50ms（40–70ms 区间内），最多错开 8 项。 */
export const STAGGER_MS = 50
export const STAGGER_CAP = 8

export function reducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

type AnimateFn = (typeof import('motion/mini'))['animate']
type Controls = ReturnType<AnimateFn>

let animateFn: AnimateFn | null = null
let loadPromise: Promise<AnimateFn | null> | null = null

export function loadMotion(): Promise<AnimateFn | null> {
  if (animateFn) return Promise.resolve(animateFn)
  if (!loadPromise) {
    loadPromise = import('motion/mini')
      .then((mod) => {
        animateFn = mod.animate
        return animateFn
      })
      .catch(() => null)
  }
  return loadPromise
}

/** 已加载才返回 animate；候选栏这类不能等异步的切换用它，没加载就瞬时落终态。 */
export function peekMotion(): AnimateFn | null {
  return animateFn
}

/** 空闲时预加载，让第一次 hover/滚动收起时 Motion 已就绪。 */
export function preloadMotion() {
  if (reducedMotion()) return
  const run = () => void loadMotion()
  const idle = (window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number
  }).requestIdleCallback
  if (idle) idle(run, { timeout: 1200 })
  else window.setTimeout(run, 300)
}

const running = new WeakMap<Element, Controls>()
const generations = new WeakMap<Element, number>()

function nextGeneration(el: Element): number {
  const gen = (generations.get(el) ?? 0) + 1
  generations.set(el, gen)
  return gen
}

function track(el: Element, controls: Controls, cleanup?: () => void) {
  running.get(el)?.stop()
  running.set(el, controls)
  const done = () => {
    // 被新动画 stop() 顶掉时不跑旧 cleanup，避免退场回调把刚重开的浮层关掉。
    if (running.get(el) !== controls) return
    running.delete(el)
    cleanup?.()
  }
  // controls 是 thenable；stop() 后 finished 可能 reject，统一吞掉走 cleanup。
  controls.then(done, done)
  return controls
}

export function stopMotion(el: Element) {
  nextGeneration(el)
  running.get(el)?.stop()
  running.delete(el)
}

function clearInline(el: HTMLElement, props: string[]) {
  props.forEach((prop) => el.style.removeProperty(prop))
}

interface FadeSlideOptions {
  /** 起始位移 px，≤16。 */
  y?: number
  duration?: number
  staggerMs?: number
  cap?: number
}

/**
 * 一组元素交错淡入上浮（筛选结果、tabs 面板、搜索结果、向导结果）。
 * 还没 reveal 完成的元素跳过，交给 reveal 在滚到时入场，避免双重动画。
 */
export function fadeSlideIn(elements: Iterable<HTMLElement>, options: FadeSlideOptions = {}) {
  const els = [...elements].filter(
    (el) => !el.hidden && !(el.classList.contains('rv') && !el.classList.contains('rv-done')),
  )
  if (!els.length || reducedMotion()) return
  const { y = 10, duration = DUR.base, staggerMs = STAGGER_MS, cap = 12 } = options
  els.forEach((el) => {
    stopMotion(el)
    el.style.opacity = '0'
    el.dataset.animating = '1'
  })
  // Motion 加载失败/过慢时兜底显形，内容不能卡在透明状态。
  const fallback = window.setTimeout(() => {
    els.forEach((el) => {
      clearInline(el, ['opacity', 'transform'])
      delete el.dataset.animating
    })
  }, 900)
  void loadMotion().then((animate) => {
    window.clearTimeout(fallback)
    if (!animate) {
      els.forEach((el) => {
        clearInline(el, ['opacity', 'transform'])
        delete el.dataset.animating
      })
      return
    }
    els.forEach((el, index) => {
      const controls = animate(
        el,
        { opacity: [0, 1], y: [y, 0] },
        {
          duration,
          delay: (Math.min(index, cap) * staggerMs) / 1000,
          ease: EASE_OUT,
        },
      )
      track(el, controls, () => {
        clearInline(el, ['opacity', 'transform'])
        delete el.dataset.animating
      })
    })
  })
}

/** 单个浮层入场（移动菜单、主题菜单、筛选浮层）。 */
export function popIn(el: HTMLElement, y = -6) {
  if (reducedMotion()) return
  stopMotion(el)
  el.style.opacity = '0'
  const fallback = window.setTimeout(() => clearInline(el, ['opacity', 'transform']), 700)
  void loadMotion().then((animate) => {
    window.clearTimeout(fallback)
    if (!animate || el.hidden) {
      clearInline(el, ['opacity', 'transform'])
      return
    }
    const controls = animate(
      el,
      { opacity: [0, 1], y: [y, 0] },
      { duration: DUR.base, ease: EASE_OUT },
    )
    track(el, controls, () => clearInline(el, ['opacity', 'transform']))
  })
}

/**
 * 单个浮层退场，动画完才回调（调用方在回调里 hidden）。
 * reduced-motion 或 Motion 未加载时立即回调，不让关闭等网络。
 */
export function popOut(el: HTMLElement, y: number, done: () => void) {
  const animate = peekMotion()
  if (reducedMotion() || !animate || el.hidden) {
    clearInline(el, ['opacity', 'transform'])
    done()
    return
  }
  stopMotion(el)
  const gen = nextGeneration(el)
  el.style.pointerEvents = 'none'
  let finished = false
  const finish = () => {
    if (finished || generations.get(el) !== gen) return
    finished = true
    clearInline(el, ['opacity', 'transform', 'pointer-events'])
    done()
  }
  const fallback = window.setTimeout(finish, 400)
  const controls = animate(
    el,
    { opacity: [1, 0], y: [0, y] },
    { duration: DUR.fast, ease: EASE_IN_OUT },
  )
  track(el, controls, () => {
    window.clearTimeout(fallback)
    finish()
  })
}

/** 按压/复制成功反馈：小元素弹簧感缩放，只动 transform。 */
export function pressFeedback(el: HTMLElement) {
  if (reducedMotion()) return
  void loadMotion().then((animate) => {
    if (!animate) return
    const controls = animate(
      el,
      { scale: [1, 0.96, 1] },
      { duration: DUR.base, ease: EASE_OUT },
    )
    track(el, controls, () => clearInline(el, ['transform']))
  })
}

const HOVER_SELECTOR = [
  '.audience-item', '.step-card', '.category-card', '.plugin-card', '.latest-row',
  '.resource-row', '.result-row', '.related-card', '.contribution-card',
  '.sequence-item', '.download-item', '.core-card', '.wizard-option', '.result-core',
].join(',')

/**
 * 卡片悬停上浮由 Motion 驱动（委托监听，不逐卡绑事件）；
 * CSS :hover 保留边框/阴影，Motion 未加载时也有 CSS transform 兜底。
 * 触屏（hover: none）不启用，键盘 focus 同样上浮。
 */
export function initHoverLift() {
  if (reducedMotion()) return
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
  preloadMotion()
  const lift = (el: HTMLElement, up: boolean) => {
    if (el.dataset.animating) return
    if (el.classList.contains('rv') && !el.classList.contains('rv-done')) return
    const animate = peekMotion()
    if (!animate) return // CSS :hover transform 兜底
    const controls = animate(el, { y: up ? -2 : 0 }, { duration: DUR.fast, ease: EASE_OUT })
    track(el, controls, () => {
      if (!up) clearInline(el, ['transform'])
    })
  }
  const cardOf = (target: EventTarget | null) =>
    target instanceof Element ? (target.closest(HOVER_SELECTOR) as HTMLElement | null) : null
  document.addEventListener('pointerover', (event) => {
    const card = cardOf(event.target)
    if (card && !card.contains(event.relatedTarget as Node | null)) lift(card, true)
  })
  document.addEventListener('pointerout', (event) => {
    const card = cardOf(event.target)
    if (card && !card.contains(event.relatedTarget as Node | null)) lift(card, false)
  })
  document.addEventListener('focusin', (event) => {
    const card = cardOf(event.target)
    if (card) lift(card, true)
  })
  document.addEventListener('focusout', (event) => {
    const card = cardOf(event.target)
    if (card && !card.contains(event.relatedTarget as Node | null)) lift(card, false)
  })
}
