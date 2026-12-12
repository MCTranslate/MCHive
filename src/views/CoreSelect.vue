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
      <div class="core-count">
        <strong>{{ cores.length }}</strong>
        <small>个核心 · {{ activeCount }} 个活跃</small>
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
          >{{ opt.label }}</button>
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
.core-page { width: min(var(--page-width), calc(100% - 2 * var(--gutter))); margin: auto; padding: var(--page-top) 0 var(--page-bottom); }
.breadcrumb { display: flex; align-items: center; gap: 6px; color: var(--text-muted); font-size: 12.5px; }
.breadcrumb a { display: inline-flex; align-items: center; gap: 5px; color: var(--text-muted); text-decoration: none; }
.breadcrumb a:hover { color: var(--accent-strong); }

.core-header {
  display: flex; justify-content: space-between; align-items: flex-end; gap: 32px;
  padding: 32px 0 30px; border-bottom: 1px solid var(--border);
}
.header-copy { min-width: 0; }
.core-header h1 {
  margin: 14px 0 0; font-family: var(--font-display);
  font-size: clamp(32px, 4.4vw, 44px); line-height: 1.18; font-weight: 600;
}
.core-header p { max-width: 680px; margin: 14px 0 0; color: var(--text-muted); font-size: 14.5px; line-height: 1.9; }
.core-count { flex: none; text-align: right; padding-bottom: 4px; }
.core-count strong {
  display: block; font-family: var(--font-display); font-size: 44px; line-height: 1; font-weight: 600;
  background: linear-gradient(120deg, var(--accent), var(--sky), var(--blush));
  -webkit-background-clip: text; background-clip: text; color: transparent;
}
.core-count small { display: block; margin-top: 8px; color: var(--text-muted); font-size: 12px; letter-spacing: .14em; }

/* 三问向导 */
.core-wizard {
  margin: 26px 0 8px; padding: 22px;
  border: 1px solid var(--border); border-radius: var(--radius-panel, 28px);
  corner-shape: squircle;
  background: linear-gradient(135deg, var(--wash-lavender), var(--wash-sky) 55%, var(--wash-blush)), var(--bg-card);
  box-shadow: var(--shadow);
}
.wizard-head { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.wizard-head h2 { display: inline-flex; align-items: center; gap: 9px; margin: 0; font-size: 18px; font-weight: 700; }
.wizard-actions { display: inline-flex; gap: 14px; }
.wizard-link { border: 0; background: transparent; color: var(--text-muted); font: inherit; font-size: 12.5px; font-weight: 600; cursor: pointer; padding: 4px 2px; }
.wizard-link:hover { color: var(--accent-strong); text-decoration: underline; text-underline-offset: 3px; }
.wizard-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; margin-top: 18px; }
.wizard-question { border: 0; margin: 0; padding: 0; min-width: 0; }
.wizard-question legend { padding: 0; margin-bottom: 10px; font-size: 13.5px; font-weight: 700; color: var(--text-primary); }
.wizard-option {
  display: block; width: 100%; text-align: left; margin-bottom: 8px; min-height: 40px;
  padding: 9px 14px; border: 1px solid var(--border); border-radius: var(--radius-md, 19px);
  corner-shape: squircle;
  background: var(--surface); color: var(--text-secondary);
  font: inherit; font-size: 13px; font-weight: 600; cursor: pointer;
  transition: all .18s var(--ease-standard);
}
.wizard-option:hover { border-color: var(--border-strong); color: var(--text-primary); transform: translateY(-1px); }
.wizard-option.active {
  border-color: transparent; color: #fff;
  background: linear-gradient(120deg, var(--accent), var(--sky));
  box-shadow: 0 6px 18px rgba(124, 107, 176, .3);
}
.wizard-hint { margin: 16px 0 2px; color: var(--text-muted); font-size: 13px; }
.wizard-result {
  margin-top: 18px; padding: 18px;
  border: 1px solid var(--border); border-radius: var(--radius-card, 24px); corner-shape: squircle;
  background: var(--glass-bg); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
}
.result-main { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.result-label { color: var(--text-muted); font-size: 12px; font-weight: 700; letter-spacing: .12em; }
.result-core {
  display: inline-flex; align-items: center; gap: 8px; min-height: 40px; padding: 8px 16px;
  border: 1px solid transparent; border-radius: var(--radius-full);
  background: linear-gradient(120deg, var(--accent), var(--sky)); color: #fff;
  font: inherit; font-size: 15px; font-weight: 800; cursor: pointer;
  box-shadow: 0 8px 22px rgba(124, 107, 176, .32);
  transition: transform .18s var(--ease-standard);
}
.result-core:hover { transform: translateY(-1px); }
.result-core.alt { background: var(--surface); color: var(--text-primary); border-color: var(--border-strong); box-shadow: none; font-size: 13.5px; font-weight: 700; }
.result-reason { margin: 14px 0 0; font-size: 14px; line-height: 1.85; color: var(--text-primary); }
.result-hint { margin: 8px 0 0; color: var(--text-muted); font-size: 12px; }
.wizard-reopen {
  display: inline-flex; align-items: center; gap: 8px; margin: 26px 0 8px; min-height: 42px;
  padding: 10px 18px; border: 1px solid var(--border); border-radius: var(--radius-full);
  background: var(--surface); color: var(--text-primary);
  font: inherit; font-size: 13.5px; font-weight: 700; cursor: pointer;
}
.wizard-reopen:hover { border-color: var(--border-strong); color: var(--accent-strong); }

/* 筛选（不吸顶，避免移动端挡视野） */
.core-filters {
  margin: 26px 0 24px; padding: 18px 20px;
  border: 1px solid var(--border); border-radius: var(--radius-panel, 28px); corner-shape: squircle;
  background: var(--glass-bg);
  backdrop-filter: blur(16px) saturate(160%); -webkit-backdrop-filter: blur(16px) saturate(160%);
  box-shadow: var(--shadow);
}
.core-filters .category-chips { margin: 0 0 12px; gap: 7px; display: flex; flex-wrap: wrap; }
.core-filters .category-chip { min-height: 32px; padding: 0 12px; font-size: 12px; font-weight: 550; color: var(--text-secondary); }
.core-filters .chip-count { opacity: .55; font-weight: 600; }
.core-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 14px; color: var(--text-secondary); font-size: 12.5px; }
.result-summary { display: inline-flex; align-items: center; gap: 7px; white-space: nowrap; color: var(--text-muted); }
.result-summary b { color: var(--accent-strong); font-weight: 700; }
.toolbar-controls { display: flex; align-items: center; justify-content: flex-end; gap: 8px; flex-wrap: wrap; }
.select-control {
  height: 38px; display: inline-flex; align-items: center; gap: 7px; padding: 0 14px;
  border: 1px solid var(--border); border-radius: var(--radius-full);
  background: var(--surface); color: var(--text-muted); font-size: 12px;
}
.select-control select { max-width: 132px; border: 0; outline: 0; background: transparent; color: var(--text-primary); font: inherit; font-weight: 600; cursor: pointer; }
.core-search {
  width: min(280px, 55%); height: 38px; display: flex; align-items: center; gap: 9px; padding: 0 15px;
  border: 1px solid var(--border); border-radius: var(--radius-full);
  background: var(--surface); color: var(--text-muted);
  transition: border-color .18s, box-shadow .18s;
}
.core-search:focus-within { border-color: var(--border-strong); box-shadow: 0 0 0 4px var(--accent-dim); color: var(--accent-strong); }
.core-search input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; color: var(--text-primary); font: inherit; font-size: 13px; }
.core-search button { display: grid; place-items: center; width: 24px; height: 24px; border: 0; border-radius: 50%; background: transparent; color: var(--text-muted); cursor: pointer; }

/* 卡片 */
.core-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: var(--grid-gap, 18px); }
.core-card {
  display: flex; flex-direction: column; gap: 10px;
  padding: var(--card-pad, 22px);
  border: 1px solid var(--border); border-radius: var(--radius-card, 24px); corner-shape: squircle;
  background: var(--bg-card); box-shadow: var(--shadow-card, var(--shadow));
  transition: transform .2s var(--ease-standard), box-shadow .2s var(--ease-standard), border-color .2s;
  scroll-margin-top: 90px;
}
.core-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-card-hover, var(--shadow-lg)); border-color: var(--border-strong); }
.core-card.is-archived { opacity: .62; filter: saturate(.55); }
.core-card.is-highlighted { border-color: var(--accent); box-shadow: 0 0 0 4px var(--accent-dim), var(--shadow-lg); opacity: 1; filter: none; }
.core-card-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.core-card-head h3 { margin: 0; font-size: 18px; font-weight: 750; overflow-wrap: anywhere; }
.status-badge {
  flex: none; display: inline-flex; align-items: center; padding: 2px 10px;
  border-radius: 999px; font-size: 11.5px; font-weight: 800; line-height: 1.7;
}
.status-active { background: var(--success-dim); color: var(--success); }
.status-stale { background: var(--pricing-freemium-dim); color: var(--pricing-freemium-bg); }
.status-archived { background: var(--pricing-unknown-dim); color: var(--pricing-unknown-bg); }
.result-core .status-badge { background: rgba(255, 255, 255, .22); color: #fff; }
.result-core.alt .status-stale { background: var(--pricing-freemium-dim); color: var(--pricing-freemium-bg); }
.result-core.alt .status-active { background: var(--success-dim); color: var(--success); }
.core-badges { display: flex; flex-wrap: wrap; gap: 7px; }
.type-badge, .meta-badge {
  display: inline-flex; align-items: center; gap: 5px; padding: 2px 10px;
  border-radius: 999px; font-size: 11.5px; font-weight: 700;
}
.type-badge { background: var(--accent-dim); color: var(--accent-strong); }
.meta-badge { background: var(--surface); border: 1px solid var(--border); color: var(--text-muted); font-family: var(--font-mono); font-size: 11px; }
.core-upstream, .core-mc {
  display: flex; align-items: flex-start; gap: 7px; margin: 0;
  color: var(--text-muted); font-size: 12.5px; line-height: 1.7; overflow-wrap: anywhere;
}
.core-upstream :deep(svg), .core-mc :deep(svg) { flex: none; margin-top: 2px; }
.core-suitable { margin: 0; font-size: 13.5px; line-height: 1.8; color: var(--text-primary); }
.core-caution {
  display: flex; gap: 8px; margin: 0; padding: 11px 13px;
  border-radius: var(--radius-md, 19px); corner-shape: squircle;
  background: var(--surface); border: 1px solid var(--border);
  color: var(--text-secondary); font-size: 12.5px; line-height: 1.75;
}
.core-caution :deep(svg) { flex: none; margin-top: 2px; }
.core-caution.caution-strong {
  background: var(--pricing-freemium-dim); border-color: var(--pricing-freemium-border);
  color: var(--text-primary); font-weight: 600;
}
.is-archived .core-caution.caution-strong {
  background: var(--pricing-unknown-dim); border-color: var(--pricing-unknown-border);
}
.core-tags { display: flex; flex-wrap: wrap; gap: 12px; }
.core-tags i {
  display: inline-flex; align-items: center; gap: 6px;
  font-style: normal; font-size: 11.5px; font-weight: 650; color: var(--text-muted);
}
.core-tags i::before { content: ''; width: 5px; height: 5px; border-radius: 50%; background: var(--accent-2); }
.core-links { display: flex; flex-wrap: wrap; gap: 8px; margin-top: auto; padding-top: 6px; }
.core-link {
  display: inline-flex; align-items: center; gap: 7px; min-height: 36px; padding: 7px 14px;
  border: 1px solid var(--border); border-radius: var(--radius-full);
  background: var(--surface); color: var(--text-primary);
  font-size: 12.5px; font-weight: 650; text-decoration: none; overflow-wrap: anywhere;
  transition: all .18s var(--ease-standard);
}
.core-link:hover { border-color: var(--border-strong); color: var(--accent-strong); transform: translateY(-1px); }
.core-footnote { margin: 30px 0 0; color: var(--text-muted); font-size: 12.5px; line-height: 1.9; }
.core-footnote a { color: var(--accent-strong); font-weight: 650; }

@media (max-width: 980px) {
  .wizard-grid { grid-template-columns: 1fr; gap: 14px; }
  .core-toolbar { align-items: flex-start; flex-direction: column; }
  .toolbar-controls { justify-content: flex-start; width: 100%; }
  .core-search { flex: 1 1 220px; width: auto; }
}
@media (max-width: 700px) {
  .core-page { width: calc(100% - 2 * var(--gutter-mobile)); }
  .core-header { padding: 22px 0; }
  .core-count { display: none; }
  .core-wizard { padding: 18px; }
  .core-filters { padding: 12px 14px; }
  .core-grid { grid-template-columns: 1fr; }
  .select-control { flex: 1 1 150px; }
  .select-control select { flex: 1; max-width: none; }
  .core-card { padding: 18px; }
}
</style>
