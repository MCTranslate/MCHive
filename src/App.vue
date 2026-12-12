<script setup>
import { computed, onMounted, onUnmounted, nextTick, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { searchContent } from './data/content.js'
import AppIcon from './components/AppIcon.vue'
import BrandMark from './components/BrandMark.vue'
import { pricingLabel } from './composables/icons.js'
import { initReveal } from './composables/reveal.js'
import { initEffects } from './composables/effects.js'

const themeModes = ['system', 'light', 'dark']
const theme = ref('system')
const themeOpen = ref(false)
const themeTriggerRef = ref(null)
// Top app bar 滚动色调：离顶后切到 surface-container（MD3 scrolled 状态）
const scrolled = ref(false)

function onScroll() {
  scrolled.value = window.scrollY > 4
}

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

function themeLabel(value) {
  return { system: '跟随系统', light: '浅色模式', dark: '深色模式' }[value]
}

function themeIcon(mode) {
  return { system: 'monitor', light: 'sun', dark: 'moon' }[mode]
}

onMounted(() => {
  initReveal()
  initEffects()
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  // 首屏沿用内联脚本已设好的主题，不播放切换动画
  applyTheme(readStoredTheme(), { animate: false })
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
})

const route = useRoute()
const router = useRouter()
const searchOpen = ref(false)
const query = ref('')
const searchInputRef = ref(null)
const activeSearchIndex = ref(0)
const recentSearches = ref([])

const navigation = [
  { label: '开始开服', to: '/guides', icon: 'rocket' },
  { label: '知识库', to: '/tutorials', icon: 'book-open' },
  { label: '插件', to: '/plugins', icon: 'puzzle' },
  { label: '核心选择', to: '/cores', icon: 'server' },
  { label: '贡献', to: '/contribute', icon: 'users' }
]

// 移动端 bottom navigation bar：MD3 上限 5 项，取首页/指南/插件/核心/贡献
// （知识库仍可经页脚、搜索与首页入口到达）
const bottomNavigation = [
  { label: '首页', to: '/', icon: 'home' },
  { label: '指南', to: '/guides', icon: 'book-open' },
  { label: '插件', to: '/plugins', icon: 'puzzle' },
  { label: '核心', to: '/cores', icon: 'server' },
  { label: '贡献', to: '/contribute', icon: 'users' }
]

// 导航选中态：详情页也点亮所属栏目（/plugin/:id → 插件，/guide/:id → 指南）
function navActive(to) {
  const path = route.path
  if (to === '/') return path === '/'
  if (to === '/plugins') return path.startsWith('/plugins') || path.startsWith('/plugin/')
  if (to === '/guides') return path.startsWith('/guides') || path.startsWith('/guide/')
  return path === to || path.startsWith(to + '/')
}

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
  }
}

// Close theme menu when clicking outside
function onDocClick(event) {
  const ctrl = event.target.closest('.theme-control')
  if (!ctrl && themeOpen.value) themeOpen.value = false
}

watch(() => route.fullPath, () => {
  searchOpen.value = false
  themeOpen.value = false
})
</script>

<template>
  <div class="app-shell" @keydown="onKeydown" @click="onDocClick">
    <!-- ===== Top app bar ===== -->
    <header class="site-header" :class="{ 'is-scrolled': scrolled }">
      <div class="header-inner">
        <RouterLink class="brand" to="/" aria-label="MCHive 首页">
          <BrandMark :size="40" />
          <span class="brand-text">
            <span class="brand-word">MCHive</span>
            <span class="brand-sub">SERVER KNOWLEDGE</span>
          </span>
        </RouterLink>

        <nav class="primary-nav" aria-label="主导航">
          <RouterLink
            v-for="item in navigation"
            :key="item.to"
            :to="item.to"
            :class="{ active: navActive(item.to) }"
            :aria-current="navActive(item.to) ? 'page' : undefined"
          >
            <span>{{ item.label }}</span>
          </RouterLink>
        </nav>

        <div class="header-actions">
          <button class="search-trigger" aria-label="搜索 MCHive" @click="openSearch">
            <AppIcon name="search" :size="20" />
            <span>搜索教程、插件、配置</span>
            <kbd>⌘ K</kbd>
          </button>

          <div class="theme-control">
            <button ref="themeTriggerRef" class="theme-trigger" type="button" :aria-label="`当前主题：${themeLabel(theme)}`" :aria-expanded="themeOpen" @click.stop="themeOpen = !themeOpen">
              <AppIcon :name="themeIcon(theme)" :size="20" />
            </button>
            <div v-if="themeOpen" class="theme-menu" role="menu">
              <button v-for="mode in themeModes" :key="mode" type="button" :class="{ active: theme === mode }" role="menuitem" @click="applyTheme(mode, { event: $event })">
                <AppIcon :name="themeIcon(mode)" :size="18" />
                {{ themeLabel(mode) }}
                <AppIcon v-if="theme === mode" class="menu-check" name="check" :size="16" />
              </button>
            </div>
          </div>

          <a class="icon-button github-link" href="https://github.com/MCTranslate/MCHive" target="_blank" rel="noreferrer" aria-label="在 GitHub 查看 MCHive">
            <AppIcon name="github" :size="20" />
          </a>
        </div>
      </div>
    </header>

    <!-- ===== Bottom navigation bar（仅 ≤700px，替代原汉堡菜单） ===== -->
    <nav class="bottom-nav" aria-label="移动主导航">
      <RouterLink
        v-for="item in bottomNavigation"
        :key="item.to"
        :to="item.to"
        class="bottom-nav-item"
        :class="{ active: navActive(item.to) }"
        :aria-current="navActive(item.to) ? 'page' : undefined"
      >
        <span class="bottom-nav-indicator"><AppIcon :name="item.icon" :size="24" /></span>
        <span class="bottom-nav-label">{{ item.label }}</span>
      </RouterLink>
    </nav>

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
      <div class="footer-inner">
        <div class="footer-brand">
          <RouterLink class="brand footer-brand-link" to="/">
            <BrandMark :size="44" />
            <span class="brand-text">
              <span class="brand-word">MCHive</span>
              <span class="brand-sub">SERVER KNOWLEDGE</span>
            </span>
          </RouterLink>
          <p>让每一位服主，都能把服务器搭建好。</p>
          <span class="footer-chip"><AppIcon name="check" :size="14" />GPL-3.0 开源许可</span>
        </div>
        <div class="footer-links">
          <span class="footer-label">探索</span>
          <RouterLink to="/guides"><AppIcon name="rocket" :size="16" />开服指南</RouterLink>
          <RouterLink to="/tutorials"><AppIcon name="book-open" :size="16" />教程中心</RouterLink>
          <RouterLink to="/plugins"><AppIcon name="puzzle" :size="16" />插件中心</RouterLink>
          <RouterLink to="/cores"><AppIcon name="server" :size="16" />核心选择</RouterLink>
          <RouterLink to="/contribute"><AppIcon name="users" :size="16" />贡献指南</RouterLink>
        </div>
        <div class="footer-links">
          <span class="footer-label">社区</span>
          <a href="https://github.com/MCTranslate/MCHive" target="_blank" rel="noreferrer"><AppIcon name="github" :size="16" />GitHub 项目</a>
          <RouterLink to="/contribute"><AppIcon name="hammer" :size="16" />贡献指南</RouterLink>
          <a href="https://github.com/MCTranslate/MCHive/issues" target="_blank" rel="noreferrer"><AppIcon name="message" :size="16" />反馈与贡献</a>
          <span class="footer-note"><AppIcon name="shield" :size="16" />GPL-3.0 开源许可</span>
        </div>
        <div class="footer-links footer-refs">
          <span class="footer-label">参考来源</span>
          <a href="https://www.minebbs.com/" target="_blank" rel="noreferrer"><AppIcon name="users" :size="16" />MineBBS<span class="footer-ref-note">中文 Minecraft 社区</span></a>
          <a href="https://docs.papermc.io/" target="_blank" rel="noreferrer"><AppIcon name="book-open" :size="16" />PaperMC 文档</a>
          <a href="https://modrinth.com/" target="_blank" rel="noreferrer"><AppIcon name="download" :size="16" />Modrinth</a>
          <a href="https://www.spigotmc.org/" target="_blank" rel="noreferrer"><AppIcon name="puzzle" :size="16" />SpigotMC</a>
          <span class="footer-note footer-ref-disclaimer">引用外部资料时注明来源；付费插件特别声明。</span>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© MCHive · Minecraft Server Knowledge Platform</span>
        <span class="footer-bottom-note"><AppIcon name="users" :size="14" />由社区持续维护</span>
      </div>
    </footer>

    <!-- ===== Search dialog / search view ===== -->
    <Transition name="search-dialog">
      <div v-if="searchOpen" class="search-backdrop" @click.self="searchOpen = false">
        <section class="search-dialog" role="dialog" aria-modal="true" aria-labelledby="search-title">
          <div class="search-dialog-head">
            <span class="search-head-icon"><AppIcon name="search" :size="24" /></span>
            <label id="search-title" class="sr-only" for="global-search">搜索 MCHive</label>
            <input id="global-search" ref="searchInputRef" v-model="query" placeholder="搜索教程、插件、关键词..." role="combobox" aria-expanded="true" aria-controls="global-search-results" :aria-activedescendant="searchItems[activeSearchIndex] ? `search-option-${activeSearchIndex}` : undefined" @keydown="onSearchKeydown" />
            <button class="close-search" aria-label="关闭搜索" @click="searchOpen = false">Esc</button>
          </div>
          <div id="global-search-results" class="search-results" role="listbox" aria-label="搜索建议">
            <div v-if="!query && recentSearches.length" class="recent-searches">
              <p class="search-caption"><AppIcon name="clock" :size="14" />最近搜索</p>
              <div>
                <button v-for="keyword in recentSearches" :key="keyword" type="button" @click="query = keyword">{{ keyword }}</button>
              </div>
            </div>
            <p class="search-caption"><AppIcon :name="query ? 'target' : 'zap'" :size="14" />{{ query ? '匹配内容' : '快速访问' }}</p>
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
              <span class="result-type">{{ item.type }}<em v-if="item.pricing && item.pricing !== 'free'" class="result-pricing">{{ pricingLabel(item.pricing) }}</em></span>
              <span class="result-copy">
                <strong><template v-for="(part, partIndex) in highlightedParts(item.name)" :key="partIndex"><mark v-if="part.match">{{ part.text }}</mark><template v-else>{{ part.text }}</template></template></strong>
                <small><template v-for="(part, partIndex) in highlightedParts(item.description)" :key="partIndex"><mark v-if="part.match">{{ part.text }}</mark><template v-else>{{ part.text }}</template></template></small>
              </span>
              <span class="result-arrow" aria-hidden="true"><AppIcon name="arrow-up-right" :size="18" /></span>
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
            <button @click="submitSearch">查看全部结果 <AppIcon name="arrow-right" :size="16" /></button>
          </div>
        </section>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
/* ============================================================
   Material Design 3 / Material You 应用框架
   颜色/圆角/阴影/动效全部走 --md-* 令牌（main.css 定义）；
   var() 后备值仅为令牌未就绪时退回旧别名，避免裸样式。
   squircle 连续曲率由 main.css 全局 corner-shape 处理。
   ============================================================ */
.app-shell {
  min-height: 100vh;
  min-height: 100dvh;
  display: flex; flex-direction: column;
  color: var(--md-on-surface, var(--text-primary));
}

/* ---------- Top app bar：surface，滚动后 surface-container ---------- */
.site-header {
  position: sticky; top: 0; z-index: 50; height: 64px;
  background: var(--md-surface, var(--bg-primary));
  transition: background-color .25s var(--md-motion-standard, ease);
}
.site-header.is-scrolled { background: var(--md-surface-container, var(--bg-secondary)); }
.header-inner {
  width: min(var(--page-width), calc(100% - 2 * var(--gutter)));
  height: 100%; margin: 0 auto;
  display: flex; align-items: center; gap: 24px;
}
.brand {
  display: inline-flex; align-items: center; gap: 12px; flex: none;
  color: var(--md-on-surface, var(--text-primary)); text-decoration: none;
  border-radius: var(--md-shape-md, 12px);
}
.brand :deep(.brand-mark) { transition: transform .3s var(--md-motion-emphasized, ease); }
.brand:hover :deep(.brand-mark) { transform: scale(1.05); }
.brand-text { display: flex; flex-direction: column; gap: 2px; line-height: 1; }
.brand-word { font-family: var(--font-display); font-size: 20px; font-weight: 700; letter-spacing: .01em; }
.brand-sub {
  font-size: 8.5px; font-weight: 600; letter-spacing: .26em;
  color: var(--md-on-surface-variant, var(--text-muted));
}

/* 导航项：选中 = secondary-container pill indicator */
.primary-nav { display: flex; align-items: center; gap: 4px; flex: 1; }
.primary-nav a {
  display: inline-flex; align-items: center;
  min-height: 40px; padding: 0 16px;
  border-radius: var(--md-shape-full, 999px);
  color: var(--md-on-surface-variant, var(--text-secondary));
  text-decoration: none;
  font-size: 14px; font-weight: 550; line-height: 20px; /* label-large */
  transition: background-color .2s var(--md-motion-standard, ease),
              color .2s var(--md-motion-standard, ease);
}
.primary-nav a:hover {
  color: var(--md-on-surface, var(--text-primary));
  /* state layer：on-surface 8% */
  background: color-mix(in srgb, var(--md-on-surface, var(--text-primary)) 8%, transparent);
}
.primary-nav a.active {
  background: var(--md-secondary-container, var(--accent-dim));
  color: var(--md-on-secondary-container, var(--accent-strong));
  font-weight: 650;
}
.primary-nav a.active:hover {
  background: color-mix(in srgb,
    var(--md-on-secondary-container, var(--accent-strong)) 8%,
    var(--md-secondary-container, var(--accent-dim)));
}

.header-actions { display: flex; align-items: center; gap: 8px; }

/* Search bar：surface-container-high + 全圆角，无描边 */
.search-trigger {
  width: 248px; height: 48px;
  display: flex; align-items: center; gap: 10px;
  padding: 0 12px 0 16px;
  border: 0; border-radius: var(--md-shape-full, 999px);
  background: var(--md-surface-container-high, var(--surface));
  color: var(--md-on-surface-variant, var(--text-muted));
  text-align: left; cursor: pointer;
  transition: background-color .2s var(--md-motion-standard, ease),
              box-shadow .2s var(--md-motion-standard, ease);
}
.search-trigger:hover {
  background: color-mix(in srgb,
    var(--md-on-surface, var(--text-primary)) 6%,
    var(--md-surface-container-high, var(--surface)));
  box-shadow: var(--md-elevation-1, var(--shadow));
}
.search-trigger:active { box-shadow: none; }
.search-trigger span {
  flex: 1; font-size: 14px; line-height: 20px; /* body-large 占位 */
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
kbd {
  padding: 2px 7px;
  border-radius: var(--md-shape-xs, 4px);
  background: color-mix(in srgb, var(--md-on-surface, var(--text-primary)) 7%, transparent);
  font: 600 11px var(--font-mono);
  color: var(--md-on-surface-variant, var(--text-muted));
}

/* Icon button：40px，圆形 state layer 色罩 */
.theme-trigger, .icon-button {
  position: relative;
  width: 40px; height: 40px; flex: none;
  display: grid; place-items: center;
  border: 0; border-radius: var(--md-shape-full, 999px);
  background: transparent; backdrop-filter: none; -webkit-backdrop-filter: none;
  color: var(--md-on-surface-variant, var(--text-secondary));
  cursor: pointer; text-decoration: none;
  transition: color .2s var(--md-motion-standard, ease);
}
.theme-trigger::before, .icon-button::before {
  content: ''; position: absolute; inset: 0;
  border-radius: inherit;
  background: var(--md-on-surface, var(--text-primary));
  opacity: 0; transform: scale(.8);
  transition: opacity .2s var(--md-motion-standard, ease),
              transform .25s var(--md-motion-emphasized, ease);
}
.theme-trigger:hover, .icon-button:hover {
  color: var(--md-on-surface, var(--text-primary));
  /* 中和 main.css 旧全局 hover 的描边阴影/位移，MD3 只用 state layer */
  border-color: transparent; box-shadow: none; transform: none;
}
.theme-trigger:hover::before, .icon-button:hover::before { opacity: .08; transform: scale(1); }
.theme-trigger:active::before, .icon-button:active::before { opacity: .12; }
.theme-trigger :deep(.app-icon), .icon-button :deep(.app-icon) { position: relative; z-index: 1; }

/* 焦点环统一 primary */
.brand:focus-visible, .primary-nav a:focus-visible, .search-trigger:focus-visible,
.theme-trigger:focus-visible, .icon-button:focus-visible,
.bottom-nav-item:focus-visible, .theme-menu button:focus-visible,
.search-result:focus-visible, .recent-searches button:focus-visible,
.close-search:focus-visible, .search-dialog-foot button:focus-visible,
.footer-links a:focus-visible {
  outline: 2px solid var(--md-primary, var(--accent));
  outline-offset: 2px;
}

/* ---------- Theme menu：surface-container + elevation-2 ---------- */
.theme-control { position: relative; flex: none; }
.theme-menu {
  position: absolute; top: calc(100% + 6px); right: 0; z-index: 70;
  min-width: 208px; padding: 8px;
  border: 0; backdrop-filter: none; -webkit-backdrop-filter: none;
  border-radius: var(--md-shape-md, 12px);
  background: var(--md-surface-container, var(--bg-secondary));
  box-shadow: var(--md-elevation-2, var(--shadow-lg));
  transform-origin: top right;
  animation: md-menu-in .2s var(--md-motion-emphasized-decelerate, ease) both;
}
@keyframes md-menu-in {
  from { opacity: 0; transform: translateY(-6px) scale(.96); }
  to { opacity: 1; transform: none; }
}
.theme-menu button {
  display: flex; align-items: center; gap: 12px;
  width: 100%; min-height: 48px; padding: 0 12px;
  border: 0; border-radius: var(--md-shape-sm, 8px);
  background: transparent;
  color: var(--md-on-surface, var(--text-primary));
  text-align: left; font-size: 14px; font-weight: 550; line-height: 20px;
  cursor: pointer;
  transition: background-color .15s var(--md-motion-standard, ease);
}
.theme-menu button:hover {
  background: color-mix(in srgb, var(--md-on-surface, var(--text-primary)) 8%, transparent);
}
.theme-menu button.active {
  background: var(--md-secondary-container, var(--accent-dim));
  color: var(--md-on-secondary-container, var(--accent-strong));
}
.theme-menu button.active:hover {
  background: color-mix(in srgb,
    var(--md-on-secondary-container, var(--accent-strong)) 8%,
    var(--md-secondary-container, var(--accent-dim)));
}
.menu-check { margin-left: auto; color: var(--md-primary, var(--accent)); }

/* ---------- Bottom navigation bar（桌面隐藏） ---------- */
.bottom-nav { display: none; }

.main-content { flex: 1; width: 100%; min-width: 0; }

/* ---------- Footer：surface-container-low tonal 分层 ---------- */
.site-footer {
  margin-top: 96px;
  background: var(--md-surface-container-low, var(--bg-secondary));
  color: var(--md-on-surface-variant, var(--text-secondary));
}
.footer-inner, .footer-bottom {
  width: min(var(--page-width), calc(100% - 2 * var(--gutter)));
  margin: auto;
}
.footer-inner {
  padding: 56px 0 44px;
  display: grid; grid-template-columns: 1.2fr 150px 170px 210px; gap: 44px;
}
.footer-brand p {
  margin: 16px 0 0; max-width: 320px;
  font-size: 14px; line-height: 22px; /* body-medium */
}
.footer-chip {
  display: inline-flex; align-items: center; gap: 8px;
  height: 32px; margin-top: 18px; padding: 0 14px;
  border-radius: var(--md-shape-full, 999px);
  background: var(--md-secondary-container, var(--accent-dim));
  color: var(--md-on-secondary-container, var(--accent-strong));
  font-size: 12px; font-weight: 600; line-height: 16px; /* label-medium */
}
.footer-links { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; }
.footer-label {
  margin-bottom: 12px;
  color: var(--md-on-surface, var(--text-primary));
  font-size: 14px; font-weight: 600; line-height: 20px; /* title-small */
}
.footer-links a, .footer-note {
  display: inline-flex; align-items: center; gap: 10px;
  min-height: 40px; padding: 0 10px; margin-inline: -10px;
  border-radius: var(--md-shape-full, 999px);
  color: var(--md-on-surface-variant, var(--text-secondary));
  text-decoration: none;
  font-size: 14px; line-height: 20px;
  transition: background-color .2s var(--md-motion-standard, ease),
              color .2s var(--md-motion-standard, ease);
}
.footer-links a :deep(.app-icon), .footer-note :deep(.app-icon) { flex: none; }
.footer-links a:hover {
  color: var(--md-primary, var(--accent-strong));
  background: color-mix(in srgb, var(--md-primary, var(--accent)) 8%, transparent);
}
.footer-ref-note { font-size: 12px; }
.footer-ref-disclaimer {
  align-items: flex-start; min-height: 0; margin-top: 6px;
  font-size: 12px; line-height: 18px;
}
.footer-bottom {
  min-height: 56px; padding: 14px 0;
  border-top: 1px solid var(--md-outline-variant, var(--border));
  display: flex; justify-content: space-between; align-items: center; gap: 16px;
  font-size: 12px; line-height: 16px; /* body-small */
}
.footer-bottom-note { display: inline-flex; align-items: center; gap: 8px; }

/* ---------- Search dialog / search view ---------- */
.search-backdrop {
  position: fixed; inset: 0; z-index: 100;
  display: flex; align-items: flex-start; justify-content: center;
  padding: min(12vh, 112px) 20px 24px;
  /* scrim：on-surface 32% */
  background: color-mix(in srgb, var(--md-on-surface, #1d1b20) 32%, transparent);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}
.search-dialog {
  width: min(640px, 100%);
  background: var(--md-surface-container-high, var(--bg-secondary));
  color: var(--md-on-surface, var(--text-primary));
  border-radius: var(--md-shape-xl, 28px);
  box-shadow: var(--md-elevation-3, var(--shadow-lg));
  overflow: hidden;
}
.search-dialog-head {
  min-height: 64px;
  display: flex; align-items: center; gap: 14px;
  padding: 8px 12px 8px 20px;
  border-bottom: 1px solid var(--md-outline-variant, var(--border));
  color: var(--md-on-surface-variant, var(--text-muted));
}
.search-head-icon { display: grid; place-items: center; flex: none; }
.search-dialog-head input {
  min-width: 0; flex: 1; height: 48px;
  border: 0; outline: 0; background: transparent;
  color: var(--md-on-surface, var(--text-primary));
  font-size: 16px; line-height: 24px; /* body-large */
}
.search-dialog-head input::placeholder { color: var(--md-on-surface-variant, var(--text-muted)); }
.close-search {
  min-height: 40px; padding: 0 16px; flex: none;
  border: 0; border-radius: var(--md-shape-full, 999px);
  background: transparent;
  color: var(--md-primary, var(--accent-strong));
  font: 600 12px var(--font-mono); cursor: pointer;
  transition: background-color .15s var(--md-motion-standard, ease);
}
.close-search:hover {
  background: color-mix(in srgb, var(--md-primary, var(--accent)) 8%, transparent);
}
.search-results { max-height: min(452px, 56vh); overflow-y: auto; padding: 8px; }
.search-caption {
  display: flex; align-items: center; gap: 8px;
  margin: 0; padding: 12px 16px 8px;
  color: var(--md-on-surface-variant, var(--text-muted));
  font-size: 11px; font-weight: 600; line-height: 16px; /* label-small */
  letter-spacing: .1em; text-transform: uppercase;
}
/* 结果项：两行 list item + state layer；键盘选中 = secondary-container */
.search-result {
  width: 100%; min-height: 64px;
  display: flex; align-items: center; gap: 14px;
  padding: 10px 16px;
  border: 0; border-radius: var(--md-shape-lg, 16px);
  background: transparent; text-align: left; color: inherit; cursor: pointer;
  transition: background-color .15s var(--md-motion-standard, ease);
}
.search-result:hover {
  background: color-mix(in srgb, var(--md-on-surface, var(--text-primary)) 8%, transparent);
}
.search-result.active {
  background: var(--md-secondary-container, var(--accent-dim));
  color: var(--md-on-secondary-container, var(--accent-strong));
}
.search-result mark {
  padding: 0 2px; border-radius: var(--md-shape-xs, 4px);
  background: var(--md-primary-container, var(--accent-dim));
  color: var(--md-on-primary-container, var(--accent-strong));
}
.recent-searches { padding-bottom: 6px; }
.recent-searches > div { display: flex; flex-wrap: wrap; gap: 8px; padding: 0 16px 8px; }
/* Assist chip：outline + shape-sm */
.recent-searches button {
  min-height: 36px; padding: 0 16px;
  border: 1px solid var(--md-outline-variant, var(--border));
  border-radius: var(--md-shape-sm, 8px);
  background: transparent;
  color: var(--md-on-surface-variant, var(--text-secondary));
  font-size: 13px; font-weight: 550; cursor: pointer;
  transition: background-color .15s var(--md-motion-standard, ease),
              color .15s var(--md-motion-standard, ease);
}
.recent-searches button:hover {
  color: var(--md-on-surface, var(--text-primary));
  background: color-mix(in srgb, var(--md-on-surface, var(--text-primary)) 8%, transparent);
}
.result-type {
  flex: none; min-width: 56px; padding: 4px 9px;
  border-radius: var(--md-shape-sm, 8px);
  background: var(--md-primary-container, var(--accent-2-dim));
  color: var(--md-on-primary-container, var(--accent-2));
  font-size: 11px; font-weight: 700; line-height: 16px; text-align: center;
}
/* 付费徽标保持醒目：沿用全站付费警示色，不随 tonal 层降级 */
.result-pricing {
  display: block; font-style: normal;
  margin-top: 3px; padding: 1px 7px;
  border-radius: var(--md-shape-full, 999px);
  background: var(--pricing-paid-bg, #8e2434); color: #fff;
  font-size: 10.5px; font-weight: 800; text-align: center;
}
.result-copy { display: flex; min-width: 0; flex-direction: column; gap: 2px; flex: 1; }
.result-copy strong { font-size: 15px; font-weight: 600; line-height: 22px; }
.result-copy small {
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  color: var(--md-on-surface-variant, var(--text-muted));
  font-size: 13px; line-height: 18px;
}
.search-result.active .result-copy small { color: inherit; opacity: .82; }
.result-arrow {
  display: grid; place-items: center; flex: none;
  color: var(--md-on-surface-variant, var(--text-muted));
  transition: transform .25s var(--md-motion-emphasized, ease),
              color .2s var(--md-motion-standard, ease);
}
.search-result.active .result-arrow, .search-result:hover .result-arrow {
  color: var(--md-primary, var(--accent-strong));
  transform: translate(2px, -2px);
}
.search-empty {
  display: flex; flex-direction: column; align-items: center; gap: 14px;
  padding: 40px 20px; text-align: center;
  color: var(--md-on-surface-variant, var(--text-muted));
  font-size: 14px; line-height: 20px;
}
.search-empty-icon {
  display: grid; place-items: center;
  width: 56px; height: 56px;
  border-radius: var(--md-shape-full, 999px);
  background: var(--md-secondary-container, var(--accent-dim));
  color: var(--md-on-secondary-container, var(--accent-strong));
}
.search-dialog-foot {
  border-top: 1px solid var(--md-outline-variant, var(--border));
  padding: 10px 12px 10px 20px;
  display: flex; align-items: center; justify-content: space-between; gap: 14px;
  color: var(--md-on-surface-variant, var(--text-muted));
  font-size: 12px; line-height: 16px;
}
.search-hints { display: inline-flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.search-hints > span { display: inline-flex; align-items: center; gap: 5px; }
/* Filled button：primary / on-primary */
.search-dialog-foot button {
  display: inline-flex; align-items: center; gap: 8px;
  min-height: 40px; padding: 0 20px; flex: none;
  border: 0; border-radius: var(--md-shape-full, 999px);
  background: var(--md-primary, var(--accent));
  color: var(--md-on-primary, #fff);
  font-size: 14px; font-weight: 600; cursor: pointer;
  transition: background-color .15s var(--md-motion-standard, ease),
              box-shadow .2s var(--md-motion-standard, ease);
}
.search-dialog-foot button:hover {
  background: color-mix(in srgb,
    var(--md-on-primary, #fff) 8%, var(--md-primary, var(--accent)));
  box-shadow: var(--md-elevation-1, var(--shadow));
}
.search-dialog-foot button:active { box-shadow: none; }

/* 进出场：scrim 淡入 + dialog emphasized 缩放上浮 */
.search-dialog-enter-active { transition: opacity .35s var(--md-motion-emphasized-decelerate, ease); }
.search-dialog-enter-active .search-dialog {
  transition: transform .4s var(--md-motion-emphasized-decelerate, ease),
              opacity .3s var(--md-motion-emphasized-decelerate, ease);
}
.search-dialog-leave-active { transition: opacity .2s var(--md-motion-emphasized, ease); }
.search-dialog-leave-active .search-dialog {
  transition: transform .2s var(--md-motion-emphasized, ease),
              opacity .18s var(--md-motion-emphasized, ease);
}
.search-dialog-enter-from, .search-dialog-leave-to { opacity: 0; }
.search-dialog-enter-from .search-dialog { opacity: 0; transform: translateY(20px) scale(.94); }
.search-dialog-leave-to .search-dialog { opacity: 0; transform: translateY(10px) scale(.97); }

/* ---------- Responsive ---------- */
@media (max-width: 960px) {
  .header-inner { gap: 16px; }
  .search-trigger { width: 188px; }
  .primary-nav a { padding: 0 12px; }
}
@media (max-width: 900px) {
  .footer-inner { grid-template-columns: 1fr 1fr; gap: 36px 24px; }
  .footer-brand { grid-column: 1 / -1; }
}
@media (max-width: 860px) {
  /* 顶栏收窄：隐藏 GitHub 与品牌副标题，搜索退为 icon button 形态 */
  .github-link, .brand-sub { display: none; }
  .search-trigger {
    width: 40px; height: 40px; padding: 0;
    justify-content: center; background: transparent;
  }
  .search-trigger span, .search-trigger kbd { display: none; }
  .search-trigger:hover {
    background: color-mix(in srgb, var(--md-on-surface, var(--text-primary)) 8%, transparent);
    box-shadow: none;
  }
}
@media (max-width: 700px) {
  /* 底栏占位：给整个 app-shell 留出 80px + 安全区，页脚滚到底不被遮挡 */
  .app-shell { padding-bottom: calc(80px + env(safe-area-inset-bottom, 0px)); }
  .header-inner {
    width: calc(100% - 2 * var(--gutter-mobile));
    justify-content: space-between; gap: 8px;
  }
  .primary-nav { display: none; }

  /* Bottom navigation bar：80px，surface-container，选中 pill indicator */
  .bottom-nav {
    position: fixed; left: 0; right: 0; bottom: 0; z-index: 60;
    display: flex;
    height: calc(80px + env(safe-area-inset-bottom, 0px));
    padding: 12px 8px calc(16px + env(safe-area-inset-bottom, 0px));
    background: var(--md-surface-container, var(--bg-secondary));
    box-shadow: var(--md-elevation-2, var(--shadow-lg));
  }
  .bottom-nav-item {
    flex: 1; min-width: 0;
    display: flex; flex-direction: column; align-items: center; gap: 4px;
    color: var(--md-on-surface-variant, var(--text-secondary));
    text-decoration: none;
    -webkit-tap-highlight-color: transparent;
  }
  .bottom-nav-indicator {
    width: 64px; max-width: 100%; height: 32px;
    display: grid; place-items: center;
    border-radius: var(--md-shape-full, 999px);
    transition: background-color .3s var(--md-motion-emphasized, ease),
                color .3s var(--md-motion-emphasized, ease),
                transform .2s var(--md-motion-emphasized, ease);
  }
  .bottom-nav-item:hover .bottom-nav-indicator {
    background: color-mix(in srgb, var(--md-on-surface, var(--text-primary)) 8%, transparent);
  }
  .bottom-nav-item:active .bottom-nav-indicator { transform: scale(.94); }
  .bottom-nav-label {
    font-size: 12px; font-weight: 550; line-height: 16px; /* label-medium */
    transition: color .3s var(--md-motion-emphasized, ease);
  }
  .bottom-nav-item.active { color: var(--md-on-surface, var(--text-primary)); }
  .bottom-nav-item.active .bottom-nav-indicator {
    background: var(--md-secondary-container, var(--accent-dim));
    color: var(--md-on-secondary-container, var(--accent-strong));
  }
  .bottom-nav-item.active:hover .bottom-nav-indicator {
    background: color-mix(in srgb,
      var(--md-on-secondary-container, var(--accent-strong)) 8%,
      var(--md-secondary-container, var(--accent-dim)));
  }
  .bottom-nav-item.active .bottom-nav-label { font-weight: 650; }

  .site-footer { margin-top: 64px; }
  .footer-inner, .footer-bottom { width: calc(100% - 2 * var(--gutter-mobile)); }
  .footer-inner { grid-template-columns: 1fr 1fr; gap: 32px 20px; padding: 44px 0 34px; }
  .footer-brand { grid-column: 1 / -1; }
  .footer-refs {
    grid-column: 1 / -1;
    flex-direction: row; flex-wrap: wrap; align-items: center; column-gap: 22px;
  }
  .footer-refs .footer-label { width: 100%; margin-bottom: 4px; }
  .footer-ref-disclaimer { width: 100%; }
  .footer-bottom { flex-direction: column; align-items: flex-start; gap: 5px; }

  .search-backdrop { padding: 12px; }
  .search-dialog {
    margin-top: 32px;
    max-height: calc(100dvh - 56px);
    display: flex; flex-direction: column;
  }
  .search-results { max-height: none; }
  .search-hints > span:first-child { display: none; }
  .result-type { min-width: 48px; }
}

/* ---------- Reduced motion 降级 ---------- */
@media (prefers-reduced-motion: reduce) {
  .site-header, .brand :deep(.brand-mark), .primary-nav a, .search-trigger,
  .theme-trigger, .icon-button, .theme-trigger::before, .icon-button::before,
  .theme-menu button, .bottom-nav-indicator, .bottom-nav-label,
  .footer-links a, .close-search, .search-result, .result-arrow,
  .recent-searches button, .search-dialog-foot button {
    transition: none !important;
  }
  .theme-menu { animation: none !important; }
  .search-dialog-enter-active, .search-dialog-leave-active,
  .search-dialog-enter-active .search-dialog,
  .search-dialog-leave-active .search-dialog { transition: none !important; }
  .search-dialog-enter-from .search-dialog,
  .search-dialog-leave-to .search-dialog { transform: none; }
  .brand:hover :deep(.brand-mark),
  .bottom-nav-item:active .bottom-nav-indicator,
  .search-result.active .result-arrow,
  .search-result:hover .result-arrow { transform: none; }
}
</style>

<style>
/* 全局：移动端 back-to-top 上移避开 bottom navigation bar（80px + 安全区 + 间距）。
   用 body 前缀提高特异性，覆盖 main.css 的同名规则（本文件样式先于 main.css 载入）。
   注：ContentIndex 的筛选 FAB（.filter-fab）同样需要避开底栏，由该文件处理。 */
@media (max-width: 700px) {
  body .back-to-top {
    bottom: calc(96px + env(safe-area-inset-bottom, 0px));
  }
}
</style>
