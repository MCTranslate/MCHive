<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import { cores, coreById, coresCheckedAt } from '../data/cores.js'

const route = useRoute()
const router = useRouter()

const TYPE_LABELS = {
  plugin: '插件端',
  hybrid: '混合端',
  mod: '模组端',
  proxy: '代理端',
  bedrock: '基岩端',
  independent: '独立实现'
}
const TYPE_ICONS = {
  plugin: 'puzzle',
  hybrid: 'layers',
  mod: 'box',
  proxy: 'network',
  bedrock: 'phone',
  independent: 'cpu'
}
const STATUS_LABELS = { active: '活跃', stale: '放缓', archived: '已归档' }

const activeCount = computed(() => cores.filter(c => c.status === 'active').length)
const typeCounts = computed(() => {
  const counts = { all: cores.length }
  for (const core of cores) counts[core.type] = (counts[core.type] || 0) + 1
  return counts
})
const typeOptions = computed(() => [
  { value: 'all', label: '全部' },
  ...Object.keys(TYPE_LABELS).map(value => ({ value, label: TYPE_LABELS[value] }))
])

// ---------- 筛选 ----------
const query = ref(String(route.query.q || ''))
const activeType = ref(TYPE_LABELS[route.query.type] ? route.query.type : 'all')
const activeStatus = ref(['active', 'stale', 'archived'].includes(route.query.status) ? route.query.status : 'all')
const sortMode = ref(['recommended', 'stars', 'recent'].includes(route.query.sort) ? route.query.sort : 'recommended')

const STATUS_ORDER = { active: 0, stale: 1, archived: 2 }
const filtered = computed(() => {
  const tokens = query.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean)
  const result = cores.filter(core => {
    if (activeType.value !== 'all' && core.type !== activeType.value) return false
    if (activeStatus.value !== 'all' && core.status !== activeStatus.value) return false
    if (!tokens.length) return true
    const haystack = [core.name, core.repo, core.upstream, core.suitable, core.mc, ...(core.tags || [])]
      .join(' ').toLocaleLowerCase()
    return tokens.every(token => haystack.includes(token))
  })
  return [...result].sort((a, b) => {
    if (sortMode.value === 'stars') return (b.stars ?? -1) - (a.stars ?? -1)
    if (sortMode.value === 'recent') return String(b.lastPush).localeCompare(String(a.lastPush))
    return STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || (b.stars ?? -1) - (a.stars ?? -1)
  })
})

watch([query, activeType, activeStatus, sortMode], () => {
  const nextQuery = {}
  if (query.value.trim()) nextQuery.q = query.value.trim()
  if (activeType.value !== 'all') nextQuery.type = activeType.value
  if (activeStatus.value !== 'all') nextQuery.status = activeStatus.value
  if (sortMode.value !== 'recommended') nextQuery.sort = sortMode.value
  if (JSON.stringify(nextQuery) !== JSON.stringify(route.query)) {
    router.replace({ path: route.path, query: nextQuery })
  }
}, { flush: 'post' })

function clearFilters() {
  query.value = ''
  activeType.value = 'all'
  activeStatus.value = 'all'
  sortMode.value = 'recommended'
}

const highlightedId = ref('')
async function jumpToCore(id) {
  clearFilters()
  await nextTick()
  const el = document.getElementById(`core-${id}`)
  if (!el) return
  el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  highlightedId.value = id
  window.setTimeout(() => { if (highlightedId.value === id) highlightedId.value = '' }, 2400)
}

// ---------- 三问决策向导 ----------
const answers = ref({ mod: '', play: '', scale: '' })
const questions = [
  {
    key: 'mod',
    title: '① 要装 Mod 吗？',
    options: [
      { value: 'none', label: '不装 Mod，只用插件' },
      { value: 'forge', label: 'Forge / NeoForge Mod + 插件' },
      { value: 'fabric', label: 'Fabric Mod + 插件' },
      { value: 'modonly', label: '只要 Mod，不要插件' }
    ]
  },
  {
    key: 'play',
    title: '② 主要玩法是？',
    options: [
      { value: 'survival', label: '原版生存' },
      { value: 'rpg', label: 'RPG / 小游戏 / 玩法服' },
      { value: 'redstone', label: '生电 / 红石' },
      { value: 'network', label: '大型群组（多子服）' },
      { value: 'bedrock', label: '基岩版玩家为主' }
    ]
  },
  {
    key: 'scale',
    title: '③ 规模或特殊需求？',
    options: [
      { value: 'normal', label: '普通规模（100 人内）' },
      { value: 'large', label: '100+ 人同服' },
      { value: 'perf', label: '极致性能' },
      { value: 'cross', label: '跨服群组架构' }
    ]
  }
]
const answeredCount = computed(() => Object.values(answers.value).filter(Boolean).length)
const wizardSkipped = ref(false)

const recommendation = computed(() => {
  const { mod, play, scale } = answers.value
  if (answeredCount.value < 3) return null
  const pick = (primary, alternatives, reason) => ({
    primary: coreById[primary],
    alternatives: alternatives.map(id => coreById[id]).filter(Boolean),
    reason
  })
  if (play === 'bedrock') {
    return pick('endstone', ['powernukkitx', 'nukkit'],
      '基岩版玩家为主就选原生基岩端：Endstone 是 BDS 官方服务端之上的插件层，兼容与性能最稳；PowerNukkitX / Nukkit 是独立实现，插件生态与之不同。若同时要 Java 版玩家进来，另看 Geyser 方案而不是换核心。')
  }
  if (scale === 'cross' || play === 'network') {
    return pick('velocity', ['paper', 'folia'],
      '群组服先定代理端：Velocity 是当前主流代理，后端子服再按玩法选 Paper（常规）或 Folia（单子服人多）。代理本身不跑世界，不要把插件都堆在代理上。')
  }
  if (mod === 'forge') {
    return pick('arclight', ['youer'],
      'Forge/NeoForge Mod + Bukkit 插件的混合端首选 Arclight（生态与维护最成熟）；Youer 是新兴的 NeoForge 混合端，可作备选。混合端兼容坑多，Mod 与插件逐个在测试服验证再上线。')
  }
  if (mod === 'fabric') {
    return pick('cardboard', ['silkard'],
      'Fabric Mod + Bukkit 插件走 Cardboard；Silkard 是更新的备选。注意 Fabric 混合端的插件兼容面比 Forge 混合端更窄，核心插件先逐个验证。')
  }
  if (mod === 'modonly') {
    return pick('neoforge', ['fabric', 'forge'],
      '只要 Mod 不要插件：新整合包优先 NeoForge，老包/轻量包看 Fabric，Forge 只在整合包明确要求时用。服务端核心与整合包的加载器必须一致。')
  }
  if (play === 'redstone') {
    return pick('leaves', ['lophine', 'mili'],
      '生电/红石要原版时序与特性还原：Leaves 专为生电服维护；Lophine 同为生电向 fork；Mili 也是生电向但更新已放缓，选前先确认你的 MC 版本有对应构建。')
  }
  if (scale === 'large' || scale === 'perf') {
    return pick('folia', ['canvas', 'pufferfish'],
      '单服人多、单核成瓶颈时 Folia 的区域化多线程收益最大，前提是插件都支持 Folia 调度；Canvas 是 Folia 系备选。Pufferfish 曾是性能向主流，但更新已放缓，新服慎选。')
  }
  if (play === 'rpg') {
    return pick('purpur', ['paper'],
      'RPG/玩法服常用 Purpur 的大量可配置开关（生物、机制微调）；不需要这些开关就直接 Paper，生态与文档最省心。')
  }
  return pick('paper', ['purpur', 'folia'],
    '普通插件服默认 Paper：性能、修复、API 与社区支持最均衡，绝大多数插件以它为基准。想要更多玩法开关看 Purpur，人多到单核瓶颈再考虑 Folia。')
})

function resetWizard() {
  answers.value = { mod: '', play: '', scale: '' }
  wizardSkipped.value = false
}

function formatStars(stars) {
  return stars >= 1000 ? `${(stars / 1000).toFixed(1).replace(/\.0$/, '')}k` : String(stars)
}
</script>

<template>
  <main class="core-page">
    <nav class="breadcrumb" aria-label="面包屑">
      <RouterLink to="/"><AppIcon name="home" :size="13" />首页</RouterLink>
      <AppIcon name="chevron-right" :size="12" class="crumb-sep" />
      <span aria-current="page">核心选择</span>
    </nav>

    <header class="core-header">
      <div class="header-copy">
        <span class="eyebrow">SERVER CORES</span>
        <h1>服务器核心选择</h1>
        <p>插件端、混合端、模组端、代理端、基岩端与独立实现，一共 {{ cores.length }} 个核心逐个核对过 GitHub 仓库。先用三问向导锁定方向，再在下方按类型、状态筛选对比。数据核对日期 {{ coresCheckedAt }}，来源 GitHub 仓库与官方页面；stars 与最近提交为核对时快照。</p>
      </div>
      <div class="core-stats" aria-label="核心统计">
        <div class="stat-card stat-primary">
          <strong>{{ cores.length }}</strong>
          <small>个核心</small>
        </div>
        <div class="stat-card stat-tertiary">
          <strong>{{ activeCount }}</strong>
          <small>个活跃维护</small>
        </div>
      </div>
    </header>

    <section v-if="!wizardSkipped" class="core-wizard" aria-label="三问决策向导">
      <div class="wizard-head">
        <h2><AppIcon name="target" :size="18" />三问选核心</h2>
        <div class="wizard-actions">
          <button type="button" class="wizard-link" @click="resetWizard">重置</button>
          <button type="button" class="wizard-link" @click="wizardSkipped = true">跳过向导</button>
        </div>
      </div>
      <div class="wizard-grid">
        <fieldset v-for="q in questions" :key="q.key" class="wizard-question">
          <legend>{{ q.title }}</legend>
          <button
            v-for="opt in q.options"
            :key="opt.value"
            type="button"
            class="wizard-option"
            :class="{ active: answers[q.key] === opt.value }"
            :aria-pressed="answers[q.key] === opt.value"
            @click="answers[q.key] = opt.value"
          >
            <AppIcon v-if="answers[q.key] === opt.value" name="check" :size="16" class="option-check" />
            <span>{{ opt.label }}</span>
          </button>
        </fieldset>
      </div>
      <div v-if="recommendation" class="wizard-result" role="status">
        <div class="result-main">
          <span class="result-label">首选</span>
          <button type="button" class="result-core" @click="jumpToCore(recommendation.primary.id)">
            {{ recommendation.primary.name }}
            <span class="status-badge" :class="'status-' + recommendation.primary.status">{{ STATUS_LABELS[recommendation.primary.status] }}</span>
          </button>
          <template v-if="recommendation.alternatives.length">
            <span class="result-label">备选</span>
            <button
              v-for="alt in recommendation.alternatives"
              :key="alt.id"
              type="button"
              class="result-core alt"
              @click="jumpToCore(alt.id)"
            >
              {{ alt.name }}
              <span class="status-badge" :class="'status-' + alt.status">{{ STATUS_LABELS[alt.status] }}</span>
            </button>
          </template>
        </div>
        <p class="result-reason">{{ recommendation.reason }}</p>
        <p class="result-hint">点名称跳到下方卡片看版本、注意事项与官方链接。</p>
      </div>
      <p v-else class="wizard-hint">回答三问后给出首选与备选（已答 {{ answeredCount }}/3）。</p>
    </section>
    <button v-else type="button" class="wizard-reopen" @click="wizardSkipped = false">
      <AppIcon name="target" :size="15" />打开三问选核心向导
    </button>

    <section class="core-filters" aria-label="核心筛选">
      <div class="category-chips">
        <button
          v-for="opt in typeOptions"
          :key="opt.value"
          type="button"
          class="category-chip"
          :class="{ active: activeType === opt.value }"
          :aria-pressed="activeType === opt.value"
          @click="activeType = opt.value"
        >
          <AppIcon :name="opt.value === 'all' ? 'layers' : TYPE_ICONS[opt.value]" :size="13" />
          {{ opt.label }}
          <span class="chip-count">{{ typeCounts[opt.value] || 0 }}</span>
        </button>
      </div>
      <div class="core-toolbar">
        <span class="result-summary">
          <AppIcon name="sliders" :size="15" />筛选结果 <b>{{ filtered.length }}</b>
        </span>
        <div class="toolbar-controls">
          <label class="select-control">
            <AppIcon name="gauge" :size="14" /><span>状态</span>
            <select v-model="activeStatus" aria-label="按维护状态筛选">
              <option value="all">全部状态</option>
              <option value="active">活跃</option>
              <option value="stale">放缓</option>
              <option value="archived">已归档</option>
            </select>
          </label>
          <label class="select-control">
            <AppIcon name="list" :size="14" /><span>排序</span>
            <select v-model="sortMode" aria-label="排序方式">
              <option value="recommended">推荐</option>
              <option value="stars">GitHub stars</option>
              <option value="recent">最近更新</option>
            </select>
          </label>
          <label class="core-search">
            <AppIcon name="search" :size="15" />
            <input v-model="query" placeholder="搜索核心、上游、标签" aria-label="搜索核心" />
            <button v-if="query" type="button" aria-label="清除搜索" @click="query = ''"><AppIcon name="x" :size="14" /></button>
          </label>
        </div>
      </div>
    </section>

    <div v-if="filtered.length" class="core-grid">
      <article
        v-for="core in filtered"
        :key="core.id"
        :id="`core-${core.id}`"
        class="core-card"
        :class="{ 'is-archived': core.status === 'archived', 'is-highlighted': highlightedId === core.id }"
      >
        <div class="core-card-head">
          <h3>{{ core.name }}</h3>
          <span class="status-badge" :class="'status-' + core.status">{{ STATUS_LABELS[core.status] }}</span>
        </div>
        <div class="core-badges">
          <span class="type-badge"><AppIcon :name="TYPE_ICONS[core.type]" :size="12" />{{ TYPE_LABELS[core.type] }}</span>
          <span v-if="core.stars != null" class="meta-badge"><AppIcon name="star" :size="12" />{{ formatStars(core.stars) }}</span>
          <span v-if="core.lastPush" class="meta-badge"><AppIcon name="clock" :size="12" />{{ core.lastPush }}</span>
        </div>
        <p class="core-upstream"><AppIcon name="layers" :size="13" />{{ core.upstream }}</p>
        <p v-if="core.mc" class="core-mc"><AppIcon name="package" :size="13" />{{ core.mc }}</p>
        <p class="core-suitable">{{ core.suitable }}</p>
        <p v-if="core.caution" class="core-caution" :class="{ 'caution-strong': core.status !== 'active' }">
          <AppIcon name="alert" :size="13" /><span>{{ core.caution }}</span>
        </p>
        <div v-if="core.tags?.length" class="core-tags">
          <i v-for="tag in core.tags" :key="tag">{{ tag }}</i>
        </div>
        <div class="core-links">
          <a v-if="core.repo" :href="`https://github.com/${core.repo}`" target="_blank" rel="noreferrer" class="core-link">
            <AppIcon name="github" :size="14" />{{ core.repo }}
          </a>
          <a v-if="core.url && core.url !== `https://github.com/${core.repo}`" :href="core.url" target="_blank" rel="noreferrer" class="core-link">
            <AppIcon name="arrow-up-right" :size="14" />官方页面
          </a>
        </div>
      </article>
    </div>
    <div v-else class="empty-state">
      <span class="icon"><AppIcon name="search" :size="26" /></span>
      <h3>没有匹配的核心，试试放宽筛选或换个关键词。</h3>
      <button type="button" class="btn btn-secondary" @click="clearFilters">清除筛选</button>
    </div>

    <p class="core-footnote">
      状态口径：活跃 = 近期仍有提交/发布；放缓 = 长时间未更新或官方宣布降速，新服慎选；已归档 = 仓库归档或项目终止，只作历史参考。
      选型细节见指南 <RouterLink to="/guide/choose-core">核心怎么选：决策树版</RouterLink>。
    </p>
  </main>
</template>

<style scoped>
/* Material Design 3 / Material You — CoreSelect
   颜色/形状/阴影全部走 --md-* 令牌，深色模式由令牌切换。 */
.core-page{
  --amber-container:color-mix(in srgb,#f59e0b 24%,var(--md-surface-container));
  --on-amber-container:color-mix(in srgb,#92400e 55%,var(--md-on-surface));
  width:min(var(--page-width,1180px),calc(100% - 2 * var(--gutter,24px)));
  margin:auto;padding:var(--page-top,28px) 0 calc(var(--page-bottom,72px) + env(safe-area-inset-bottom));
  color:var(--md-on-surface);
}
.breadcrumb{display:flex;align-items:center;gap:6px;color:var(--md-on-surface-variant);font-size:12px;line-height:16px;font-weight:500}
.breadcrumb a{display:inline-flex;align-items:center;gap:5px;padding:4px 8px;margin-left:-8px;border-radius:var(--md-shape-full,999px);color:var(--md-on-surface-variant);text-decoration:none}
.breadcrumb a:hover{background:color-mix(in srgb,var(--md-on-surface) 8%,transparent);color:var(--md-primary)}
.crumb-sep{opacity:.5}

/* 页头：headline + tonal 统计小卡 */
.core-header{display:flex;justify-content:space-between;align-items:flex-end;gap:32px;padding:28px 0 32px}
.eyebrow{display:block;color:var(--md-primary);font-size:12px;line-height:16px;font-weight:600;letter-spacing:.14em;text-transform:uppercase}
.core-header h1{margin:8px 0 0;font-size:clamp(32px,4.4vw,44px);line-height:1.16;font-weight:600;letter-spacing:-.01em;color:var(--md-on-surface)}
.core-header p{max-width:680px;margin:14px 0 0;color:var(--md-on-surface-variant);font-size:16px;line-height:26px}
.core-stats{display:flex;gap:12px;flex:none;padding-bottom:4px}
.stat-card{min-width:104px;padding:16px 20px;border-radius:var(--md-shape-lg,16px);text-align:left}
.stat-card strong{display:block;font-size:32px;line-height:40px;font-weight:600}
.stat-card small{display:block;margin-top:2px;font-size:12px;line-height:16px;font-weight:500;letter-spacing:.06em;opacity:.85}
.stat-primary{background:var(--md-primary-container);color:var(--md-on-primary-container)}
.stat-tertiary{background:var(--md-tertiary-container);color:var(--md-on-tertiary-container)}

/* 三问向导：primary-container tonal 大容器 */
.core-wizard{margin:0 0 8px;padding:28px;border-radius:var(--md-shape-xl,28px);background:var(--md-primary-container);color:var(--md-on-primary-container)}
.wizard-head{display:flex;align-items:center;justify-content:space-between;gap:16px}
.wizard-head h2{display:inline-flex;align-items:center;gap:10px;margin:0;font-size:22px;line-height:28px;font-weight:600}
.wizard-actions{display:inline-flex;gap:4px}
.wizard-link{border:0;background:transparent;color:var(--md-on-primary-container);font:inherit;font-size:14px;line-height:20px;font-weight:600;cursor:pointer;padding:8px 14px;border-radius:var(--md-shape-full,999px)}
.wizard-link:hover{background:color-mix(in srgb,var(--md-on-primary-container) 10%,transparent)}
.wizard-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;margin-top:22px}
.wizard-question{border:0;margin:0;padding:0;min-width:0}
.wizard-question legend{padding:0;margin-bottom:12px;font-size:16px;line-height:24px;font-weight:600}
/* 选项：outlined 卡片单选，选中 secondary-container + 勾 */
.wizard-option{
  display:flex;align-items:center;gap:8px;width:100%;text-align:left;margin-bottom:8px;min-height:48px;
  padding:12px 16px;border:1px solid var(--md-outline-variant);border-radius:var(--md-shape-md,12px);
  background:var(--md-surface-container-lowest);color:var(--md-on-surface);
  font:inherit;font-size:14px;line-height:20px;font-weight:500;cursor:pointer;
  transition:background-color .2s var(--md-motion-emphasized,cubic-bezier(.2,0,0,1)),border-color .2s,color .2s,box-shadow .2s;
}
.wizard-option:hover{border-color:var(--md-outline);box-shadow:inset 0 0 0 999px color-mix(in srgb,var(--md-on-surface) 6%,transparent)}
.wizard-option.active{border-color:transparent;background:var(--md-secondary-container);color:var(--md-on-secondary-container);font-weight:600}
.wizard-option .option-check{flex:none;color:var(--md-on-secondary-container)}
.wizard-hint{margin:16px 0 0;font-size:14px;line-height:20px;opacity:.85}
/* 推荐结果：filled 卡，首选 primary 填充强调 */
.wizard-result{margin-top:20px;padding:22px;border-radius:var(--md-shape-lg,16px);background:var(--md-surface-container-lowest);color:var(--md-on-surface);box-shadow:var(--md-elevation-1)}
.result-main{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
.result-label{color:var(--md-on-surface-variant);font-size:12px;line-height:16px;font-weight:600;letter-spacing:.1em}
.result-core{
  display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:10px 20px;
  border:0;border-radius:var(--md-shape-full,999px);
  background:var(--md-primary);color:var(--md-on-primary);
  font:inherit;font-size:16px;line-height:24px;font-weight:600;cursor:pointer;box-shadow:var(--md-elevation-1);
  transition:box-shadow .2s var(--md-motion-emphasized,cubic-bezier(.2,0,0,1)),transform .2s var(--md-motion-emphasized,cubic-bezier(.2,0,0,1));
}
.result-core:hover{box-shadow:var(--md-elevation-2);transform:translateY(-1px)}
.result-core.alt{background:var(--md-secondary-container);color:var(--md-on-secondary-container);box-shadow:none;font-size:14px;line-height:20px}
.result-reason{margin:16px 0 0;font-size:15px;line-height:26px;color:var(--md-on-surface)}
.result-hint{margin:8px 0 0;color:var(--md-on-surface-variant);font-size:12px;line-height:16px}
.wizard-reopen{
  display:inline-flex;align-items:center;gap:8px;margin:0 0 8px;min-height:44px;
  padding:10px 22px;border:0;border-radius:var(--md-shape-full,999px);
  background:var(--md-secondary-container);color:var(--md-on-secondary-container);
  font:inherit;font-size:14px;line-height:20px;font-weight:600;cursor:pointer;
  transition:box-shadow .2s var(--md-motion-emphasized,cubic-bezier(.2,0,0,1));
}
.wizard-reopen:hover{box-shadow:var(--md-elevation-1)}

/* 状态徽标 */
.status-badge{flex:none;display:inline-flex;align-items:center;padding:3px 10px;border-radius:var(--md-shape-full,999px);font-size:11px;line-height:16px;font-weight:600}
.status-active{background:var(--md-tertiary-container);color:var(--md-on-tertiary-container)}
.status-stale{background:var(--amber-container);color:var(--on-amber-container)}
.status-archived{background:var(--md-surface-container-highest);color:var(--md-on-surface-variant)}
.result-core .status-badge{background:color-mix(in srgb,var(--md-on-primary) 24%,transparent);color:var(--md-on-primary)}
.result-core.alt .status-active{background:var(--md-tertiary-container);color:var(--md-on-tertiary-container)}
.result-core.alt .status-stale{background:var(--amber-container);color:var(--on-amber-container)}
.result-core.alt .status-archived{background:var(--md-surface-container-highest);color:var(--md-on-surface-variant)}

/* 筛选：surface-container-low 容器 + 全局 category-chip */
.core-filters{margin:24px 0;padding:20px 22px;border-radius:var(--md-shape-xl,28px);background:var(--md-surface-container-low)}
.core-filters .category-chips{margin:0 0 14px;gap:8px;display:flex;flex-wrap:wrap}
.core-filters .chip-count{opacity:.6;font-weight:600}
.core-toolbar{display:flex;align-items:center;justify-content:space-between;gap:14px;color:var(--md-on-surface-variant);font-size:14px;line-height:20px}
.result-summary{display:inline-flex;align-items:center;gap:7px;white-space:nowrap;font-weight:500}
.result-summary b{color:var(--md-primary);font-weight:700}
.toolbar-controls{display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap}
/* 排序/状态：outlined 控件；搜索：MD3 search bar */
.select-control{
  height:44px;display:inline-flex;align-items:center;gap:7px;padding:0 8px 0 16px;
  border:1px solid var(--md-outline);border-radius:var(--md-shape-full,999px);
  background:transparent;color:var(--md-on-surface-variant);font-size:12px;font-weight:500;
}
.select-control select{max-width:132px;border:0;outline:0;background:transparent;color:var(--md-on-surface);font:inherit;font-size:14px;font-weight:600;cursor:pointer}
.core-search{
  width:min(300px,55%);height:44px;display:flex;align-items:center;gap:9px;padding:0 8px 0 18px;
  border-radius:var(--md-shape-full,999px);background:var(--md-surface-container-high);color:var(--md-on-surface-variant);
  transition:box-shadow .2s var(--md-motion-emphasized,cubic-bezier(.2,0,0,1)),background-color .2s;
}
.core-search:focus-within{background:var(--md-surface-container-highest);box-shadow:inset 0 0 0 2px var(--md-primary);color:var(--md-primary)}
.core-search input{flex:1;min-width:0;border:0;outline:0;background:transparent;color:var(--md-on-surface);font:inherit;font-size:15px}
.core-search input::placeholder{color:var(--md-on-surface-variant)}
.core-search button{display:grid;place-items:center;width:32px;height:32px;border:0;border-radius:50%;background:transparent;color:var(--md-on-surface-variant);cursor:pointer}
.core-search button:hover{background:color-mix(in srgb,var(--md-on-surface) 8%,transparent)}

/* 核心卡：elevated */
.core-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:16px}
.core-card{
  display:flex;flex-direction:column;gap:10px;padding:22px;
  border-radius:var(--md-shape-lg,16px);background:var(--md-surface-container-lowest);
  box-shadow:var(--md-elevation-1);scroll-margin-top:96px;
  transition:box-shadow .25s var(--md-motion-emphasized,cubic-bezier(.2,0,0,1)),transform .25s var(--md-motion-emphasized,cubic-bezier(.2,0,0,1));
}
.core-card:hover{box-shadow:var(--md-elevation-2);transform:translateY(-2px)}
.core-card.is-archived{background:var(--md-surface-container);box-shadow:none;opacity:.78}
.core-card.is-archived:hover{box-shadow:none;transform:none}
.core-card.is-highlighted{box-shadow:inset 0 0 0 2px var(--md-primary),var(--md-elevation-2);opacity:1}
.core-card-head{display:flex;align-items:center;justify-content:space-between;gap:12px}
.core-card-head h3{margin:0;font-size:20px;line-height:28px;font-weight:600;color:var(--md-on-surface);overflow-wrap:anywhere}
.is-archived .core-card-head h3{color:var(--md-on-surface-variant)}
.core-badges{display:flex;flex-wrap:wrap;gap:7px}
.type-badge,.meta-badge{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:var(--md-shape-sm,8px);font-size:11px;line-height:16px;font-weight:600}
.type-badge{background:var(--md-secondary-container);color:var(--md-on-secondary-container)}
.meta-badge{border:1px solid var(--md-outline-variant);color:var(--md-on-surface-variant);font-family:var(--font-mono,monospace)}
.core-upstream,.core-mc{display:flex;align-items:flex-start;gap:7px;margin:0;color:var(--md-on-surface-variant);font-size:13px;line-height:19px;overflow-wrap:anywhere}
.core-upstream :deep(svg),.core-mc :deep(svg){flex:none;margin-top:2px}
.core-suitable{margin:0;font-size:14px;line-height:22px;color:var(--md-on-surface)}
.core-caution{
  display:flex;gap:8px;margin:0;padding:12px 14px;border-radius:var(--md-shape-md,12px);
  background:var(--md-surface-container-low);color:var(--md-on-surface-variant);font-size:13px;line-height:20px;
}
.core-caution :deep(svg){flex:none;margin-top:2px}
.core-caution.caution-strong{background:var(--amber-container);color:var(--on-amber-container);font-weight:500}
.is-archived .core-caution.caution-strong{background:var(--md-surface-container-high);color:var(--md-on-surface-variant)}
.core-tags{display:flex;flex-wrap:wrap;gap:6px 14px}
.core-tags i{display:inline-flex;align-items:center;gap:6px;font-style:normal;font-size:12px;line-height:16px;font-weight:500;color:var(--md-on-surface-variant)}
.core-tags i::before{content:'';width:5px;height:5px;border-radius:50%;background:var(--md-primary)}
.core-links{display:flex;flex-wrap:wrap;gap:8px;margin-top:auto;padding-top:8px}
.core-link{
  display:inline-flex;align-items:center;gap:7px;min-height:40px;padding:9px 16px;
  border:1px solid var(--md-outline);border-radius:var(--md-shape-full,999px);
  color:var(--md-primary);font-size:13px;line-height:18px;font-weight:600;text-decoration:none;overflow-wrap:anywhere;
  transition:background-color .2s,border-color .2s;
}
.core-link:hover{background:color-mix(in srgb,var(--md-primary) 10%,transparent);border-color:var(--md-primary)}
.core-footnote{margin:32px 0 0;color:var(--md-on-surface-variant);font-size:13px;line-height:21px}
.core-footnote a{color:var(--md-primary);font-weight:600}
.empty-state .icon{background:var(--md-secondary-container);color:var(--md-on-secondary-container)}

.wizard-option:focus-visible,.wizard-link:focus-visible,.result-core:focus-visible,.wizard-reopen:focus-visible,
.core-link:focus-visible,.breadcrumb a:focus-visible,.core-search button:focus-visible{
  outline:2px solid var(--md-primary);outline-offset:2px;
}

@media (max-width:980px){
  .wizard-grid{grid-template-columns:1fr;gap:16px}
  .core-toolbar{align-items:flex-start;flex-direction:column}
  .toolbar-controls{justify-content:flex-start;width:100%}
  .core-search{flex:1 1 220px;width:auto}
}
@media (max-width:700px){
  .core-page{width:calc(100% - 2 * var(--gutter-mobile,16px));padding-bottom:calc(104px + env(safe-area-inset-bottom))}
  .core-header{flex-direction:column;align-items:flex-start;gap:20px;padding:20px 0 24px}
  .core-stats{width:100%}
  .stat-card{flex:1}
  .core-wizard{padding:20px;border-radius:var(--md-shape-xl,28px)}
  .core-filters{padding:16px;border-radius:var(--md-shape-lg,16px)}
  .core-grid{grid-template-columns:1fr}
  .select-control{flex:1 1 150px}
  .select-control select{flex:1;max-width:none}
  .core-card{padding:18px}
  .wizard-result{padding:18px}
}
@media (prefers-reduced-motion:reduce){
  .core-card,.wizard-option,.result-core,.wizard-reopen,.core-search,.core-link{transition:none}
  .core-card:hover,.result-core:hover{transform:none}
}
</style>
