<script setup>
import { computed, onMounted, nextTick, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { searchContent } from './data/content.js'
import AppIcon from './components/AppIcon.vue'
import BrandMark from './components/BrandMark.vue'

const themeModes = ['system', 'light', 'dark']
const theme = ref('system')
const themeOpen = ref(false)
const themeTriggerRef = ref(null)

// 圆形扩散的起点：优先取可见的主题按钮中心，保证「从深浅切换的那个地方」向外蔓延。
// 移动端桌面按钮是隐藏的（getBoundingClientRect 全为 0），此时退回到实际被点击的元素，
// 避免圆心跑到视口左上角。
function originOf(el) {
  if (!el) return null
  const rect = el.getBoundingClientRect()
  if (!rect.width && !rect.height) return null
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
}

function themeOrigin(options) {
  const picked = originOf(themeTriggerRef.value) ||
    originOf(options && options.event && options.event.currentTarget)
  if (picked) return picked
  return { x: window.innerWidth - 96, y: 40 }
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function applyTheme(value, options) {
  const animate = !options || options.animate !== false
  const root = document.documentElement

  // 真正落地主题：只改属性，不走响应式，确保在快照前就已经生效
  const commit = function() {
    theme.value = value
    root.dataset.theme = value
    root.style.colorScheme = value === 'system' ? '' : value
    try {
      window.localStorage.setItem('mchive-theme', value)
    } catch (error) {
      // 隐私模式 / 禁用本地存储时静默忽略，不影响主题本身生效
    }
    themeOpen.value = false
  }

  // 首次进入页面时直接应用，不播放动画；不支持 View Transitions 或用户要求减少动效时同样降级
  if (!animate || typeof document.startViewTransition !== 'function' || prefersReducedMotion()) {
    commit()
    return
  }

  const origin = themeOrigin(options)
  // 半径取到视口最远的那个角，保证圆形能覆盖整屏
  const radius = Math.hypot(
    Math.max(origin.x, window.innerWidth - origin.x),
    Math.max(origin.y, window.innerHeight - origin.y)
  )

  const transition = document.startViewTransition(async function() {
    commit()
    await nextTick() // 等菜单收起等 DOM 变更一起进入新快照，避免动画结束后才突兀消失
  })

  transition.ready.then(function() {
    root.animate(
      {
        clipPath: [
          'circle(0px at ' + origin.x + 'px ' + origin.y + 'px)',
          'circle(' + radius + 'px at ' + origin.x + 'px ' + origin.y + 'px)'
        ]
      },
      {
        duration: 560,
        easing: 'cubic-bezier(.22,.61,.36,1)',
        pseudoElement: '::view-transition-new(root)'
      }
    )
  }).catch(function() {
    // 过渡被中断（例如用户连续切换）时忽略，主题已由 commit 生效
  })

  transition.finished.catch(function() {})
}

// localStorage 在隐私模式或被策略禁用时会直接抛错，这里统一兜底并校验取值
function readStoredTheme() {
  try {
    const saved = window.localStorage.getItem('mchive-theme')
    return themeModes.includes(saved) ? saved : 'system'
  } catch (error) {
    return 'system'
  }
}

function cycleTheme(event) {
  const index = themeModes.indexOf(theme.value)
  applyTheme(themeModes[(index + 1) % themeModes.length], { event })
}

function themeLabel(value) {
  return { system: '跟随系统', light: '浅色模式', dark: '深色模式' }[value]
}

function themeIcon(mode) {
  return { system: 'monitor', light: 'sun', dark: 'moon' }[mode]
}

onMounted(() => {
  // 首屏沿用内联脚本已设好的主题，不播放切换动画
  applyTheme(readStoredTheme(), { animate: false })
})

const route = useRoute()
const router = useRouter()
const searchOpen = ref(false)
const menuOpen = ref(false)
const query = ref('')
const searchInputRef = ref(null)
const activeSearchIndex = ref(0)
const recentSearches = ref([])

const navigation = [
  { label: '开始开服', to: '/guides', icon: 'rocket' },
  { label: '知识库', to: '/tutorials', icon: 'book-open' },
  { label: '插件', to: '/plugins', icon: 'puzzle' },
  { label: '贡献', to: '/contribute', icon: 'users' }
]

const searchItems = computed(() => searchContent(query.value).slice(0, query.value.trim() ? 8 : 6))

function readRecentSearches() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem('mchive-recent-searches') || '[]')
    return Array.isArray(parsed) ? parsed.filter(item => typeof item === 'string').slice(0, 5) : []
  } catch (error) {
    return []
  }
}

function rememberSearch(value) {
  const keyword = String(value || '').trim()
  if (!keyword) return
  recentSearches.value = [keyword, ...recentSearches.value.filter(item => item !== keyword)].slice(0, 5)
  try {
    window.localStorage.setItem('mchive-recent-searches', JSON.stringify(recentSearches.value))
  } catch (error) {
    // 本地存储不可用时只保留当前会话内的最近搜索
  }
}

async function openSearch() {
  searchOpen.value = true
  menuOpen.value = false
  activeSearchIndex.value = 0
  recentSearches.value = readRecentSearches()
  await nextTick()
  searchInputRef.value?.focus()
  searchInputRef.value?.select()
}

function go(path) {
  if (query.value.trim()) rememberSearch(query.value)
  router.push(path)
  searchOpen.value = false
  menuOpen.value = false
  query.value = ''
}

function submitSearch() {
  if (query.value.trim()) go({ path: '/search', query: { q: query.value.trim() } })
}

function onSearchKeydown(event) {
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    if (!searchItems.value.length) return
    const direction = event.key === 'ArrowDown' ? 1 : -1
    activeSearchIndex.value = (activeSearchIndex.value + direction + searchItems.value.length) % searchItems.value.length
  }
  if (event.key === 'Enter') {
    event.preventDefault()
    const item = searchItems.value[activeSearchIndex.value]
    if (item && query.value.trim()) go(item.to)
    else submitSearch()
  }
}

function highlightedParts(text) {
  const source = String(text || '')
  const tokens = query.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean)
  if (!tokens.length) return [{ text: source, match: false }]
  const lower = source.toLocaleLowerCase()
  const ranges = []
  tokens.forEach(token => {
    let from = 0
    while (from < lower.length) {
      const index = lower.indexOf(token, from)
      if (index === -1) break
      ranges.push([index, index + token.length])
      from = index + token.length
    }
  })
  if (!ranges.length) return [{ text: source, match: false }]
  ranges.sort((a, b) => a[0] - b[0])
  const parts = []
  let cursor = 0
  ranges.forEach(([start, end]) => {
    if (start < cursor) return
    if (start > cursor) parts.push({ text: source.slice(cursor, start), match: false })
    parts.push({ text: source.slice(start, end), match: true })
    cursor = end
  })
  if (cursor < source.length) parts.push({ text: source.slice(cursor), match: false })
  return parts
}

watch(query, () => {
  activeSearchIndex.value = 0
})

function onKeydown(event) {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    openSearch()
  }
  if (event.key === 'Escape') {
    searchOpen.value = false
    menuOpen.value = false
  }
}

// Close theme menu when clicking outside
function onDocClick(event) {
  const ctrl = event.target.closest('.theme-control')
  if (!ctrl && themeOpen.value) themeOpen.value = false
}

watch(() => route.fullPath, () => {
  searchOpen.value = false
  menuOpen.value = false
  themeOpen.value = false
})
</script>

<template>
  <div class="app-shell" @keydown="onKeydown" @click="onDocClick">
    <!-- ===== Header ===== -->
    <header class="site-header">
      <div class="header-inner">
        <RouterLink class="brand" to="/" aria-label="MCHive 首页">
          <BrandMark :size="42" />
          <span class="brand-text">
            <span class="brand-word">MCHive</span>
            <span class="brand-sub">SERVER KNOWLEDGE</span>
          </span>
        </RouterLink>

        <nav class="primary-nav" aria-label="主导航">
          <RouterLink v-for="item in navigation" :key="item.to" :to="item.to" active-class="active">
            <span class="nav-marker" aria-hidden="true"></span>
            <span>{{ item.label }}</span>
          </RouterLink>
        </nav>

        <div class="header-actions">
          <button class="search-trigger" aria-label="搜索 MCHive" @click="openSearch">
            <AppIcon name="search" :size="16" />
            <span>搜索教程、插件、配置</span>
            <kbd>⌘ K</kbd>
          </button>

          <div class="theme-control">
            <button ref="themeTriggerRef" class="theme-trigger" type="button" :aria-label="`当前主题：${themeLabel(theme)}`" :aria-expanded="themeOpen" @click.stop="themeOpen = !themeOpen">
              <AppIcon :name="themeIcon(theme)" :size="18" />
            </button>
            <div v-if="themeOpen" class="theme-menu" role="menu">
              <button v-for="mode in themeModes" :key="mode" type="button" :class="{ active: theme === mode }" role="menuitem" @click="applyTheme(mode, { event: $event })">
                <AppIcon :name="themeIcon(mode)" :size="16" />
                {{ themeLabel(mode) }}
                <AppIcon v-if="theme === mode" class="menu-check" name="check" :size="14" />
              </button>
            </div>
          </div>

          <a class="icon-button github-link" href="https://github.com/MCTranslate/MCHive" target="_blank" rel="noreferrer" aria-label="在 GitHub 查看 MCHive">
            <AppIcon name="github" :size="19" />
          </a>

          <button class="icon-button menu-trigger" aria-label="打开导航菜单" :aria-expanded="menuOpen" @click="menuOpen = !menuOpen">
            <AppIcon :name="menuOpen ? 'x' : 'menu'" :size="19" />
          </button>
        </div>
      </div>

      <Transition name="mobile-nav">
        <nav v-if="menuOpen" class="mobile-nav" aria-label="移动主导航">
          <RouterLink v-for="item in navigation" :key="item.to" :to="item.to" class="mobile-nav-item" active-class="active">
            <span class="mobile-nav-label"><AppIcon :name="item.icon" :size="17" />{{ item.label }}</span>
            <AppIcon name="arrow-right" :size="16" />
          </RouterLink>
          <a href="https://github.com/MCTranslate/MCHive" target="_blank" rel="noreferrer" class="mobile-nav-item">
            <span class="mobile-nav-label"><AppIcon name="github" :size="17" />GitHub</span>
            <AppIcon name="arrow-up-right" :size="16" />
          </a>
          <button class="mobile-theme" type="button" @click="cycleTheme($event)">
            <span class="mobile-nav-label"><AppIcon :name="themeIcon(theme)" :size="17" />切换主题</span>
            <small>{{ themeLabel(theme) }}<AppIcon name="refresh" :size="13" /></small>
          </button>
        </nav>
      </Transition>
    </header>

    <!-- ===== Main ===== -->
    <main id="main-content" class="main-content">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>

    <!-- ===== Footer ===== -->
    <footer class="site-footer">
      <div class="footer-hexes" aria-hidden="true">
        <span class="hex-clip"></span><span class="hex-clip"></span><span class="hex-clip"></span>
        <span class="hex-clip"></span><span class="hex-clip"></span><span class="hex-clip"></span>
      </div>
      <div class="footer-inner">
        <div class="footer-brand">
          <RouterLink class="brand footer-brand-link" to="/">
            <BrandMark :size="46" />
            <span class="brand-text">
              <span class="brand-word">MCHive</span>
              <span class="brand-sub">SERVER KNOWLEDGE</span>
            </span>
          </RouterLink>
          <p>让每一位服主，都能把服务器搭建好。</p>
          <span class="footer-chip"><AppIcon name="hexagon" :size="13" />GPL-3.0 开源许可</span>
        </div>
        <div class="footer-links">
          <span class="footer-label">探索</span>
          <RouterLink to="/guides"><AppIcon name="rocket" :size="15" />开服指南</RouterLink>
          <RouterLink to="/tutorials"><AppIcon name="book-open" :size="15" />教程中心</RouterLink>
          <RouterLink to="/plugins"><AppIcon name="puzzle" :size="15" />插件中心</RouterLink>
          <RouterLink to="/contribute"><AppIcon name="users" :size="15" />贡献指南</RouterLink>
        </div>
        <div class="footer-links">
          <span class="footer-label">社区</span>
          <a href="https://github.com/MCTranslate/MCHive" target="_blank" rel="noreferrer"><AppIcon name="github" :size="15" />GitHub 项目</a>
          <RouterLink to="/contribute"><AppIcon name="hammer" :size="15" />贡献指南</RouterLink>
          <a href="https://github.com/MCTranslate/MCHive/issues" target="_blank" rel="noreferrer"><AppIcon name="message" :size="15" />反馈与贡献</a>
          <span class="footer-note"><AppIcon name="shield" :size="15" />GPL-3.0 开源许可</span>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© MCHive · Minecraft Server Knowledge Platform</span>
        <span class="footer-bottom-note"><AppIcon name="hive" :size="14" />由社区持续维护</span>
      </div>
    </footer>

    <!-- ===== Search Dialog ===== -->
    <Transition name="search-dialog">
      <div v-if="searchOpen" class="search-backdrop" @click.self="searchOpen = false">
        <section class="search-dialog" role="dialog" aria-modal="true" aria-labelledby="search-title">
          <div class="search-dialog-head">
            <span class="search-head-icon"><AppIcon name="search" :size="18" /></span>
            <label id="search-title" class="sr-only" for="global-search">搜索 MCHive</label>
            <input id="global-search" ref="searchInputRef" v-model="query" placeholder="搜索教程、插件、关键词..." role="combobox" aria-expanded="true" aria-controls="global-search-results" :aria-activedescendant="searchItems[activeSearchIndex] ? `search-option-${activeSearchIndex}` : undefined" @keydown="onSearchKeydown" />
            <button class="close-search" aria-label="关闭搜索" @click="searchOpen = false">Esc</button>
          </div>
          <div id="global-search-results" class="search-results" role="listbox" aria-label="搜索建议">
            <div v-if="!query && recentSearches.length" class="recent-searches">
              <p class="search-caption"><AppIcon name="clock" :size="13" />最近搜索</p>
              <div>
                <button v-for="keyword in recentSearches" :key="keyword" type="button" @click="query = keyword">{{ keyword }}</button>
              </div>
            </div>
            <p class="search-caption"><AppIcon :name="query ? 'target' : 'zap'" :size="13" />{{ query ? '匹配内容' : '快速访问' }}</p>
            <button
              v-for="(item, index) in searchItems"
              :id="`search-option-${index}`"
              :key="item.type + item.id"
              class="search-result"
              :class="{ active: index === activeSearchIndex }"
              role="option"
              :aria-selected="index === activeSearchIndex"
              @mouseenter="activeSearchIndex = index"
              @click="go(item.to)"
            >
              <span class="result-type">{{ item.type }}</span>
              <span class="result-copy">
                <strong><template v-for="(part, partIndex) in highlightedParts(item.name)" :key="partIndex"><mark v-if="part.match">{{ part.text }}</mark><template v-else>{{ part.text }}</template></template></strong>
                <small><template v-for="(part, partIndex) in highlightedParts(item.description)" :key="partIndex"><mark v-if="part.match">{{ part.text }}</mark><template v-else>{{ part.text }}</template></template></small>
              </span>
              <span class="result-arrow" aria-hidden="true"><AppIcon name="arrow-up-right" :size="16" /></span>
            </button>
            <div v-if="!searchItems.length" class="search-empty">
              <span class="search-empty-icon"><AppIcon name="compass" :size="24" /></span>
              没有找到相关内容，试试插件名、关键词或问题描述。
            </div>
          </div>
          <div class="search-dialog-foot">
            <span class="search-hints">
              <span><AppIcon name="arrow-up" :size="12" /><AppIcon name="arrow-down" :size="12" /> 选择</span>
              <span><kbd>Enter</kbd> 打开</span>
              <span><kbd>Esc</kbd> 关闭</span>
            </span>
            <button @click="submitSearch">查看全部结果 <AppIcon name="arrow-right" :size="14" /></button>
          </div>
        </section>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  transition: background-color .4s var(--ease-smooth);
}

/* ---------- Header：羊皮纸 + 底部双线 ---------- */
.site-header {
  position: sticky;
  top: 0;
  z-index: 50;
  height: 68px;
  background: var(--glass-bg);
  backdrop-filter: blur(16px) saturate(150%);
  -webkit-backdrop-filter: blur(16px) saturate(150%);
  border-bottom: 1.5px solid var(--text-primary);
  box-shadow: 0 3px 0 -1px var(--bg-primary), 0 5px 0 -1px var(--accent);
  transition: background-color .4s var(--ease-smooth);
}
.header-inner {
  width: min(var(--page-width), calc(100% - 48px));
  height: 100%;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 34px;
}

/* ---------- Brand ---------- */
.brand {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  color: var(--text-primary);
  text-decoration: none;
  flex: none;
}
.brand :deep(.brand-mark) { transition: transform .3s var(--ease-spring); }
.brand:hover :deep(.brand-mark) { transform: rotate(-6deg) scale(1.05); }
.brand-text { display: flex; flex-direction: column; gap: 2px; line-height: 1; }
.brand-word { font-size: 20px; font-weight: 800; letter-spacing: -.02em; }
.brand-sub {
  font: 700 8.5px/1 var(--font-mono);
  letter-spacing: .24em;
  color: var(--accent-strong);
}

/* ---------- Navigation：方块标记 active ---------- */
.primary-nav { display: flex; align-items: center; gap: 4px; flex: 1; }
.primary-nav a {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 42px;
  padding: 0 14px;
  border: 1.5px solid transparent;
  border-radius: 10px;
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 13.5px;
  font-weight: 600;
  transition: all .18s var(--ease-standard);
}
.nav-marker {
  width: 7px; height: 7px; flex: none;
  border: 1.5px solid var(--border-strong);
  transform: rotate(45deg);
  transition: all .18s var(--ease-standard);
}
.primary-nav a:hover { color: var(--text-primary); background: var(--surface-accent); }
.primary-nav a:hover .nav-marker { border-color: var(--accent); }
.primary-nav a.active {
  color: var(--text-primary);
  background: var(--bg-card);
  border-color: var(--text-primary);
  box-shadow: 2.5px 2.5px 0 var(--accent);
}
.primary-nav a.active .nav-marker { background: var(--accent); border-color: var(--accent); }

/* ---------- Header actions ---------- */
.header-actions { display: flex; align-items: center; gap: 10px; }
.search-trigger {
  width: 226px;
  height: 42px;
  border: 1.5px solid var(--border-strong);
  border-radius: 11px;
  color: var(--text-muted);
  background: var(--bg-card);
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 0 8px 0 13px;
  text-align: left;
  cursor: pointer;
  transition: all .18s var(--ease-standard);
}
.search-trigger:hover {
  border-color: var(--text-primary);
  color: var(--text-secondary);
  box-shadow: 3px 3px 0 var(--border-strong);
  transform: translate(-1px, -1px);
}
.search-trigger span { flex: 1; font-size: 12.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
kbd {
  padding: 3px 6px;
  border: 1px solid var(--border-strong);
  border-bottom-width: 2px;
  border-radius: 5px;
  font: 600 10px var(--font-mono);
  color: var(--text-muted);
  background: var(--bg-tertiary);
}
.theme-trigger, .icon-button {
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  border: 1.5px solid var(--border-strong);
  border-radius: 11px;
  background: var(--bg-card);
  color: var(--text-secondary);
  cursor: pointer;
  text-decoration: none;
  transition: all .18s var(--ease-standard);
}
.theme-trigger:hover, .icon-button:hover {
  border-color: var(--text-primary);
  color: var(--accent-strong);
  box-shadow: 2.5px 2.5px 0 var(--border-strong);
  transform: translate(-1px, -1px);
}
.theme-menu button { min-height: 42px; }
.menu-check { margin-left: auto; color: var(--accent); }
.menu-trigger { display: none; }

/* ---------- Mobile nav ---------- */
.mobile-nav {
  display: none;
  position: absolute;
  top: calc(100% + 10px);
  left: 14px;
  right: 14px;
  flex-direction: column;
  padding: 8px;
  background: var(--bg-secondary);
  border: 1.5px solid var(--text-primary);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-hard);
}
.mobile-nav-item, .mobile-theme {
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: 50px;
  padding: 0 14px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  text-align: left;
}
.mobile-nav-label { display: inline-flex; align-items: center; gap: 11px; }
.mobile-nav-label :deep(.app-icon) { color: var(--accent-strong); }
.mobile-nav-item:hover, .mobile-nav-item.active, .mobile-theme:hover {
  background: var(--accent-dim);
  color: var(--text-primary);
}
.mobile-theme { width: 100%; }
.mobile-theme small {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 11.5px; color: var(--text-muted);
}
.mobile-nav-enter-active { transition: all .28s var(--ease-spring); }
.mobile-nav-leave-active { transition: all .18s ease; }
.mobile-nav-enter-from, .mobile-nav-leave-to { opacity: 0; transform: translateY(-8px); }

/* ---------- Main ---------- */
.main-content { flex: 1; width: 100%; min-width: 0; }

/* ---------- Footer：深墨底 + 蜂巢装饰 ---------- */
.site-footer {
  position: relative;
  overflow: hidden;
  margin-top: 88px;
  background:
    radial-gradient(circle at 1px 1px, rgba(251,191,36,.16) 1px, transparent 0) 0 0 / 26px 26px,
    linear-gradient(160deg, #292018 0%, #1c1917 55%, #14110d 100%);
  color: #e7ddcb;
  border-top: 3px solid var(--accent);
}
.footer-hexes { position: absolute; inset: 0; pointer-events: none; }
.footer-hexes span {
  position: absolute;
  display: block;
  background: rgba(245,158,11,.09);
  border: 0;
}
.footer-hexes span:nth-child(1) { width: 150px; height: 168px; right: 4%; top: -70px; }
.footer-hexes span:nth-child(2) { width: 92px; height: 104px; right: calc(4% + 128px); top: 26px; background: rgba(245,158,11,.13); }
.footer-hexes span:nth-child(3) { width: 62px; height: 70px; right: calc(4% + 58px); top: 96px; }
.footer-hexes span:nth-child(4) { width: 110px; height: 124px; left: -46px; bottom: -64px; }
.footer-hexes span:nth-child(5) { width: 56px; height: 64px; left: 72px; bottom: 22px; background: rgba(163,230,53,.08); }
.footer-hexes span:nth-child(6) { width: 40px; height: 46px; right: 34%; bottom: -18px; }
.footer-inner, .footer-bottom {
  position: relative;
  width: min(var(--page-width), calc(100% - 48px));
  margin: auto;
}
.footer-inner {
  padding: 52px 0 44px;
  display: grid;
  grid-template-columns: 1fr 190px 210px;
  gap: 44px;
}
.footer-brand-link { color: #faf6ec; }
.footer-brand-link .brand-sub { color: #fbbf24; }
.footer-brand p { margin: 16px 0 0; color: #b8ab94; font-size: 13.5px; line-height: 1.75; }
.footer-chip {
  display: inline-flex; align-items: center; gap: 7px;
  margin-top: 18px; padding: 6px 12px;
  border: 1.5px solid rgba(251,191,36,.45);
  border-radius: var(--radius-full);
  color: #fbbf24;
  font: 700 10.5px var(--font-mono);
  letter-spacing: .08em;
}
.footer-links { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; font-size: 13px; }
.footer-label {
  margin-bottom: 12px;
  color: #fbbf24;
  font: 700 11px var(--font-mono);
  letter-spacing: .2em;
  text-transform: uppercase;
}
.footer-links a, .footer-note {
  display: inline-flex; align-items: center; gap: 9px;
  min-height: 40px;
  color: #d6cbb8;
  text-decoration: none;
  transition: color .18s, transform .18s var(--ease-standard);
}
.footer-links a :deep(.app-icon), .footer-note :deep(.app-icon) { color: rgba(251,191,36,.75); }
.footer-links a:hover { color: #fffbeb; transform: translateX(3px); }
.footer-bottom {
  min-height: 54px;
  padding: 14px 0;
  border-top: 1px solid rgba(251,191,36,.18);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  color: #a89a85;
  font-size: 11.5px;
}
.footer-bottom-note { display: inline-flex; align-items: center; gap: 7px; color: #d6cbb8; }
.footer-bottom-note :deep(.app-icon) { color: #f59e0b; }

/* ---------- Search dialog：硬阴影大圆角 ---------- */
.search-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: min(15vh, 132px) 20px 24px;
  background: rgba(28,25,23,.52);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}
.search-dialog {
  width: min(620px, 100%);
  background: var(--bg-secondary);
  border: 1.5px solid var(--text-primary);
  border-radius: var(--radius-lg);
  box-shadow: 7px 7px 0 rgba(28,25,23,.9);
  overflow: hidden;
}
.search-dialog-head {
  min-height: 64px;
  display: flex;
  align-items: center;
  padding: 10px 14px 10px 16px;
  gap: 12px;
  border-bottom: 1.5px solid var(--border);
  background: var(--surface-accent);
  color: var(--text-muted);
}
.search-head-icon {
  display: grid; place-items: center;
  width: 38px; height: 38px; flex: none;
  border: 1.5px solid var(--text-primary);
  border-radius: 10px;
  background: var(--accent);
  color: var(--button-text);
  box-shadow: 2px 2px 0 var(--text-primary);
}
.search-dialog-head input {
  min-width: 0;
  flex: 1;
  height: 44px;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--text-primary);
  font-size: 16px;
}
.search-dialog-head input::placeholder { color: var(--text-muted); }
.close-search {
  min-height: 40px;
  border: 1.5px solid var(--border-strong);
  background: var(--bg-card);
  color: var(--text-muted);
  padding: 0 11px;
  border-radius: 8px;
  font: 600 11px var(--font-mono);
  cursor: pointer;
  transition: all .18s;
}
.close-search:hover { border-color: var(--text-primary); color: var(--accent-strong); }
.search-results { max-height: min(452px, 56vh); overflow-y: auto; padding: 12px; }
.search-caption {
  display: flex; align-items: center; gap: 7px;
  margin: 0;
  padding: 6px 10px 10px;
  color: var(--accent-strong);
  font: 700 10.5px var(--font-mono);
  letter-spacing: .16em;
  text-transform: uppercase;
}
.search-result {
  position: relative;
  width: 100%;
  min-height: 58px;
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 10px 12px;
  border: 1.5px solid transparent;
  border-radius: var(--radius);
  background: transparent;
  text-align: left;
  color: inherit;
  cursor: pointer;
  transition: all .16s var(--ease-standard);
}
.search-result:hover, .search-result.active {
  background: var(--bg-card);
  border-color: var(--text-primary);
  box-shadow: 3px 3px 0 var(--accent);
}
.search-result mark {
  padding: 0 2px;
  border-radius: 3px;
  background: var(--accent-dim);
  color: var(--accent-strong);
}
.recent-searches { padding-bottom: 10px; }
.recent-searches > div { display: flex; flex-wrap: wrap; gap: 7px; padding: 0 10px 6px; }
.recent-searches button {
  min-height: 40px;
  padding: 0 14px;
  border: 1.5px solid var(--border-strong);
  border-radius: var(--radius-full);
  background: var(--bg-card);
  color: var(--text-secondary);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all .16s;
}
.recent-searches button:hover {
  border-color: var(--text-primary);
  color: var(--accent-strong);
  box-shadow: 2px 2px 0 var(--border-strong);
  transform: translate(-1px, -1px);
}
.result-type {
  flex: none;
  min-width: 52px;
  padding: 4px 7px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--accent-dim);
  color: var(--accent-strong);
  font: 700 10px var(--font-mono);
  text-align: center;
  letter-spacing: .06em;
}
.result-copy { display: flex; min-width: 0; flex-direction: column; gap: 3px; flex: 1; }
.result-copy strong { font-size: 13.5px; font-weight: 650; }
.result-copy small {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--text-muted);
  font-size: 11.5px;
}
.result-arrow { display: grid; place-items: center; color: var(--text-muted); transition: all .18s var(--ease-spring); }
.search-result.active .result-arrow, .search-result:hover .result-arrow {
  color: var(--accent-strong);
  transform: translate(2px, -2px);
}
.search-empty {
  display: flex; flex-direction: column; align-items: center; gap: 12px;
  padding: 38px 20px;
  text-align: center;
  color: var(--text-muted);
  font-size: 13px;
}
.search-empty-icon {
  display: grid; place-items: center;
  width: 54px; height: 54px;
  border: 1.5px dashed var(--border-strong);
  border-radius: 14px;
  background: var(--accent-dim);
  color: var(--accent-strong);
}
.search-dialog-foot {
  border-top: 1.5px solid var(--border);
  background: var(--surface-accent);
  padding: 8px 12px 8px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  color: var(--text-muted);
  font-size: 11.5px;
}
.search-hints { display: inline-flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.search-hints > span { display: inline-flex; align-items: center; gap: 5px; }
.search-dialog-foot button {
  display: inline-flex; align-items: center; gap: 7px;
  min-height: 40px;
  padding: 0 14px;
  border: 1.5px solid var(--text-primary);
  border-radius: 9px;
  background: var(--accent);
  color: var(--button-text);
  font-weight: 700;
  cursor: pointer;
  box-shadow: 2.5px 2.5px 0 var(--text-primary);
  transition: all .16s var(--ease-standard);
}
.search-dialog-foot button:hover {
  background: var(--accent-hover);
  transform: translate(-1px, -1px);
  box-shadow: 3.5px 3.5px 0 var(--text-primary);
}
.search-dialog-enter-active { transition: all .3s var(--ease-spring); }
.search-dialog-leave-active { transition: all .2s ease; }
.search-dialog-enter-from, .search-dialog-leave-to { opacity: 0; transform: translateY(-12px) scale(.97); }

/* ---------- Responsive ---------- */
@media (max-width: 960px) {
  .header-inner { gap: 20px; }
  .search-trigger { width: 178px; }
  .primary-nav a { padding: 0 10px; }
}
@media (max-width: 760px) {
  .site-header { height: 62px; }
  .header-inner { width: calc(100% - 28px); justify-content: space-between; gap: 8px; }
  .primary-nav, .github-link { display: none; }
  .brand-sub { display: none; }
  .brand-word { font-size: 19px; }
  .search-trigger { width: 42px; justify-content: center; padding: 0; }
  .search-trigger span, .search-trigger kbd { display: none; }
  .menu-trigger { display: grid; }
  .mobile-nav { display: flex; }
  .site-footer { margin-top: 56px; }
  .footer-inner, .footer-bottom { width: calc(100% - 36px); }
  .footer-inner { grid-template-columns: 1fr 1fr; gap: 28px 20px; padding: 40px 0 32px; }
  .footer-brand { grid-column: 1 / -1; }
  .footer-bottom { flex-direction: column; align-items: flex-start; gap: 5px; }
  .search-backdrop { padding: 12px; }
  .search-dialog {
    margin-top: 40px;
    max-height: calc(100dvh - 64px);
    display: flex;
    flex-direction: column;
    box-shadow: 5px 5px 0 rgba(28,25,23,.9);
  }
  .search-results { max-height: none; }
  .search-hints > span:first-child { display: none; }
  .result-type { min-width: 46px; }
}
</style>
