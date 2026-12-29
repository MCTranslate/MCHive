import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m, useReducedMotion } from 'motion/react'
import { searchContent, type SearchEntry } from '../../scripts/search'
import { DUR, EASE_OUT, SPRING } from '../../scripts/motion'

/**
 * 全局搜索 React 岛（意图懒加载，见 layout.ts）。
 *
 * React 运行时约 200KB，不该每页首屏都下载：触发器 SSR 为指向搜索页的
 * <a>（no-JS 可达），用户 hover/focus 触发器时预加载，点击/⌘K 时才
 * mount 本组件并直接打开弹窗。加载失败时回退到搜索页链接。
 *
 * 高亮不用 search.ts 的 highlight()：它返回 HTML 字符串（内部先转义再包
 * <mark>，本身安全），但 React 里改用 highlightParts() 拆段渲染，
 * 全程不碰 dangerouslySetInnerHTML。
 */

interface Props {
  /** base-aware 的搜索页地址，no-JS 兜底与「查看全部结果」都用它。 */
  searchHref: string
  /** 外部 SSR 触发器 id：设置后不渲染自己的触发器，复用页面上的锚点。 */
  externalTriggerId?: string
  /** mount 时直接打开（点击/⌘K 触发懒加载的情形）。 */
  autoOpen?: boolean
}

const RECENT_KEY = 'mchive-recent-searches'

function readRecent(): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]')
    return Array.isArray(parsed)
      ? parsed.filter((v): v is string => typeof v === 'string').slice(0, 5)
      : []
  } catch {
    return []
  }
}

function remember(keyword: string) {
  const value = keyword.trim()
  if (!value) return
  const next = [value, ...readRecent().filter((v) => v !== value)].slice(0, 5)
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(next))
  } catch {
    /* private mode */
  }
}

/** 把文本按查询词拆成普通/命中段，命中段渲染为 <mark>。 */
function highlightParts(text: string, query: string): { text: string; match: boolean }[] {
  const tokens = query.trim().split(/\s+/).filter(Boolean)
  if (!tokens.length || !text) return [{ text, match: false }]
  const pattern = new RegExp(
    `(${tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`,
    'gi',
  )
  return text
    .split(pattern)
    .filter((part) => part !== '')
    .map((part) => ({
      text: part,
      match: tokens.some((t) => t.toLocaleLowerCase() === part.toLocaleLowerCase()),
    }))
}

function Highlighted({ text, query }: { text: string; query: string }) {
  return (
    <>
      {highlightParts(text, query).map((part, i) =>
        part.match ? <mark key={i}>{part.text}</mark> : <span key={i}>{part.text}</span>,
      )}
    </>
  )
}

function SearchIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      className="app-icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.8-3.8" />
    </svg>
  )
}

function ArrowIcon({ dir, size = 12 }: { dir: 'up' | 'down' | 'right'; size?: number }) {
  const d =
    dir === 'up'
      ? 'M12 20V4m-6 6 6-6 6 6'
      : dir === 'down'
        ? 'M12 4v16m6-6-6 6-6-6'
        : 'M4 12h16m-6-6 6 6-6 6'
  return (
    <svg
      className="app-icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={d} />
    </svg>
  )
}

export default function GlobalSearch({ searchHref, externalTriggerId, autoOpen = false }: Props) {
  const [open, setOpen] = useState(autoOpen)
  const [query, setQuery] = useState('')
  // null = 尚未返回，避免首帧闪「没有找到」。
  const [items, setItems] = useState<SearchEntry[] | null>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [recent, setRecent] = useState<string[]>(() => (autoOpen ? readRecent() : []))

  const triggerRef = useRef<HTMLAnchorElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const dialogRef = useRef<HTMLElement>(null)
  const composingRef = useRef(false)
  const seqRef = useRef(0)
  const prevOverflowRef = useRef<string | null>(null)
  const reduceMotion = useReducedMotion()

  const close = useCallback(() => {
    setOpen(false)
    // 焦点归还触发器（modal 关闭后不丢焦点位置）。
    const external = externalTriggerId
      ? document.getElementById(externalTriggerId)
      : null
    ;(external ?? triggerRef.current)?.focus()
  }, [externalTriggerId])

  const openDialog = useCallback(() => {
    // 与旧逻辑一致：打开搜索时收起移动菜单（layout.ts 监听此事件）。
    document.dispatchEvent(new CustomEvent('mchive:close-mobile-nav'))
    setRecent(readRecent())
    setOpen(true)
  }, [])

  // ⌘K / Ctrl+K（水合后生效；水合前触发器链接仍可达搜索页）。
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        openDialog()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [openDialog])

  // 外部触发器：点击拦截为弹窗，aria-expanded 与 open 同步。
  useEffect(() => {
    if (!externalTriggerId) return
    const trigger = document.getElementById(externalTriggerId)
    if (!trigger) return
    trigger.setAttribute('aria-expanded', String(open))
    const onClick = (event: MouseEvent) => {
      event.preventDefault()
      openDialog()
    }
    trigger.addEventListener('click', onClick)
    return () => trigger.removeEventListener('click', onClick)
  }, [externalTriggerId, open, openDialog])

  // 打开时：锁滚动、焦点移入输入框。滚动锁在退场动画结束
  // （AnimatePresence onExitComplete）才恢复，避免弹窗还没消失页面先跳。
  useEffect(() => {
    if (!open) return
    if (prevOverflowRef.current === null) {
      prevOverflowRef.current = document.body.style.overflow
    }
    document.body.style.overflow = 'hidden'
    const raf = requestAnimationFrame(() => {
      inputRef.current?.focus()
      inputRef.current?.select()
    })
    return () => cancelAnimationFrame(raf)
  }, [open])

  const unlockScroll = useCallback(() => {
    if (prevOverflowRef.current !== null) {
      document.body.style.overflow = prevOverflowRef.current
      prevOverflowRef.current = null
    }
  }, [])

  // 查询（空查询 = 快速访问 6 条，有查询 = 匹配 8 条，与旧逻辑一致）。
  useEffect(() => {
    if (!open) return
    const seq = ++seqRef.current
    const timer = window.setTimeout(
      () => {
        void searchContent(query, query.trim() ? 8 : 6).then((results) => {
          if (seq !== seqRef.current) return
          setItems(results)
          setActiveIndex(0)
        })
      },
      query ? 90 : 0,
    )
    return () => window.clearTimeout(timer)
  }, [open, query])

  // 键盘上下选择时把当前项滚进可视区。
  useEffect(() => {
    if (!open) return
    document
      .getElementById(`search-option-${activeIndex}`)
      ?.scrollIntoView({ block: 'nearest' })
  }, [open, activeIndex])

  const goTo = (item: SearchEntry) => {
    if (query.trim()) remember(query)
    window.location.href = item.url
  }

  const submitAll = () => {
    const value = query.trim()
    if (!value) return
    remember(value)
    window.location.href = `${searchHref}?q=${encodeURIComponent(value)}`
  }

  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!items?.length) return
      const dir = event.key === 'ArrowDown' ? 1 : -1
      setActiveIndex((i) => (i + dir + items.length) % items.length)
    } else if (event.key === 'Enter') {
      // IME 组词中的 Enter 是确认候选词，不触发打开/提交。
      if (composingRef.current || event.nativeEvent.isComposing) return
      event.preventDefault()
      const active = items?.[activeIndex]
      if (active) goTo(active)
      else submitAll()
    }
  }

  // modal 焦点陷阱：Tab 在弹窗内循环；Esc 关闭并归还焦点。
  const onDialogKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      close()
      return
    }
    if (event.key !== 'Tab' || !dialogRef.current) return
    const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
      'input, button:not([disabled]):not([tabindex="-1"]), a[href]',
    )
    if (!focusables.length) return
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  const trimmed = query.trim()

  return (
    <LazyMotion features={domAnimation} strict>
    <MotionConfig reducedMotion="user" transition={{ duration: DUR.base, ease: EASE_OUT }}>
      {!externalTriggerId && (
      <a
        ref={triggerRef}
        className="search-trigger"
        href={searchHref}
        aria-label="搜索 MCHive"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={(event) => {
          // 水合后拦截为弹窗；水合前/无 JS 时走链接到搜索页。
          event.preventDefault()
          openDialog()
        }}
      >
        <SearchIcon size={16} />
        <span>搜索教程、插件、配置</span>
        <kbd>⌘ K</kbd>
      </a>
      )}

      <AnimatePresence onExitComplete={unlockScroll}>
      {open && (
        <m.div
          key="search-backdrop"
          className="search-backdrop"
          data-pagefind-ignore
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: DUR.fast, ease: EASE_OUT }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close()
          }}
        >
          <m.section
            ref={dialogRef}
            className="search-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="search-title"
            onKeyDown={onDialogKeyDown}
            initial={{ opacity: 0, y: reduceMotion ? 0 : -8, scale: reduceMotion ? 1 : 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : -6, scale: reduceMotion ? 1 : 0.99 }}
            transition={SPRING}
          >
            <div className="search-dialog-head">
              <span className="search-head-icon">
                <SearchIcon size={18} />
              </span>
              <label id="search-title" className="sr-only" htmlFor="global-search">
                搜索 MCHive
              </label>
              <input
                ref={inputRef}
                id="global-search"
                placeholder="搜索教程、插件、关键词…"
                role="combobox"
                aria-expanded={true}
                aria-controls="global-search-results"
                aria-activedescendant={
                  items?.[activeIndex] ? `search-option-${activeIndex}` : undefined
                }
                aria-autocomplete="list"
                autoComplete="off"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={onInputKeyDown}
                onCompositionStart={() => {
                  composingRef.current = true
                }}
                onCompositionEnd={() => {
                  composingRef.current = false
                }}
              />
              <m.button
                className="close-search"
                type="button"
                aria-label="关闭搜索"
                onClick={close}
                whileTap={{ scale: 0.96 }}
              >
                Esc
              </m.button>
            </div>

            <div
              id="global-search-results"
              className="search-results"
              role="listbox"
              aria-label="搜索建议"
            >
              {!trimmed && recent.length > 0 && (
                <div className="recent-searches">
                  <p className="search-caption">最近搜索</p>
                  <div>
                    {recent.map((keyword) => (
                      <m.button
                        key={keyword}
                        type="button"
                        initial={{ opacity: 0, y: reduceMotion ? 0 : 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: DUR.fast, ease: EASE_OUT }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => {
                          setQuery(keyword)
                          inputRef.current?.focus()
                        }}
                      >
                        {keyword}
                      </m.button>
                    ))}
                  </div>
                </div>
              )}
              <p className="search-caption">{trimmed ? '匹配内容' : '快速访问'}</p>
              {(items ?? []).map((item, index) => (
                <m.button
                  key={item.url}
                  type="button"
                  id={`search-option-${index}`}
                  className={`search-result${index === activeIndex ? ' active' : ''}`}
                  role="option"
                  aria-selected={index === activeIndex}
                  tabIndex={-1}
                  initial={{ opacity: 0, y: reduceMotion ? 0 : 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: DUR.base,
                    delay: Math.min(index, 7) * 0.04,
                    ease: EASE_OUT,
                  }}
                  whileTap={{ scale: 0.99 }}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => goTo(item)}
                >
                  <span className="result-type">
                    {item.type}
                    {item.pricingLabel ? (
                      <em className="result-pricing">{item.pricingLabel}</em>
                    ) : null}
                  </span>
                  <span className="result-copy">
                    <strong>
                      <Highlighted text={item.name} query={query} />
                    </strong>
                    <small>
                      <Highlighted text={item.excerpt || item.description} query={query} />
                    </small>
                  </span>
                  <span className="result-arrow" aria-hidden="true">
                    ↗
                  </span>
                </m.button>
              ))}
              {items !== null && items.length === 0 && (
                <m.div
                  className="search-empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: DUR.fast, ease: EASE_OUT }}
                >
                  <span className="search-empty-icon">◎</span>
                  没有找到相关内容，试试插件名、关键词或问题描述。
                </m.div>
              )}
            </div>

            <div className="search-dialog-foot">
              <span className="search-hints">
                <span>
                  <ArrowIcon dir="up" />
                  <ArrowIcon dir="down" /> 选择
                </span>
                <span>
                  <kbd>Enter</kbd> 打开
                </span>
                <span>
                  <kbd>Esc</kbd> 关闭
                </span>
              </span>
              <m.button
                type="button"
                onClick={submitAll}
                disabled={!trimmed}
                whileHover={trimmed ? { y: -1 } : undefined}
                whileTap={trimmed ? { scale: 0.97 } : undefined}
              >
                查看全部结果 <ArrowIcon dir="right" size={14} />
              </m.button>
            </div>
          </m.section>
        </m.div>
      )}
      </AnimatePresence>
    </MotionConfig>
    </LazyMotion>
  )
}
