<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { searchContent } from '../data/content.js'
import AppIcon from '../components/AppIcon.vue'
import { categoryIcon, guideIcon, tileStyle } from '../composables/icons.js'

const route = useRoute()
const query = computed(() => String(route.query.q || '').trim())
const allResults = computed(() => searchContent(query.value))
const activeType = ref('全部')
const resultTypes = computed(() => ['全部', ...new Set(allResults.value.map(item => item.type))])
const results = computed(() => activeType.value === '全部'
  ? allResults.value
  : allResults.value.filter(item => item.type === activeType.value))

function typeIcon(type) {
  if (type === '插件') return 'puzzle'
  if (type === '教程') return 'book-open'
  return 'layers'
}

function itemIcon(item) {
  return item.type === '插件' ? categoryIcon(item.category) : guideIcon(item.id)
}

function typeCount(type) {
  return type === '全部' ? allResults.value.length : allResults.value.filter(item => item.type === type).length
}
</script>
<template>
  <div class="search-page">
    <nav class="breadcrumb" aria-label="面包屑">
      <RouterLink to="/">首页</RouterLink>
      <AppIcon name="chevron-right" :size="12" />
      <span aria-current="page">搜索</span>
    </nav>

    <header class="search-header">
      <div class="header-copy">
        <span class="eyebrow">SEARCH THE KNOWLEDGE BASE</span>
        <h1>搜索结果</h1>
        <p v-if="query">
          <AppIcon name="search" :size="14" />
          <span>“{{ query }}” 找到 <b>{{ allResults.length }}</b> 条相关内容</span>
        </p>
        <p v-else>输入教程名称、插件或遇到的问题。</p>
      </div>
      <span class="header-hive" aria-hidden="true"><AppIcon name="hive" :size="140" :stroke-width="0.7" /></span>
    </header>

    <div v-if="allResults.length" class="type-filters" aria-label="按内容类型筛选">
      <button
        v-for="type in resultTypes"
        :key="type"
        type="button"
        class="category-chip"
        :class="{ active: activeType === type }"
        :aria-pressed="activeType === type"
        @click="activeType = type"
      >
        <AppIcon :name="typeIcon(type)" :size="14" />
        {{ type }}<span class="chip-count">{{ typeCount(type) }}</span>
      </button>
    </div>

    <div v-if="results.length" class="results-list">
      <RouterLink
        v-for="(item, index) in results"
        :key="item.type + item.id"
        :to="item.to"
        class="result-row"
        :style="{ animationDelay: Math.min(index, 12) * 35 + 'ms' }"
      >
        <span
          class="result-tile"
          :class="{ 'is-guide': item.type !== '插件' }"
          :style="item.type === '插件' ? tileStyle(item.category, item.id) : undefined"
          aria-hidden="true"
        >
          <AppIcon :name="itemIcon(item)" :size="22" />
        </span>
        <span class="result-copy">
          <span class="result-type"><AppIcon :name="typeIcon(item.type)" :size="11" />{{ item.type }}<template v-if="item.category"> · {{ item.category }}</template></span>
          <b>{{ item.name }}</b>
          <small>{{ item.description }}</small>
        </span>
        <span class="result-arrow" aria-hidden="true"><AppIcon name="arrow-up-right" :size="16" /></span>
      </RouterLink>
    </div>

    <div v-else class="empty-state search-empty">
      <span class="icon"><AppIcon name="search" :size="26" /></span>
      <span class="eyebrow empty-kicker">{{ query ? 'NO RESULTS' : 'SEARCH MCHIVE' }}</span>
      <h2>{{ query ? '暂时没有找到匹配内容。' : '这里可以找到什么？' }}</h2>
      <p>{{ query ? '可以尝试缩短关键词，或使用插件名、配置项和问题中的核心词语。' : '教程、插件资料、配置说明和常见问题都可以从顶部搜索。' }}</p>
      <RouterLink to="/tutorials" class="btn btn-primary">浏览全部教程 <AppIcon name="arrow-right" :size="15" /></RouterLink>
    </div>
  </div>
</template>

<style scoped>
.search-page { width: min(var(--page-width), calc(100% - 48px)); margin: auto; padding: 28px 0 56px; }
.breadcrumb { display: flex; align-items: center; gap: 6px; color: var(--text-muted); font-size: 12px; font-weight: 600; }
.breadcrumb a { color: var(--text-muted); text-decoration: none; }
.breadcrumb a:hover { color: var(--accent-strong); }

.search-header {
  position: relative; overflow: hidden;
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
.header-copy { position: relative; z-index: 1; }
.search-header .eyebrow { color: #fbbf24; }
.search-header h1 { margin: 12px 0 0; font-size: clamp(30px, 4vw, 42px); line-height: 1.15; font-weight: 800; }
.search-header p { display: flex; align-items: center; gap: 8px; margin: 12px 0 0; color: rgba(250,246,236,.8); font-size: 14px; overflow-wrap: anywhere; }
.search-header p b { color: #fbbf24; font-family: var(--font-mono); }
.header-hive { position: absolute; right: -30px; top: -42px; color: rgba(251,191,36,.16); pointer-events: none; }

.type-filters { display: flex; flex-wrap: wrap; gap: 8px; margin: 22px 0 4px; }

.results-list { display: flex; flex-direction: column; gap: 10px; margin-top: 14px; }
.result-row {
  display: flex; align-items: center; min-height: 96px; gap: 18px; padding: 18px;
  border: 1.5px solid var(--border); border-radius: var(--radius);
  background: var(--bg-card); color: inherit; text-decoration: none;
  transition: transform .18s var(--ease-standard), box-shadow .18s var(--ease-standard), border-color .18s;
  animation: fadeInUp .5s var(--ease-spring) both;
}
.result-row:hover { border-color: var(--text-primary); transform: translate(-2px,-2px); box-shadow: 4px 4px 0 var(--accent); }
.result-tile {
  display: grid; place-items: center; flex: none;
  width: 52px; height: 52px; border-radius: 14px;
  border: 1.5px solid rgba(28,25,23,.16);
}
.result-tile.is-guide { background: var(--accent-2-dim); color: var(--accent-2); border-color: var(--border); }
.result-copy { min-width: 0; flex: 1; display: flex; flex-direction: column; align-items: flex-start; gap: 4px; }
.result-type { display: inline-flex; align-items: center; gap: 5px; color: var(--accent-strong); font: 700 10px var(--font-mono); letter-spacing: .12em; }
.result-copy b { font-size: 15.5px; font-weight: 750; line-height: 1.4; overflow-wrap: anywhere; }
.result-copy small { color: var(--text-muted); font-size: 12.5px; line-height: 1.65; }
.result-arrow {
  align-self: flex-start; display: grid; place-items: center; flex: none;
  width: 32px; height: 32px; border: 1.5px solid var(--border); border-radius: 9px;
  color: var(--text-muted); transition: all .18s var(--ease-standard);
}
.result-row:hover .result-arrow { border-color: var(--text-primary); background: var(--accent); color: var(--button-text); }

.search-empty { margin-top: 22px; padding: 56px 24px; }
.search-empty .empty-kicker { margin-top: 4px; }
.search-empty h2 { margin: 8px 0 0; font-size: 21px; font-weight: 750; color: var(--text-primary); }
.search-empty p { max-width: 460px; margin: 8px 0 0; color: var(--text-muted); font-size: 13px; line-height: 1.75; }
.search-empty .btn { margin-top: 20px; }

@media (max-width: 700px) {
  .search-page { width: calc(100% - 32px); padding-top: 20px; }
  .search-header { padding: 26px 22px 24px; }
  .result-row { min-height: 88px; gap: 13px; padding: 15px 14px; }
  .result-tile { width: 45px; height: 45px; border-radius: 12px; }
  .result-arrow { display: none; }
}
</style>
