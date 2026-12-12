<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import pluginIndex from '../../data/plugins.json'
import guideIndex from '../../data/guides.json'
import AppIcon from '../components/AppIcon.vue'
import { categoryIcon, guideIcon, tileStyle, pricingLabel } from '../composables/icons.js'
import { cores } from '../data/cores.js'

const router = useRouter()
const search = ref('')
const totalDownloads = computed(() => pluginIndex.reduce((sum, plugin) => sum + (plugin.downloads || []).length, 0))

const audiences = [
  { title: '我还没有服务器', detail: '从第一次启动开始', to: '/guides', icon: 'rocket' },
  { title: '我已经有服务器', detail: '插件、权限与日常维护', to: '/tutorials', icon: 'book-open' },
  { title: '服务器遇到了问题', detail: '日志、网络与性能排查', to: '/guide/faq', icon: 'life-ring' },
  { title: '需要插件资料', detail: '安装、配置与中文语言文件', to: '/plugins', icon: 'puzzle' }
]

const launchSteps = [
  { number: '01', title: '准备环境', detail: 'Java 与系统要求', guide: 'quick-start' },
  { number: '02', title: '让外网连上', detail: '端口 · 防火墙 · 内网穿透', guide: 'port-forwarding' },
  { number: '03', title: '选择服务端', detail: 'Paper · Purpur · Folia', guide: 'choose-core' },
  { number: '04', title: '安装插件', detail: '权限 · 经济 · 保护 · 商店', guide: 'plugin-combos' },
  { number: '05', title: '汉化与本地化', detail: '让插件显示中文', guide: 'plugin-localization' },
  { number: '06', title: '权限与经济', detail: '分组 · 前缀 · 余额 · 商店', guide: 'permissions-design' },
  { number: '07', title: '性能与安全', detail: 'JVM · spark · 白名单', guide: 'performance-tuning' },
  { number: '08', title: '运维与排错', detail: '备份 · 日志 · 故障', guide: 'server-maintenance' }
]

const categories = [
  { name: '基础入门', detail: '从第一次启动开始', guide: 'quick-start' },
  { name: '网络与端口', detail: '让外网连上你的服务器', guide: 'port-forwarding' },
  { name: '服务端核心', detail: '核心选型与版本对照', guide: 'choose-core' },
  { name: '插件与组合', detail: '按服务器类型选方案', guide: 'plugin-combos' },
  { name: '汉化与本地化', detail: '每个插件的真实汉化机制', guide: 'plugin-localization' },
  { name: '权限与经济', detail: '分组设计与货币系统', guide: 'permissions-design' },
  { name: '多世界与群组服', detail: '世界管理到跨服架构', guide: 'multi-world-setup' },
  { name: '性能与安全', detail: '调优 · 加固 · 排错', guide: 'performance-tuning' }
]

// 首页只做发现入口：按分类切换并限制首屏数量，完整列表交给插件中心筛选。
const pluginsByCategory = computed(() => {
  const groups = {}
  pluginIndex.forEach(plugin => {
    const category = plugin.category || '其他'
    if (!groups[category]) groups[category] = []
    groups[category].push(plugin)
  })
  return Object.entries(groups)
    .map(([name, items]) => ({
      name,
      items: [...items].sort((a, b) => materialScore(b) - materialScore(a) || a.name.localeCompare(b.name, 'zh-CN')),
      count: items.length
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'))
})

function materialScore(plugin) {
  const sections = plugin.sections || []
  return sections.length * 2 + (plugin.downloads?.length ? 3 : 0)
}

const activePluginCategory = ref('')
const activePluginGroup = computed(() =>
  pluginsByCategory.value.find(group => group.name === activePluginCategory.value) || pluginsByCategory.value[0]
)
const featuredPlugins = computed(() => activePluginGroup.value?.items.slice(0, 8) || [])

function pluginBadges(plugin) {
  const sectionIds = new Set((plugin.sections || []).map(section => section.id))
  return [
    plugin.pricing && plugin.pricing !== 'free' ? pricingLabel(plugin.pricing) : null,
    sectionIds.has('lang') ? 'Lang 汉化' : null,
    sectionIds.has('config') ? 'Config 说明' : null,
    plugin.downloads?.length ? '可下载文件' : null
  ].filter(Boolean)
}

function submitSearch() {
  if (search.value.trim()) router.push({ path: '/search', query: { q: search.value.trim() } })
}
</script>

<template>
  <div class="home-page">
    <!-- ===== Hero ===== -->
    <section class="hero">
      <div class="hero-inner">
        <p class="eyebrow">MCHive · Minecraft 服务器知识库</p>
        <h1>从零开始，<br>学会搭建你的 <em>Minecraft</em> 服务器</h1>
        <p class="hero-description">面向新手服主的中文开服知识库：服务端选择、插件安装、配置、运维与问题排查，一步一步完成自己的服务器。</p>
        <form class="hero-search" role="search" @submit.prevent="submitSearch">
          <AppIcon name="search" :size="19" />
          <input v-model="search" aria-label="搜索教程、插件、配置" placeholder="搜索如何开服、EssentialsX、Java、权限…" />
          <button type="submit">搜索</button>
        </form>
        <div class="hero-actions">
          <RouterLink class="btn btn-primary" to="/guides">开始第一次开服 <AppIcon name="arrow-right" :size="16" /></RouterLink>
          <RouterLink class="btn btn-tonal" to="/plugins">浏览插件资料</RouterLink>
        </div>
        <p class="hero-stats">
          <span><strong>{{ guideIndex.length }}</strong> 篇实用指南</span>
          <span class="dot" aria-hidden="true"></span>
          <span><strong>{{ pluginIndex.length }}</strong> 个插件资料</span>
          <span class="dot" aria-hidden="true"></span>
          <span><strong>{{ cores.length }}</strong> 个服务器核心</span>
          <span class="dot" aria-hidden="true"></span>
          <span><strong>{{ totalDownloads }}</strong> 个可用文件</span>
        </p>
      </div>
    </section>

    <!-- ===== 开服路线（受众入口 + 步骤合并） ===== -->
    <section class="section content-width tonal-panel tonal-low" aria-labelledby="route-heading">
      <div class="section-heading">
        <p class="eyebrow">开服路线</p>
        <h2 id="route-heading">从你的状态，走到服务器上线</h2>
        <p class="section-lead">先选一个入口，或者直接沿着八个步骤往下走。</p>
      </div>
      <div class="audience-grid">
        <RouterLink v-for="item in audiences" :key="item.title" class="audience-item" :to="item.to">
          <span class="icon-tile"><AppIcon :name="item.icon" :size="20" /></span>
          <span class="audience-copy"><b>{{ item.title }}</b><small>{{ item.detail }}</small></span>
          <AppIcon class="audience-arrow" name="arrow-right" :size="17" />
        </RouterLink>
      </div>
      <RouterLink class="audience-item core-entry" to="/cores">
        <span class="icon-tile"><AppIcon name="server" :size="20" /></span>
        <span class="audience-copy"><b>服务器核心选择</b><small>{{ cores.length }} 个核心逐个核对 GitHub：插件端、混合端、模组端、代理与基岩端，三问向导帮你锁定</small></span>
        <AppIcon class="audience-arrow" name="arrow-right" :size="17" />
      </RouterLink>
      <ol class="steps-grid">
        <li v-for="step in launchSteps" :key="step.number">
          <RouterLink class="step-card" :to="`/guide/${step.guide}`">
            <span class="step-top">
              <span class="icon-tile"><AppIcon :name="guideIcon(step.guide)" :size="19" /></span>
              <span class="step-number">{{ step.number }}</span>
            </span>
            <b>{{ step.title }}</b>
            <small>{{ step.detail }}</small>
          </RouterLink>
        </li>
      </ol>
    </section>

    <!-- ===== 知识地图 + 最新内容（整合） ===== -->
    <section class="section content-width tonal-panel tonal-tertiary" aria-labelledby="knowledge-heading">
      <div class="section-heading heading-row">
        <div>
          <p class="eyebrow">知识地图</p>
          <h2 id="knowledge-heading">一座服务器，需要这些知识</h2>
          <p class="section-lead">把分散的配置说明、插件资料和实战经验，整理成能查找、能跟进的体系。</p>
        </div>
        <RouterLink to="/tutorials" class="inline-link">进入教程中心 <AppIcon name="arrow-right" :size="15" /></RouterLink>
      </div>
      <div class="category-grid">
        <RouterLink v-for="item in categories" :key="item.name" class="category-card" :to="`/guide/${item.guide}`">
          <span class="icon-tile"><AppIcon :name="guideIcon(item.guide)" :size="20" /></span>
          <b>{{ item.name }}</b>
          <small>{{ item.detail }}</small>
        </RouterLink>
      </div>
      <div class="latest-block">
        <h3>从这些内容开始读</h3>
        <div class="latest-list">
          <RouterLink v-for="guide in guideIndex.slice(0, 3)" :key="guide.id" class="latest-row" :to="`/guide/${guide.id}`">
            <span class="icon-tile"><AppIcon :name="guideIcon(guide.id)" :size="19" /></span>
            <span class="latest-main"><b>{{ guide.name }}</b><small>{{ guide.description }}</small></span>
            <span class="latest-tags"><i v-for="tag in (guide.tags || []).slice(0, 2)" :key="tag">{{ tag }}</i></span>
            <AppIcon class="row-arrow" name="arrow-up-right" :size="16" />
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- ===== 插件精选 ===== -->
    <section class="section content-width" aria-labelledby="plugins-heading">
      <div class="plugins-panel">
        <div class="section-heading heading-row">
          <div>
            <p class="eyebrow">插件资料</p>
            <h2 id="plugins-heading">插件，装得上也要看得懂</h2>
            <p class="section-lead">安装教程、配置讲解与中文语言文件，让资料真正能落地。</p>
          </div>
          <RouterLink to="/plugins" class="inline-link">浏览插件中心 <AppIcon name="arrow-right" :size="15" /></RouterLink>
        </div>

        <div class="plugin-tabs" role="tablist" aria-label="按分类浏览插件">
          <button
            v-for="group in pluginsByCategory"
            :key="group.name"
            type="button"
            role="tab"
            class="category-chip"
            :class="{ active: activePluginGroup?.name === group.name }"
            :aria-selected="activePluginGroup?.name === group.name"
            @click="activePluginCategory = group.name"
          >
            <AppIcon :name="categoryIcon(group.name)" :size="14" />
            {{ group.name }}<span class="chip-count">{{ group.count }}</span>
          </button>
        </div>

        <div v-if="activePluginGroup">
          <p class="plugin-panel-note">
            {{ activePluginGroup.name }} · 优先展示资料较完整的 {{ featuredPlugins.length }} / {{ activePluginGroup.count }} 个
            <RouterLink :to="{ path: '/plugins', query: { category: activePluginGroup.name } }">查看该分类全部</RouterLink>
          </p>
          <div class="plugin-grid">
            <RouterLink v-for="plugin in featuredPlugins" :key="plugin.id" :to="`/plugin/${plugin.id}`" class="plugin-card">
              <span class="plugin-tile" :style="tileStyle(plugin.category, plugin.id)">
                <AppIcon :name="categoryIcon(plugin.category)" :size="21" />
              </span>
              <span class="plugin-copy">
                <b>{{ plugin.name }}</b>
                <small>{{ plugin.description }}</small>
                <span v-if="pluginBadges(plugin).length" class="plugin-badges">
                  <i v-for="badge in pluginBadges(plugin)" :key="badge" :class="{ 'badge-pricing': badge.includes('付费') || badge.includes('价格') }">{{ badge }}</i>
                </span>
              </span>
            </RouterLink>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== 贡献 ===== -->
    <section class="section content-width contribute-wrap">
      <div class="contribute-panel">
        <p class="eyebrow">社区共建</p>
        <h2>让开服知识，一起变得更好</h2>
        <p>MCHive 是开放的社区项目。分享教程、补充配置说明，或修正文档中的错误，都能帮助下一位服主少走弯路。</p>
        <a class="btn btn-primary" href="https://github.com/MCTranslate/MCHive" target="_blank" rel="noreferrer">
          <AppIcon name="github" :size="17" />参与 MCHive
        </a>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* Material Design 3 / Material You — Home. Tokens & primitives (.btn/.category-chip/.eyebrow/.icon-tile) come from main.css. */
.home-page { color: var(--md-on-surface); background: var(--md-surface); overflow-x: clip; }
.content-width { width: min(var(--page-width), calc(100% - 2 * var(--gutter))); margin-inline: auto; }
.section { margin-top: var(--section-gap); }
.section-heading { max-width: 640px; margin-bottom: 32px; }
.section-heading h2 {
  margin: 12px 0 0; color: var(--md-on-surface);
  font-size: clamp(28px, 3.6vw, 36px); font-weight: 600; line-height: 1.25; letter-spacing: 0;
}
.section-lead { margin: 12px 0 0; color: var(--md-on-surface-variant); font-size: 15px; line-height: 1.75; }
.heading-row { max-width: none; display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; }
.heading-row > div { max-width: 640px; }
.inline-link {
  display: inline-flex; align-items: center; gap: 6px; flex: none;
  min-height: 40px; padding: 0 12px; border-radius: var(--md-shape-full);
  color: var(--md-primary); text-decoration: none; font-size: 14px; font-weight: 600;
  transition: background-color .2s var(--md-motion-emphasized, ease);
}
.inline-link:hover { background: color-mix(in srgb, var(--md-primary) 8%, transparent); }

/* Tonal section containers (xl shape), alternating surface tones */
.tonal-panel { padding: 48px; border-radius: var(--md-shape-xl); }
.tonal-low { background: var(--md-surface-container-low); }
.tonal-tertiary { background: color-mix(in srgb, var(--md-tertiary-container) 45%, var(--md-surface)); }

/* ---------- Hero ---------- */
.hero {
  position: relative; overflow: hidden;
  background: var(--md-surface-container-low); color: var(--md-on-surface);
}
.hero::before, .hero::after {
  content: ''; position: absolute; border-radius: 50%; filter: blur(72px); pointer-events: none;
}
.hero::before { width: 480px; height: 480px; left: -160px; top: -240px; background: var(--md-primary-container); opacity: .65; }
.hero::after { width: 520px; height: 520px; right: -200px; bottom: -320px; background: var(--md-tertiary-container); opacity: .65; }
.hero-inner {
  position: relative; z-index: 1;
  width: min(780px, calc(100% - 2 * var(--gutter)));
  margin-inline: auto; padding: 96px 0 88px; text-align: center;
}
.hero .eyebrow { justify-content: center; }
.hero h1 {
  margin: 20px 0 0; color: var(--md-on-surface);
  font-size: clamp(40px, 6vw, 57px); font-weight: 600; line-height: 1.18; letter-spacing: 0;
}
.hero h1 em { font-style: normal; font-family: var(--font-display); color: var(--md-primary); }
.hero-description { margin: 24px auto 0; max-width: 600px; color: var(--md-on-surface-variant); font-size: 16px; line-height: 1.75; }

/* Material search bar: 56px, full shape, surface-container-high */
.hero-search {
  display: flex; align-items: center; gap: 8px;
  height: 56px; max-width: 600px; margin: 36px auto 0; padding: 0 8px 0 16px;
  background: var(--md-surface-container-high);
  border-radius: var(--md-shape-full);
  box-shadow: var(--md-elevation-1);
  color: var(--md-on-surface-variant);
  transition: box-shadow .25s var(--md-motion-emphasized, ease), background-color .25s var(--md-motion-emphasized, ease);
}
.hero-search:focus-within { background: var(--md-surface-container-highest); box-shadow: var(--md-elevation-2); }
.hero-search input {
  flex: 1; min-width: 0; height: 100%;
  border: 0; outline: 0; background: transparent;
  color: var(--md-on-surface); font-size: 16px;
}
.hero-search input::placeholder { color: var(--md-on-surface-variant); }
.hero-search button {
  flex: none; height: 40px; padding: 0 24px;
  border: 0; border-radius: var(--md-shape-full);
  background: var(--md-primary); color: var(--md-on-primary);
  font-size: 14px; font-weight: 600; cursor: pointer;
  transition: box-shadow .2s var(--md-motion-emphasized, ease), background-color .2s var(--md-motion-emphasized, ease);
}
.hero-search button:hover { box-shadow: var(--md-elevation-1); }
.hero-actions { display: flex; justify-content: center; flex-wrap: wrap; gap: 12px; margin-top: 24px; }
.hero-actions .btn { min-height: 48px; padding: 12px 28px; font-size: 15px; text-decoration: none; }
.hero-stats {
  display: flex; justify-content: center; align-items: baseline; flex-wrap: wrap; gap: 16px;
  margin: 40px 0 0; color: var(--md-on-surface-variant); font-size: 14px;
}
.hero-stats strong { font-size: 22px; line-height: 1.27; font-weight: 600; color: var(--md-on-surface); margin-right: 4px; }
.hero-stats .dot { width: 4px; height: 4px; border-radius: var(--md-shape-full); background: var(--md-outline); align-self: center; }

/* ---------- Cards: elevated / filled ---------- */
.icon-tile { background: var(--md-primary-container); color: var(--md-on-primary-container); border-radius: var(--md-shape-md); }
.audience-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
.audience-item {
  display: flex; align-items: center; gap: 16px; padding: 20px;
  background: var(--md-surface-container-lowest);
  border-radius: var(--md-shape-lg); box-shadow: var(--md-elevation-1);
  color: inherit; text-decoration: none;
  transition: box-shadow .25s var(--md-motion-emphasized, ease), transform .25s var(--md-motion-emphasized, ease);
}
.audience-item:hover { transform: translateY(-2px); box-shadow: var(--md-elevation-2); }
.audience-item:focus-visible, .step-card:focus-visible, .category-card:focus-visible,
.plugin-card:focus-visible, .latest-row:focus-visible, .inline-link:focus-visible {
  outline: 2px solid var(--md-primary); outline-offset: 2px;
}
/* Core-selection entry: tonal card */
.core-entry {
  margin-top: 16px; padding: 24px;
  background: var(--md-secondary-container); color: var(--md-on-secondary-container);
  border-radius: var(--md-shape-xl); box-shadow: none;
}
.core-entry:hover { box-shadow: var(--md-elevation-1); }
.core-entry .icon-tile { background: var(--md-surface-container-lowest); color: var(--md-on-secondary-container); }
.core-entry .audience-copy small { color: var(--md-on-secondary-container); opacity: .8; }
.audience-copy { display: flex; flex-direction: column; gap: 4px; flex: 1; min-width: 0; }
.audience-copy b { font-size: 16px; font-weight: 600; line-height: 1.5; }
.audience-copy small { color: var(--md-on-surface-variant); font-size: 13px; line-height: 1.6; }
.audience-arrow { color: var(--md-on-surface-variant); transition: transform .25s var(--md-motion-emphasized, ease), color .25s; }
.audience-item:hover .audience-arrow { color: var(--md-primary); transform: translateX(4px); }

.steps-grid {
  list-style: none; margin: 16px 0 0; padding: 0;
  display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px;
}
.step-card {
  display: flex; flex-direction: column; gap: 4px; height: 100%; padding: 20px;
  background: var(--md-surface-container); /* filled card on the tonal panel */
  border-radius: var(--md-shape-lg);
  color: inherit; text-decoration: none;
  transition: background-color .25s var(--md-motion-emphasized, ease), box-shadow .25s var(--md-motion-emphasized, ease), transform .25s var(--md-motion-emphasized, ease);
}
.step-card:hover { transform: translateY(-2px); background: var(--md-surface-container-lowest); box-shadow: var(--md-elevation-1); }
.step-card .icon-tile { background: var(--md-tertiary-container); color: var(--md-on-tertiary-container); }
.step-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.step-number { font-size: 22px; line-height: 1.27; font-weight: 600; color: var(--md-primary); }
.step-card b { font-size: 16px; font-weight: 600; line-height: 1.5; }
.step-card small { color: var(--md-on-surface-variant); font-size: 13px; line-height: 1.6; }

/* ---------- Knowledge map + latest ---------- */
.category-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
.category-card {
  display: flex; flex-direction: column; gap: 4px; padding: 20px;
  background: var(--md-surface-container-lowest);
  border-radius: var(--md-shape-lg); box-shadow: var(--md-elevation-1);
  color: inherit; text-decoration: none;
  transition: box-shadow .25s var(--md-motion-emphasized, ease), transform .25s var(--md-motion-emphasized, ease);
}
.category-card:hover { transform: translateY(-2px); box-shadow: var(--md-elevation-2); }
.category-card:nth-child(even) .icon-tile { background: var(--md-tertiary-container); color: var(--md-on-tertiary-container); }
.category-card .icon-tile { margin-bottom: 12px; }
.category-card b { font-size: 16px; font-weight: 600; line-height: 1.5; }
.category-card small { color: var(--md-on-surface-variant); font-size: 13px; line-height: 1.6; }

.latest-block { margin-top: 40px; }
.latest-block h3 { margin: 0 0 16px; font-size: 22px; line-height: 1.27; font-weight: 600; }
.latest-list {
  display: flex; flex-direction: column; overflow: hidden;
  background: var(--md-surface-container-lowest);
  border-radius: var(--md-shape-lg); box-shadow: var(--md-elevation-1);
}
.latest-row {
  display: flex; align-items: center; gap: 16px; padding: 16px 20px;
  color: inherit; text-decoration: none;
  transition: background-color .2s var(--md-motion-emphasized, ease);
}
.latest-row + .latest-row { border-top: 1px solid var(--md-outline-variant); }
.latest-row:hover { background: color-mix(in srgb, var(--md-on-surface) 6%, transparent); }
.latest-main { display: flex; flex-direction: column; gap: 2px; flex: 1; min-width: 0; }
.latest-main b { font-size: 16px; font-weight: 600; line-height: 1.5; }
.latest-main small { color: var(--md-on-surface-variant); font-size: 13px; line-height: 1.6; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.latest-tags { display: flex; gap: 8px; flex: none; }
.latest-tags i {
  font-style: normal; padding: 4px 12px; border-radius: var(--md-shape-sm);
  background: var(--md-secondary-container); color: var(--md-on-secondary-container);
  font-size: 12px; font-weight: 600;
}
.row-arrow { color: var(--md-on-surface-variant); flex: none; }
.latest-row:hover .row-arrow { color: var(--md-primary); }

/* ---------- Plugin picks ---------- */
.plugins-panel {
  padding: 48px; border-radius: var(--md-shape-xl);
  background: color-mix(in srgb, var(--md-primary-container) 45%, var(--md-surface));
}
.plugin-tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }
.plugin-panel-note { margin: 0 0 20px; color: var(--md-on-surface-variant); font-size: 13px; }
.plugin-panel-note a { margin-left: 8px; color: var(--md-primary); font-weight: 600; text-decoration: none; }
.plugin-panel-note a:hover { text-decoration: underline; }
.plugin-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
.plugin-card {
  display: flex; gap: 16px; align-items: flex-start; padding: 20px;
  background: var(--md-surface-container-lowest);
  border-radius: var(--md-shape-lg); box-shadow: var(--md-elevation-1);
  color: inherit; text-decoration: none;
  transition: box-shadow .25s var(--md-motion-emphasized, ease), transform .25s var(--md-motion-emphasized, ease);
}
.plugin-card:hover { transform: translateY(-2px); box-shadow: var(--md-elevation-2); }
.plugin-tile {
  display: grid; place-items: center; flex: none;
  width: 48px; height: 48px; border-radius: var(--md-shape-md);
}
.plugin-copy { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.plugin-copy b { font-size: 16px; font-weight: 600; line-height: 1.5; }
.plugin-copy small {
  color: var(--md-on-surface-variant); font-size: 13px; line-height: 1.65;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.plugin-badges { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
.plugin-badges i {
  font-style: normal; padding: 3px 10px; border-radius: var(--md-shape-sm);
  background: var(--md-secondary-container); color: var(--md-on-secondary-container);
  font-size: 12px; font-weight: 600;
}
/* Paid disclosure stays loud: error fill */
.plugin-badges i.badge-pricing { background: var(--md-error); color: var(--md-on-error, #fff); font-weight: 700; }

/* ---------- Contribute ---------- */
.contribute-wrap { padding-bottom: 8px; }
.contribute-panel {
  text-align: center; padding: 56px 40px;
  background: color-mix(in srgb, var(--md-secondary-container) 55%, var(--md-surface));
  border-radius: var(--md-shape-xl);
}
.contribute-panel .eyebrow { justify-content: center; }
.contribute-panel h2 { margin: 16px 0 0; font-size: clamp(28px, 3.6vw, 36px); font-weight: 600; line-height: 1.25; }
.contribute-panel p { margin: 16px auto 32px; max-width: 560px; color: var(--md-on-surface-variant); font-size: 15px; line-height: 1.75; }
.contribute-panel .btn { min-height: 48px; padding: 12px 32px; text-decoration: none; }

/* ---------- Responsive ---------- */
@media (max-width: 1020px) {
  .audience-grid, .steps-grid, .category-grid { grid-template-columns: repeat(2, 1fr); }
  .tonal-panel, .plugins-panel { padding: 36px 28px; }
}
@media (max-width: 760px) {
  .content-width { width: calc(100% - 2 * var(--gutter-mobile)); }
  .hero-inner { padding: 72px 0 64px; width: calc(100% - 2 * var(--gutter-mobile)); }
  .heading-row { flex-direction: column; align-items: flex-start; gap: 8px; }
  .tonal-panel, .plugins-panel { padding: 28px 20px; border-radius: var(--md-shape-lg); }
  .plugin-grid { grid-template-columns: 1fr; }
  .latest-tags { display: none; }
  .contribute-panel { padding: 40px 24px; border-radius: var(--md-shape-lg); }
}
@media (max-width: 520px) {
  .audience-grid, .steps-grid, .category-grid { grid-template-columns: 1fr; }
  .hero-actions .btn { flex: 1; justify-content: center; }
  .hero-search button { padding: 0 18px; }
}
@media (prefers-reduced-motion: reduce) {
  .audience-item, .step-card, .category-card, .plugin-card, .latest-row,
  .hero-search, .hero-search button, .inline-link, .audience-arrow { transition: none; }
  .audience-item:hover, .step-card:hover, .category-card:hover, .plugin-card:hover { transform: none; }
}
</style>
