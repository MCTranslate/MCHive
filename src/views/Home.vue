<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import pluginIndex from '../../data/plugins.json'
import guideIndex from '../../data/guides.json'
import AppIcon from '../components/AppIcon.vue'
import BrandMark from '../components/BrandMark.vue'
import { categoryIcon, guideIcon, tileStyle } from '../composables/icons.js'

const router = useRouter()
const search = ref('')
const totalDownloads = computed(() => pluginIndex.reduce((sum, plugin) => sum + (plugin.downloads || []).length, 0))

// 笨蛋开服的服主路线提炼：准备环境 / 选择核心 / 启动 / 装插件 / 开放 / 运维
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
  { name: '基础入门', detail: '从第一次启动开始', icon: '01', guide: 'quick-start' },
  { name: '网络与端口', detail: '让外网连上你的服务器', icon: '02', guide: 'port-forwarding' },
  { name: '服务端核心', detail: '核心选型与版本对照', icon: '03', guide: 'choose-core' },
  { name: '插件与组合', detail: '按服务器类型选方案', icon: '04', guide: 'plugin-combos' },
  { name: '汉化与本地化', detail: '每个插件的真实汉化机制', icon: '05', guide: 'plugin-localization' },
  { name: '权限与经济', detail: '分组设计与货币系统', icon: '06', guide: 'permissions-design' },
  { name: '多世界与群组服', detail: '世界管理到跨服架构', icon: '07', guide: 'multi-world-setup' },
  { name: '性能与安全', detail: '调优 · 加固 · 排错', icon: '08', guide: 'performance-tuning' }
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
    <!-- ===== Hero：深墨控制台 ===== -->
    <section class="hero-band">
      <div class="hero-grid" aria-hidden="true"></div>
      <div class="hero-hexes" aria-hidden="true">
        <span class="hex-clip"></span><span class="hex-clip"></span><span class="hex-clip"></span>
        <span class="hex-clip"></span><span class="hex-clip"></span>
      </div>
      <div class="hero-inner">
        <div class="hero-copy">
          <div class="eyebrow hero-eyebrow"><span class="status-dot"></span>MCHIVE / SERVER KNOWLEDGE BASE</div>
          <h1>从零开始，<br><span class="hero-highlight">学会搭建你的<br class="hero-break">Minecraft 服务器。</span></h1>
          <p class="hero-description">MCHive 是面向 Minecraft 新手服主的中文开服知识库。从服务端选择、插件安装，到配置、运维与问题排查，一步一步完成自己的服务器。</p>
          <form class="hero-search" role="search" @submit.prevent="submitSearch">
            <AppIcon name="search" :size="19" />
            <input v-model="search" aria-label="搜索教程、插件、配置" placeholder="搜索如何开服、EssentialsX、Java、权限..." />
            <button type="submit" aria-label="开始搜索"><span>搜索</span><AppIcon name="arrow-right" :size="15" /></button>
          </form>
          <div class="hero-actions">
            <RouterLink class="button-primary" to="/guides">开始第一次开服 <AppIcon name="arrow-right" :size="16" /></RouterLink>
            <RouterLink class="button-ghost" to="/tutorials">浏览知识库 <AppIcon name="arrow-up-right" :size="15" /></RouterLink>
            <RouterLink class="button-ghost" to="/tools/script-generator"><AppIcon name="terminal" :size="16" />启动脚本生成</RouterLink>
          </div>
          <div class="hero-metrics">
            <span class="metric"><strong>{{ guideIndex.length }}</strong><small>篇实用指南</small></span>
            <span class="metric"><strong>{{ pluginIndex.length }}</strong><small>个插件资料</small></span>
            <span class="metric"><strong>{{ totalDownloads }}</strong><small>个可用文件</small></span>
          </div>
        </div>

        <div class="hero-visual" aria-label="服务器搭建知识路线示意图">
          <div class="visual-topline">
            <span class="visual-dots" aria-hidden="true"><i></i><i></i><i></i></span>
            <span>SERVER BLUEPRINT</span>
            <span class="visual-route">ROUTE 001</span>
          </div>
          <div class="visual-network">
            <div class="route-line line-a"></div><div class="route-line line-b"></div>
            <div class="route-line line-c"></div><div class="route-line line-d"></div>
            <div class="node node-core">
              <BrandMark :size="44" />
              <span><b>MCHive</b><small>KNOWLEDGE BASE</small></span>
            </div>
            <div class="node node-java"><span class="node-icon"><AppIcon name="coffee" :size="19" /></span><span><b>Java</b><small>RUNTIME</small></span><i>01</i></div>
            <div class="node node-paper"><span class="node-icon"><AppIcon name="server" :size="19" /></span><span><b>Paper</b><small>SERVER CORE</small></span><i>02</i></div>
            <div class="node node-plugin"><span class="node-icon"><AppIcon name="puzzle" :size="19" /></span><span><b>Plugins</b><small>ECOSYSTEM</small></span><i>03</i></div>
            <div class="node node-world"><span class="node-icon"><AppIcon name="globe" :size="19" /></span><span><b>Your World</b><small>LIVE SERVER</small></span><i>04</i></div>
          </div>
          <div class="visual-bottomline">
            <span><b></b>LEARNING PATH</span>
            <span>BUILD · CONFIGURE · MAINTAIN</span>
          </div>
        </div>
      </div>
      <div class="hero-edge">
        <span>01 / START HERE</span>
        <span class="hero-edge-note">为每一位服主而建 <AppIcon name="arrow-down" :size="13" /></span>
      </div>
    </section>

    <!-- ===== Audience — 快速入口 ===== -->
    <section class="audience-section content-width" aria-labelledby="audience-heading">
      <div class="section-heading split-heading">
        <div>
          <span class="eyebrow">FIND YOUR NEXT STEP</span>
          <h2 id="audience-heading">你现在需要什么？</h2>
        </div>
        <p>不用猜分类，从你的当前状态直接开始。</p>
      </div>
      <div class="audience-grid">
        <RouterLink class="audience-item" to="/guides">
          <span class="audience-icon tone-amber"><AppIcon name="rocket" :size="21" /></span>
          <span class="audience-copy"><b>我还没有服务器</b><small>从 Java、服务端到第一次启动，一步一步开始。</small></span>
          <span class="audience-arrow"><AppIcon name="arrow-right" :size="18" /></span>
        </RouterLink>
        <RouterLink class="audience-item" to="/tutorials">
          <span class="audience-icon tone-green"><AppIcon name="book-open" :size="21" /></span>
          <span class="audience-copy"><b>我已经有服务器</b><small>继续学习插件、权限、配置与日常维护。</small></span>
          <span class="audience-arrow"><AppIcon name="arrow-right" :size="18" /></span>
        </RouterLink>
        <RouterLink class="audience-item" to="/guide/faq">
          <span class="audience-icon tone-red"><AppIcon name="life-ring" :size="21" /></span>
          <span class="audience-copy"><b>服务器遇到了问题</b><small>从日志、报错、网络和性能方向快速排查。</small></span>
          <span class="audience-arrow"><AppIcon name="arrow-right" :size="18" /></span>
        </RouterLink>
        <RouterLink class="audience-item" to="/plugins">
          <span class="audience-icon tone-blue"><AppIcon name="puzzle" :size="21" /></span>
          <span class="audience-copy"><b>需要插件资料</b><small>安装教程、配置说明与中文语言文件。</small></span>
          <span class="audience-arrow"><AppIcon name="arrow-right" :size="18" /></span>
        </RouterLink>
      </div>
    </section>

    <!-- ===== 学习路线 ===== -->
    <section class="path-section">
      <div class="content-width path-inner">
        <div class="section-heading path-heading">
          <div>
            <span class="eyebrow">FROM ZERO TO ONLINE</span>
            <h2>从 0 到服务器上线。</h2>
          </div>
          <RouterLink to="/guides" class="inline-link">查看完整路线 <AppIcon name="arrow-right" :size="15" /></RouterLink>
        </div>
        <div class="path-track">
          <RouterLink v-for="(step, index) in launchSteps" :key="step.number" class="path-step" :to="`/guide/${step.guide}`">
            <span class="step-icon"><AppIcon :name="guideIcon(step.guide)" :size="20" /></span>
            <span class="step-copy">
              <b>{{ step.title }}</b>
              <small>{{ step.detail }}</small>
            </span>
            <span class="step-number">{{ step.number }}</span>
            <span v-if="index < launchSteps.length - 1" class="step-connector" aria-hidden="true"></span>
          </RouterLink>
        </div>
        <div class="path-foot">
          <span><AppIcon name="check" :size="14" />路线基于真实教程内容整理</span>
          <span>读完一步，继续下一步 <AppIcon name="arrow-right" :size="14" /></span>
        </div>
      </div>
    </section>

    <!-- ===== 知识地图 ===== -->
    <section class="knowledge-section content-width">
      <div class="section-heading split-heading">
        <div>
          <span class="eyebrow">THE KNOWLEDGE MAP</span>
          <h2>一座服务器，需要这些知识。</h2>
        </div>
        <RouterLink to="/tutorials" class="inline-link">进入教程中心 <AppIcon name="arrow-right" :size="15" /></RouterLink>
      </div>
      <div class="knowledge-layout">
        <div class="knowledge-intro">
          <div class="knowledge-hexes" aria-hidden="true">
            <span class="hex-clip"></span><span class="hex-clip"></span><span class="hex-clip"></span>
          </div>
          <span class="knowledge-index">MCHIVE / LIBRARY</span>
          <h3>从基础部署，<br>到稳定运营。</h3>
          <p>把分散的配置说明、插件资料和实战经验，整理成能查找、能跟进的知识体系。</p>
          <RouterLink to="/tutorials">探索知识库 <AppIcon name="arrow-up-right" :size="15" /></RouterLink>
        </div>
        <div class="category-list">
          <RouterLink v-for="item in categories" :key="item.name" class="category-row" :to="`/guide/${item.guide}`">
            <span class="category-icon"><AppIcon :name="guideIcon(item.guide)" :size="20" /></span>
            <span class="category-copy"><b>{{ item.name }}</b><small>{{ item.detail }}</small></span>
            <span class="category-num">{{ item.icon }}</span>
            <span class="category-arrow"><AppIcon name="arrow-up-right" :size="16" /></span>
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- ===== 最新内容 ===== -->
    <section class="latest-section content-width">
      <div class="section-heading split-heading">
        <div>
          <span class="eyebrow">START READING</span>
          <h2>从这些真实内容开始。</h2>
        </div>
        <RouterLink to="/tutorials" class="inline-link">所有教程 <AppIcon name="arrow-right" :size="15" /></RouterLink>
      </div>
      <div class="latest-list">
        <RouterLink v-for="(guide, index) in guideIndex.slice(0, 3)" :key="guide.id" class="latest-row" :to="`/guide/${guide.id}`">
          <span class="latest-icon"><AppIcon :name="guideIcon(guide.id)" :size="20" /></span>
          <span class="latest-main"><b>{{ guide.name }}</b><small>{{ guide.description }}</small></span>
          <span class="latest-tags"><i v-for="tag in (guide.tags || []).slice(0, 2)" :key="tag">{{ tag }}</i></span>
          <span class="latest-number">0{{ index + 1 }}</span>
          <span class="latest-arrow"><AppIcon name="arrow-up-right" :size="16" /></span>
        </RouterLink>
      </div>
    </section>

    <!-- ===== 插件中心 — 按分类整合 ===== -->
    <section class="plugins-section">
      <div class="content-width plugins-inner">
        <div class="plugin-heading">
          <div>
            <span class="eyebrow">PLUGIN REFERENCE</span>
            <h2>插件，装得上也要看得懂。</h2>
            <p>保留插件安装、配置讲解与中文语言文件，让资料真正能落地。</p>
          </div>
          <RouterLink to="/plugins" class="button-outline">浏览插件中心 <AppIcon name="arrow-right" :size="15" /></RouterLink>
        </div>

        <div class="plugin-category-tabs" role="tablist" aria-label="按分类浏览插件">
          <button
            v-for="group in pluginsByCategory"
            :key="group.name"
            type="button"
            role="tab"
            :aria-selected="activePluginGroup?.name === group.name"
            :class="{ active: activePluginGroup?.name === group.name }"
            @click="activePluginCategory = group.name"
          >
            <AppIcon :name="categoryIcon(group.name)" :size="15" />
            {{ group.name }}<span>{{ group.count }}</span>
          </button>
        </div>

        <div v-if="activePluginGroup" class="plugin-category-panel">
          <div class="plugin-category-head">
            <span class="plugin-category-icon"><AppIcon :name="categoryIcon(activePluginGroup.name)" :size="19" /></span>
            <h3>{{ activePluginGroup.name }}</h3>
            <span class="plugin-category-note">优先展示资料较完整的 {{ featuredPlugins.length }} / {{ activePluginGroup.count }} 个</span>
            <RouterLink :to="{ path: '/plugins', query: { category: activePluginGroup.name } }">查看该分类全部 <AppIcon name="arrow-right" :size="14" /></RouterLink>
          </div>
          <div class="plugin-preview-grid">
            <RouterLink v-for="plugin in featuredPlugins" :key="plugin.id" :to="`/plugin/${plugin.id}`" class="plugin-preview">
              <span class="plugin-tile" :style="tileStyle(plugin.category, plugin.id)">
                <AppIcon :name="categoryIcon(plugin.category)" :size="22" />
              </span>
              <span class="plugin-preview-copy">
                <b>{{ plugin.name }}</b>
                <small>{{ plugin.description }}</small>
                <span v-if="pluginBadges(plugin).length" class="plugin-badges">
                  <i v-for="badge in pluginBadges(plugin)" :key="badge"><span class="badge-dot" aria-hidden="true"></span>{{ badge }}</i>
                </span>
              </span>
              <span class="plugin-preview-arrow"><AppIcon name="arrow-up-right" :size="16" /></span>
            </RouterLink>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== 贡献 ===== -->
    <section class="contribute-section content-width">
      <div class="contribute-hexes" aria-hidden="true">
        <span class="hex-clip"></span><span class="hex-clip"></span><span class="hex-clip"></span>
      </div>
      <div class="contribute-copy">
        <span class="eyebrow contribute-eyebrow">BUILT WITH THE COMMUNITY</span>
        <h2>让开服知识，<br class="mobile-break">一起变得更好。</h2>
        <p>MCHive 是开放的社区项目。分享教程、补充配置说明，或修正文档中的错误，都能帮助下一位服主少走弯路。</p>
      </div>
      <a class="button-contribute" href="https://github.com/MCTranslate/MCHive" target="_blank" rel="noreferrer">
        <AppIcon name="github" :size="18" />参与 MCHive <AppIcon name="arrow-up-right" :size="15" />
      </a>
    </section>
  </div>
</template>

<style scoped>
.home-page { color: var(--text-primary); overflow-x: clip; }
.content-width { width: min(var(--page-width), calc(100% - 64px)); margin-inline: auto; }

/* ---------- Hero ---------- */
.hero-band {
  position: relative;
  overflow: hidden;
  background: var(--hero-bg);
  color: var(--hero-text);
  border-bottom: 3px solid var(--accent);
}
.hero-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(to right, var(--hero-grid) 1px, transparent 1px),
    linear-gradient(to bottom, var(--hero-grid) 1px, transparent 1px);
  background-size: 44px 44px;
  mask-image: radial-gradient(ellipse 75% 90% at 42% 38%, #000, transparent 78%);
  pointer-events: none;
}
.hero-hexes { position: absolute; inset: 0; pointer-events: none; }
.hero-hexes span { position: absolute; display: block; background: rgba(245,158,11,.1); }
.hero-hexes span:nth-child(1) { width: 190px; height: 214px; right: -52px; top: -86px; }
.hero-hexes span:nth-child(2) { width: 104px; height: 118px; right: 116px; top: 34px; background: rgba(245,158,11,.16); }
.hero-hexes span:nth-child(3) { width: 64px; height: 72px; right: 62px; top: 150px; }
.hero-hexes span:nth-child(4) { width: 84px; height: 96px; left: -38px; bottom: 34px; background: rgba(163,230,53,.08); }
.hero-hexes span:nth-child(5) { width: 44px; height: 50px; left: 58px; bottom: 118px; }
.hero-inner {
  position: relative;
  width: min(var(--page-width), calc(100% - 64px));
  margin: auto;
  display: grid;
  grid-template-columns: 1.05fr .95fr;
  align-items: center;
  gap: 44px;
  padding: 72px 0 60px;
}
.hero-copy { max-width: 620px; min-width: 0; }
.hero-eyebrow { color: #fbbf24; }
.status-dot {
  width: 8px; height: 8px; flex: none;
  background: #f59e0b;
  clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%);
  box-shadow: 0 0 14px rgba(245,158,11,.9);
}
.hero-copy h1 {
  margin: 22px 0 0;
  font-size: clamp(40px, 4.6vw, 58px);
  line-height: 1.14;
  font-weight: 800;
  letter-spacing: -.015em;
}
.hero-break { display: none; }
.hero-highlight { color: #fbbf24; }
.hero-description {
  max-width: 540px;
  margin: 20px 0 0;
  color: #cfc3ab;
  font-size: 15px;
  line-height: 1.9;
}
.hero-search {
  width: min(520px, 100%);
  min-height: 56px;
  margin-top: 30px;
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 6px 6px 6px 17px;
  border: 1.5px solid #1c1917;
  border-radius: var(--radius);
  background: #fffdf8;
  color: #6b6259;
  box-shadow: 5px 5px 0 rgba(245,158,11,.85);
  transition: all .2s var(--ease-standard);
}
.hero-search:focus-within {
  transform: translate(-1px, -1px);
  box-shadow: 7px 7px 0 rgba(245,158,11,.95);
}
.hero-search input {
  min-width: 0; flex: 1; height: 44px;
  border: 0; outline: 0; background: transparent;
  color: #1c1917; font-size: 14.5px;
}
.hero-search input::placeholder { color: #8a7f6f; }
.hero-search button {
  display: inline-flex; align-items: center; gap: 8px;
  min-height: 44px; padding: 0 17px;
  border: 1.5px solid #1c1917; border-radius: 9px;
  background: #d97706; color: #fffbeb;
  font-weight: 700; font-size: 13px;
  cursor: pointer;
  transition: all .18s var(--ease-standard);
}
.hero-search button:hover { background: #b45309; }
.hero-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; margin-top: 24px; }
.button-primary, .button-ghost, .button-outline, .button-contribute {
  min-height: 46px;
  display: inline-flex; align-items: center; justify-content: center;
  gap: 9px; padding: 0 19px;
  border-radius: 10px;
  text-decoration: none; font-size: 13.5px; font-weight: 700;
  transition: all .18s var(--ease-standard); cursor: pointer;
}
.button-primary {
  border: 1.5px solid #1c1917;
  background: #f59e0b;
  color: #1c1005;
  box-shadow: 4px 4px 0 rgba(0,0,0,.85);
}
.button-primary:hover { background: #fbbf24; transform: translate(-1px,-1px); box-shadow: 5px 5px 0 rgba(0,0,0,.85); }
.button-ghost {
  border: 1.5px solid rgba(251,191,36,.5);
  background: rgba(255,253,248,.05);
  color: #faf6ec;
}
.button-ghost:hover { border-color: #fbbf24; color: #fbbf24; transform: translateY(-1px); }
.hero-metrics { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 36px; }
.metric {
  display: flex; align-items: baseline; gap: 8px;
  padding: 10px 15px;
  border: 1.5px solid rgba(251,191,36,.32);
  border-radius: 10px;
  background: rgba(255,253,248,.045);
}
.metric strong { color: #fbbf24; font: 800 19px var(--font-mono); }
.metric small { color: #b8ab94; font-size: 11.5px; }

/* Hero visual：蓝图控制台 */
.hero-visual {
  position: relative;
  width: 100%;
  max-width: 480px;
  justify-self: end;
  height: 348px;
  overflow: hidden;
  border: 1.5px solid rgba(251,191,36,.55);
  border-radius: var(--radius-lg);
  background: rgba(20,17,13,.72);
  box-shadow: 8px 8px 0 rgba(0,0,0,.55);
}
.visual-topline, .visual-bottomline {
  display: flex; align-items: center; gap: 12px;
  color: #a89a85;
  font: 700 9.5px var(--font-mono);
  letter-spacing: .16em;
}
.visual-topline {
  position: relative; z-index: 3;
  padding: 14px 18px;
  border-bottom: 1px solid rgba(251,191,36,.22);
  background: rgba(255,253,248,.04);
}
.visual-dots { display: inline-flex; gap: 6px; }
.visual-dots i { width: 9px; height: 9px; border-radius: 50%; background: #d97706; }
.visual-dots i:nth-child(2) { background: #f59e0b; }
.visual-dots i:nth-child(3) { background: #a3e635; }
.visual-route { margin-left: auto; color: #fbbf24; }
.visual-bottomline {
  position: absolute; bottom: 0; left: 0; right: 0; z-index: 3;
  justify-content: space-between;
  padding: 13px 18px;
  border-top: 1px solid rgba(251,191,36,.22);
  background: rgba(255,253,248,.04);
  font-size: 8.5px;
}
.visual-bottomline span:first-child { display: inline-flex; align-items: center; gap: 8px; color: #e7ddcb; }
.visual-bottomline b {
  width: 7px; height: 7px;
  background: #a3e635;
  clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%);
}
.visual-network { position: absolute; inset: 58px 22px 54px; }
.node {
  position: absolute; z-index: 2;
  display: flex; align-items: center; gap: 10px;
  min-width: 128px;
  padding: 10px 13px;
  border: 1.5px solid rgba(251,191,36,.4);
  border-radius: 11px;
  background: #241d15;
  color: #faf6ec;
  box-shadow: 3px 3px 0 rgba(0,0,0,.6);
  transition: all .22s var(--ease-spring);
}
.node:hover { border-color: #fbbf24; transform: translate(-1px,-2px); box-shadow: 5px 5px 0 rgba(0,0,0,.6); }
.node > span { display: flex; flex-direction: column; gap: 2px; }
.node b { font-size: 12.5px; font-weight: 700; line-height: 1.2; }
.node small { color: #a89a85; font: 700 8px var(--font-mono); letter-spacing: .12em; }
.node i {
  position: absolute; right: 9px; top: 7px;
  color: #f59e0b; font: 700 8.5px var(--font-mono); font-style: normal;
}
.node-icon {
  display: grid !important; place-items: center;
  width: 36px; height: 36px; flex: none;
  border-radius: 9px;
  background: rgba(245,158,11,.16);
  color: #fbbf24;
}
.node-core {
  left: 50%; top: 50%;
  transform: translate(-50%, -50%);
  min-width: 158px;
  padding: 12px 16px;
  border-color: #f59e0b;
  background: #2c2113;
}
.node-core:hover { transform: translate(calc(-50% - 1px), calc(-50% - 2px)); }
.node-java { left: 1%; top: 3%; }
.node-paper { right: 0; top: 6%; }
.node-plugin { left: 0; bottom: 2%; }
.node-world { right: 0; bottom: 0; }
.route-line {
  position: absolute; z-index: 1; height: 2px;
  transform-origin: left center;
  background: repeating-linear-gradient(90deg, rgba(245,158,11,.75) 0 6px, transparent 6px 12px);
  opacity: .65;
}
.line-a { left: 29%; top: 29%; width: 27%; transform: rotate(32deg); }
.line-b { left: 56%; top: 43%; width: 25%; transform: rotate(-30deg); }
.line-c { left: 28%; top: 74%; width: 28%; transform: rotate(-32deg); }
.line-d { left: 57%; top: 62%; width: 26%; transform: rotate(31deg); }
.hero-edge {
  position: relative;
  width: min(var(--page-width), calc(100% - 64px));
  margin: auto;
  padding: 0 0 18px;
  display: flex; justify-content: space-between; gap: 16px;
  color: #8f8271;
  font: 700 9.5px var(--font-mono);
  letter-spacing: .16em;
}
.hero-edge-note { display: inline-flex; align-items: center; gap: 7px; color: #cfc3ab; }

/* ---------- Section headings ---------- */
.section-heading { display: flex; align-items: end; justify-content: space-between; gap: 24px; }
.section-heading h2, .plugin-heading h2, .contribute-section h2 {
  margin: 12px 0 0;
  font-size: 29px;
  line-height: 1.28;
  font-weight: 800;
  letter-spacing: -.01em;
}
.split-heading > p { max-width: 330px; margin: 0; color: var(--text-muted); font-size: 13.5px; line-height: 1.75; }
.inline-link {
  display: inline-flex; align-items: center; gap: 8px;
  min-height: 42px;
  padding: 0 6px;
  color: var(--accent-strong);
  font-size: 13px; font-weight: 700;
  text-decoration: none; white-space: nowrap;
  transition: gap .2s var(--ease-standard), color .2s;
}
.inline-link:hover { gap: 13px; color: var(--accent-hover); }

/* ---------- Audience ---------- */
.audience-section { padding-top: 68px; padding-bottom: 76px; }
.audience-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); margin-top: 30px; gap: 14px; }
.audience-item {
  min-width: 0; min-height: 104px;
  display: flex; align-items: center; gap: 17px;
  padding: 20px 22px;
  border: 1.5px solid var(--border-strong);
  border-radius: var(--radius-lg);
  background: var(--bg-card);
  color: inherit; text-decoration: none;
  transition: all .2s var(--ease-standard);
}
.audience-item:hover {
  border-color: var(--text-primary);
  transform: translate(-2px, -2px);
  box-shadow: 5px 5px 0 var(--accent);
}
.audience-icon {
  display: grid; place-items: center;
  width: 50px; height: 50px; flex: none;
  border: 1.5px solid var(--text-primary);
  border-radius: 13px;
  box-shadow: 3px 3px 0 var(--text-primary);
}
.tone-amber { background: #fef3c7; color: #92400e; }
.tone-green { background: #ecfccb; color: #3f6212; }
.tone-red { background: #fee2e2; color: #991b1b; }
.tone-blue { background: #dbeafe; color: #1e40af; }
.audience-copy { display: flex; flex-direction: column; gap: 6px; min-width: 0; flex: 1; }
.audience-copy b { font-size: 15.5px; font-weight: 750; }
.audience-copy small { color: var(--text-muted); font-size: 12.5px; line-height: 1.65; }
.audience-arrow {
  display: grid; place-items: center;
  width: 38px; height: 38px; flex: none;
  border: 1.5px solid var(--border);
  border-radius: 50%;
  color: var(--accent-strong);
  transition: all .2s var(--ease-spring);
}
.audience-item:hover .audience-arrow {
  border-color: var(--text-primary);
  background: var(--accent);
  color: var(--button-text);
  transform: translateX(3px);
}

/* ---------- Path ---------- */
.path-section {
  padding: 62px 0;
  background:
    radial-gradient(circle at 1px 1px, var(--border) 1px, transparent 0) 0 0 / 26px 26px,
    var(--bg-secondary);
  border-block: 1.5px solid var(--border);
}
.path-track {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-top: 34px;
}
.path-step {
  position: relative;
  min-height: 132px;
  display: flex; flex-direction: column; gap: 13px;
  padding: 18px;
  border: 1.5px solid var(--border-strong);
  border-radius: var(--radius);
  background: var(--bg-card);
  text-decoration: none; color: inherit;
  transition: all .2s var(--ease-standard);
}
.path-step:hover {
  border-color: var(--text-primary);
  transform: translate(-2px, -2px);
  box-shadow: 5px 5px 0 var(--accent);
}
.step-icon {
  display: grid; place-items: center;
  width: 44px; height: 44px;
  border: 1.5px solid var(--text-primary);
  border-radius: 11px;
  background: var(--accent-dim);
  color: var(--accent-strong);
  box-shadow: 2.5px 2.5px 0 var(--text-primary);
}
.step-copy { display: flex; flex-direction: column; gap: 5px; }
.step-copy b { font-size: 14.5px; font-weight: 750; }
.step-copy small { color: var(--text-muted); font-size: 11.5px; line-height: 1.6; }
.step-number {
  position: absolute; right: 15px; top: 14px;
  color: var(--accent);
  font: 800 15px var(--font-mono);
  opacity: .55;
}
.step-connector {
  position: absolute; right: -15px; top: 38px;
  width: 14px;
  border-top: 2px dashed var(--accent);
  opacity: .55;
  z-index: 1;
}
.path-step:nth-child(4n) .step-connector { display: none; }
.path-foot {
  display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap;
  margin-top: 24px;
  color: var(--text-muted); font-size: 12px; font-weight: 600;
}
.path-foot span { display: inline-flex; align-items: center; gap: 7px; }
.path-foot :deep(.app-icon) { color: var(--accent-strong); }

/* ---------- Knowledge ---------- */
.knowledge-section { padding-top: 76px; padding-bottom: 76px; }
.knowledge-layout {
  display: grid;
  grid-template-columns: .82fr 1.18fr;
  gap: 22px;
  margin-top: 32px;
  align-items: stretch;
}
.knowledge-intro {
  position: relative;
  overflow: hidden;
  display: flex; flex-direction: column;
  padding: 32px;
  border: 1.5px solid #1c1917;
  border-radius: var(--radius-lg);
  background:
    radial-gradient(circle at 1px 1px, rgba(251,191,36,.18) 1px, transparent 0) 0 0 / 24px 24px,
    linear-gradient(155deg, #292018, #1c1917 65%);
  color: #faf6ec;
  box-shadow: 6px 6px 0 var(--accent);
}
.knowledge-hexes { position: absolute; inset: 0; pointer-events: none; }
.knowledge-hexes span { position: absolute; display: block; background: rgba(245,158,11,.13); }
.knowledge-hexes span:nth-child(1) { width: 130px; height: 146px; right: -42px; top: -58px; }
.knowledge-hexes span:nth-child(2) { width: 68px; height: 78px; right: 66px; top: 42px; }
.knowledge-hexes span:nth-child(3) { width: 46px; height: 52px; right: 22px; bottom: 30px; background: rgba(163,230,53,.1); }
.knowledge-index {
  position: relative;
  color: #fbbf24;
  font: 700 10px var(--font-mono);
  letter-spacing: .2em;
}
.knowledge-intro h3 {
  position: relative;
  margin: 20px 0 0;
  font-size: 27px; line-height: 1.4; font-weight: 800;
}
.knowledge-intro p {
  position: relative;
  max-width: 300px;
  margin: 16px 0 0;
  color: #cfc3ab;
  font-size: 13px; line-height: 1.85;
}
.knowledge-intro > a {
  position: relative;
  display: inline-flex; align-items: center; gap: 8px;
  align-self: flex-start;
  min-height: 44px;
  margin-top: auto;
  padding: 0 17px;
  border: 1.5px solid #1c1917;
  border-radius: 10px;
  background: #f59e0b;
  color: #1c1005;
  font-size: 13px; font-weight: 750;
  text-decoration: none;
  box-shadow: 3px 3px 0 rgba(0,0,0,.8);
  transition: all .18s var(--ease-standard);
}
.knowledge-intro > a:hover { background: #fbbf24; transform: translate(-1px,-1px); box-shadow: 4px 4px 0 rgba(0,0,0,.8); }
.category-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.category-row {
  min-height: 96px;
  display: flex; align-items: center; gap: 14px;
  padding: 16px;
  border: 1.5px solid var(--border-strong);
  border-radius: var(--radius);
  background: var(--bg-card);
  text-decoration: none; color: inherit;
  transition: all .2s var(--ease-standard);
}
.category-row:hover {
  border-color: var(--text-primary);
  transform: translate(-2px, -2px);
  box-shadow: 4px 4px 0 var(--accent);
}
.category-icon {
  display: grid; place-items: center;
  width: 46px; height: 46px; flex: none;
  border: 1.5px solid var(--text-primary);
  border-radius: 12px;
  background: var(--accent-dim);
  color: var(--accent-strong);
  box-shadow: 2.5px 2.5px 0 var(--text-primary);
}
.category-copy { display: flex; flex: 1; min-width: 0; flex-direction: column; gap: 5px; }
.category-copy b { font-size: 14px; font-weight: 750; }
.category-copy small { color: var(--text-muted); font-size: 11.5px; line-height: 1.55; }
.category-num { color: var(--text-muted); font: 700 10px var(--font-mono); opacity: .65; }
.category-arrow { display: grid; place-items: center; color: var(--text-muted); transition: all .2s var(--ease-spring); }
.category-row:hover .category-arrow { color: var(--accent-strong); transform: translate(2px,-2px); }

/* ---------- Latest ---------- */
.latest-section { padding-bottom: 76px; }
.latest-list {
  margin-top: 30px;
  padding: 8px;
  border: 1.5px solid var(--border-strong);
  border-radius: var(--radius-lg);
  background: var(--bg-card);
  box-shadow: var(--shadow);
}
.latest-row {
  min-height: 84px;
  display: flex; align-items: center; gap: 17px;
  padding: 14px 16px;
  border-bottom: 1.5px dashed var(--border);
  border-radius: var(--radius);
  color: inherit; text-decoration: none;
  transition: all .18s var(--ease-standard);
}
.latest-row:last-child { border-bottom: 0; }
.latest-row:hover { background: var(--surface-accent); }
.latest-icon {
  display: grid; place-items: center;
  width: 48px; height: 48px; flex: none;
  border: 1.5px solid var(--text-primary);
  border-radius: 12px;
  background: var(--accent-2-dim);
  color: var(--accent-2);
  box-shadow: 2.5px 2.5px 0 var(--text-primary);
}
.latest-main { display: flex; flex-direction: column; gap: 5px; flex: 1; min-width: 0; }
.latest-main b { font-size: 15px; font-weight: 750; }
.latest-main small {
  color: var(--text-muted); font-size: 12px; line-height: 1.6;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.latest-tags { display: flex; gap: 6px; flex: none; }
.latest-tags i {
  padding: 4px 10px;
  border: 1px solid var(--border);
  border-radius: var(--radius-full);
  background: var(--surface);
  color: var(--text-muted);
  font-size: 10.5px; font-style: normal; font-weight: 600;
}
.latest-number { color: var(--accent); font: 800 14px var(--font-mono); opacity: .55; }
.latest-arrow { display: grid; place-items: center; color: var(--text-muted); transition: all .2s var(--ease-spring); }
.latest-row:hover .latest-arrow { color: var(--accent-strong); transform: translate(2px,-2px); }

/* ---------- Plugins ---------- */
.plugins-section {
  padding: 64px 0 68px;
  background:
    radial-gradient(circle at 1px 1px, var(--border) 1px, transparent 0) 0 0 / 26px 26px,
    var(--bg-secondary);
  border-block: 1.5px solid var(--border);
}
.plugins-inner { display: flex; flex-direction: column; gap: 28px; }
.plugin-heading { display: flex; justify-content: space-between; align-items: end; gap: 24px; }
.plugin-heading p { margin: 13px 0 0; color: var(--text-muted); font-size: 13.5px; line-height: 1.75; }
.button-outline {
  flex: none;
  border: 1.5px solid var(--text-primary);
  background: var(--bg-card);
  color: var(--text-primary);
  box-shadow: 3px 3px 0 var(--text-primary);
}
.button-outline:hover {
  background: var(--accent);
  color: var(--button-text);
  transform: translate(-1px,-1px);
  box-shadow: 4px 4px 0 var(--text-primary);
}
.plugin-category-tabs {
  display: flex;
  gap: 9px;
  overflow-x: auto;
  padding: 4px 4px 12px;
  margin: -4px;
  scrollbar-width: thin;
}
.plugin-category-tabs button {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 42px;
  padding: 0 15px;
  border: 1.5px solid var(--border-strong);
  border-radius: var(--radius-full);
  background: var(--bg-card);
  color: var(--text-secondary);
  font-size: 12.5px;
  font-weight: 650;
  cursor: pointer;
  transition: all .18s var(--ease-standard);
}
.plugin-category-tabs button span {
  padding: 2px 7px;
  border-radius: var(--radius-full);
  background: var(--bg-tertiary);
  color: var(--text-muted);
  font: 700 10px var(--font-mono);
}
.plugin-category-tabs button:hover {
  border-color: var(--text-primary);
  color: var(--text-primary);
  transform: translateY(-1px);
}
.plugin-category-tabs button.active {
  border-color: var(--text-primary);
  background: var(--text-primary);
  color: var(--bg-primary);
  box-shadow: 3px 3px 0 var(--accent);
}
.plugin-category-tabs button.active span { background: var(--accent); color: var(--button-text); }
.plugin-category-panel { display: flex; flex-direction: column; gap: 16px; }
.plugin-category-head { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.plugin-category-icon {
  display: grid; place-items: center;
  width: 40px; height: 40px;
  border: 1.5px solid var(--text-primary);
  border-radius: 10px;
  background: var(--accent);
  color: var(--button-text);
  box-shadow: 2.5px 2.5px 0 var(--text-primary);
}
.plugin-category-head h3 { margin: 0; font-size: 17px; font-weight: 800; }
.plugin-category-note { color: var(--text-muted); font-size: 12px; }
.plugin-category-head a {
  display: inline-flex; align-items: center; gap: 7px;
  min-height: 40px;
  margin-left: auto;
  padding: 0 6px;
  color: var(--accent-strong);
  font-size: 12.5px; font-weight: 700;
  text-decoration: none;
  transition: gap .2s var(--ease-standard);
}
.plugin-category-head a:hover { gap: 12px; }
.plugin-preview-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}
.plugin-preview {
  min-height: 116px;
  display: flex;
  align-items: flex-start;
  gap: 15px;
  padding: 18px;
  border: 1.5px solid var(--border-strong);
  border-radius: var(--radius-lg);
  background: var(--bg-card);
  text-decoration: none;
  color: inherit;
  transition: all .2s var(--ease-standard);
}
.plugin-preview:hover {
  border-color: var(--text-primary);
  transform: translate(-2px, -2px);
  box-shadow: 5px 5px 0 var(--accent);
}
.plugin-tile {
  display: grid; place-items: center;
  width: 52px; height: 52px; flex: none;
  border: 1.5px solid var(--text-primary);
  border-radius: 13px;
  box-shadow: 3px 3px 0 var(--text-primary);
}
.plugin-preview-copy { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 6px; }
.plugin-preview-copy b { font-size: 15px; font-weight: 750; }
.plugin-preview-copy small {
  display: -webkit-box;
  overflow: hidden;
  color: var(--text-muted);
  font-size: 12px;
  line-height: 1.65;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}
.plugin-badges { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; }
.plugin-badges i {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 3px 9px;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-full);
  background: var(--surface-accent);
  color: var(--accent-strong);
  font-size: 10.5px;
  font-style: normal;
  font-weight: 700;
}
.badge-dot {
  width: 6px; height: 6px;
  background: var(--accent-2);
  clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%);
}
.plugin-preview-arrow { display: grid; place-items: center; color: var(--text-muted); transition: all .2s var(--ease-spring); }
.plugin-preview:hover .plugin-preview-arrow { color: var(--accent-strong); transform: translate(2px,-2px); }

/* ---------- Contribute ---------- */
.contribute-section {
  position: relative;
  overflow: hidden;
  min-height: 224px;
  display: flex; align-items: center;
  justify-content: space-between; gap: 32px;
  padding: 42px;
  margin: 72px auto;
  border: 1.5px solid #1c1917;
  border-radius: var(--radius-lg);
  background: linear-gradient(130deg, #f59e0b 0%, #d97706 58%, #b45309 100%);
  color: #fffbeb;
  box-shadow: 7px 7px 0 var(--text-primary);
}
.contribute-hexes { position: absolute; inset: 0; pointer-events: none; }
.contribute-hexes span { position: absolute; display: block; background: rgba(28,25,23,.13); }
.contribute-hexes span:nth-child(1) { width: 170px; height: 192px; right: -44px; top: -84px; }
.contribute-hexes span:nth-child(2) { width: 92px; height: 104px; right: 104px; bottom: -48px; background: rgba(255,251,235,.16); }
.contribute-hexes span:nth-child(3) { width: 54px; height: 62px; left: 42%; top: -28px; }
.contribute-copy { position: relative; max-width: 620px; }
.contribute-eyebrow { color: #fffbeb; }
.contribute-eyebrow::before { background: #1c1917; }
.contribute-section h2 { color: #fffbeb; }
.contribute-section p { margin: 15px 0 0; color: rgba(255,251,235,.88); font-size: 13.5px; line-height: 1.85; }
.button-contribute {
  position: relative;
  flex: none;
  border: 1.5px solid #1c1917;
  background: #1c1917;
  color: #fbbf24;
  box-shadow: 4px 4px 0 rgba(0,0,0,.45);
}
.button-contribute:hover { transform: translate(-1px,-1px); box-shadow: 5px 5px 0 rgba(0,0,0,.45); color: #fde68a; }
.mobile-break { display: none; }

/* ---------- Responsive ---------- */
@media (max-width: 1020px) {
  .hero-inner { grid-template-columns: 1fr .86fr; gap: 28px; }
  .hero-visual { height: 330px; }
  .node { min-width: 116px; }
  .path-track { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .path-step:nth-child(2n) .step-connector { display: none; }
  .path-step:nth-child(4n) .step-connector { display: none; }
}
@media (max-width: 820px) {
  .hero-inner { grid-template-columns: 1fr; padding: 56px 0 44px; }
  .hero-copy { max-width: 680px; }
  .hero-visual { max-width: 560px; justify-self: start; }
  .knowledge-layout { grid-template-columns: 1fr; }
  .knowledge-intro { min-height: 300px; }
  .knowledge-intro > a { margin-top: 28px; }
}
@media (max-width: 700px) {
  .content-width, .hero-inner, .hero-edge { width: calc(100% - 36px); }
  .hero-inner { padding: 46px 0 34px; gap: 34px; }
  .hero-copy h1 { font-size: 39px; }
  .hero-break { display: initial; }
  .hero-description { font-size: 13.5px; }
  .hero-search { min-height: 54px; padding-left: 14px; }
  .hero-search input { font-size: 13.5px; }
  .hero-search button { padding: 0 13px; }
  .hero-actions { gap: 10px; }
  .button-primary, .button-ghost { min-height: 44px; padding: 0 15px; }
  .hero-metrics { gap: 8px; margin-top: 28px; }
  .metric { padding: 8px 11px; }
  .metric strong { font-size: 16px; }
  .hero-visual { height: 300px; box-shadow: 6px 6px 0 rgba(0,0,0,.55); }
  .visual-network { inset: 54px 12px 50px; }
  .node { min-width: 108px; padding: 8px 10px; gap: 8px; }
  .node b { font-size: 11px; }
  .node-icon { width: 31px; height: 31px; }
  .node-core { min-width: 138px; }
  .hero-edge { font-size: 8.5px; }

  .audience-section { padding-top: 48px; padding-bottom: 54px; }
  .section-heading h2, .plugin-heading h2 { font-size: 24px; }
  .split-heading > p { display: none; }
  .audience-grid { grid-template-columns: 1fr; margin-top: 22px; }
  .audience-item { min-height: 88px; padding: 16px; gap: 14px; }
  .audience-icon { width: 46px; height: 46px; }

  .path-section { padding: 46px 0; }
  .path-heading { display: block; }
  .path-heading .inline-link { margin-top: 8px; }
  .path-track { grid-template-columns: 1fr; margin-top: 24px; }
  .path-step { min-height: 0; flex-direction: row; align-items: center; padding: 15px 16px; }
  .step-copy { flex: 1; }
  .step-number { position: static; }
  .step-connector { display: none !important; }

  .knowledge-section { padding-top: 52px; padding-bottom: 52px; }
  .knowledge-layout { margin-top: 24px; }
  .knowledge-intro { padding: 26px; box-shadow: 5px 5px 0 var(--accent); }
  .category-list { grid-template-columns: 1fr; }
  .category-row { min-height: 82px; }
  .category-num { display: none; }

  .latest-section { padding-bottom: 54px; }
  .latest-list { margin-top: 22px; padding: 6px; }
  .latest-row { min-height: 80px; gap: 13px; padding: 12px; }
  .latest-main small {
    display: -webkit-box;
    white-space: normal;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
  }
  .latest-tags, .latest-number { display: none; }

  .plugins-section { padding: 46px 0 50px; }
  .plugin-heading { display: block; }
  .button-outline { margin-top: 20px; }
  .plugin-preview-grid { grid-template-columns: 1fr; }
  .plugin-category-head a { margin-left: 0; }

  .contribute-section {
    display: block;
    padding: 30px 26px;
    margin: 48px auto;
    box-shadow: 5px 5px 0 var(--text-primary);
  }
  .contribute-section h2 { font-size: 24px; }
  .button-contribute { margin-top: 24px; }
  .mobile-break { display: initial; }
}
@media (max-width: 380px) {
  .content-width, .hero-inner, .hero-edge { width: calc(100% - 30px); }
  .hero-copy h1 { font-size: 35px; }
  .hero-search button span { display: none; }
  .hero-search button { padding: 0 14px; }
  .node { min-width: 98px; }
  .node-core { min-width: 126px; }
  .audience-arrow { display: none; }
}
</style>
