<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { searchContent } from '../data/content.js'
import AppIcon from '../components/AppIcon.vue'
import { categoryIcon, guideIcon, tileStyle, pricingLabel } from '../composables/icons.js'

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
        <AppIcon :name="typeIcon(type)" :size="13" />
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
          <span class="result-type"><AppIcon :name="typeIcon(item.type)" :size="11" />{{ item.type }}<template v-if="item.category"> · {{ item.category }}</template><em v-if="item.pricing && item.pricing !== 'free'" class="result-pricing">{{ pricingLabel(item.pricing) }}</em></span>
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
.search-page { width: min(var(--page-width), calc(100% - 2 * var(--gutter))); margin: auto; padding: var(--page-top) 0 var(--page-bottom); }
.breadcrumb { display: flex; align-items: center; gap: 6px; color: var(--text-muted); font-size: 12.5px; }
.breadcrumb a { color: var(--text-muted); text-decoration: none; }
.breadcrumb a:hover { color: var(--accent-strong); }

/* 轻量页头，与索引页同一规格 */
.search-header { padding: 32px 0 30px; border-bottom: 1px solid var(--border); }
.search-header h1 {
  margin: 14px 0 0; font-family: var(--font-display);
  font-size: clamp(32px, 4.4vw, 44px); line-height: 1.18; font-weight: 600; letter-spacing: .01em;
}
.search-header p {
  display: flex; align-items: center; gap: 8px;
  max-width: 600px; margin: 14px 0 0;
  color: var(--text-muted); font-size: 14.5px; line-height: 1.9; overflow-wrap: anywhere;
}
.search-header p b { color: var(--accent-strong); font-weight: 700; }

.type-filters { display: flex; flex-wrap: wrap; gap: 7px; margin: 24px 0 4px; }
.type-filters .category-chip { min-height: 32px; padding: 0 14px; font-size: 12px; font-weight: 550; color: var(--text-secondary); }
.type-filters .category-chip svg { opacity: .6; }
.type-filters .category-chip.active svg { opacity: .9; }
.type-filters .chip-count { opacity: .55; font-weight: 600; }

/* 结果卡片与索引页统一规格 */
.results-list { display: flex; flex-direction: column; gap: 12px; margin-top: 18px; }
.result-row {
  display: flex; align-items: center; min-height: 104px; gap: 20px; padding: 22px 24px;
  border: 1px solid var(--border); border-radius: 18px;
  background: var(--bg-card); color: inherit; text-decoration: none;
  backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
  transition: transform .2s var(--ease-standard), box-shadow .2s var(--ease-standard), border-color .2s;
  animation: fadeInUp .5s var(--ease-spring) both;
}
.result-row:hover { border-color: var(--border-strong); transform: translateY(-2px); box-shadow: var(--shadow-lg); }
.result-tile {
  display: grid; place-items: center; flex: none;
  width: 52px; height: 52px; border-radius: 16px;
}
.result-tile.is-guide { background: linear-gradient(145deg, var(--accent-2-dim), var(--accent-dim)); color: var(--accent-2); }
.result-copy { min-width: 0; flex: 1; display: flex; flex-direction: column; align-items: flex-start; gap: 4px; }
.result-type { display: inline-flex; align-items: center; gap: 5px; color: var(--text-muted); font-size: 11px; font-weight: 650; letter-spacing: .14em; }
.result-type svg { opacity: .6; }
.result-copy b { font-size: 16px; font-weight: 650; line-height: 1.45; overflow-wrap: anywhere; }
.result-copy small { color: var(--text-muted); font-size: 13px; line-height: 1.75; }
.result-arrow {
  align-self: center; display: grid; place-items: center; flex: none;
  width: 34px; height: 34px; border-radius: 50%;
  color: var(--text-muted); transition: all .18s var(--ease-standard);
}
.result-row:hover .result-arrow { background: var(--accent-dim); color: var(--accent-strong); }

.search-empty { margin-top: 28px; padding: 60px 24px; }
.search-empty .empty-kicker { margin-top: 6px; }
.search-empty h2 { margin: 10px 0 0; font-family: var(--font-display); font-size: 24px; font-weight: 600; color: var(--text-primary); }
.search-empty p { max-width: 460px; margin: 10px 0 0; color: var(--text-muted); font-size: 13.5px; line-height: 1.85; }
.search-empty .btn { margin-top: 24px; }

@media (max-width: 700px) {
  .search-page { width: calc(100% - 2 * var(--gutter-mobile)); padding-top: 24px; }
  .search-header { padding: 22px 0; }
  .result-row { min-height: 96px; gap: 14px; padding: 18px; border-radius: 16px; }
  .result-tile { width: 46px; height: 46px; border-radius: 14px; }
  .result-arrow { display: none; }
}
</style>

<style scoped>
.result-pricing{font-style:normal;background:var(--pricing-paid-bg);color:#fff;border-radius:999px;padding:1px 8px;font-size:11px;font-weight:800;letter-spacing:0}
</style>
