<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import pluginIndex from '../../data/plugins.json'
import guideIndex from '../../data/guides.json'
import AppIcon from '../components/AppIcon.vue'
import { categoryIcon, guideIcon, tileStyle, pricingLabel } from '../composables/icons.js'

const props = defineProps({ kind: { type: String, required: true } })
const route = useRoute()
const router = useRouter()
const query = ref(String(route.query.q || ''))
const activeCategory = ref(String(route.query.category || 'all'))
const material = ref(String(route.query.material || 'all'))
const pricing = ref(String(route.query.pricing || 'all'))
const sortMode = ref(String(route.query.sort || 'recommended'))
const viewMode = ref(route.query.view === 'grid' ? 'grid' : 'list')
const visibleCount = ref(24)
const PAGE_SIZE = 24

const toolItems = [
  { icon: 'terminal', title: 'Java 启动参数', description: '理解内存参数与服务端启动命令。', state: '内容规划中', tags: 'Java JVM 参数 启动' },
  { icon: 'settings', title: 'server.properties 速查', description: '快速查阅服务器基础配置项及其影响。', state: '内容规划中', tags: 'server.properties 配置' },
  { icon: 'message', title: 'MOTD 与文本格式', description: '为服务器列表信息与游戏内文本做准备。', state: '内容规划中', tags: 'MOTD MiniMessage RGB' },
  { icon: 'gauge', title: 'TPS / MSPT 与日志', description: '了解常见性能指标和日志排查入口。', state: '内容规划中', tags: 'TPS MSPT 日志 性能' }
]

// 获取所有唯一分类
const pluginCategories = computed(() => {
  const counts = new Map()
  pluginIndex.forEach(plugin => {
    const category = plugin.category || '其他'
    counts.set(category, (counts.get(category) || 0) + 1)
  })
  return ['all', ...Array.from(counts.keys()).sort((a, b) => counts.get(b) - counts.get(a) || a.localeCompare(b, 'zh-CN'))]
})

function materialScore(item) {
  return (item.sections || []).length * 2 + (item.downloads?.length ? 3 : 0)
}

function materialBadges(item) {
  const sectionIds = new Set((item.sections || []).map(section => section.id))
  return [
    item.pricing && item.pricing !== 'free' ? pricingLabel(item.pricing) : null,
    sectionIds.has('lang') ? 'Lang 汉化' : null,
    sectionIds.has('config') ? 'Config 说明' : null,
    item.downloads?.length ? '可下载文件' : null
  ].filter(Boolean)
}

const config = computed(() => {
  if (props.kind === 'plugins') return {
    kicker: 'PLUGIN REFERENCE',
    title: '插件中心',
    description: '从安装教程到配置说明与中文语言文件，快速找到插件资料。',
    emptyText: '没有找到匹配的插件，试试切换分类或输入更短的关键词。'
  }
  if (props.kind === 'guides') return {
    kicker: 'SERVER SETUP PATH',
    title: '从 0 开始开服',
    description: '沿着现有教程，一步步完成服务端选型、首次启动与基础玩法配置。',
    emptyText: '没有找到匹配的教程，试试更短的关键词。'
  }
  if (props.kind === 'tutorials') return {
    kicker: 'TUTORIAL LIBRARY',
    title: '教程中心',
    description: '按当前收录内容查找开服、核心选型、插件组合与故障排查教程。',
    emptyText: '没有找到匹配的教程，试试更短的关键词。'
  }
  return {
    kicker: 'SERVER OWNER TOOLKIT',
    title: '服主工具箱',
    description: '常用工具入口正在规划中。先从已有的配置与教程资料开始。',
    emptyText: '暂无可用工具，请在教程与插件资料中查看准确的配置说明。'
  }
})

const allItems = computed(() => {
  if (props.kind === 'plugins') {
    return pluginIndex.map(item => ({
      ...item, to: `/plugin/${item.id}`,
      type: item.category || '插件',
      meta: `${item.version || '版本未注明'} · ${(item.sections || []).length} 项资料`,
      badges: materialBadges(item),
      score: materialScore(item),
      searchable: `${item.id} ${item.name} ${item.description} ${item.category} ${item.version || ''} ${(item.tags || []).join(' ')}`
    }))
  }
  if (props.kind === 'guides' || props.kind === 'tutorials') {
    return guideIndex.map(item => ({
      ...item, to: `/guide/${item.id}`,
      type: item.tags?.[0] || '教程',
      meta: (item.tags || []).join(' · '),
      searchable: `${item.name} ${item.description} ${(item.tags || []).join(' ')}`
    }))
  }
  return toolItems.map((item, index) => ({
    ...item, id: index, type: '工具规划',
    meta: item.state,
    searchable: `${item.title} ${item.description} ${item.tags}`
  }))
})

// 分类、资料类型与关键词共同筛选；排序和分页只作用于展示层。
const filteredItems = computed(() => {
  const tokens = query.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean)
  const result = allItems.value.filter(item => {
    if (props.kind === 'plugins' && activeCategory.value !== 'all') {
      if ((item.category || '其他') !== activeCategory.value) return false
    }
    if (props.kind === 'plugins' && material.value !== 'all') {
      const sectionIds = new Set((item.sections || []).map(section => section.id))
      if (material.value === 'lang' && !sectionIds.has('lang')) return false
      if (material.value === 'config' && !sectionIds.has('config')) return false
      if (material.value === 'downloads' && !item.downloads?.length) return false
    }
    if (props.kind === 'plugins' && pricing.value !== 'all' && item.pricing !== pricing.value) return false
    if (!tokens.length) return true
    const haystack = item.searchable.toLocaleLowerCase()
    return tokens.every(token => haystack.includes(token))
  })

  return [...result].sort((a, b) => {
    if (sortMode.value === 'name') return (a.name || a.title).localeCompare(b.name || b.title, 'zh-CN')
    if (sortMode.value === 'category') {
      return String(a.category || a.type).localeCompare(String(b.category || b.type), 'zh-CN') ||
        (a.name || a.title).localeCompare(b.name || b.title, 'zh-CN')
    }
    return (b.score || 0) - (a.score || 0) || (a.name || a.title).localeCompare(b.name || b.title, 'zh-CN')
  })
})

const visibleItems = computed(() => filteredItems.value.slice(0, visibleCount.value))
const hasMore = computed(() => visibleCount.value < filteredItems.value.length)

// 移动端滚动浮层：筛选栏滚出视野后收起为悬浮按钮，点击以底部浮层展开
const filterPanelRef = ref(null)
const panelVisible = ref(true)
const overlayOpen = ref(false)
let panelObserver = null
const activeFilterCount = computed(() => [
  activeCategory.value !== 'all',
  material.value !== 'all',
  pricing.value !== 'all',
  sortMode.value !== 'recommended',
  Boolean(query.value.trim())
].filter(Boolean).length)
function onOverlayKeydown(event) {
  if (event.key === 'Escape') overlayOpen.value = false
}
watch(overlayOpen, open => {
  document.body.style.overflow = open ? 'hidden' : ''
})
onMounted(() => {
  if (filterPanelRef.value && 'IntersectionObserver' in window) {
    panelObserver = new IntersectionObserver(
      entries => { panelVisible.value = entries[0].isIntersecting },
      { rootMargin: '-70px 0px 0px 0px' }
    )
    panelObserver.observe(filterPanelRef.value)
  }
  window.addEventListener('keydown', onOverlayKeydown)
})
onBeforeUnmount(() => {
  panelObserver?.disconnect()
  window.removeEventListener('keydown', onOverlayKeydown)
  document.body.style.overflow = ''
})

function clearFilters() {
  query.value = ''
  activeCategory.value = 'all'
  material.value = 'all'
  pricing.value = 'all'
  sortMode.value = 'recommended'
}

watch([query, activeCategory, material, pricing, sortMode], () => {
  visibleCount.value = PAGE_SIZE
})

watch(
  [query, activeCategory, material, pricing, sortMode, viewMode],
  () => {
    if (props.kind !== 'plugins') return
    const nextQuery = {}
    if (query.value.trim()) nextQuery.q = query.value.trim()
    if (activeCategory.value !== 'all') nextQuery.category = activeCategory.value
    if (material.value !== 'all') nextQuery.material = material.value
    if (pricing.value !== 'all') nextQuery.pricing = pricing.value
    if (sortMode.value !== 'recommended') nextQuery.sort = sortMode.value
    if (viewMode.value !== 'list') nextQuery.view = viewMode.value
    if (JSON.stringify(nextQuery) !== JSON.stringify(route.query)) {
      router.replace({ path: route.path, query: nextQuery })
    }
  },
  { flush: 'post' }
)

function applyRouteQuery(next) {
  query.value = String(next.q || '')
  const category = String(next.category || 'all')
  activeCategory.value = pluginCategories.value.includes(category) ? category : 'all'
  material.value = ['all', 'lang', 'config', 'downloads'].includes(next.material) ? next.material : 'all'
  pricing.value = ['all', 'free', 'paid', 'freemium', 'unknown'].includes(next.pricing) ? next.pricing : 'all'
  sortMode.value = ['recommended', 'name', 'category'].includes(next.sort) ? next.sort : 'recommended'
  viewMode.value = next.view === 'grid' ? 'grid' : 'list'
}

watch(
  () => route.query,
  next => {
    if (props.kind === 'plugins') applyRouteQuery(next)
  }
)

watch(
  () => props.kind,
  kind => {
    if (kind === 'plugins') applyRouteQuery(route.query)
    else {
      query.value = ''
      activeCategory.value = 'all'
      material.value = 'all'
      pricing.value = 'all'
      sortMode.value = 'recommended'
      viewMode.value = 'list'
    }
    visibleCount.value = PAGE_SIZE
  }
)


function itemTileIcon(item) {
  if (props.kind === 'plugins') return categoryIcon(item.category)
  if (props.kind === 'guides' || props.kind === 'tutorials') return guideIcon(item.id)
  return item.icon || 'wrench'
}

function badgeIcon(badge) {
  if (badge.includes('付费') || badge.includes('价格')) return 'alert'
  if (badge.startsWith('Lang')) return 'languages'
  if (badge.startsWith('Config')) return 'settings'
  return 'download'
}

function itemInitial(item) {
  return String(item.name || item.title || '?').slice(0, 1).toUpperCase()
}

const isTools = computed(() => props.kind === 'tools')

// 计算每个分类数量
const categoryCounts = computed(() => {
  const counts = { all: allItems.value.length }
  if (props.kind === 'plugins') {
    pluginIndex.forEach(p => {
      const cat = p.category || '其他'
      counts[cat] = (counts[cat] || 0) + 1
    })
  }
  return counts
})
</script>

<template>
  <div class="index-page">
    <nav class="breadcrumb" aria-label="面包屑">
      <RouterLink to="/">首页</RouterLink>
      <AppIcon name="chevron-right" :size="12" />
      <span aria-current="page">{{ config.title }}</span>
    </nav>

    <header class="index-header">
      <div class="header-copy">
        <span class="eyebrow">{{ config.kicker }}</span>
        <h1>{{ config.title }}</h1>
        <p>{{ config.description }}</p>
      </div>
      <div class="index-count" v-if="!isTools">
        <strong>{{ filteredItems.length }}</strong>
        <small>{{ kind === 'plugins' ? '篇插件资料' : '篇学习资源' }}</small>
      </div>
    </header>

    <section ref="filterPanelRef" class="filter-panel" :class="{ 'plugin-filters': kind === 'plugins' }" aria-label="内容筛选">
      <div class="category-chips" v-if="kind === 'plugins' && pluginCategories.length > 2">
        <button
          v-for="cat in pluginCategories"
          :key="cat"
          class="category-chip"
          :class="{ active: activeCategory === cat }"
          :aria-pressed="activeCategory === cat"
          @click="activeCategory = cat"
        >
          <AppIcon :name="cat === 'all' ? 'layers' : categoryIcon(cat)" :size="13" />
          {{ cat === 'all' ? '全部' : cat }}
          <span class="chip-count">{{ categoryCounts[cat] || 0 }}</span>
        </button>
      </div>

      <div class="index-toolbar">
        <span class="result-summary">
          <AppIcon name="sliders" :size="15" />
          {{ isTools ? '工具规划' : '筛选结果' }} <b>{{ filteredItems.length }}</b>
          <small v-if="filteredItems.length > visibleItems.length">当前显示 {{ visibleItems.length }}</small>
        </span>
        <div class="toolbar-controls">
          <label v-if="kind === 'plugins'" class="select-control">
            <AppIcon name="folder" :size="14" />
            <span>资料</span>
            <select v-model="material" aria-label="按资料类型筛选">
              <option value="all">全部资料</option>
              <option value="lang">有 Lang 汉化</option>
              <option value="config">有 Config 说明</option>
              <option value="downloads">有可下载文件</option>
            </select>
          </label>
          <label v-if="kind === 'plugins'" class="select-control">
            <AppIcon name="alert" :size="14" />
            <span>价格</span>
            <select v-model="pricing" aria-label="按付费属性筛选">
              <option value="all">全部价格</option>
              <option value="free">免费</option>
              <option value="paid">付费插件</option>
              <option value="freemium">含付费版</option>
              <option value="unknown">价格未核实</option>
            </select>
          </label>
          <label v-if="!isTools" class="select-control">
            <AppIcon name="list" :size="14" />
            <span>排序</span>
            <select v-model="sortMode" aria-label="排序方式">
              <option value="recommended">资料完整度</option>
              <option value="name">名称</option>
              <option value="category">分类</option>
            </select>
          </label>
          <div v-if="kind === 'plugins'" class="view-toggle" aria-label="切换显示方式">
            <button type="button" :class="{ active: viewMode === 'list' }" :aria-pressed="viewMode === 'list'" @click="viewMode = 'list'">
              <AppIcon name="list" :size="14" />列表
            </button>
            <button type="button" :class="{ active: viewMode === 'grid' }" :aria-pressed="viewMode === 'grid'" @click="viewMode = 'grid'">
              <AppIcon name="grid" :size="14" />网格
            </button>
          </div>
          <label class="index-search">
            <AppIcon name="search" :size="15" />
            <input v-model="query" :placeholder="kind === 'plugins' ? '搜索插件、功能或标签' : '搜索标题或关键词'" />
            <button v-if="query" type="button" aria-label="清除搜索" @click="query = ''"><AppIcon name="x" :size="14" /></button>
          </label>
        </div>
      </div>
    </section>


    <button
      v-if="!isTools"
      type="button"
      class="filter-fab"
      :class="{ 'is-visible': !panelVisible && !overlayOpen }"
      :aria-expanded="overlayOpen"
      aria-label="打开筛选"
      @click="overlayOpen = true"
    >
      <AppIcon name="sliders" :size="16" />筛选
      <b v-if="activeFilterCount" class="filter-fab-count">{{ activeFilterCount }}</b>
    </button>

    <div v-if="overlayOpen" class="filter-overlay" role="dialog" aria-modal="true" aria-label="筛选">
      <div class="filter-overlay-backdrop" @click="overlayOpen = false"></div>
      <div class="filter-sheet">
        <div class="filter-sheet-handle" aria-hidden="true"></div>
        <div class="filter-sheet-head">
          <strong><AppIcon name="sliders" :size="15" />筛选 · {{ filteredItems.length }} 个结果</strong>
          <button type="button" class="filter-sheet-close" aria-label="关闭筛选" @click="overlayOpen = false">
            <AppIcon name="x" :size="16" />
          </button>
        </div>
        <label class="index-search filter-sheet-search">
          <AppIcon name="search" :size="15" />
          <input v-model="query" :placeholder="kind === 'plugins' ? '搜索插件、功能或标签' : '搜索标题或关键词'" />
          <button v-if="query" type="button" aria-label="清除搜索" @click="query = ''"><AppIcon name="x" :size="14" /></button>
        </label>
        <div class="category-chips" v-if="kind === 'plugins' && pluginCategories.length > 2">
          <button
            v-for="cat in pluginCategories"
            :key="cat"
            class="category-chip"
            :class="{ active: activeCategory === cat }"
            :aria-pressed="activeCategory === cat"
            @click="activeCategory = cat"
          >
            <AppIcon :name="cat === 'all' ? 'layers' : categoryIcon(cat)" :size="13" />
            {{ cat === 'all' ? '全部' : cat }}
            <span class="chip-count">{{ categoryCounts[cat] || 0 }}</span>
          </button>
        </div>
        <div class="filter-sheet-controls">
          <label v-if="kind === 'plugins'" class="select-control">
            <AppIcon name="folder" :size="14" /><span>资料</span>
            <select v-model="material" aria-label="按资料类型筛选">
              <option value="all">全部资料</option>
              <option value="lang">有 Lang 汉化</option>
              <option value="config">有 Config 说明</option>
              <option value="downloads">有可下载文件</option>
            </select>
          </label>
          <label v-if="kind === 'plugins'" class="select-control">
            <AppIcon name="alert" :size="14" /><span>价格</span>
            <select v-model="pricing" aria-label="按付费属性筛选">
              <option value="all">全部价格</option>
              <option value="free">免费</option>
              <option value="paid">付费插件</option>
              <option value="freemium">含付费版</option>
              <option value="unknown">价格未核实</option>
            </select>
          </label>
          <label class="select-control">
            <AppIcon name="list" :size="14" /><span>排序</span>
            <select v-model="sortMode" aria-label="排序方式">
              <option value="recommended">资料完整度</option>
              <option value="name">名称</option>
              <option value="category">分类</option>
            </select>
          </label>
          <div v-if="kind === 'plugins'" class="view-toggle" aria-label="切换显示方式">
            <button type="button" :class="{ active: viewMode === 'list' }" :aria-pressed="viewMode === 'list'" @click="viewMode = 'list'">
              <AppIcon name="list" :size="14" />列表
            </button>
            <button type="button" :class="{ active: viewMode === 'grid' }" :aria-pressed="viewMode === 'grid'" @click="viewMode = 'grid'">
              <AppIcon name="grid" :size="14" />网格
            </button>
          </div>
        </div>
        <div class="filter-sheet-actions">
          <button type="button" class="btn btn-tonal" @click="clearFilters">清除筛选</button>
          <button type="button" class="btn btn-primary" @click="overlayOpen = false">查看 {{ filteredItems.length }} 个结果</button>
        </div>
      </div>
    </div>

    <div class="resource-list" :class="{ 'tool-list': isTools, 'grid-list': kind === 'plugins' && viewMode === 'grid' }">
      <component
        :is="item.to ? 'RouterLink' : 'article'"
        v-for="(item, index) in visibleItems"
        :key="item.id"
        class="resource-row"
        :to="item.to"
        :style="{ animationDelay: Math.min(index, 12) * 35 + 'ms' }"
      >
        <span
          class="resource-tile"
          :class="{ 'is-guide': kind !== 'plugins' }"
          :style="kind === 'plugins' ? tileStyle(item.category, item.id) : undefined"
          aria-hidden="true"
        >
          <AppIcon :name="itemTileIcon(item)" :size="23" />
          <i v-if="kind === 'plugins'" class="tile-initial">{{ itemInitial(item) }}</i>
        </span>
        <span class="resource-main">
          <span class="resource-type">{{ item.type }}</span>
          <b>{{ item.name || item.title }}</b>
          <small>{{ item.description }}</small>
          <span class="resource-meta">{{ item.meta }}</span>
          <span v-if="item.badges?.length" class="resource-badges">
            <i v-for="badge in item.badges" :key="badge" :class="{ 'badge-pricing': badge.includes('付费') || badge.includes('价格') }"><AppIcon :name="badgeIcon(badge)" :size="11" />{{ badge }}</i>
          </span>
        </span>
        <span v-if="isTools" class="planned-label"><AppIcon name="clock" :size="12" />{{ item.state }}</span>
        <span v-else class="resource-arrow" aria-hidden="true"><AppIcon name="arrow-up-right" :size="16" /></span>
      </component>

      <div v-if="!filteredItems.length" class="empty-state index-empty">
        <span class="icon"><AppIcon name="search" :size="26" /></span>
        <h3>{{ config.emptyText }}</h3>
        <button v-if="activeCategory !== 'all' || material !== 'all' || pricing !== 'all' || query" class="btn btn-tonal" @click="clearFilters">
          <AppIcon name="x" :size="14" />清除筛选
        </button>
      </div>
    </div>

    <div v-if="hasMore" class="load-more">
      <button type="button" @click="visibleCount += PAGE_SIZE">
        <AppIcon name="arrow-down" :size="15" />
        加载更多 <span>{{ filteredItems.length - visibleItems.length }} 项未显示</span>
      </button>
    </div>

    <div v-if="isTools" class="tools-note">
      <span class="icon-tile"><AppIcon name="wrench" :size="20" /></span>
      <div>
        <b>正在逐步扩展</b>
        <p>目前展示的是工具规划入口，还没有发布可交互工具。当前准确的配置和使用说明，请在教程与插件资料中查看。</p>
        <RouterLink to="/tutorials">浏览已有教程 <AppIcon name="arrow-right" :size="14" /></RouterLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Material Design 3 / Material You — ContentIndex. Tokens & primitives (.btn/.category-chip/.eyebrow/.icon-tile/.empty-state) come from main.css. */
.index-page { width: min(var(--page-width), calc(100% - 2 * var(--gutter))); margin: auto; padding: var(--page-top) 0 var(--page-bottom); color: var(--md-on-surface); }
.breadcrumb { display: flex; align-items: center; gap: 4px; color: var(--md-on-surface-variant); font-size: 13px; }
.breadcrumb a { color: var(--md-on-surface-variant); text-decoration: none; }
.breadcrumb a:hover { color: var(--md-primary); }

/* Headline page header */
.index-header {
  display: flex; justify-content: space-between; align-items: flex-end; gap: 32px;
  padding: 32px 0 24px;
}
.header-copy { min-width: 0; }
.index-header h1 {
  margin: 12px 0 0; color: var(--md-on-surface);
  font-size: clamp(30px, 4vw, 36px); line-height: 1.22; font-weight: 600; letter-spacing: 0;
}
.index-header p { max-width: 600px; margin: 12px 0 0; color: var(--md-on-surface-variant); font-size: 15px; line-height: 1.75; }
.index-count {
  flex: none; text-align: center; padding: 16px 24px;
  background: var(--md-secondary-container); color: var(--md-on-secondary-container);
  border-radius: var(--md-shape-lg);
}
.index-count strong { display: block; font-size: 32px; line-height: 1.25; font-weight: 600; }
.index-count small { display: block; margin-top: 4px; font-size: 12px; font-weight: 600; letter-spacing: .08em; opacity: .8; }

/* Filter surface: filled tonal panel, filter chips are the global primitive */
.filter-panel {
  position: sticky; top: 72px; z-index: 20;
  margin: 8px 0 24px; padding: 20px;
  background: var(--md-surface-container-low);
  border-radius: var(--md-shape-xl);
}
.filter-panel .category-chips { margin: 0 0 16px; gap: 8px; }
.index-toolbar {
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
  color: var(--md-on-surface-variant); font-size: 13px;
}
.result-summary { display: inline-flex; align-items: center; gap: 8px; white-space: nowrap; }
.result-summary b { color: var(--md-primary); font-weight: 700; }
.result-summary small { font-size: 12px; }
.toolbar-controls { display: flex; align-items: center; justify-content: flex-end; gap: 8px; flex-wrap: wrap; }

/* Outlined select (compact outlined field) */
.select-control {
  height: 40px; display: inline-flex; align-items: center; gap: 8px; padding: 0 12px;
  border: 1px solid var(--md-outline); border-radius: var(--md-shape-sm);
  background: transparent; color: var(--md-on-surface-variant); font-size: 12px; font-weight: 600;
  transition: border-color .2s var(--md-motion-emphasized, ease), box-shadow .2s var(--md-motion-emphasized, ease);
}
.select-control:focus-within { border-color: var(--md-primary); box-shadow: inset 0 0 0 1px var(--md-primary); color: var(--md-primary); }
.select-control select { max-width: 132px; border: 0; outline: 0; background: transparent; color: var(--md-on-surface); font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
.select-control select option { background: var(--md-surface-container-low); color: var(--md-on-surface); }

/* Segmented button */
.view-toggle {
  display: inline-flex; overflow: hidden;
  border: 1px solid var(--md-outline); border-radius: var(--md-shape-full);
}
.view-toggle button {
  display: inline-flex; align-items: center; gap: 6px; min-height: 38px; padding: 0 16px;
  border: 0; background: transparent;
  color: var(--md-on-surface-variant); font: inherit; font-size: 13px; font-weight: 600; cursor: pointer;
  transition: background-color .2s var(--md-motion-emphasized, ease), color .2s var(--md-motion-emphasized, ease);
}
.view-toggle button + button { border-left: 1px solid var(--md-outline); }
.view-toggle button:hover { background: color-mix(in srgb, var(--md-on-surface) 8%, transparent); }
.view-toggle button.active { background: var(--md-secondary-container); color: var(--md-on-secondary-container); }

/* Search bar shape */
.index-search {
  width: min(300px, 55%); height: 48px; display: flex; align-items: center; gap: 8px; padding: 0 8px 0 16px;
  border-radius: var(--md-shape-full);
  background: var(--md-surface-container-high); color: var(--md-on-surface-variant);
  transition: background-color .25s var(--md-motion-emphasized, ease), box-shadow .25s var(--md-motion-emphasized, ease);
}
.index-search:focus-within { background: var(--md-surface-container-highest); box-shadow: var(--md-elevation-1); }
.index-search input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; color: var(--md-on-surface); font: inherit; font-size: 14px; }
.index-search input::placeholder { color: var(--md-on-surface-variant); }
.index-search button { display: grid; place-items: center; width: 32px; height: 32px; flex: none; border: 0; border-radius: var(--md-shape-full); background: transparent; color: var(--md-on-surface-variant); cursor: pointer; }
.index-search button:hover { background: color-mix(in srgb, var(--md-on-surface) 8%, transparent); color: var(--md-on-surface); }

/* Elevated cards */
.resource-list { display: flex; flex-direction: column; gap: 12px; }
.resource-row {
  display: flex; align-items: center; min-height: 104px; gap: 20px; padding: 20px 24px;
  background: var(--md-surface-container-lowest);
  border-radius: var(--md-shape-lg); box-shadow: var(--md-elevation-1);
  color: inherit; text-decoration: none;
  transition: box-shadow .25s var(--md-motion-emphasized, ease), transform .25s var(--md-motion-emphasized, ease);
  animation: fadeInUp .45s var(--md-motion-emphasized, ease) both;
}
a.resource-row:hover { transform: translateY(-2px); box-shadow: var(--md-elevation-2); }
a.resource-row:focus-visible { outline: 2px solid var(--md-primary); outline-offset: 2px; }
.resource-tile {
  position: relative; display: grid; place-items: center; flex: none;
  width: 52px; height: 52px; border-radius: var(--md-shape-md);
}
.resource-tile.is-guide { background: var(--md-tertiary-container); color: var(--md-on-tertiary-container); }
.tile-initial {
  position: absolute; right: -6px; bottom: -6px;
  display: grid; place-items: center; min-width: 20px; height: 20px; padding: 0 5px;
  border-radius: var(--md-shape-full);
  background: var(--md-secondary-container); color: var(--md-on-secondary-container);
  box-shadow: var(--md-elevation-1);
  font-size: 10px; font-style: normal; font-weight: 700;
}
.resource-main { min-width: 0; flex: 1; display: flex; flex-direction: column; align-items: flex-start; gap: 4px; }
.resource-type { color: var(--md-primary); font-size: 12px; font-weight: 700; letter-spacing: .08em; }
.resource-main b { font-size: 16px; font-weight: 600; line-height: 1.5; overflow-wrap: anywhere; }
.resource-main small { color: var(--md-on-surface-variant); font-size: 13px; line-height: 1.65; }
.resource-meta { margin-top: 4px; color: var(--md-on-surface-variant); font-size: 12px; overflow-wrap: anywhere; }
.resource-badges { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
.resource-badges i {
  display: inline-flex; align-items: center; gap: 5px; padding: 3px 10px;
  border-radius: var(--md-shape-sm);
  background: var(--md-secondary-container); color: var(--md-on-secondary-container);
  font-size: 12px; font-style: normal; font-weight: 600;
}
/* Paid disclosure stays loud: error fill */
.resource-badges i.badge-pricing { background: var(--md-error); color: var(--md-on-error, #fff); font-weight: 700; }
.resource-arrow {
  align-self: center; display: grid; place-items: center; flex: none;
  width: 40px; height: 40px; border-radius: var(--md-shape-full);
  color: var(--md-on-surface-variant);
  transition: background-color .2s var(--md-motion-emphasized, ease), color .2s var(--md-motion-emphasized, ease);
}
a.resource-row:hover .resource-arrow { background: color-mix(in srgb, var(--md-primary) 10%, transparent); color: var(--md-primary); }
.planned-label {
  align-self: center; display: inline-flex; align-items: center; gap: 6px; flex: none;
  padding: 6px 12px; border-radius: var(--md-shape-sm);
  background: var(--md-tertiary-container); color: var(--md-on-tertiary-container);
  font-size: 12px; font-weight: 600; white-space: nowrap;
}

.resource-list.grid-list { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
.resource-list.grid-list .resource-row { min-height: 200px; align-items: flex-start; padding: 20px; }
.resource-list.grid-list .resource-main small {
  display: -webkit-box; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 3;
}

/* Empty state: tonal container */
.index-empty { background: var(--md-surface-container-low); border-radius: var(--md-shape-xl); }
.index-empty .icon { background: var(--md-primary-container); color: var(--md-on-primary-container); }
.index-empty h3 { margin: 0; max-width: 520px; font-size: 15px; font-weight: 500; color: var(--md-on-surface-variant); line-height: 1.75; }
.index-empty .btn { margin-top: 16px; }

.load-more { display: flex; justify-content: center; padding: 32px 0 8px; }
.load-more button {
  display: inline-flex; align-items: center; gap: 8px; min-height: 48px; padding: 0 24px;
  border: 1px solid var(--md-outline); border-radius: var(--md-shape-full);
  background: transparent; color: var(--md-primary);
  font: inherit; font-size: 14px; font-weight: 600; cursor: pointer;
  transition: background-color .2s var(--md-motion-emphasized, ease);
}
.load-more button span { color: var(--md-on-surface-variant); font-weight: 500; font-size: 12px; }
.load-more button:hover { background: color-mix(in srgb, var(--md-primary) 8%, transparent); }

.tools-note {
  display: flex; gap: 16px; margin-top: 32px; padding: 24px;
  background: color-mix(in srgb, var(--md-tertiary-container) 45%, var(--md-surface));
  border-radius: var(--md-shape-lg);
}
.tools-note .icon-tile { background: var(--md-tertiary-container); color: var(--md-on-tertiary-container); border-radius: var(--md-shape-md); }
.tools-note b { font-size: 16px; font-weight: 600; }
.tools-note p { margin: 8px 0 0; color: var(--md-on-surface-variant); font-size: 14px; line-height: 1.75; }
.tools-note a { display: inline-flex; align-items: center; gap: 6px; margin-top: 12px; color: var(--md-primary); font-size: 14px; font-weight: 600; text-decoration: none; }
.tools-note a:hover { text-decoration: underline; }

/* Mobile filter FAB + bottom sheet: hidden on desktop */
.filter-fab, .filter-overlay { display: none; }

@media (max-width: 980px) {
  .resource-list.grid-list { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .index-toolbar { align-items: flex-start; flex-direction: column; }
  .toolbar-controls { justify-content: flex-start; width: 100%; }
  .index-search { flex: 1 1 220px; width: auto; }
}
@media (max-width: 700px) {
  .index-page { width: calc(100% - 2 * var(--gutter-mobile)); padding-top: var(--page-top); }
  .index-header { padding: 24px 0 16px; }
  .index-count { display: none; }
  .filter-panel { position: static; padding: 16px; border-radius: var(--md-shape-lg); }
  .resource-list.grid-list { grid-template-columns: 1fr; }
  .select-control { flex: 1 1 150px; }
  .select-control select { flex: 1; max-width: none; }
  .resource-row { min-height: 96px; gap: 16px; padding: 16px; }
  .resource-tile { width: 48px; height: 48px; }
  .resource-arrow { display: none; }
  .planned-label { font-size: 11px; padding: 4px 8px; }
  .tools-note { padding: 20px; }

  /* Extended FAB, clear of the bottom navigation bar */
  .filter-fab {
    position: fixed; left: 16px; bottom: calc(88px + env(safe-area-inset-bottom)); z-index: 56;
    display: inline-flex; align-items: center; gap: 8px; height: 56px; padding: 0 20px;
    border: 0; border-radius: var(--md-shape-lg);
    background: var(--md-primary-container); color: var(--md-on-primary-container);
    box-shadow: var(--md-elevation-3);
    font: inherit; font-size: 14px; font-weight: 600; cursor: pointer;
    opacity: 0; pointer-events: none; transform: translateY(12px);
    transition: opacity .25s var(--md-motion-emphasized, ease), transform .25s var(--md-motion-emphasized, ease);
  }
  .filter-fab.is-visible { opacity: 1; pointer-events: auto; transform: none; }
  .filter-fab-count {
    display: grid; place-items: center; min-width: 20px; height: 20px; padding: 0 6px;
    border-radius: var(--md-shape-full); background: var(--md-error); color: var(--md-on-error, #fff);
    font-size: 11px; font-weight: 700;
  }

  /* Modal bottom sheet */
  .filter-overlay { display: block; position: fixed; inset: 0; z-index: 90; }
  .filter-overlay-backdrop {
    position: absolute; inset: 0; background: rgb(0 0 0 / .32);
    animation: fadeIn .25s var(--md-motion-emphasized, ease) both;
  }
  .filter-sheet {
    position: absolute; left: 0; right: 0; bottom: 0;
    max-height: 84dvh; overflow-y: auto; overscroll-behavior: contain;
    padding: 8px 20px calc(20px + env(safe-area-inset-bottom));
    border-radius: var(--md-shape-xl) var(--md-shape-xl) 0 0;
    background: var(--md-surface-container-low); color: var(--md-on-surface);
    box-shadow: var(--md-elevation-3);
    animation: sheetUp .35s var(--md-motion-emphasized, ease) both;
  }
  .filter-sheet-handle {
    width: 32px; height: 4px; margin: 4px auto 16px;
    border-radius: var(--md-shape-full); background: var(--md-outline-variant);
  }
  .filter-sheet-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
  .filter-sheet-head strong { display: inline-flex; align-items: center; gap: 8px; font-size: 16px; font-weight: 600; }
  .filter-sheet-close {
    display: grid; place-items: center; width: 40px; height: 40px;
    border: 0; border-radius: var(--md-shape-full);
    background: var(--md-surface-container-high); color: var(--md-on-surface-variant); cursor: pointer;
  }
  .filter-sheet-search { width: 100%; height: 52px; margin-bottom: 16px; }
  .filter-sheet .category-chips { margin: 0 0 16px; gap: 8px; }
  .filter-sheet-controls { display: flex; flex-wrap: wrap; gap: 8px; }
  .filter-sheet-actions { display: flex; gap: 12px; margin-top: 24px; }
  .filter-sheet-actions .btn { flex: 1; justify-content: center; min-height: 48px; }
  @keyframes sheetUp { from { transform: translateY(48px); opacity: .4; } to { transform: none; opacity: 1; } }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
}
@media (prefers-reduced-motion: reduce) {
  .resource-row, .filter-fab, .filter-sheet, .filter-overlay-backdrop { animation: none; }
  .resource-row, .select-control, .view-toggle button, .index-search, .resource-arrow,
  .load-more button, .filter-fab { transition: none; }
  a.resource-row:hover { transform: none; }
}
</style>
