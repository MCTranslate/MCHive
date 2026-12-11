<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import pluginIndex from '../../data/plugins.json'
import guideIndex from '../../data/guides.json'

const props = defineProps({ kind: { type: String, required: true } })
const route = useRoute()
const router = useRouter()
const query = ref(String(route.query.q || ''))
const activeCategory = ref(String(route.query.category || 'all'))
const material = ref(String(route.query.material || 'all'))
const sortMode = ref(String(route.query.sort || 'recommended'))
const viewMode = ref(route.query.view === 'grid' ? 'grid' : 'list')
const visibleCount = ref(24)
const PAGE_SIZE = 24

const toolItems = [
  { title: 'Java 启动参数', description: '理解内存参数与服务端启动命令。', state: '内容规划中', tags: 'Java JVM 参数 启动' },
  { title: 'server.properties 速查', description: '快速查阅服务器基础配置项及其影响。', state: '内容规划中', tags: 'server.properties 配置' },
  { title: 'MOTD 与文本格式', description: '为服务器列表信息与游戏内文本做准备。', state: '内容规划中', tags: 'MOTD MiniMessage RGB' },
  { title: 'TPS / MSPT 与日志', description: '了解常见性能指标和日志排查入口。', state: '内容规划中', tags: 'TPS MSPT 日志 性能' }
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

function clearFilters() {
  query.value = ''
  activeCategory.value = 'all'
  material.value = 'all'
  sortMode.value = 'recommended'
}

watch([query, activeCategory, material, sortMode], () => {
  visibleCount.value = PAGE_SIZE
})

watch(
  [query, activeCategory, material, sortMode, viewMode],
  () => {
    if (props.kind !== 'plugins') return
    const nextQuery = {}
    if (query.value.trim()) nextQuery.q = query.value.trim()
    if (activeCategory.value !== 'all') nextQuery.category = activeCategory.value
    if (material.value !== 'all') nextQuery.material = material.value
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
      sortMode.value = 'recommended'
      viewMode.value = 'list'
    }
    visibleCount.value = PAGE_SIZE
  }
)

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
  <div class="index-page content-width">
    <nav class="breadcrumb" aria-label="面包屑">
      <RouterLink to="/">首页</RouterLink><span>/</span><span>{{ config.title }}</span>
    </nav>

    <header class="index-header">
      <div>
        <span class="section-kicker">{{ config.kicker }}</span>
        <h1>{{ config.title }}</h1>
        <p>{{ config.description }}</p>
      </div>
      <div class="index-count" v-if="!isTools">
        <strong>{{ filteredItems.length.toString().padStart(2, '0') }}</strong>
        <span>{{ kind === 'plugins' ? 'PLUGIN GUIDES' : 'LEARNING RESOURCES' }}</span>
      </div>
    </header>

    <section class="filter-panel" :class="{ 'plugin-filters': kind === 'plugins' }" aria-label="内容筛选">
      <div class="category-chips" v-if="kind === 'plugins' && pluginCategories.length > 2">
        <button
          v-for="cat in pluginCategories"
          :key="cat"
          class="category-chip"
          :class="{ active: activeCategory === cat }"
          :aria-pressed="activeCategory === cat"
          @click="activeCategory = cat"
        >
          {{ cat === 'all' ? '全部' : cat }}
          <span class="chip-count">{{ categoryCounts[cat] || 0 }}</span>
        </button>
      </div>

      <div class="index-toolbar">
        <span class="result-summary">
          {{ isTools ? '工具规划' : '筛选结果' }} <b>{{ filteredItems.length }}</b>
          <small v-if="filteredItems.length > visibleItems.length">当前显示 {{ visibleItems.length }}</small>
        </span>
        <div class="toolbar-controls">
          <label v-if="kind === 'plugins'" class="select-control">
            <span>资料</span>
            <select v-model="material" aria-label="按资料类型筛选">
              <option value="all">全部资料</option>
              <option value="lang">有 Lang 汉化</option>
              <option value="config">有 Config 说明</option>
              <option value="downloads">有可下载文件</option>
            </select>
          </label>
          <label v-if="!isTools" class="select-control">
            <span>排序</span>
            <select v-model="sortMode" aria-label="排序方式">
              <option value="recommended">资料完整度</option>
              <option value="name">名称</option>
              <option value="category">分类</option>
            </select>
          </label>
          <div v-if="kind === 'plugins'" class="view-toggle" aria-label="切换显示方式">
            <button type="button" :class="{ active: viewMode === 'list' }" :aria-pressed="viewMode === 'list'" @click="viewMode = 'list'">列表</button>
            <button type="button" :class="{ active: viewMode === 'grid' }" :aria-pressed="viewMode === 'grid'" @click="viewMode = 'grid'">网格</button>
          </div>
          <label class="index-search">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/></svg>
            <input v-model="query" :placeholder="kind === 'plugins' ? '搜索插件、功能或标签' : '搜索标题或关键词'" />
            <button v-if="query" aria-label="清除搜索" @click="query = ''">×</button>
          </label>
        </div>
      </div>
    </section>

    <!-- 内容列表 -->
    <div class="resource-list" :class="{ 'tool-list': isTools, 'grid-list': kind === 'plugins' && viewMode === 'grid' }">
      <component
        :is="item.to ? 'RouterLink' : 'article'"
        v-for="(item, index) in visibleItems"
        :key="item.id"
        class="resource-row"
        :to="item.to"
        :style="{ animationDelay: Math.min(index, 12) * 35 + 'ms' }"
      >
        <span class="resource-mark">{{ item.icon || (kind === 'plugins' ? item.name.slice(0, 1) : '↗') }}</span>
        <span class="resource-main">
          <span class="resource-type">{{ item.type }}</span>
          <b>{{ item.name || item.title }}</b>
          <small>{{ item.description }}</small>
          <span class="resource-meta">{{ item.meta }}</span>
          <span v-if="item.badges?.length" class="resource-badges">
            <i v-for="badge in item.badges" :key="badge">{{ badge }}</i>
          </span>
        </span>
        <span v-if="isTools" class="planned-label">{{ item.state }}</span>
        <span v-else class="resource-arrow">↗</span>
      </component>

      <div v-if="!filteredItems.length" class="index-empty">
        <span class="empty-icon">🔍</span>
        <h3>{{ config.emptyText }}</h3>
        <button v-if="activeCategory !== 'all' || material !== 'all' || query" class="btn btn-secondary" @click="clearFilters">
          清除筛选
        </button>
      </div>
    </div>

    <div v-if="hasMore" class="load-more">
      <button type="button" @click="visibleCount += PAGE_SIZE">
        加载更多 <span>{{ filteredItems.length - visibleItems.length }} 项未显示</span>
      </button>
    </div>

    <div v-if="isTools" class="tools-note">
      <span>正在逐步扩展</span>
      <p>目前展示的是工具规划入口，还没有发布可交互工具。当前准确的配置和使用说明，请在教程与插件资料中查看。</p>
      <RouterLink to="/tutorials">浏览已有教程 <b>→</b></RouterLink>
    </div>
  </div>
</template>

<style scoped>
.content-width { width: min(1080px, calc(100% - 64px)); margin: auto; }
.index-page { padding-top: 28px; padding-bottom: 48px; }
.breadcrumb { display: flex; gap: 8px; color: var(--text-muted); font-size: 11px; }
.breadcrumb a { color: var(--text-muted); text-decoration: none; transition: color .2s; }
.breadcrumb a:hover { color: var(--accent-strong); }

.index-header {
  display: flex; justify-content: space-between; align-items: end; gap: 24px;
  margin-top: 40px; padding-bottom: 24px;
  border-bottom: 1px solid var(--glass-border);
}
.section-kicker { color: var(--accent-strong); font: 10px var(--font-mono); letter-spacing: 1.5px; text-transform: uppercase; }
.index-header h1 { margin-top: 10px; font-size: 32px; line-height: 1.25; font-weight: 700; letter-spacing: -.5px; }
.index-header p { max-width: 600px; margin-top: 10px; color: var(--text-muted); font-size: 13px; line-height: 1.8; }
.index-count { display: flex; align-items: baseline; gap: 10px; flex: none; color: var(--text-muted); font: 9px var(--font-mono); }
.index-count strong { color: var(--accent-strong); font-size: 24px; font-weight: 600; }

.index-toolbar {
  min-height: 60px; display: flex; align-items: center;
  justify-content: space-between; gap: 16px; color: var(--text-secondary); font-size: 11px;
}
.index-toolbar b { margin-left: 6px; color: var(--text-muted); font: 10px var(--font-mono); }
.index-search {
  width: min(300px, 55%); height: 36px; display: flex; align-items: center;
  gap: 10px; padding: 0 12px; border: 1px solid var(--glass-border);
  border-radius: var(--radius); background: var(--glass-bg); color: var(--text-muted);
  backdrop-filter: blur(8px); transition: all .25s var(--ease-standard);
}
.index-search:focus-within {
  border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-dim);
}
.index-search svg { width: 15px; height: 15px; fill: none; stroke: currentColor; stroke-width: 1.8; flex: none; }
.index-search input { flex: 1; min-width: 0; border: 0; outline: 0; color: var(--text-primary); background: transparent; font: 12px var(--font-sans); }
.index-search button { border: 0; background: transparent; color: var(--text-muted); font-size: 18px; cursor: pointer; }

.filter-panel {
  position: sticky;
  top: 64px;
  z-index: 20;
  margin: 18px -14px 8px;
  padding: 4px 14px 10px;
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-lg);
  background: var(--glass-bg);
  backdrop-filter: blur(22px) saturate(170%);
  -webkit-backdrop-filter: blur(22px) saturate(170%);
  box-shadow: var(--shadow), inset 0 1px 0 var(--glass-highlight);
}
.filter-panel .category-chips { margin: 12px 0 2px; }
.result-summary { display: inline-flex; align-items: baseline; gap: 6px; white-space: nowrap; }
.result-summary small { color: var(--text-muted); font-size: 10px; }
.toolbar-controls { display: flex; align-items: center; justify-content: flex-end; gap: 8px; flex-wrap: wrap; }
.select-control {
  height: 36px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 0 9px;
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  color: var(--text-muted);
  font-size: 11px;
}
.select-control select {
  max-width: 132px;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--text-primary);
  font: inherit;
  cursor: pointer;
}
.view-toggle {
  display: inline-flex;
  padding: 3px;
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-sm);
  background: var(--surface);
}
.view-toggle button {
  min-height: 28px;
  padding: 0 10px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--text-muted);
  font: inherit;
  font-size: 11px;
  cursor: pointer;
}
.view-toggle button.active { background: var(--accent-dim); color: var(--accent-strong); font-weight: 650; }
.resource-badges { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 2px; }
.resource-badges i {
  padding: 2px 7px;
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-full);
  background: var(--surface);
  color: var(--text-muted);
  font-size: 9px;
  font-style: normal;
}
.resource-list.grid-list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}
.resource-list.grid-list .resource-row {
  min-height: 190px;
  align-items: flex-start;
  padding: 18px;
}
.resource-list.grid-list .resource-row:hover { transform: translateY(-3px); }
.resource-list.grid-list .resource-main small {
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}
.load-more { display: flex; justify-content: center; padding: 26px 0 8px; }
.load-more button {
  min-height: 42px;
  padding: 0 18px;
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-full);
  background: var(--glass-bg);
  color: var(--accent-strong);
  font: inherit;
  font-size: 12px;
  font-weight: 650;
  cursor: pointer;
  transition: all .22s var(--ease-standard);
}
.load-more button span { margin-left: 6px; color: var(--text-muted); font-weight: 500; }
.load-more button:hover { border-color: var(--accent); background: var(--accent-dim); transform: translateY(-2px); }

.resource-list { display: flex; flex-direction: column; gap: 8px; }
.resource-row {
  display: flex; align-items: center; min-height: 100px; gap: 18px; padding: 16px;
  text-decoration: none; color: inherit;
  transition: all .3s var(--ease-spring);
  border: 1px solid transparent; border-radius: var(--radius);
  animation: fadeInUp .5s var(--ease-spring) both;
}
.resource-row:hover {
  background: var(--glass-bg); border-color: var(--glass-border);
  backdrop-filter: blur(12px); transform: translateX(4px);
  box-shadow: var(--shadow), inset 0 1px 0 var(--glass-highlight);
}
.resource-mark {
  display: grid; place-items: center; width: 40px; height: 40px; flex: none;
  border: 1px solid var(--glass-border); border-radius: var(--radius-sm);
  background: var(--accent-dim); color: var(--accent-strong); font-size: 16px; font-weight: 600;
}
.resource-main { min-width: 0; display: flex; flex-direction: column; align-items: flex-start; gap: 5px; flex: 1; }
.resource-type { color: var(--accent-strong); font: 9px var(--font-mono); text-transform: uppercase; letter-spacing: .5px; }
.resource-main b { font-size: 14px; font-weight: 630; }
.resource-main small { color: var(--text-muted); font-size: 11px; line-height: 1.6; }
.resource-meta { margin-top: 4px; color: var(--text-muted); font: 9px var(--font-mono); }
.resource-arrow { align-self: flex-start; padding-top: 8px; color: var(--text-muted); font-size: 15px; transition: transform .2s var(--ease-spring); }
.resource-row:hover .resource-arrow { color: var(--accent-strong); transform: translateX(4px); }
.index-empty { padding: 48px 20px; text-align: center; color: var(--text-muted); font-size: 13px; display: flex; flex-direction: column; align-items: center; gap: 12px; }
.empty-icon { font-size: 32px; }
.index-empty h3 { font-size: 14px; font-weight: 500; color: var(--text-secondary); }

.tool-list .resource-row { min-height: 96px; }
.planned-label {
  align-self: flex-start; margin-top: 8px; padding: 5px 10px;
  border: 1px solid var(--glass-border); border-radius: var(--radius-full);
  color: var(--text-muted); font-size: 9px; white-space: nowrap; background: var(--surface);
}
.tools-note { margin-top: 28px; padding: 20px; border-top: 1px solid var(--glass-border); }
.tools-note > span { color: var(--text-primary); font-size: 12px; font-weight: 650; }
.tools-note p { margin-top: 8px; color: var(--text-muted); font-size: 11px; line-height: 1.7; }
.tools-note a { display: inline-block; margin-top: 12px; color: var(--accent-strong); font-size: 11px; text-decoration: none; transition: color .2s; }
.tools-note a:hover { color: var(--accent-hover); }
.tools-note b { margin-left: 6px; }

@media (max-width: 900px) {
  .resource-list.grid-list { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .index-toolbar { align-items: flex-start; flex-direction: column; padding: 10px 0; }
  .toolbar-controls { justify-content: flex-start; width: 100%; }
  .index-search { flex: 1 1 220px; width: auto; }
}
@media (max-width: 700px) {
  .content-width { width: calc(100% - 36px); }
  .filter-panel { top: 56px; margin-inline: -8px; padding-inline: 8px; }
  .resource-list.grid-list { grid-template-columns: 1fr; }
  .select-control { flex: 1 1 140px; justify-content: space-between; }
  .view-toggle { flex: none; }
  .index-page { padding-top: 20px; }
  .index-header { align-items: flex-start; margin-top: 32px; padding-bottom: 18px; }
  .index-header h1 { font-size: 28px; }
  .index-header p { max-width: 100%; font-size: 12px; }
  .index-count { display: none; }
  .index-toolbar { min-height: 58px; }
  .index-search { width: min(200px, 60%); }
  .resource-row { min-height: 96px; gap: 12px; padding: 14px 12px; }
  .resource-mark { width: 34px; height: 34px; }
  .resource-main b { font-size: 13px; }
  .resource-main small { font-size: 10px; }
  .planned-label { font-size: 8px; }
  .resource-arrow { font-size: 13px; }
}
@media (max-width: 380px) {
  .content-width { width: calc(100% - 30px); }
  .index-search { width: 60%; }
  .index-toolbar { font-size: 10px; }
  .resource-row { gap: 8px; }
  .resource-mark { width: 30px; height: 30px; }
}
</style>
