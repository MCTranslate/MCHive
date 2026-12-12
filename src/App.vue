<script setup>
import { computed, onMounted, nextTick, ref, watch } from 'vue'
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
  initReveal()
  initEffects()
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
  { label: '核心选择', to: '/cores', icon: 'server' },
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
          <span class="footer-chip"><AppIcon name="check" :size="13" />GPL-3.0 开源许可</span>
        </div>
        <div class="footer-links">
          <span class="footer-label">探索</span>
          <RouterLink to="/guides"><AppIcon name="rocket" :size="15" />开服指南</RouterLink>
          <RouterLink to="/tutorials"><AppIcon name="book-open" :size="15" />教程中心</RouterLink>
          <RouterLink to="/plugins"><AppIcon name="puzzle" :size="15" />插件中心</RouterLink>
          <RouterLink to="/cores"><AppIcon name="server" :size="15" />核心选择</RouterLink>
          <RouterLink to="/contribute"><AppIcon name="users" :size="15" />贡献指南</RouterLink>
        </div>
        <div class="footer-links">
          <span class="footer-label">社区</span>
          <a href="https://github.com/MCTranslate/MCHive" target="_blank" rel="noreferrer"><AppIcon name="github" :size="15" />GitHub 项目</a>
          <RouterLink to="/contribute"><AppIcon name="hammer" :size="15" />贡献指南</RouterLink>
          <a href="https://github.com/MCTranslate/MCHive/issues" target="_blank" rel="noreferrer"><AppIcon name="message" :size="15" />反馈与贡献</a>
          <span class="footer-note"><AppIcon name="shield" :size="15" />GPL-3.0 开源许可</span>
        </div>
        <div class="footer-links footer-refs">
          <span class="footer-label">参考来源</span>
          <a href="https://www.minebbs.com/" target="_blank" rel="noreferrer"><AppIcon name="users" :size="15" />MineBBS<span class="footer-ref-note">中文 Minecraft 社区</span></a>
          <a href="https://docs.papermc.io/" target="_blank" rel="noreferrer"><AppIcon name="book-open" :size="15" />PaperMC 文档</a>
          <a href="https://modrinth.com/" target="_blank" rel="noreferrer"><AppIcon name="download" :size="15" />Modrinth</a>
          <a href="https://www.spigotmc.org/" target="_blank" rel="noreferrer"><AppIcon name="puzzle" :size="15" />SpigotMC</a>
          <span class="footer-note footer-ref-disclaimer">引用外部资料时注明来源；付费插件特别声明。</span>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© MCHive · Minecraft Server Knowledge Platform</span>
        <span class="footer-bottom-note"><AppIcon name="users" :size="14" />由社区持续维护</span>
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
              <span class="result-type">{{ item.type }}<em v-if="item.pricing && item.pricing !== 'free'" class="result-pricing">{{ pricingLabel(item.pricing) }}</em></span>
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
.app-shell { min-height: 100vh; display: flex; flex-direction: column; }

/* ---------- Header：毛玻璃 + 细底线 ---------- */
.site-header {
  position: sticky; top: 0; z-index: 50; height: 68px;
  background: var(--glass-bg);
  backdrop-filter: blur(18px) saturate(160%);
  -webkit-backdrop-filter: blur(18px) saturate(160%);
  border-bottom: 1px solid var(--border);
}
.header-inner {
  width: min(var(--page-width), calc(100% - 2 * var(--gutter)));
  height: 100%; margin: 0 auto;
  display: flex; align-items: center; gap: 36px;
}
.brand { display: inline-flex; align-items: center; gap: 11px; color: var(--text-primary); text-decoration: none; flex: none; }
.brand :deep(.brand-mark) { transition: transform .3s var(--ease-spring); }
.brand:hover :deep(.brand-mark) { transform: scale(1.06); }
.brand-text { display: flex; flex-direction: column; gap: 2px; line-height: 1; }
.brand-word { font-family: var(--font-display); font-size: 21px; font-weight: 700; letter-spacing: .01em; }
.brand-sub { font-size: 8.5px; font-weight: 650; letter-spacing: .26em; color: var(--text-muted); }

.primary-nav { display: flex; align-items: center; gap: 4px; flex: 1; }
.primary-nav a {
  display: inline-flex; align-items: center;
  min-height: 40px; padding: 0 17px;
  border-radius: var(--radius-full);
  color: var(--text-secondary); text-decoration: none;
  font-size: 13.5px; font-weight: 600;
  transition: background .18s, color .18s;
}
.primary-nav a:hover { color: var(--text-primary); background: var(--surface-accent); }
.primary-nav a.active { color: var(--accent-strong); background: var(--accent-dim); }

.header-actions { display: flex; align-items: center; gap: 10px; }
.search-trigger {
  width: 224px; height: 42px;
  display: flex; align-items: center; gap: 9px;
  padding: 0 8px 0 16px;
  border: 1px solid var(--border); border-radius: var(--radius-full);
  background: var(--surface); color: var(--text-muted);
  text-align: left; cursor: pointer;
  transition: border-color .18s, box-shadow .18s, background .18s;
}
.search-trigger:hover { border-color: var(--border-strong); background: var(--surface-hover); box-shadow: var(--shadow); }
.search-trigger span { flex: 1; font-size: 12.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
kbd {
  padding: 3px 7px; border: 1px solid var(--border); border-radius: 6px;
  font: 600 10px var(--font-mono); color: var(--text-muted); background: var(--bg-tertiary);
}
.theme-trigger, .icon-button {
  width: 42px; height: 42px;
  display: grid; place-items: center;
  border: 1px solid var(--border); border-radius: 50%;
  background: var(--surface); color: var(--text-secondary);
  cursor: pointer; text-decoration: none;
  transition: border-color .18s, box-shadow .18s, color .18s, transform .18s;
}
.theme-trigger:hover, .icon-button:hover {
  border-color: var(--border-strong); color: var(--accent-strong);
  box-shadow: var(--shadow); transform: translateY(-1px);
}
.theme-menu button { min-height: 42px; }
.menu-check { margin-left: auto; color: var(--accent); }
.menu-trigger { display: none; }

/* ---------- Mobile nav ---------- */
.mobile-nav {
  display: none;
  position: absolute; top: calc(100% + 10px); left: 14px; right: 14px;
  flex-direction: column; padding: 8px;
  background: var(--glass-bg);
  backdrop-filter: blur(20px) saturate(160%);
  -webkit-backdrop-filter: blur(20px) saturate(160%);
  border: 1px solid var(--border); border-radius: var(--radius);
  box-shadow: var(--shadow-lg);
}
.mobile-nav-item, .mobile-theme {
  display: flex; justify-content: space-between; align-items: center;
  min-height: 50px; padding: 0 16px;
  border: 0; border-radius: 12px; background: transparent;
  color: var(--text-secondary); text-decoration: none;
  font-size: 14px; font-weight: 600; cursor: pointer; text-align: left;
}
.mobile-nav-label { display: inline-flex; align-items: center; gap: 11px; }
.mobile-nav-label :deep(.app-icon) { color: var(--accent-strong); }
.mobile-nav-item:hover, .mobile-nav-item.active, .mobile-theme:hover { background: var(--accent-dim); color: var(--text-primary); }
.mobile-theme { width: 100%; }
.mobile-theme small { display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; color: var(--text-muted); }
.mobile-nav-enter-active { transition: all .28s var(--ease-spring); }
.mobile-nav-leave-active { transition: all .18s ease; }
.mobile-nav-enter-from, .mobile-nav-leave-to { opacity: 0; transform: translateY(-8px); }

.main-content { flex: 1; width: 100%; min-width: 0; }

/* ---------- Footer：浅色柔和渐变 ---------- */
.site-footer {
  margin-top: 96px;
  background: linear-gradient(160deg, var(--surface-accent), var(--surface) 55%, var(--accent-2-dim));
  border-top: 1px solid var(--border);
  color: var(--text-secondary);
}
.footer-inner, .footer-bottom { width: min(var(--page-width), calc(100% - 2 * var(--gutter))); margin: auto; }
.footer-ref-note { color: var(--text-muted); font-size: 11.5px; }
.footer-ref-disclaimer { align-items: flex-start; min-height: 0; margin-top: 6px; color: var(--text-muted); font-size: 11.5px; line-height: 1.7; }
.footer-inner {
  padding: 56px 0 44px;
  display: grid; grid-template-columns: 1.2fr 150px 170px 210px; gap: 44px;
}
.footer-brand p { margin: 16px 0 0; max-width: 320px; color: var(--text-muted); font-size: 13.5px; line-height: 1.8; }
.footer-chip {
  display: inline-flex; align-items: center; gap: 7px;
  margin-top: 18px; padding: 6px 13px;
  border-radius: var(--radius-full);
  background: var(--accent-dim); color: var(--accent-strong);
  font-size: 11.5px; font-weight: 650;
}
.footer-links { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; font-size: 13.5px; }
.footer-label {
  margin-bottom: 14px; color: var(--accent-strong);
  font-size: 11px; font-weight: 700; letter-spacing: .22em; text-transform: uppercase;
}
.footer-links a, .footer-note {
  display: inline-flex; align-items: center; gap: 9px;
  min-height: 40px; color: var(--text-secondary); text-decoration: none;
  transition: color .18s;
}
.footer-links a :deep(.app-icon), .footer-note :deep(.app-icon) { color: var(--text-muted); }
.footer-links a:hover { color: var(--accent-strong); }
.footer-bottom {
  min-height: 56px; padding: 14px 0;
  border-top: 1px solid var(--border);
  display: flex; justify-content: space-between; align-items: center; gap: 16px;
  color: var(--text-muted); font-size: 12px;
}
.footer-bottom-note { display: inline-flex; align-items: center; gap: 7px; }
.footer-bottom-note :deep(.app-icon) { color: var(--accent); }

/* ---------- Search dialog ---------- */
.search-backdrop {
  position: fixed; inset: 0; z-index: 100;
  display: flex; align-items: flex-start; justify-content: center;
  padding: min(14vh, 128px) 20px 24px;
  background: rgba(51,47,74,.38);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}
.search-dialog {
  width: min(620px, 100%);
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  overflow: hidden;
}
.search-dialog-head {
  min-height: 66px;
  display: flex; align-items: center; gap: 12px;
  padding: 10px 14px 10px 18px;
  border-bottom: 1px solid var(--border);
  color: var(--text-muted);
}
.search-head-icon {
  display: grid; place-items: center;
  width: 38px; height: 38px; flex: none;
  border-radius: 50%;
  background: linear-gradient(145deg, var(--accent-dim), var(--accent-2-dim));
  color: var(--accent-strong);
}
.search-dialog-head input {
  min-width: 0; flex: 1; height: 44px;
  border: 0; outline: 0; background: transparent;
  color: var(--text-primary); font-size: 16px;
}
.search-dialog-head input::placeholder { color: var(--text-muted); }
.close-search {
  min-height: 40px; padding: 0 13px;
  border: 1px solid var(--border); border-radius: var(--radius-full);
  background: var(--surface); color: var(--text-muted);
  font: 600 11px var(--font-mono); cursor: pointer;
  transition: border-color .18s, color .18s;
}
.close-search:hover { border-color: var(--border-strong); color: var(--accent-strong); }
.search-results { max-height: min(452px, 56vh); overflow-y: auto; padding: 12px; }
.search-caption {
  display: flex; align-items: center; gap: 7px;
  margin: 0; padding: 6px 12px 10px;
  color: var(--text-muted);
  font-size: 11px; font-weight: 700; letter-spacing: .18em; text-transform: uppercase;
}
.search-result {
  width: 100%; min-height: 58px;
  display: flex; align-items: center; gap: 13px;
  padding: 10px 14px;
  border: 1px solid transparent; border-radius: 14px;
  background: transparent; text-align: left; color: inherit; cursor: pointer;
  transition: background .16s, border-color .16s;
}
.search-result:hover, .search-result.active { background: var(--accent-dim); border-color: var(--border); }
.search-result mark { padding: 0 2px; border-radius: 3px; background: var(--accent-dim); color: var(--accent-strong); }
.recent-searches { padding-bottom: 10px; }
.recent-searches > div { display: flex; flex-wrap: wrap; gap: 7px; padding: 0 12px 6px; }
.recent-searches button {
  min-height: 38px; padding: 0 15px;
  border: 1px solid var(--border); border-radius: var(--radius-full);
  background: var(--surface); color: var(--text-secondary);
  font-size: 12.5px; font-weight: 600; cursor: pointer;
  transition: border-color .16s, color .16s;
}
.recent-searches button:hover { border-color: var(--border-strong); color: var(--accent-strong); }
.result-type {
  flex: none; min-width: 52px; padding: 4px 8px;
  border-radius: var(--radius-full);
  background: var(--accent-2-dim); color: var(--accent-2);
  font-size: 11px; font-weight: 700; text-align: center;
}
.result-copy { display: flex; min-width: 0; flex-direction: column; gap: 3px; flex: 1; }
.result-copy strong { font-size: 13.5px; font-weight: 650; }
.result-copy small { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--text-muted); font-size: 11.5px; }
.result-arrow { display: grid; place-items: center; color: var(--text-muted); transition: transform .18s var(--ease-spring), color .18s; }
.search-result.active .result-arrow, .search-result:hover .result-arrow { color: var(--accent-strong); transform: translate(2px, -2px); }
.search-empty {
  display: flex; flex-direction: column; align-items: center; gap: 12px;
  padding: 38px 20px; text-align: center; color: var(--text-muted); font-size: 13px;
}
.search-empty-icon {
  display: grid; place-items: center;
  width: 54px; height: 54px; border-radius: 50%;
  background: linear-gradient(145deg, var(--accent-dim), var(--accent-2-dim));
  color: var(--accent-strong);
}
.search-dialog-foot {
  border-top: 1px solid var(--border);
  padding: 10px 14px 10px 20px;
  display: flex; align-items: center; justify-content: space-between; gap: 14px;
  color: var(--text-muted); font-size: 11.5px;
}
.search-hints { display: inline-flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.search-hints > span { display: inline-flex; align-items: center; gap: 5px; }
.search-dialog-foot button {
  display: inline-flex; align-items: center; gap: 7px;
  min-height: 40px; padding: 0 18px;
  border: 0; border-radius: var(--radius-full);
  background: linear-gradient(120deg, var(--accent), var(--sky));
  color: #fff; font-weight: 650; cursor: pointer;
  transition: transform .16s, box-shadow .16s;
}
.search-dialog-foot button:hover { transform: translateY(-1px); box-shadow: 0 8px 20px rgba(124,107,176,.32); }
.search-dialog-enter-active { transition: all .3s var(--ease-spring); }
.search-dialog-leave-active { transition: all .2s ease; }
.search-dialog-enter-from, .search-dialog-leave-to { opacity: 0; transform: translateY(-10px) scale(.98); }

/* ---------- Responsive ---------- */
@media (max-width: 960px) {
  .header-inner { gap: 20px; }
  .search-trigger { width: 178px; }
  .primary-nav a { padding: 0 13px; }
}
@media (max-width: 760px) {
  .site-header { height: 62px; }
  .header-inner { width: calc(100% - 2 * var(--gutter-mobile)); justify-content: space-between; gap: 8px; }
  .primary-nav, .github-link { display: none; }
  .brand-sub { display: none; }
  .search-trigger { width: 42px; justify-content: center; padding: 0; }
  .search-trigger span, .search-trigger kbd { display: none; }
  .menu-trigger { display: grid; }
  .mobile-nav { display: flex; }
  .site-footer { margin-top: 64px; }
  .footer-inner, .footer-bottom { width: calc(100% - 2 * var(--gutter-mobile)); }
  .footer-inner { grid-template-columns: 1fr 1fr; gap: 32px 20px; padding: 44px 0 34px; }
  .footer-brand { grid-column: 1 / -1; }
  .footer-refs { grid-column: 1 / -1; flex-direction: row; flex-wrap: wrap; align-items: center; column-gap: 22px; }
  .footer-refs .footer-label { width: 100%; margin-bottom: 4px; }
  .footer-ref-disclaimer { width: 100%; }
  .footer-bottom { flex-direction: column; align-items: flex-start; gap: 5px; }
  .search-backdrop { padding: 12px; }
  .search-dialog { margin-top: 40px; max-height: calc(100dvh - 64px); display: flex; flex-direction: column; }
  .search-results { max-height: none; }
  .search-hints > span:first-child { display: none; }
  .result-type { min-width: 46px; }
}
</style>

<style scoped>
.result-pricing{display:block;font-style:normal;background:var(--pricing-paid-bg);color:#fff;border-radius:999px;padding:1px 7px;font-size:10.5px;font-weight:800;margin-top:3px;text-align:center}
</style>
