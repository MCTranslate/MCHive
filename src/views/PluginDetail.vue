<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import pluginIndex from '../../data/plugins.json'
import DownloadSection from '../components/DownloadSection.vue'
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
    <div class="breadcrumb"><RouterLink to="/">首页</RouterLink><span>/</span><RouterLink to="/plugins">插件中心</RouterLink><span>/</span><span>{{ plugin.name }}</span></div>
    <header class="detail-header">
      <div class="header-info">
        <div class="plugin-icon-lg">{{ plugin.name[0] }}</div>
        <div>
          <h1>{{ plugin.name }}</h1>
          <p class="tagline">{{ plugin.description }}</p>
          <div class="meta">
            <span class="meta-item" v-if="plugin.version">版本: {{ plugin.version }}</span>
            <RouterLink class="meta-item meta-link" v-if="plugin.category" :to="{ path: '/plugins', query: { category: plugin.category } }">
              分类: {{ plugin.category }}
            </RouterLink>
            <RouterLink
              v-for="tag in plugin.tags || []"
              :key="tag"
              class="meta-item meta-link"
              :to="{ path: '/plugins', query: { q: tag } }"
            >#{{ tag }}</RouterLink>
          </div>
        </div>
      </div>
    </header>

    <nav class="tabs" role="tablist" aria-label="插件资料">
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
        {{ tab.name }}
      </button>
    </nav>

    <div class="tab-content">
      <div v-if="loading" class="empty-state">
        <span class="icon">&#9881;</span>
        <h3>正在加载内容...</h3>
      </div>

      <div v-else-if="error" class="empty-state">
        <span class="icon">&#9888;</span>
        <h3>{{ error }}</h3>
        <p>请检查 content/plugins/{{ plugin.id }}/ 目录下是否有对应文件</p>
      </div>

      <div v-else-if="activeTab === 'tutorial'">
        <div class="markdown-body" v-html="tutorialHtml" @click="copyCode"></div>
      </div>

      <section v-else-if="activeTab === 'lang'">
        <div class="section-desc">
          <h3>语言文件说明</h3>
          <p>{{ findSection('lang') && findSection('lang').description }}</p>
        </div>
        <div class="file-toolbar">
          <span class="file-name">{{ findSection('lang') && findSection('lang').file }}</span>
          <button class="btn btn-secondary" @click="copyContent(sectionContents['lang'])">
            {{ copied ? '已复制' : '复制内容' }}
          </button>
        </div>
        <pre class="file-content"><code>{{ sectionContents['lang'] }}</code></pre>
      </section>

      <section v-else-if="activeTab === 'config'">
        <div class="section-desc">
          <h3>配置文件说明</h3>
          <p>{{ findSection('config') && findSection('config').description }}</p>
        </div>
        <div class="file-toolbar">
          <span class="file-name">{{ findSection('config') && findSection('config').file }}</span>
          <button class="btn btn-secondary" @click="copyContent(sectionContents['config'])">
            {{ copied ? '已复制' : '复制内容' }}
          </button>
        </div>
        <pre class="file-content"><code>{{ sectionContents['config'] }}</code></pre>
      </section>

      <section v-else-if="activeSection">
        <div class="section-desc">
          <h3>{{ activeSection.name }}</h3>
          <p v-if="activeSection.description">{{ activeSection.description }}</p>
        </div>
        <div class="file-toolbar">
          <span class="file-name">{{ activeSection.file }}</span>
          <button class="btn btn-secondary" @click="copyContent(sectionContents[activeSection.id])">
            {{ copied ? '已复制' : '复制内容' }}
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
      <RouterLink v-if="previousPlugin" :to="`/plugin/${previousPlugin.id}`">
        <span>← 上一个</span><b>{{ previousPlugin.name }}</b><small>{{ previousPlugin.category }}</small>
      </RouterLink>
      <span v-else class="pager-placeholder"></span>
      <RouterLink v-if="nextPlugin" class="pager-next" :to="`/plugin/${nextPlugin.id}`">
        <span>下一个 →</span><b>{{ nextPlugin.name }}</b><small>{{ nextPlugin.category }}</small>
      </RouterLink>
    </nav>

    <section class="related-plugins" v-if="relatedPlugins.length">
      <div class="related-head">
        <h2>相关插件</h2>
        <RouterLink :to="{ path: '/plugins', query: { category: plugin.category } }">查看同分类全部 →</RouterLink>
      </div>
      <div><RouterLink v-for="item in relatedPlugins" :key="item.id" :to="`/plugin/${item.id}`"><span>{{ item.category }}</span><b>{{ item.name }}</b><small>{{ item.description }}</small></RouterLink></div>
    </section>
  </div>

  <div v-else class="plugin-detail">
    <div class="empty-state">
      <span class="icon">&#128230;</span>
      <h3>未找到该插件</h3>
      <p>这个插件可能尚未收录，或链接已经失效。</p>
      <button class="btn btn-primary" @click="router.push('/')">返回首页</button>
    </div>
  </div>
</template>

<style scoped>
.plugin-detail {
  width: min(1120px, calc(100% - 64px));
  max-width: none;
  margin: 0 auto;
  padding: 32px 0 48px;
}
.breadcrumb { display: flex; gap: 8px; margin-bottom: 28px; color: var(--text-muted); font-size: var(--fs-caption); }
.breadcrumb a { color: var(--text-muted); text-decoration: none; transition: color 0.2s; }
.breadcrumb a:hover { color: var(--accent-strong); }

.detail-header {
  margin-bottom: 28px;
  padding: 28px;
  background: var(--glass-bg);
  backdrop-filter: blur(var(--blur-amount)) saturate(180%);
  -webkit-backdrop-filter: blur(var(--blur-amount)) saturate(180%);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow), inset 0 1px 0 var(--glass-highlight);
}

.header-info {
  display: flex;
  gap: 20px;
  align-items: flex-start;
}

.plugin-icon-lg {
  width: 64px;
  height: 64px;
  border-radius: var(--radius);
  background: linear-gradient(135deg, var(--accent-dim), rgba(110, 231, 183, 0.15));
  border: 1px solid var(--glass-border);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: 800;
  color: var(--accent-strong);
  flex-shrink: 0;
  box-shadow: 0 4px 16px rgba(110, 231, 183, 0.15);
}

.header-info h1 {
  font-size: 28px;
  font-weight: 750;
  color: var(--text-primary);
  margin-bottom: 6px;
  letter-spacing: -0.5px;
}

.tagline {
  font-size: var(--fs-body);
  color: var(--text-secondary);
  margin-bottom: 12px;
}

.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.meta-link { text-decoration: none; transition: all .2s var(--ease-standard); }
.meta-link:hover { border-color: var(--accent); color: var(--accent-strong); background: var(--accent-dim); }
.meta-item {
  font-size: 11px;
  color: var(--text-muted);
  background: var(--surface);
  border: 1px solid var(--glass-border);
  padding: 4px 12px;
  border-radius: var(--radius-full);
  backdrop-filter: blur(8px);
}

.tab-content {
  margin-bottom: 40px;
  min-height: 300px;
  /* 插件文档正文宽度上限（表格/配置项较多，比教程略宽） */
  max-width: var(--measure-plugin);
}
.tab-content .markdown-body { max-width: var(--measure-plugin); }

.section-desc {
  margin-bottom: 18px;
  padding: 20px;
  background: var(--surface);
  border-radius: var(--radius);
  border: 1px solid var(--glass-border);
}

.section-desc h3 {
  font-size: 16px;
  font-weight: 650;
  margin-bottom: 8px;
  color: var(--text-primary);
}

.section-desc p {
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.7;
}

.file-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  padding: 10px 14px;
  background: var(--surface);
  border-radius: var(--radius-sm);
  border: 1px solid var(--glass-border);
}

.file-name {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--accent-strong);
  font-weight: 500;
}

.file-content {
  padding: 16px 20px;
  background: var(--bg-secondary);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-sm);
  white-space: pre;
}

.plugin-pager {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 36px;
}
.plugin-pager a {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 16px;
  border: 1px solid var(--glass-border);
  border-radius: var(--radius);
  background: var(--glass-bg);
  color: inherit;
  text-decoration: none;
  transition: all .25s var(--ease-standard);
}
.plugin-pager a:hover { border-color: var(--accent); transform: translateY(-2px); }
.plugin-pager span { color: var(--accent-strong); font-size: 11px; font-weight: 650; }
.plugin-pager b { font-size: 14px; }
.plugin-pager small { color: var(--text-muted); font-size: 11px; }
.plugin-pager .pager-next { text-align: right; align-items: flex-end; }
.related-head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; }
.related-head a { color: var(--accent-strong); font-size: 12px; text-decoration: none; white-space: nowrap; }
.related-plugins {
  padding-top: 28px;
  margin-top: 40px;
  border-top: 1px solid var(--glass-border);
}
.related-plugins h2 {
  margin-bottom: 14px;
  font-size: 15px;
  font-weight: 650;
}
.related-plugins > div {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}
.related-plugins a {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 14px 16px;
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius);
  text-decoration: none;
  transition: all 0.3s var(--ease-standard);
  backdrop-filter: blur(8px);
}
.related-plugins a:hover {
  border-color: var(--accent);
  transform: translateY(-2px);
  box-shadow: var(--shadow), inset 0 1px 0 var(--glass-highlight);
}
.related-plugins a span {
  color: var(--accent-strong);
  font-size: 9px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.related-plugins a b { color: var(--text-primary); font-size: 12px; font-weight: 600; }
.related-plugins a small {
  overflow: hidden;
  color: var(--text-muted);
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.related-plugins a:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.tabs {
  position: sticky;
  top: 64px;
  z-index: 10;
  padding: 6px 0;
  background: var(--glass-bg);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  margin-inline: -8px;
  padding-inline: 8px;
  border-bottom: 1px solid var(--glass-border);
}

@media (max-width: 768px) {
  .plugin-detail { width: 100%; padding: 18px; }
  .breadcrumb { margin-bottom: 24px; flex-wrap: wrap; }
  .header-info { flex-direction: column; gap: 14px; }
  .plugin-icon-lg { width: 52px; height: 52px; font-size: 20px; }
  .related-plugins > div { grid-template-columns: 1fr; }
  .plugin-pager { grid-template-columns: 1fr; }
  .pager-placeholder { display: none; }
}

@media (max-width: 700px) {
  .plugin-detail { width: 100%; overflow: hidden; }
  .detail-header { padding: 20px; }
  .header-info h1 { font-size: 24px; }
  .tabs { top: 56px; margin-inline: -18px; padding-inline: 18px; }
  .meta { gap: 6px; }
  .meta-link { text-decoration: none; transition: all .2s var(--ease-standard); }
.meta-link:hover { border-color: var(--accent); color: var(--accent-strong); background: var(--accent-dim); }
.meta-item { max-width: 100%; overflow-wrap: anywhere; }
}
</style>
