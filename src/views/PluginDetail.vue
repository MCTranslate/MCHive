<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import pluginIndex from '../../data/plugins.json'
import DownloadSection from '../components/DownloadSection.vue'
import AppIcon from '../components/AppIcon.vue'
import { categoryIcon, tileStyle } from '../composables/icons.js'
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
      <div class="header-grid" aria-hidden="true"></div>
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
            <span class="meta-item meta-version" v-if="plugin.version">
              <AppIcon name="package" :size="13" />{{ plugin.version }}
            </span>
            <RouterLink class="meta-item meta-link meta-category" v-if="plugin.category" :to="{ path: '/plugins', query: { category: plugin.category } }">
              <AppIcon :name="categoryIcon(plugin.category)" :size="13" />{{ plugin.category }}
            </RouterLink>
            <span class="meta-item" v-if="tabs.length">
              <AppIcon name="layers" :size="13" />{{ tabs.length }} 份资料
            </span>
            <span class="meta-item" v-if="plugin.downloads && plugin.downloads.length">
              <AppIcon name="download" :size="13" />{{ plugin.downloads.length }} 个可下载文件
            </span>
            <RouterLink
              v-for="tag in plugin.tags || []"
              :key="tag"
              class="meta-item meta-link"
              :to="{ path: '/plugins', query: { q: tag } }"
            ><AppIcon name="hexagon" :size="11" />{{ tag }}</RouterLink>
          </div>
        </div>
      </div>
    </header>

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
.plugin-detail {
  width: min(var(--page-width), calc(100% - 48px));
  margin: 0 auto;
  padding: 28px 0 56px;
  min-width: 0;
}
.breadcrumb {
  display: flex; align-items: center; flex-wrap: wrap; gap: 7px;
  margin-bottom: 20px; color: var(--text-muted); font-size: var(--fs-caption); font-weight: 600;
}
.breadcrumb a { display: inline-flex; align-items: center; gap: 5px; color: var(--text-muted); text-decoration: none; }
.breadcrumb a:hover { color: var(--accent-strong); }
.breadcrumb [aria-current] { color: var(--text-primary); overflow-wrap: anywhere; }
.crumb-sep { opacity: .55; }

/* ---------- 页头 ---------- */
.detail-header {
  position: relative; overflow: hidden;
  margin-bottom: 8px; padding: 30px;
  background: var(--bg-card);
  border: 1.5px solid var(--text-primary);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-hard);
}
.detail-header::before {
  content: ''; position: absolute; inset: 0 auto 0 0; width: 8px;
  background: repeating-linear-gradient(180deg, var(--accent) 0 16px, var(--accent-2) 16px 32px);
}
.header-grid {
  position: absolute; inset: 0; pointer-events: none; opacity: .5;
  background:
    radial-gradient(circle at 1px 1px, var(--border) 1px, transparent 0) calc(100% - 8px) 8px / 22px 22px,
    linear-gradient(115deg, transparent 62%, var(--accent-dim) 100%);
  -webkit-mask-image: linear-gradient(100deg, transparent 55%, #000 100%);
  mask-image: linear-gradient(100deg, transparent 55%, #000 100%);
}
.header-info { position: relative; display: flex; gap: 24px; align-items: flex-start; min-width: 0; }
.plugin-tile {
  position: relative; flex: none;
  width: 88px; height: 88px; border-radius: 20px;
  border: 1.5px solid var(--text-primary);
  box-shadow: 3px 3px 0 var(--text-primary);
  display: grid; place-items: center;
}
.tile-letter { font-size: 38px; font-weight: 850; line-height: 1; letter-spacing: -.02em; }
.tile-badge {
  position: absolute; right: -9px; bottom: -9px;
  width: 34px; height: 34px; display: grid; place-items: center;
  background: var(--brand-bg); color: var(--brand-fg);
  clip-path: polygon(50% 0, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%);
}
.header-main { min-width: 0; }
.header-main h1 {
  margin: 8px 0 8px; font-size: clamp(28px, 4vw, 40px); font-weight: 800;
  line-height: 1.15; letter-spacing: -.02em; color: var(--text-primary); overflow-wrap: anywhere;
}
.tagline { max-width: 46rem; margin: 0 0 16px; font-size: var(--fs-body); line-height: 1.75; color: var(--text-secondary); }
.meta { display: flex; flex-wrap: wrap; gap: 8px; }
.meta-item {
  display: inline-flex; align-items: center; gap: 6px; max-width: 100%;
  padding: 5px 12px; border: 1.5px solid var(--border-strong); border-radius: var(--radius-full);
  background: var(--bg-secondary); color: var(--text-secondary);
  font-size: 12px; font-weight: 600; overflow-wrap: anywhere;
}
.meta-version { font-family: var(--font-mono); font-size: 11.5px; background: var(--accent-dim); border-color: var(--accent); color: var(--accent-strong); }
.meta-category { background: var(--text-primary); border-color: var(--text-primary); color: var(--bg-primary); }
.meta-link { text-decoration: none; transition: all .16s var(--ease-standard); }
.meta-link:hover { border-color: var(--text-primary); color: var(--accent-strong); box-shadow: 2px 2px 0 var(--border-strong); transform: translate(-1px,-1px); }
.meta-category:hover { color: var(--brand-fg); box-shadow: 2px 2px 0 var(--accent); }

/* ---------- Tabs ---------- */
.plugin-tabs {
  position: sticky; top: 64px; z-index: 10;
  margin: 18px 0 26px; padding: 6px;
  background: var(--glass-bg); backdrop-filter: blur(var(--blur-amount));
  -webkit-backdrop-filter: blur(var(--blur-amount));
  border: 1.5px solid var(--border-strong); border-radius: var(--radius);
  box-shadow: var(--shadow);
}
.plugin-tabs .tab { border: 1.5px solid transparent; border-bottom: 1.5px solid transparent; border-radius: var(--radius-sm); min-height: 40px; }
.plugin-tabs .tab.active {
  background: var(--accent); border-color: var(--text-primary); color: var(--button-text);
  box-shadow: 2px 2px 0 var(--text-primary);
}

/* ---------- 正文区 ---------- */
.tab-content { margin-bottom: 8px; min-height: 300px; max-width: var(--measure-plugin); min-width: 0; }
.tab-content .markdown-body { max-width: var(--measure-plugin); }
.doc-panel {
  padding: 8px 30px 26px;
  background: var(--bg-card); border: 1px solid var(--border);
  border-radius: var(--radius-lg); box-shadow: var(--shadow);
}
.empty-state.is-error .icon { background: var(--danger-dim); color: var(--danger); }
.spin-slow { animation: spin 2.4s linear infinite; }

.section-desc {
  display: flex; gap: 16px; align-items: flex-start;
  margin-bottom: 16px; padding: 20px 22px;
  background: var(--surface-accent); border: 1.5px solid var(--border-strong);
  border-left: 5px solid var(--accent); border-radius: var(--radius);
}
.section-desc h3 { margin: 2px 0 6px; font-size: 16px; font-weight: 750; color: var(--text-primary); }
.section-desc p { margin: 0; font-size: 13px; line-height: 1.75; color: var(--text-secondary); overflow-wrap: anywhere; }
.file-toolbar {
  display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;
  margin-bottom: 0; padding: 10px 12px 10px 16px;
  background: #292219; border: 1.5px solid #37302a; border-bottom: 0;
  border-radius: var(--radius-sm) var(--radius-sm) 0 0;
}
.file-name { display: inline-flex; align-items: center; gap: 8px; font-family: var(--font-mono); font-size: 12px; font-weight: 700; color: #fbbf24; overflow-wrap: anywhere; }
.copy-btn { min-height: 34px; padding: 6px 14px; }
.file-content { padding: 16px 18px; border-radius: 0 0 var(--radius-sm) var(--radius-sm); margin-bottom: 0; }

/* ---------- 上/下一篇 ---------- */
.plugin-pager { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin-top: 36px; }
.pager-card {
  display: flex; flex-direction: column; gap: 12px; min-width: 0;
  padding: 18px; background: var(--bg-card);
  border: 1.5px solid var(--border-strong); border-radius: var(--radius);
  color: inherit; text-decoration: none;
  transition: all .18s var(--ease-standard);
}
.pager-card:hover { border-color: var(--text-primary); box-shadow: 3px 3px 0 var(--accent); transform: translate(-1px,-1px); }
.pager-dir { display: inline-flex; align-items: center; gap: 7px; color: var(--accent-strong); font: 700 11px var(--font-mono); letter-spacing: .14em; text-transform: uppercase; }
.pager-next { align-items: flex-end; text-align: right; }
.pager-main { display: flex; align-items: center; gap: 14px; min-width: 0; }
.pager-tile {
  flex: none; width: 46px; height: 46px; display: grid; place-items: center;
  border: 1.5px solid var(--text-primary); border-radius: 12px; box-shadow: 2px 2px 0 var(--text-primary);
}
.pager-text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.pager-text b { font-size: 15px; color: var(--text-primary); overflow-wrap: anywhere; }
.pager-text small { color: var(--text-muted); font-size: 11.5px; font-weight: 600; }

/* ---------- 相关插件 ---------- */
.related-plugins { margin-top: 44px; padding-top: 28px; border-top: 2px dashed var(--border-strong); }
.related-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; margin-bottom: 18px; }
.related-head h2 { margin: 6px 0 0; font-size: 22px; font-weight: 800; color: var(--text-primary); }
.related-all {
  display: inline-flex; align-items: center; gap: 7px; flex: none;
  padding: 8px 14px; border: 1.5px solid var(--border-strong); border-radius: var(--radius-full);
  background: var(--bg-card); color: var(--accent-strong); font-size: 12.5px; font-weight: 700; text-decoration: none;
  transition: all .16s var(--ease-standard);
}
.related-all:hover { border-color: var(--text-primary); box-shadow: 2px 2px 0 var(--accent); transform: translate(-1px,-1px); }
.related-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
.related-card {
  position: relative; display: flex; gap: 14px; min-width: 0;
  padding: 18px; background: var(--bg-card);
  border: 1.5px solid var(--border); border-radius: var(--radius);
  text-decoration: none; transition: all .18s var(--ease-standard);
}
.related-card:hover { border-color: var(--text-primary); box-shadow: 3px 3px 0 var(--accent); transform: translate(-1px,-1px); }
.related-tile {
  position: relative; flex: none; width: 52px; height: 52px;
  display: grid; place-items: center;
  border: 1.5px solid var(--text-primary); border-radius: 14px; box-shadow: 2px 2px 0 var(--text-primary);
}
.related-tile .tile-letter { font-size: 22px; }
.related-tile .tile-badge { right: -7px; bottom: -7px; width: 25px; height: 25px; }
.related-body { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.related-cat {
  display: inline-flex; align-items: center; gap: 5px;
  color: var(--accent-strong); font: 700 10px var(--font-mono); letter-spacing: .12em; text-transform: uppercase;
}
.related-body b { color: var(--text-primary); font-size: 14.5px; overflow-wrap: anywhere; }
.related-body small {
  color: var(--text-muted); font-size: 12px; line-height: 1.6;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.related-arrow { margin-left: auto; color: var(--text-muted); transition: all .18s; }
.related-card:hover .related-arrow { color: var(--accent-strong); transform: translate(2px,-2px); }

@media (max-width: 900px) { .related-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 700px) {
  .plugin-detail { width: calc(100% - 32px); padding: 18px 0 44px; }
  .detail-header { padding: 22px 18px 22px 24px; }
  .header-info { flex-direction: column; gap: 18px; }
  .plugin-tile { width: 68px; height: 68px; border-radius: 16px; }
  .plugin-tile .tile-letter { font-size: 30px; }
  .plugin-tabs { top: 56px; }
  .doc-panel { padding: 4px 18px 20px; }
  .related-grid, .plugin-pager { grid-template-columns: minmax(0, 1fr); }
  .pager-placeholder { display: none; }
  .pager-next { align-items: flex-start; text-align: left; }
  .pager-next .pager-main { flex-direction: row-reverse; }
  .related-head { align-items: flex-start; flex-direction: column; }
}
</style>
