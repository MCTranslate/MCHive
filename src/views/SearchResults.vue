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
/* Material Design 3 / Material You — SearchResults. Tokens & primitives (.btn/.category-chip/.eyebrow/.empty-state) come from main.css. */
.search-page { width: min(var(--page-width), calc(100% - 2 * var(--gutter))); margin: auto; padding: var(--page-top) 0 var(--page-bottom); color: var(--md-on-surface); }
.breadcrumb { display: flex; align-items: center; gap: 4px; color: var(--md-on-surface-variant); font-size: 13px; }
.breadcrumb a { color: var(--md-on-surface-variant); text-decoration: none; }
.breadcrumb a:hover { color: var(--md-primary); }

/* Headline page header */
.search-header { padding: 32px 0 24px; }
.search-header h1 {
  margin: 12px 0 0; color: var(--md-on-surface);
  font-size: clamp(30px, 4vw, 36px); line-height: 1.22; font-weight: 600; letter-spacing: 0;
}
.search-header p {
  display: flex; align-items: center; gap: 8px;
  max-width: 600px; margin: 12px 0 0;
  color: var(--md-on-surface-variant); font-size: 15px; line-height: 1.75; overflow-wrap: anywhere;
}
.search-header p b { color: var(--md-primary); font-weight: 700; }

/* Type filter chips are the global primitive; layout only */
.type-filters { display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0 4px; }

/* Elevated result cards */
.results-list { display: flex; flex-direction: column; gap: 12px; margin-top: 16px; }
.result-row {
  display: flex; align-items: center; min-height: 104px; gap: 20px; padding: 20px 24px;
  background: var(--md-surface-container-lowest);
  border-radius: var(--md-shape-lg); box-shadow: var(--md-elevation-1);
  color: inherit; text-decoration: none;
  transition: box-shadow .25s var(--md-motion-emphasized, ease), transform .25s var(--md-motion-emphasized, ease);
  animation: fadeInUp .45s var(--md-motion-emphasized, ease) both;
}
.result-row:hover { transform: translateY(-2px); box-shadow: var(--md-elevation-2); }
.result-row:focus-visible { outline: 2px solid var(--md-primary); outline-offset: 2px; }
.result-tile {
  display: grid; place-items: center; flex: none;
  width: 52px; height: 52px; border-radius: var(--md-shape-md);
}
.result-tile.is-guide { background: var(--md-tertiary-container); color: var(--md-on-tertiary-container); }
.result-copy { min-width: 0; flex: 1; display: flex; flex-direction: column; align-items: flex-start; gap: 4px; }
.result-type { display: inline-flex; align-items: center; gap: 6px; flex-wrap: wrap; color: var(--md-primary); font-size: 12px; font-weight: 700; letter-spacing: .08em; }
.result-copy b { font-size: 16px; font-weight: 600; line-height: 1.5; overflow-wrap: anywhere; }
.result-copy small { color: var(--md-on-surface-variant); font-size: 13px; line-height: 1.65; }
/* Paid disclosure stays loud: error fill */
.result-pricing {
  font-style: normal; padding: 3px 10px; border-radius: var(--md-shape-sm);
  background: var(--md-error); color: var(--md-on-error, #fff);
  font-size: 12px; font-weight: 700; letter-spacing: 0;
}
.result-arrow {
  align-self: center; display: grid; place-items: center; flex: none;
  width: 40px; height: 40px; border-radius: var(--md-shape-full);
  color: var(--md-on-surface-variant);
  transition: background-color .2s var(--md-motion-emphasized, ease), color .2s var(--md-motion-emphasized, ease);
}
.result-row:hover .result-arrow { background: color-mix(in srgb, var(--md-primary) 10%, transparent); color: var(--md-primary); }

/* Empty state: tonal container */
.search-empty {
  margin-top: 24px; padding: 56px 24px;
  background: var(--md-surface-container-low);
  border-radius: var(--md-shape-xl);
}
.search-empty .icon { background: var(--md-primary-container); color: var(--md-on-primary-container); }
.search-empty .empty-kicker { margin-top: 8px; }
.search-empty h2 { margin: 12px 0 0; font-size: 24px; line-height: 1.33; font-weight: 600; color: var(--md-on-surface); }
.search-empty p { max-width: 460px; margin: 12px 0 0; color: var(--md-on-surface-variant); font-size: 14px; line-height: 1.75; }
.search-empty .btn { margin-top: 24px; }

@media (max-width: 700px) {
  .search-page { width: calc(100% - 2 * var(--gutter-mobile)); padding-top: 24px; }
  .search-header { padding: 24px 0 16px; }
  .result-row { min-height: 96px; gap: 16px; padding: 16px; }
  .result-tile { width: 48px; height: 48px; }
  .result-arrow { display: none; }
  .search-empty { padding: 40px 20px; border-radius: var(--md-shape-lg); }
}
@media (prefers-reduced-motion: reduce) {
  .result-row { animation: none; transition: none; }
  .result-row:hover { transform: none; }
  .result-arrow { transition: none; }
}
</style>
