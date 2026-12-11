<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import pluginIndex from '../../data/plugins.json'
import guideIndex from '../../data/guides.json'
import AppIcon from '../components/AppIcon.vue'
import { categoryIcon, guideIcon, tileStyle } from '../composables/icons.js'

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


function itemTileIcon(item) {
  if (props.kind === 'plugins') return categoryIcon(item.category)
  if (props.kind === 'guides' || props.kind === 'tutorials') return guideIcon(item.id)
  return item.icon || 'wrench'
}

function badgeIcon(badge) {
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
        <span class="count-hex hex-clip"><AppIcon :name="kind === 'plugins' ? 'puzzle' : 'book-open'" :size="22" /></span>
        <span class="count-text">
          <strong>{{ filteredItems.length.toString().padStart(2, '0') }}</strong>
          <small>{{ kind === 'plugins' ? 'PLUGIN GUIDES' : 'LEARNING RESOURCES' }}</small>
        </span>
      </div>
      <span class="header-hive" aria-hidden="true"><AppIcon name="hive" :size="150" :stroke-width="0.7" /></span>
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
          <AppIcon :name="cat === 'all' ? 'layers' : categoryIcon(cat)" :size="14" />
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
            <i v-for="badge in item.badges" :key="badge"><AppIcon :name="badgeIcon(badge)" :size="11" />{{ badge }}</i>
          </span>
        </span>
        <span v-if="isTools" class="planned-label"><AppIcon name="clock" :size="12" />{{ item.state }}</span>
        <span v-else class="resource-arrow" aria-hidden="true"><AppIcon name="arrow-up-right" :size="16" /></span>
      </component>

      <div v-if="!filteredItems.length" class="empty-state index-empty">
        <span class="icon"><AppIcon name="search" :size="26" /></span>
        <h3>{{ config.emptyText }}</h3>
        <button v-if="activeCategory !== 'all' || material !== 'all' || query" class="btn btn-secondary" @click="clearFilters">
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
.index-page { width: min(var(--page-width), calc(100% - 48px)); margin: auto; padding: 28px 0 56px; }
.breadcrumb { display: flex; align-items: center; gap: 6px; color: var(--text-muted); font-size: 12px; font-weight: 600; }
.breadcrumb a { color: var(--text-muted); text-decoration: none; }
.breadcrumb a:hover { color: var(--accent-strong); }

/* 页头：深墨面板 + 方块网格 + 蜂巢水印 */
.index-header {
  position: relative; overflow: hidden;
  display: flex; justify-content: space-between; align-items: flex-end; gap: 24px;
  margin-top: 18px; padding: 34px 36px 30px;
  border: 1.5px solid var(--text-primary); border-radius: var(--radius-lg);
  background:
    linear-gradient(var(--hero-grid) 1px, transparent 1px),
    linear-gradient(90deg, var(--hero-grid) 1px, transparent 1px),
    var(--hero-bg);
  background-size: 26px 26px, 26px 26px, auto;
  color: var(--hero-text);
  box-shadow: var(--shadow-hard);
}
.header-copy { position: relative; z-index: 1; min-width: 0; }
.index-header .eyebrow { color: #fbbf24; }
.index-header h1 { margin: 12px 0 0; font-size: clamp(30px, 4vw, 42px); line-height: 1.15; font-weight: 800; letter-spacing: -.01em; }
.index-header p { max-width: 620px; margin: 12px 0 0; color: rgba(250,246,236,.78); font-size: 14px; line-height: 1.8; }
.header-hive { position: absolute; right: -34px; top: -44px; color: rgba(251,191,36,.16); pointer-events: none; }
.index-count { position: relative; z-index: 1; display: flex; align-items: center; gap: 14px; flex: none; }
.count-hex { display: grid; place-items: center; width: 56px; height: 62px; background: var(--accent); color: var(--button-text); }
.count-text { display: flex; flex-direction: column; }
.count-text strong { font: 800 34px/1 var(--font-mono); color: #fbbf24; }
.count-text small { margin-top: 5px; font: 700 9px var(--font-mono); letter-spacing: .16em; color: rgba(250,246,236,.65); }

/* 吸顶筛选栏 */
.filter-panel {
  position: sticky; top: 70px; z-index: 20;
  margin: 20px 0 16px; padding: 6px 16px 12px;
  border: 1.5px solid var(--border-strong); border-radius: var(--radius-lg);
  background: var(--glass-bg);
  backdrop-filter: blur(var(--blur-amount)) saturate(150%);
  -webkit-backdrop-filter: blur(var(--blur-amount)) saturate(150%);
  box-shadow: 3px 3px 0 var(--border);
}
.filter-panel .category-chips { margin: 12px 0 4px; }
.index-toolbar {
  min-height: 54px; display: flex; align-items: center; justify-content: space-between;
  gap: 14px; color: var(--text-secondary); font-size: 12.5px; font-weight: 600;
}
.result-summary { display: inline-flex; align-items: center; gap: 7px; white-space: nowrap; color: var(--text-muted); }
.result-summary b { color: var(--accent-strong); font: 800 14px var(--font-mono); }
.result-summary small { color: var(--text-muted); font-size: 11px; font-weight: 500; }
.toolbar-controls { display: flex; align-items: center; justify-content: flex-end; gap: 8px; flex-wrap: wrap; }
.select-control {
  height: 38px; display: inline-flex; align-items: center; gap: 7px; padding: 0 10px;
  border: 1.5px solid var(--border-strong); border-radius: 10px;
  background: var(--bg-card); color: var(--text-muted); font-size: 12px;
}
.select-control select { max-width: 132px; border: 0; outline: 0; background: transparent; color: var(--text-primary); font: inherit; font-weight: 600; cursor: pointer; }
.view-toggle { display: inline-flex; gap: 3px; padding: 3px; border: 1.5px solid var(--border-strong); border-radius: 10px; background: var(--bg-tertiary); }
.view-toggle button {
  display: inline-flex; align-items: center; gap: 6px; min-height: 30px; padding: 0 11px;
  border: 1.5px solid transparent; border-radius: 7px; background: transparent;
  color: var(--text-muted); font: inherit; font-size: 12px; font-weight: 600; cursor: pointer;
  transition: all .16s var(--ease-standard);
}
.view-toggle button.active { border-color: var(--text-primary); background: var(--bg-card); color: var(--accent-strong); box-shadow: 2px 2px 0 var(--border-strong); }
.index-search {
  width: min(300px, 55%); height: 38px; display: flex; align-items: center; gap: 9px; padding: 0 12px;
  border: 1.5px solid var(--border-strong); border-radius: 10px;
  background: var(--bg-card); color: var(--text-muted);
  transition: border-color .18s, box-shadow .18s;
}
.index-search:focus-within { border-color: var(--text-primary); box-shadow: 3px 3px 0 var(--accent-dim); color: var(--accent-strong); }
.index-search input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; color: var(--text-primary); font: inherit; font-size: 13px; }
.index-search button { display: grid; place-items: center; width: 24px; height: 24px; border: 0; border-radius: 6px; background: transparent; color: var(--text-muted); cursor: pointer; }
.index-search button:hover { background: var(--accent-dim); color: var(--accent-strong); }

/* 卡片 / 行 */
.resource-list { display: flex; flex-direction: column; gap: 10px; }
.resource-row {
  display: flex; align-items: center; min-height: 104px; gap: 18px; padding: 18px;
  border: 1.5px solid var(--border); border-radius: var(--radius);
  background: var(--bg-card); color: inherit; text-decoration: none;
  transition: transform .18s var(--ease-standard), box-shadow .18s var(--ease-standard), border-color .18s;
  animation: fadeInUp .5s var(--ease-spring) both;
}
.resource-row:hover { border-color: var(--text-primary); transform: translate(-2px,-2px); box-shadow: 4px 4px 0 var(--accent); }
.resource-tile {
  position: relative; display: grid; place-items: center; flex: none;
  width: 54px; height: 54px; border-radius: 14px;
  border: 1.5px solid rgba(28,25,23,.16);
}
.resource-tile.is-guide { background: var(--accent-2-dim); color: var(--accent-2); border-color: var(--border); }
.tile-initial {
  position: absolute; right: -6px; bottom: -6px;
  display: grid; place-items: center; min-width: 20px; height: 20px; padding: 0 4px;
  border: 1.5px solid var(--bg-card); border-radius: 7px;
  background: var(--text-primary); color: var(--bg-primary);
  font: 800 10px var(--font-mono); font-style: normal;
}
.resource-main { min-width: 0; flex: 1; display: flex; flex-direction: column; align-items: flex-start; gap: 4px; }
.resource-type { color: var(--accent-strong); font: 700 10px var(--font-mono); letter-spacing: .12em; text-transform: uppercase; }
.resource-main b { font-size: 15.5px; font-weight: 750; line-height: 1.4; overflow-wrap: anywhere; }
.resource-main small { color: var(--text-muted); font-size: 12.5px; line-height: 1.65; }
.resource-meta { margin-top: 3px; color: var(--text-muted); font: 11px var(--font-mono); overflow-wrap: anywhere; }
.resource-badges { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 5px; }
.resource-badges i {
  display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px;
  border: 1px solid var(--border-strong); border-radius: var(--radius-full);
  background: var(--accent-dim); color: var(--accent-strong);
  font-size: 10.5px; font-style: normal; font-weight: 700;
}
.resource-arrow {
  align-self: flex-start; display: grid; place-items: center; flex: none;
  width: 32px; height: 32px; border: 1.5px solid var(--border); border-radius: 9px;
  color: var(--text-muted); transition: all .18s var(--ease-standard);
}
.resource-row:hover .resource-arrow { border-color: var(--text-primary); background: var(--accent); color: var(--button-text); }
.planned-label {
  align-self: flex-start; display: inline-flex; align-items: center; gap: 6px; flex: none;
  padding: 5px 11px; border: 1.5px dashed var(--border-strong); border-radius: var(--radius-full);
  background: var(--bg-tertiary); color: var(--text-muted); font-size: 11px; font-weight: 650; white-space: nowrap;
}

.resource-list.grid-list { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
.resource-list.grid-list .resource-row { min-height: 196px; align-items: flex-start; padding: 20px; }
.resource-list.grid-list .resource-main small {
  display: -webkit-box; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 3;
}

.index-empty h3 { margin: 0; max-width: 520px; font-size: 14.5px; font-weight: 600; color: var(--text-secondary); line-height: 1.7; }
.index-empty .btn { margin-top: 12px; }

.load-more { display: flex; justify-content: center; padding: 28px 0 6px; }
.load-more button {
  display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 20px;
  border: 1.5px solid var(--text-primary); border-radius: 10px;
  background: var(--bg-card); color: var(--text-primary);
  font: inherit; font-size: 13px; font-weight: 700; cursor: pointer;
  box-shadow: 3px 3px 0 var(--border-strong);
  transition: all .16s var(--ease-standard);
}
.load-more button span { color: var(--text-muted); font-weight: 500; font-size: 12px; }
.load-more button:hover { transform: translate(-1px,-1px); box-shadow: 4px 4px 0 var(--accent); color: var(--accent-strong); }
.load-more button:active { transform: translate(2px,2px); box-shadow: 1px 1px 0 var(--border-strong); }

.tools-note {
  display: flex; gap: 16px; margin-top: 28px; padding: 22px;
  border: 1.5px solid var(--border-strong); border-radius: var(--radius);
  background: var(--bg-card); box-shadow: 3px 3px 0 var(--border);
}
.tools-note b { font-size: 14px; }
.tools-note p { margin: 6px 0 0; color: var(--text-muted); font-size: 12.5px; line-height: 1.75; }
.tools-note a { display: inline-flex; align-items: center; gap: 6px; margin-top: 10px; color: var(--accent-strong); font-size: 12.5px; font-weight: 700; text-decoration: none; }
.tools-note a:hover { color: var(--accent-hover); }

@media (max-width: 980px) {
  .resource-list.grid-list { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .index-toolbar { align-items: flex-start; flex-direction: column; padding: 10px 0 4px; }
  .toolbar-controls { justify-content: flex-start; width: 100%; }
  .index-search { flex: 1 1 220px; width: auto; }
}
@media (max-width: 700px) {
  .index-page { width: calc(100% - 32px); padding-top: 20px; }
  .index-header { padding: 26px 22px 24px; }
  .index-count { display: none; }
  .filter-panel { top: 60px; padding-inline: 10px; }
  .resource-list.grid-list { grid-template-columns: 1fr; }
  .select-control { flex: 1 1 150px; }
  .select-control select { flex: 1; max-width: none; }
  .resource-row { min-height: 96px; gap: 13px; padding: 15px 14px; }
  .resource-tile { width: 46px; height: 46px; border-radius: 12px; }
  .resource-arrow { display: none; }
  .planned-label { font-size: 10px; padding: 4px 8px; }
}
</style>
