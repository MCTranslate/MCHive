<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import pluginIndex from '../../data/plugins.json'
import DownloadSection from '../components/DownloadSection.vue'
import AppIcon from '../components/AppIcon.vue'
import { categoryIcon, tileStyle, pricingLabel } from '../composables/icons.js'
import { parseMarkdown } from '../composables/markdown.js'

// 构建时静态扫描所有插件 Markdown，必须在模块顶层调用才能被 Vite 识别
const mdModules = import.meta.glob('/content/plugins/**/*.md', { query: '?raw', import: 'default' })

const route = useRoute()
const router = useRouter()

const activeTab = ref(null)
const sectionContents = ref({})
const loading = ref(false)
const error = ref(null)

// 竟态保护：快速切换插件时，丢弃过期的加载结果
let loadToken = 0

const plugin = computed(function() {
  return pluginIndex.find(function(p) { return p.id === route.params.id })
})

const tabs = computed(function() {
  if (!plugin.value) return []
  var sections = plugin.value.sections
  // 约定优于配置：frontmatter 未声明 sections 时，按插件目录下全部 .md 自动派生
  //   tutorial.md → { id: 'tutorial', name: '安装教程' }
  //   lang.md / config.md / <其它>.md → { id: '<basename>', name: '<basename> 汉化' }
  // 这样未来即使有人绕过 build-index 直接编辑 data/plugins.json 也能正常渲染。
  if (!sections || !sections.length) {
    sections = deriveSections(plugin.value.id)
  }
  return sections.filter(function(s) { return s.id && s.name && s.file })
})

function deriveSections(pluginId) {
  var prefix = '/content/plugins/' + pluginId + '/'
  var files = Object.keys(mdModules)
    .filter(function(path) { return path.startsWith(prefix) && path.endsWith('.md') })
    .map(function(path) { return path.slice(prefix.length) })
    .sort()
  // tutorial.md 始终排在第一位（默认 tab），其余保持字典序
  var tutorialIdx = files.indexOf('tutorial.md')
  if (tutorialIdx > 0) {
    files = [files[tutorialIdx]].concat(files.slice(0, tutorialIdx), files.slice(tutorialIdx + 1))
  }
  return files.map(function(file) {
    var base = file.replace(/\.md$/, '')
    if (base === 'tutorial') return { id: 'tutorial', name: '安装教程', file: file }
    return { id: base, name: base + ' 汉化', file: file }
  })
}

function findSection(id) {
  if (!tabs.value) return null
  return tabs.value.find(function(t) { return t.id === id })
}

// 兜底渲染任意 section（build-index 会按插件目录下的 .md 文件名派生 id，
// 例如 commands.md → id 'commands'）。没有它，这类标签点开就是一片空白。
const activeSection = computed(function() {
  return activeTab.value ? findSection(activeTab.value) : null
})

function loadSections() {
  if (!plugin.value) return

  // 递增 token，使之前未完成的加载结果作废
  const token = ++loadToken
  const pluginId = plugin.value.id

  loading.value = true
  error.value = null
  sectionContents.value = {}

  var sections = tabs.value
  var pending = sections.length

  const finish = function() {
    // 只有最新一次加载才能收尾，避免旧请求覆盖新状态
    if (token !== loadToken) return
    if (pending === 0) {
      loading.value = false
      if (!activeTab.value && sections.length > 0) {
        const requestedTab = String(route.query.tab || '')
        activeTab.value = sections.some(function(section) { return section.id === requestedTab })
          ? requestedTab
          : sections[0].id
      }
    }
  }

  if (pending === 0) {
    finish()
    return
  }

  sections.forEach(function(section) {
    var filePath = '/content/plugins/' + pluginId + '/' + section.file
    var loader = mdModules[filePath]

    if (loader) {
      loader().then(function(raw) {
        if (token !== loadToken) return
        sectionContents.value[section.id] = raw || ''
        pending--
        finish()
      }).catch(function(err) {
        if (token !== loadToken) return
        error.value = '加载失败：' + (err.message || '未知错误')
        pending--
        finish()
      })
    } else {
      if (token !== loadToken) return
      error.value = '文件不存在：' + section.file
      pending--
      finish()
    }
  })
}

watch(function() { return route.params.id }, function(newId) {
  if (!pluginIndex.find(function(p) { return p.id === newId })) {
    router.replace('/')
    return
  }
  activeTab.value = null
  sectionContents.value = {}
  loadSections()
}, { immediate: true })

var tutorialHtml = computed(function() {
  if (activeTab.value !== 'tutorial') return ''
  var raw = sectionContents.value['tutorial']
  if (!raw) return ''
  return parseMarkdown(raw)
})

function copyContent(text) {
  if (!text) return
  navigator.clipboard.writeText(text).then(function() {
    copied.value = true
    window.setTimeout(function() { copied.value = false }, 1400)
  }).catch(function() {
    copied.value = false
  })
}

const copied = ref(false)

function copyCode(event) {
  const button = event.target.closest('[data-copy-code]')
  if (!button) return
  const code = button.closest('pre')?.querySelector('code')?.textContent || ''
  navigator.clipboard.writeText(code).then(function() {
    button.textContent = '已复制'
    window.setTimeout(function() { button.textContent = '复制' }, 1400)
  }).catch(function() {
    button.textContent = '复制失败'
    window.setTimeout(function() { button.textContent = '复制' }, 1400)
  })
}

const relatedPlugins = computed(function() {
  if (!plugin.value) return []
  const currentTags = new Set(plugin.value.tags || [])
  return pluginIndex
    .filter(function(item) { return item.id !== route.params.id })
    .map(function(item) {
      const sharedTags = (item.tags || []).filter(function(tag) { return currentTags.has(tag) }).length
      const score = (item.category === plugin.value.category ? 10 : 0) + sharedTags * 3 +
        (item.sections || []).length + (item.downloads?.length ? 2 : 0)
      return { item, score }
    })
    .sort(function(a, b) { return b.score - a.score || a.item.name.localeCompare(b.item.name, 'zh-CN') })
    .slice(0, 6)
    .map(function(entry) { return entry.item })
})

const sortedPlugins = computed(function() {
  return [...pluginIndex].sort(function(a, b) {
    return String(a.category || '').localeCompare(String(b.category || ''), 'zh-CN') ||
      a.name.localeCompare(b.name, 'zh-CN')
  })
})
const currentPluginIndex = computed(function() {
  return sortedPlugins.value.findIndex(function(item) { return item.id === route.params.id })
})
const previousPlugin = computed(function() {
  return currentPluginIndex.value > 0 ? sortedPlugins.value[currentPluginIndex.value - 1] : null
})
const nextPlugin = computed(function() {
  return currentPluginIndex.value >= 0 && currentPluginIndex.value < sortedPlugins.value.length - 1
    ? sortedPlugins.value[currentPluginIndex.value + 1]
    : null
})

function selectTab(tabId) {
  activeTab.value = tabId
  router.replace({ path: route.path, query: tabId === 'tutorial' ? {} : { tab: tabId } })
}

function tabIcon(tabId) {
  if (tabId === 'tutorial') return 'book-open'
  if (tabId === 'lang') return 'languages'
  if (tabId === 'config') return 'settings'
  return 'file'
}

function onTabKeydown(event, index) {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  event.preventDefault()
  const direction = event.key === 'ArrowRight' ? 1 : -1
  const nextIndex = (index + direction + tabs.value.length) % tabs.value.length
  selectTab(tabs.value[nextIndex].id)
  window.requestAnimationFrame(function() {
    document.querySelectorAll('.tabs .tab')[nextIndex]?.focus()
  })
}
</script>

<template>
  <div class="plugin-detail" v-if="plugin">
    <nav class="breadcrumb" aria-label="面包屑">
      <RouterLink to="/"><AppIcon name="home" :size="13" />首页</RouterLink>
      <AppIcon name="chevron-right" :size="12" class="crumb-sep" />
      <RouterLink to="/plugins">插件中心</RouterLink>
      <AppIcon name="chevron-right" :size="12" class="crumb-sep" />
      <span aria-current="page">{{ plugin.name }}</span>
    </nav>

    <header class="detail-header">
      <div class="header-info">
        <div class="plugin-tile" :style="tileStyle(plugin.category, plugin.id)">
          <span class="tile-letter">{{ plugin.name[0] }}</span>
          <span class="tile-badge"><AppIcon :name="categoryIcon(plugin.category)" :size="17" /></span>
        </div>
        <div class="header-main">
          <span class="eyebrow">Plugin / {{ plugin.id }}</span>
          <h1>{{ plugin.name }}</h1>
          <p class="tagline">{{ plugin.description }}</p>
          <div class="meta">
            <span v-if="plugin.pricing && plugin.pricing !== 'free'" class="pricing-badge" :class="'pricing-' + plugin.pricing"><AppIcon name="coins" :size="12" />{{ pricingLabel(plugin.pricing) }}</span>
            <span class="meta-item meta-version" v-if="plugin.version">
              <AppIcon name="package" :size="13" />{{ plugin.version }}
            </span>
            <RouterLink class="meta-item meta-link meta-category" v-if="plugin.category" :to="{ path: '/plugins', query: { category: plugin.category } }">
              <AppIcon :name="categoryIcon(plugin.category)" :size="13" />{{ plugin.category }}
            </RouterLink>
            <RouterLink
              v-for="tag in plugin.tags || []"
              :key="tag"
              class="meta-item meta-link"
              :to="{ path: '/plugins', query: { q: tag } }"
            >{{ tag }}</RouterLink>
          </div>
        </div>
      </div>
    </header>

    <div v-if="plugin.pricing === 'paid'" class="pricing-banner pricing-banner-paid" role="note">
      <AppIcon name="coins" :size="20" class="banner-icon" />
      <p><strong>付费声明</strong>：{{ plugin.name }} 为付费插件，需通过官方渠道购买后使用。本站仅提供文档说明，不提供 jar 下载，也不链接非官方/盗版来源。</p>
    </div>
    <div v-else-if="plugin.pricing === 'freemium'" class="pricing-banner pricing-banner-freemium" role="note">
      <AppIcon name="coins" :size="20" class="banner-icon" />
      <p><strong>付费声明</strong>：{{ plugin.name }} 含付费版/付费扩展，免费版与付费部分的差异见教程开头的声明。本站不提供付费版 jar，也不链接非官方/盗版来源。</p>
    </div>
    <div v-else-if="plugin.pricing === 'unknown'" class="pricing-banner pricing-banner-unknown" role="note">
      <AppIcon name="alert" :size="20" class="banner-icon" />
      <p><strong>价格未核实</strong>：本站尚未核实 {{ plugin.name }} 的官方发布渠道与免费/付费属性，下载前请先认准官方来源并确认是否收费。</p>
    </div>

    <nav class="tabs plugin-tabs" role="tablist" aria-label="插件资料">
      <button
        v-for="(tab, index) in tabs"
        :key="tab.id"
        class="tab"
        :class="{ active: activeTab === tab.id }"
        role="tab"
        :aria-selected="activeTab === tab.id"
        :tabindex="activeTab === tab.id ? 0 : -1"
        @click="selectTab(tab.id)"
        @keydown="onTabKeydown($event, index)"
      >
        <AppIcon :name="tabIcon(tab.id)" :size="15" />{{ tab.name }}
      </button>
    </nav>

    <div class="tab-content">
      <div v-if="loading" class="empty-state">
        <span class="icon"><AppIcon name="settings" :size="28" class="spin-slow" /></span>
        <h3>正在加载内容…</h3>
        <p>正在读取 {{ plugin.name }} 的资料文件</p>
      </div>

      <div v-else-if="error" class="empty-state is-error">
        <span class="icon"><AppIcon name="alert" :size="28" /></span>
        <h3>{{ error }}</h3>
        <p>请检查 content/plugins/{{ plugin.id }}/ 目录下是否有对应文件</p>
      </div>

      <div v-else-if="activeTab === 'tutorial'" class="doc-panel">
        <div class="markdown-body" v-html="tutorialHtml" @click="copyCode"></div>
      </div>

      <section v-else-if="activeTab === 'lang'">
        <div class="section-desc">
          <span class="icon-tile"><AppIcon name="languages" :size="20" /></span>
          <div>
            <h3>语言文件说明</h3>
            <p>{{ findSection('lang') && findSection('lang').description }}</p>
          </div>
        </div>
        <div class="file-toolbar">
          <span class="file-name"><AppIcon name="file" :size="14" />{{ findSection('lang') && findSection('lang').file }}</span>
          <button class="btn btn-secondary copy-btn" @click="copyContent(sectionContents['lang'])">
            <AppIcon :name="copied ? 'check' : 'copy'" :size="14" />{{ copied ? '已复制' : '复制内容' }}
          </button>
        </div>
        <pre class="file-content"><code>{{ sectionContents['lang'] }}</code></pre>
      </section>

      <section v-else-if="activeTab === 'config'">
        <div class="section-desc">
          <span class="icon-tile"><AppIcon name="settings" :size="20" /></span>
          <div>
            <h3>配置文件说明</h3>
            <p>{{ findSection('config') && findSection('config').description }}</p>
          </div>
        </div>
        <div class="file-toolbar">
          <span class="file-name"><AppIcon name="file" :size="14" />{{ findSection('config') && findSection('config').file }}</span>
          <button class="btn btn-secondary copy-btn" @click="copyContent(sectionContents['config'])">
            <AppIcon :name="copied ? 'check' : 'copy'" :size="14" />{{ copied ? '已复制' : '复制内容' }}
          </button>
        </div>
        <pre class="file-content"><code>{{ sectionContents['config'] }}</code></pre>
      </section>

      <section v-else-if="activeSection">
        <div class="section-desc">
          <span class="icon-tile"><AppIcon :name="tabIcon(activeSection.id)" :size="20" /></span>
          <div>
            <h3>{{ activeSection.name }}</h3>
            <p v-if="activeSection.description">{{ activeSection.description }}</p>
          </div>
        </div>
        <div class="file-toolbar">
          <span class="file-name"><AppIcon name="file" :size="14" />{{ activeSection.file }}</span>
          <button class="btn btn-secondary copy-btn" @click="copyContent(sectionContents[activeSection.id])">
            <AppIcon :name="copied ? 'check' : 'copy'" :size="14" />{{ copied ? '已复制' : '复制内容' }}
          </button>
        </div>
        <pre class="file-content"><code>{{ sectionContents[activeSection.id] }}</code></pre>
      </section>
    </div>

    <DownloadSection
      :downloads="plugin.downloads || []"
      :plugin-id="plugin.id"
      :plugin-name="plugin.name"
    />

    <nav class="plugin-pager" aria-label="相邻插件">
      <RouterLink v-if="previousPlugin" :to="`/plugin/${previousPlugin.id}`" class="pager-card">
        <span class="pager-dir"><AppIcon name="arrow-left" :size="14" />上一个插件</span>
        <span class="pager-main">
          <span class="pager-tile" :style="tileStyle(previousPlugin.category, previousPlugin.id)"><AppIcon :name="categoryIcon(previousPlugin.category)" :size="18" /></span>
          <span class="pager-text"><b>{{ previousPlugin.name }}</b><small>{{ previousPlugin.category }}</small></span>
        </span>
      </RouterLink>
      <span v-else class="pager-placeholder"></span>
      <RouterLink v-if="nextPlugin" :to="`/plugin/${nextPlugin.id}`" class="pager-card pager-next">
        <span class="pager-dir">下一个插件<AppIcon name="arrow-right" :size="14" /></span>
        <span class="pager-main">
          <span class="pager-text"><b>{{ nextPlugin.name }}</b><small>{{ nextPlugin.category }}</small></span>
          <span class="pager-tile" :style="tileStyle(nextPlugin.category, nextPlugin.id)"><AppIcon :name="categoryIcon(nextPlugin.category)" :size="18" /></span>
        </span>
      </RouterLink>
    </nav>

    <section class="related-plugins" v-if="relatedPlugins.length">
      <div class="related-head">
        <div>
          <span class="eyebrow">Related</span>
          <h2>相关插件</h2>
        </div>
        <RouterLink class="related-all" :to="{ path: '/plugins', query: { category: plugin.category } }">
          查看同分类全部<AppIcon name="arrow-right" :size="14" />
        </RouterLink>
      </div>
      <div class="related-grid">
        <RouterLink v-for="item in relatedPlugins" :key="item.id" :to="`/plugin/${item.id}`" class="related-card">
          <span class="related-tile" :style="tileStyle(item.category, item.id)">
            <span class="tile-letter">{{ item.name[0] }}</span>
            <span class="tile-badge"><AppIcon :name="categoryIcon(item.category)" :size="13" /></span>
          </span>
          <span class="related-body">
            <span class="related-cat"><AppIcon :name="categoryIcon(item.category)" :size="11" />{{ item.category }}</span>
            <b>{{ item.name }}</b>
            <small>{{ item.description }}</small>
          </span>
          <AppIcon name="arrow-up-right" :size="15" class="related-arrow" />
        </RouterLink>
      </div>
    </section>
  </div>

  <div v-else class="plugin-detail">
    <div class="empty-state">
      <span class="icon"><AppIcon name="package" :size="28" /></span>
      <h3>未找到该插件</h3>
      <p>这个插件可能尚未收录，或链接已经失效。</p>
      <button class="btn btn-primary" @click="router.push('/')"><AppIcon name="home" :size="15" />返回首页</button>
    </div>
  </div>
</template>

<style scoped>
/* Material Design 3 / Material You — PluginDetail
   颜色/形状/阴影全部走 --md-* 令牌，深色模式由令牌切换。
   全局 .btn/.tabs/.markdown-body 由 main.css 提供，此处只做布局与页面特有。 */
.plugin-detail{
  --amber-container:color-mix(in srgb,#f59e0b 24%,var(--md-surface-container));
  --on-amber-container:color-mix(in srgb,#92400e 55%,var(--md-on-surface));
  width:min(var(--page-width,1180px),calc(100% - 2 * var(--gutter,24px)));
  margin:0 auto;padding:var(--page-top,28px) 0 calc(var(--page-bottom,72px) + env(safe-area-inset-bottom));
  min-width:0;color:var(--md-on-surface);
}
.breadcrumb{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:20px;color:var(--md-on-surface-variant);font-size:12px;line-height:16px;font-weight:500}
.breadcrumb a{display:inline-flex;align-items:center;gap:5px;padding:4px 8px;border-radius:var(--md-shape-full,999px);color:var(--md-on-surface-variant);text-decoration:none}
.breadcrumb a:first-child{margin-left:-8px}
.breadcrumb a:hover{background:color-mix(in srgb,var(--md-on-surface) 8%,transparent);color:var(--md-primary)}
.breadcrumb [aria-current]{color:var(--md-on-surface);overflow-wrap:anywhere}
.crumb-sep{opacity:.5}

/* 页头：tonal container，xl 圆角 */
.detail-header{
  margin-bottom:16px;padding:32px;border-radius:var(--md-shape-xl,28px);
  background:color-mix(in srgb,var(--md-primary-container) 62%,var(--md-surface));
  color:var(--md-on-surface);
}
.header-info{display:flex;gap:22px;align-items:flex-start;min-width:0}
/* 图标砖：container 底（覆盖 tileStyle 的内联渐变，统一 MD tonal） */
.plugin-tile{
  position:relative;flex:none;width:72px;height:72px;border-radius:var(--md-shape-lg,16px);
  display:grid;place-items:center;box-shadow:var(--md-elevation-1);
  background:var(--md-secondary-container)!important;color:var(--md-on-secondary-container)!important;
}
.tile-letter{font-size:32px;font-weight:600;line-height:1}
.tile-badge{
  position:absolute;right:-7px;bottom:-7px;width:30px;height:30px;display:grid;place-items:center;
  border-radius:50%;background:var(--md-surface-container-lowest);color:var(--md-primary);box-shadow:var(--md-elevation-1);
}
.header-main{min-width:0}
.eyebrow{display:block;color:var(--md-primary);font-size:12px;line-height:16px;font-weight:600;letter-spacing:.14em;text-transform:uppercase}
.header-main h1{margin:8px 0;font-size:clamp(28px,3.8vw,36px);line-height:1.22;font-weight:600;color:var(--md-on-surface);overflow-wrap:anywhere}
.tagline{max-width:44rem;margin:0 0 16px;font-size:16px;line-height:26px;color:var(--md-on-surface-variant)}
/* meta 行：label 档，标签为 outlined chip */
.meta{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.meta-item{display:inline-flex;align-items:center;gap:6px;max-width:100%;color:var(--md-on-surface-variant);font-size:12px;line-height:16px;font-weight:500;overflow-wrap:anywhere}
.meta-version{padding:5px 12px;border-radius:var(--md-shape-full,999px);background:var(--md-surface-container-high);color:var(--md-on-surface);font-family:var(--font-mono,monospace);font-size:11.5px}
.meta-link{padding:5px 12px;border:1px solid var(--md-outline-variant);border-radius:var(--md-shape-full,999px);text-decoration:none;transition:background-color .2s,border-color .2s,color .2s}
.meta-link:hover{background:color-mix(in srgb,var(--md-primary) 10%,transparent);border-color:var(--md-primary);color:var(--md-primary)}
.meta-category{background:var(--md-secondary-container);border-color:transparent;color:var(--md-on-secondary-container);font-weight:600}
.meta-category:hover{background:var(--md-secondary-container);color:var(--md-on-secondary-container);box-shadow:var(--md-elevation-1)}

/* 付费徽标：paid 用 error 填充醒目声明 */
.pricing-badge{display:inline-flex;align-items:center;gap:5px;padding:5px 12px;border-radius:var(--md-shape-full,999px);font-size:12px;line-height:16px;font-weight:700}
.pricing-paid{background:var(--md-error);color:var(--md-on-error,#fff)}
.pricing-freemium{background:var(--amber-container);color:var(--on-amber-container)}
.pricing-unknown{background:var(--md-surface-container-highest);color:var(--md-on-surface-variant)}
/* 付费横幅：error-container / 琥珀 container / surface-container-high */
.pricing-banner{display:flex;gap:14px;align-items:flex-start;margin:0 0 8px;padding:18px 20px;border-radius:var(--md-shape-lg,16px);font-size:14px;line-height:22px}
.pricing-banner p{margin:0}
.pricing-banner strong{font-size:15px;font-weight:700}
.pricing-banner .banner-icon{flex:none;margin-top:1px}
.pricing-banner-paid{background:var(--md-error-container);color:var(--md-on-error-container)}
.pricing-banner-paid .banner-icon{color:var(--md-error)}
.pricing-banner-freemium{background:var(--amber-container);color:var(--on-amber-container)}
.pricing-banner-unknown{background:var(--md-surface-container-high);color:var(--md-on-surface)}
.pricing-banner-unknown .banner-icon{color:var(--md-on-surface-variant)}

/* tabs：全局 primary tabs，此处只做吸顶与横向滚动布局 */
.plugin-tabs{
  position:sticky;top:64px;z-index:10;display:flex;overflow-x:auto;scrollbar-width:none;
  margin:8px 0 32px;padding:0 2px;
  background:color-mix(in srgb,var(--md-surface) 92%,transparent);
  backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);
  border-bottom:1px solid var(--md-outline-variant);
}
.plugin-tabs::-webkit-scrollbar{display:none}

/* 正文阅读栏 */
.tab-content{margin-bottom:8px;min-height:300px;max-width:var(--measure-plugin,46rem);min-width:0}
.tab-content .markdown-body{max-width:var(--measure-plugin,46rem)}
.doc-panel{padding:2px 0 10px}
.empty-state.is-error .icon{background:var(--md-error-container);color:var(--md-on-error-container)}
.spin-slow{animation:spin 2.4s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}

/* lang/config 等文件区 */
.section-desc{display:flex;gap:16px;align-items:flex-start;margin-bottom:20px;padding:20px 22px;border-radius:var(--md-shape-lg,16px);background:var(--md-secondary-container);color:var(--md-on-secondary-container)}
.section-desc .icon-tile{flex:none;width:44px;height:44px;display:grid;place-items:center;border-radius:var(--md-shape-md,12px);background:var(--md-primary-container);color:var(--md-on-primary-container)}
.section-desc h3{margin:2px 0 4px;font-size:16px;line-height:24px;font-weight:600}
.section-desc p{margin:0;font-size:14px;line-height:22px;opacity:.88;overflow-wrap:anywhere}
.file-toolbar{
  display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;
  padding:10px 12px 10px 18px;border:1px solid var(--md-outline-variant);border-bottom:0;
  border-radius:var(--md-shape-lg,16px) var(--md-shape-lg,16px) 0 0;background:var(--md-surface-container);
}
.file-name{display:inline-flex;align-items:center;gap:8px;font-family:var(--font-mono,monospace);font-size:12px;color:var(--md-on-surface-variant);overflow-wrap:anywhere}
.copy-btn{min-height:36px}
.file-content{padding:16px 18px;border:1px solid var(--md-outline-variant);border-radius:0 0 var(--md-shape-lg,16px) var(--md-shape-lg,16px);margin:0;overflow-x:auto}

/* 上下篇：outlined 卡 */
.plugin-pager{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-top:48px}
.pager-card{
  display:flex;flex-direction:column;gap:12px;min-width:0;padding:20px;
  border:1px solid var(--md-outline-variant);border-radius:var(--md-shape-lg,16px);
  color:inherit;text-decoration:none;
  transition:background-color .2s var(--md-motion-emphasized,cubic-bezier(.2,0,0,1)),border-color .2s;
}
.pager-card:hover{background:var(--md-surface-container-low);border-color:var(--md-outline)}
.pager-dir{display:inline-flex;align-items:center;gap:7px;color:var(--md-on-surface-variant);font-size:12px;line-height:16px;font-weight:600;letter-spacing:.1em}
.pager-next{align-items:flex-end;text-align:right}
.pager-main{display:flex;align-items:center;gap:14px;min-width:0}
.pager-tile{flex:none;width:44px;height:44px;display:grid;place-items:center;border-radius:var(--md-shape-md,12px);background:var(--md-secondary-container)!important;color:var(--md-on-secondary-container)!important}
.pager-next .pager-tile{background:var(--md-tertiary-container)!important;color:var(--md-on-tertiary-container)!important}
.pager-text{display:flex;flex-direction:column;gap:2px;min-width:0}
.pager-text b{font-size:16px;line-height:24px;font-weight:600;color:var(--md-on-surface);overflow-wrap:anywhere}
.pager-card:hover .pager-text b{color:var(--md-primary)}
.pager-text small{color:var(--md-on-surface-variant);font-size:12px;line-height:16px}

/* 相关推荐：elevated 卡 */
.related-plugins{margin-top:52px}
.related-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin-bottom:20px}
.related-head h2{margin:6px 0 0;font-size:24px;line-height:32px;font-weight:600;color:var(--md-on-surface)}
.related-all{display:inline-flex;align-items:center;gap:7px;flex:none;padding:8px 14px;border-radius:var(--md-shape-full,999px);color:var(--md-primary);font-size:14px;line-height:20px;font-weight:600;text-decoration:none}
.related-all:hover{background:color-mix(in srgb,var(--md-primary) 10%,transparent)}
.related-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.related-card{
  position:relative;display:flex;gap:14px;min-width:0;padding:20px;
  background:var(--md-surface-container-lowest);border-radius:var(--md-shape-lg,16px);
  box-shadow:var(--md-elevation-1);text-decoration:none;
  transition:box-shadow .25s var(--md-motion-emphasized,cubic-bezier(.2,0,0,1)),transform .25s var(--md-motion-emphasized,cubic-bezier(.2,0,0,1));
}
.related-card:hover{box-shadow:var(--md-elevation-2);transform:translateY(-2px)}
.related-tile{position:relative;flex:none;width:48px;height:48px;display:grid;place-items:center;border-radius:var(--md-shape-md,12px);background:var(--md-primary-container)!important;color:var(--md-on-primary-container)!important}
.related-card:nth-child(3n+2) .related-tile{background:var(--md-secondary-container)!important;color:var(--md-on-secondary-container)!important}
.related-card:nth-child(3n) .related-tile{background:var(--md-tertiary-container)!important;color:var(--md-on-tertiary-container)!important}
.related-tile .tile-letter{font-size:21px}
.related-tile .tile-badge{right:-6px;bottom:-6px;width:24px;height:24px}
.related-body{display:flex;flex-direction:column;gap:3px;min-width:0}
.related-cat{display:inline-flex;align-items:center;gap:5px;color:var(--md-primary);font-size:11px;line-height:16px;font-weight:600}
.related-body b{color:var(--md-on-surface);font-size:16px;line-height:24px;font-weight:600;overflow-wrap:anywhere}
.related-body small{color:var(--md-on-surface-variant);font-size:13px;line-height:19px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.related-arrow{margin-left:auto;flex:none;color:var(--md-on-surface-variant);transition:color .2s,transform .2s}
.related-card:hover .related-arrow{color:var(--md-primary);transform:translate(2px,-2px)}

.breadcrumb a:focus-visible,.meta-link:focus-visible,.pager-card:focus-visible,.related-card:focus-visible,.related-all:focus-visible{
  outline:2px solid var(--md-primary);outline-offset:2px;
}

@media (max-width:900px){.related-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:700px){
  .plugin-detail{width:calc(100% - 2 * var(--gutter-mobile,16px));padding-bottom:calc(104px + env(safe-area-inset-bottom))}
  .detail-header{padding:24px 20px}
  .header-info{flex-direction:column;gap:18px}
  .plugin-tabs{top:56px;margin-bottom:26px}
  .related-grid,.plugin-pager{grid-template-columns:minmax(0,1fr)}
  .pager-placeholder{display:none}
  .pager-next{align-items:flex-start;text-align:left}
  .pager-next .pager-main{flex-direction:row-reverse}
  .related-head{align-items:flex-start;flex-direction:column}
  .pricing-banner{padding:16px}
}
@media (prefers-reduced-motion:reduce){
  .related-card,.pager-card,.meta-link,.related-arrow{transition:none}
  .related-card:hover,.related-card:hover .related-arrow{transform:none}
  .spin-slow{animation:none}
}
</style>
