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
          <RouterLink class="btn btn-secondary" to="/plugins">浏览插件资料</RouterLink>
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
    <section class="section content-width" aria-labelledby="route-heading">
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
    <section class="section content-width" aria-labelledby="knowledge-heading">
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
.home-page { color: var(--text-primary); overflow-x: clip; }
.content-width { width: min(var(--page-width), calc(100% - 2 * var(--gutter))); margin-inline: auto; }
.section { padding-top: var(--section-gap); }
.section-heading { max-width: 640px; margin-bottom: 34px; }
.section-heading h2 { margin: 14px 0 0; font-size: clamp(27px, 3.8vw, 36px); font-weight: 700; line-height: 1.3; }
.section-lead { margin: 14px 0 0; color: var(--text-secondary); font-size: 15px; line-height: 1.8; }
.heading-row { max-width: none; display: flex; align-items: flex-end; justify-content: space-between; gap: 28px; }
.heading-row > div { max-width: 640px; }
.inline-link {
  display: inline-flex; align-items: center; gap: 7px; flex: none;
  min-height: 40px; padding: 0 6px;
  color: var(--accent-strong); text-decoration: none; font-size: 13.5px; font-weight: 650;
}
.inline-link:hover { color: var(--accent-hover); }

/* ---------- Hero ---------- */
.hero {
  position: relative;
  overflow: hidden;
  background: var(--hero-bg);
  color: var(--hero-text);
}
.hero::before, .hero::after {
  content: ''; position: absolute; border-radius: 50%; filter: blur(60px); pointer-events: none;
}
.hero::before { width: 480px; height: 480px; left: -140px; top: -220px; background: rgba(207,143,171,.45); }
.hero::after { width: 520px; height: 520px; right: -180px; bottom: -300px; background: rgba(127,168,207,.45); }
.hero-inner {
  position: relative; z-index: 1;
  width: min(780px, calc(100% - 2 * var(--gutter)));
  margin-inline: auto;
  padding: 104px 0 92px;
  text-align: center;
}
.hero .eyebrow { justify-content: center; }
.hero h1 {
  margin: 22px 0 0;
  font-size: clamp(38px, 6vw, 58px);
  font-weight: 700; line-height: 1.28; letter-spacing: .01em;
}
.hero h1 em { font-style: normal; color: var(--accent-strong); }
.hero-description { margin: 24px auto 0; max-width: 600px; color: var(--text-secondary); font-size: 16px; line-height: 1.85; }
.hero-search {
  display: flex; align-items: center; gap: 10px;
  max-width: 580px; margin: 38px auto 0; padding: 6px 6px 6px 20px;
  background: var(--glass-bg);
  backdrop-filter: blur(16px) saturate(160%);
  -webkit-backdrop-filter: blur(16px) saturate(160%);
  border: 1px solid var(--border);
  border-radius: var(--radius-full);
  box-shadow: var(--shadow-lg);
  color: var(--text-muted);
}
.hero-search input {
  flex: 1; min-width: 0; height: 44px;
  border: 0; outline: 0; background: transparent;
  color: var(--text-primary); font-size: 15px;
}
.hero-search input::placeholder { color: var(--text-muted); }
.hero-search button {
  flex: none; min-height: 44px; padding: 0 26px;
  border: 0; border-radius: var(--radius-full);
  background: linear-gradient(120deg, var(--accent), var(--sky));
  color: #fff; font-weight: 650; cursor: pointer;
  transition: transform .18s var(--ease-standard), box-shadow .18s;
}
.hero-search button:hover { transform: translateY(-1px); box-shadow: 0 10px 24px rgba(124,107,176,.35); }
.hero-actions { display: flex; justify-content: center; flex-wrap: wrap; gap: 14px; margin-top: 26px; }
.hero-actions .btn { min-height: 48px; padding: 12px 28px; font-size: 14.5px; text-decoration: none; }
.hero-stats {
  display: flex; justify-content: center; align-items: center; flex-wrap: wrap; gap: 14px;
  margin: 40px 0 0; color: var(--text-muted); font-size: 13.5px;
}
.hero-stats strong { font-family: var(--font-display); font-size: 19px; color: var(--text-primary); margin-right: 4px; }
.hero-stats .dot { width: 5px; height: 5px; border-radius: 50%; background: var(--blush); }

/* ---------- 受众 + 步骤 ---------- */
.audience-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--grid-gap); }
.audience-item {
  display: flex; align-items: center; gap: 14px;
  padding: var(--card-pad);
  background: var(--bg-card);
  backdrop-filter: blur(12px);
  border: 1px solid var(--border); border-radius: var(--radius);
  color: inherit; text-decoration: none;
  transition: transform .2s var(--ease-standard), box-shadow .2s, border-color .2s;
}
.audience-item:hover { transform: translateY(-3px); box-shadow: var(--shadow-lg); border-color: var(--border-strong); }
.core-entry { margin-top: var(--grid-gap); border-radius: var(--radius-card, 24px); corner-shape: squircle; background: linear-gradient(120deg, var(--wash-lavender), var(--wash-sky) 55%, var(--wash-blush)), var(--bg-card); }
.audience-copy { display: flex; flex-direction: column; gap: 3px; flex: 1; min-width: 0; }
.audience-copy b { font-size: 15px; }
.audience-copy small { color: var(--text-muted); font-size: 12.5px; line-height: 1.6; }
.audience-arrow { color: var(--text-muted); transition: transform .2s var(--ease-spring), color .2s; }
.audience-item:hover .audience-arrow { color: var(--accent-strong); transform: translateX(3px); }

.steps-grid {
  list-style: none; margin: 20px 0 0; padding: 0;
  display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--grid-gap);
}
.step-card {
  display: flex; flex-direction: column; gap: 6px; height: 100%;
  padding: var(--card-pad);
  background: var(--surface);
  border: 1px solid transparent; border-radius: var(--radius);
  color: inherit; text-decoration: none;
  transition: transform .2s var(--ease-standard), background .2s, box-shadow .2s;
}
.step-card:hover { transform: translateY(-3px); background: var(--bg-card); box-shadow: var(--shadow); }
.step-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.step-number { font-family: var(--font-display); font-size: 22px; color: var(--blush); }
.step-card b { font-size: 15.5px; }
.step-card small { color: var(--text-muted); font-size: 12.5px; line-height: 1.65; }

/* ---------- 知识地图 + 最新 ---------- */
.category-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--grid-gap); }
.category-card {
  display: flex; flex-direction: column; gap: 7px;
  padding: var(--card-pad);
  background: var(--bg-card);
  backdrop-filter: blur(12px);
  border: 1px solid var(--border); border-radius: var(--radius);
  color: inherit; text-decoration: none;
  transition: transform .2s var(--ease-standard), box-shadow .2s, border-color .2s;
}
.category-card:hover { transform: translateY(-3px); box-shadow: var(--shadow-lg); border-color: var(--border-strong); }
.category-card .icon-tile { margin-bottom: 8px; }
.category-card b { font-size: 15.5px; }
.category-card small { color: var(--text-muted); font-size: 12.5px; line-height: 1.65; }

.latest-block { margin-top: 48px; }
.latest-block h3 { margin: 0 0 16px; font-size: 19px; font-weight: 700; }
.latest-list { display: flex; flex-direction: column; }
.latest-row {
  display: flex; align-items: center; gap: 18px;
  padding: 18px 14px;
  border-top: 1px solid var(--border);
  color: inherit; text-decoration: none;
  transition: background .18s;
}
.latest-row:last-child { border-bottom: 1px solid var(--border); }
.latest-row:hover { background: var(--surface); }
.latest-main { display: flex; flex-direction: column; gap: 3px; flex: 1; min-width: 0; }
.latest-main b { font-size: 15.5px; }
.latest-main small { color: var(--text-muted); font-size: 13px; line-height: 1.65; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.latest-tags { display: flex; gap: 7px; flex: none; }
.latest-tags i {
  font-style: normal; padding: 4px 11px; border-radius: var(--radius-full);
  background: var(--accent-2-dim); color: var(--accent-2); font-size: 11.5px; font-weight: 600;
}
.row-arrow { color: var(--text-muted); flex: none; }
.latest-row:hover .row-arrow { color: var(--accent-strong); }

/* ---------- 插件精选 ---------- */
.plugins-panel {
  padding: 48px;
  background: linear-gradient(150deg, var(--surface-accent), var(--surface) 55%, var(--accent-2-dim));
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
}
.plugin-tabs { display: flex; flex-wrap: wrap; gap: 9px; margin-bottom: 14px; }
.plugin-tabs .category-chip { min-height: 38px; }
.plugin-panel-note { margin: 0 0 22px; color: var(--text-muted); font-size: 13px; }
.plugin-panel-note a { margin-left: 10px; font-weight: 650; text-decoration: none; }
.plugin-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: var(--grid-gap); }
.plugin-card {
  display: flex; gap: 16px; align-items: flex-start;
  padding: var(--card-pad);
  background: var(--bg-card);
  backdrop-filter: blur(12px);
  border: 1px solid var(--border); border-radius: var(--radius);
  color: inherit; text-decoration: none;
  transition: transform .2s var(--ease-standard), box-shadow .2s, border-color .2s;
}
.plugin-card:hover { transform: translateY(-3px); box-shadow: var(--shadow-lg); border-color: var(--border-strong); }
.plugin-tile {
  display: grid; place-items: center; flex: none;
  width: 48px; height: 48px; border-radius: 14px;
}
.plugin-copy { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.plugin-copy b { font-size: 15.5px; }
.plugin-copy small {
  color: var(--text-muted); font-size: 13px; line-height: 1.7;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.plugin-badges { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 5px; }
.plugin-badges i {
  font-style: normal; display: inline-flex; align-items: center; gap: 6px;
  color: var(--accent-2); font-size: 11.5px; font-weight: 600;
}
.plugin-badges i::before { content: ''; width: 5px; height: 5px; border-radius: 50%; background: var(--accent-2); }

/* ---------- 贡献 ---------- */
.contribute-wrap { padding-bottom: 8px; }
.contribute-panel {
  text-align: center;
  padding: 56px 40px;
  background: linear-gradient(140deg, var(--accent-dim), var(--surface) 50%, var(--accent-2-dim));
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
}
.contribute-panel .eyebrow { justify-content: center; }
.contribute-panel h2 { margin: 16px 0 0; font-size: clamp(26px, 3.6vw, 34px); font-weight: 700; }
.contribute-panel p { margin: 16px auto 30px; max-width: 560px; color: var(--text-secondary); font-size: 15px; line-height: 1.85; }
.contribute-panel .btn { min-height: 48px; padding: 12px 30px; text-decoration: none; }

/* ---------- Responsive ---------- */
@media (max-width: 1020px) {
  .audience-grid, .steps-grid, .category-grid { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 760px) {
  .content-width { width: calc(100% - 2 * var(--gutter-mobile)); }
  .section { padding-top: var(--section-gap); }
  .hero-inner { padding: 72px 0 64px; width: calc(100% - 2 * var(--gutter-mobile)); }
  .hero-search { padding-left: 16px; }
  .hero-search button { padding: 0 20px; }
  .heading-row { flex-direction: column; align-items: flex-start; gap: 8px; }
  .plugin-grid { grid-template-columns: 1fr; }
  .plugins-panel { padding: 34px 22px; }
  .latest-tags { display: none; }
  .contribute-panel { padding: 48px 24px; }
}
@media (max-width: 520px) {
  .audience-grid, .steps-grid, .category-grid { grid-template-columns: 1fr; }
  .hero-actions .btn { flex: 1; justify-content: center; }
}
</style>

<style scoped>
.plugin-badges i.badge-pricing{color:var(--pricing-paid-bg);font-weight:800}
.plugin-badges i.badge-pricing::before{background:var(--pricing-paid-bg)}
</style>
