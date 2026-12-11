<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import guideIndex from '../../data/guides.json'
import { parseMarkdown } from '../composables/markdown.js'
import AppIcon from '../components/AppIcon.vue'
import { guideIcon, tileStyle } from '../composables/icons.js'

// 与 PluginDetail 相同：模块顶层静态扫描，构建时注册所有教程 Markdown
const mdModules = import.meta.glob('/content/guides/*.md', { query: '?raw', import: 'default' })

const route = useRoute()
const router = useRouter()

const html = ref('')
const loading = ref(false)
const error = ref(null)
const activeHeading = ref('')
const contentRef = ref(null)
const articleRef = ref(null)
const progress = ref(0)          // 0~1 阅读进度
const showBackToTop = ref(false)
let loadToken = 0

const guide = computed(function() {
  return guideIndex.find(function(g) { return g.id === route.params.id })
})

function loadGuide() {
  if (!guide.value) return

  const token = ++loadToken
  const guideId = guide.value.id

  loading.value = true
  error.value = null
  html.value = ''

  var filePath = '/content/guides/' + guideId + '.md'
  var loader = mdModules[filePath]

  if (!loader) {
    if (token !== loadToken) return
    loading.value = false
    error.value = '教程文件不存在：' + guideId + '.md'
    return
  }

  loader().then(function(raw) {
    if (token !== loadToken) return
    html.value = parseMarkdown(raw || '')
    loading.value = false
    // 等 DOM 落地后再写标题 id，否则查不到元素
    nextTick(setHeadingIds)
  }).catch(function(err) {
    if (token !== loadToken) return
    html.value = ''
    loading.value = false
    error.value = '加载失败：' + (err.message || '未知错误')
  })
}

watch(function() { return route.params.id }, function(newId) {
  if (!guideIndex.find(function(g) { return g.id === newId })) {
    router.replace('/')
    return
  }
  loadGuide()
}, { immediate: true })

// 同一分类下的其他教程（用于底部推荐）
const relatedGuides = computed(function() {
  return guideIndex.filter(function(g) { return g.id !== route.params.id })
})

const headings = computed(function() {
  const raw = html.value
  const result = []
  raw.replace(/<h([2-4])>([\s\S]*?)<\/h\1>/g, function(_, level, title) {
    const cleanTitle = title.replace(/<[^>]*>/g, '')
    result.push({ level: Number(level), title: cleanTitle, id: headingId(cleanTitle, result.length) })
    return _
  })
  return result
})

// 阅读时间预估：中文 350 字/分钟（设计系统规范 §3.6）
const readingMinutes = computed(function() {
  const text = html.value.replace(/<[^>]*>/g, '')
  const chars = text.replace(/\s/g, '').length
  return Math.max(1, Math.round(chars / 350))
})

// 正文较长时启用更大的字号（规范 §3.2）
const isLongRead = computed(function() { return readingMinutes.value >= 9 })

const guidePosition = computed(function() {
  return guideIndex.findIndex(function(item) { return item.id === route.params.id })
})
const previousGuide = computed(function() { return guideIndex[guidePosition.value - 1] || null })
const nextGuide = computed(function() { return guideIndex[guidePosition.value + 1] || null })

// 目录项的阅读状态：已读 / 当前 / 未读
function tocState(index) {
  const activeIndex = headings.value.findIndex(function(h) { return h.id === activeHeading.value })
  if (activeIndex === -1) return 'unread'
  if (index < activeIndex) return 'read'
  if (index === activeIndex) return 'active'
  return 'unread'
}

function headingId(title, index) {
  return 'section-' + index + '-' + title.toLowerCase().replace(/[^\w\u4e00-\u9fa5]+/g, '-')
}

// 正文渲染容器（模板 ref）。标题 id 必须在这一层内查找：
// 之前这里用的是 `.guide-content .markdown-body`，但模板早已改用
// `.article-column > .article-content > .markdown-body`，`.guide-content` 只剩死 CSS，
// 于是查询恒为空 → 标题从未拿到 id → 目录点击和滚动高亮全部失效。
function renderedHeadings() {
  const root = contentRef.value
  if (!root) return []
  return Array.from(root.querySelectorAll('h2, h3, h4'))
}

function updateActiveHeading() {
  const rendered = renderedHeadings()
  if (!rendered.length) { activeHeading.value = ''; return }
  const marker = 132
  const current = rendered.reduce(function(found, element) {
    return element.getBoundingClientRect().top <= marker ? element : found
  }, rendered[0])
  activeHeading.value = current.id
}

// 阅读进度：已滚过正文的高度占正文总高度的比例
function updateProgress() {
  const el = articleRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const start = window.scrollY + rect.top
  const total = el.offsetHeight - window.innerHeight * 0.4
  const passed = window.scrollY - start + window.innerHeight * 0.4
  const ratio = total > 0 ? passed / total : 0
  progress.value = Math.min(1, Math.max(0, ratio))
  showBackToTop.value = window.scrollY > window.innerHeight * 2
}

function onScroll() {
  updateActiveHeading()
  updateProgress()
}

function setHeadingIds() {
  nextTick(function() {
    renderedHeadings().forEach(function(element, index) {
      element.id = headings.value[index] ? headings.value[index].id : headingId(element.textContent, index)
      // 标题锚点：hover 浮出 # 图标，点击复制该节链接
      if (!element.querySelector('.heading-anchor')) {
        var anchor = document.createElement('a')
        anchor.className = 'heading-anchor'
        anchor.textContent = '#'
        anchor.href = '#' + element.id
        anchor.setAttribute('aria-label', '复制本节链接')
        anchor.addEventListener('click', function(e) {
          e.preventDefault()
          var url = window.location.href.split('#')[0] + '#' + element.id
          navigator.clipboard.writeText(url).catch(function() {})
          anchor.textContent = 'OK'
          window.setTimeout(function() { anchor.textContent = '#' }, 1400)
        })
        element.appendChild(anchor)
      }
    })
    updateActiveHeading()
    updateProgress()
  })
}

function scrollToHeading(id, index) {
  // 优先按 id 找；若 id 因故未能写入，退回到「按目录顺序取第 index 个标题」，
  // 保证目录在任何情况下都点得动。
  const target = document.getElementById(id) || renderedHeadings()[index]
  if (!target) return
  target.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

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

onMounted(function() {
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
})

onBeforeUnmount(function() {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
})
</script>

<template>
  <div class="guide-detail" v-if="guide">
    <!-- 阅读进度条 -->
    <div class="reading-progress" aria-hidden="true">
      <div class="reading-progress__bar" :style="{ width: (progress * 100) + '%' }"></div>
    </div>

    <nav class="breadcrumb" aria-label="面包屑">
      <RouterLink to="/"><AppIcon name="home" :size="13" />首页</RouterLink>
      <AppIcon name="chevron-right" :size="12" class="crumb-sep" />
      <RouterLink to="/guides">开服指南</RouterLink>
      <AppIcon name="chevron-right" :size="12" class="crumb-sep" />
      <span aria-current="page">{{ guide.name }}</span>
    </nav>

    <header class="guide-header">
      <div class="header-grid" aria-hidden="true"></div>
      <div class="guide-tile" :style="tileStyle('', guide.id)">
        <AppIcon :name="guideIcon(guide.id)" :size="40" :stroke-width="1.6" />
        <span class="tile-step" v-if="guide.order">{{ String(guide.order).padStart(2, '0') }}</span>
      </div>
      <div class="header-main">
        <span class="eyebrow">Server Setup Guide</span>
        <h1>{{ guide.name }}</h1>
        <p class="tagline">{{ guide.description }}</p>
        <div class="guide-meta">
          <span class="reading-time"><AppIcon name="clock" :size="13" />约 {{ readingMinutes }} 分钟</span>
          <span class="reading-time" v-if="headings.length"><AppIcon name="list" :size="13" />{{ headings.length }} 个小节</span>
          <span class="reading-time" v-if="guide.order"><AppIcon name="flag" :size="13" />开服路线第 {{ guide.order }} 步</span>
          <span class="meta-tag" v-for="tag in guide.tags || []" :key="tag"><AppIcon name="hexagon" :size="10" />{{ tag }}</span>
        </div>
      </div>
    </header>

    <div class="guide-layout">
      <aside class="guide-sidebar" aria-label="教程导航">
        <span class="sidebar-title"><AppIcon name="book-open" :size="15" />开服指南</span>
        <RouterLink v-for="item in guideIndex" :key="item.id" :to="'/guide/' + item.id" :class="{ active: item.id === guide.id }">
          <span class="side-icon"><AppIcon :name="guideIcon(item.id)" :size="15" /></span>
          <span class="side-name">{{ item.name }}</span>
          <small>{{ item.tags && item.tags[0] || '指南' }}</small>
        </RouterLink>
      </aside>

      <main class="article-column">
        <article class="article-content" ref="articleRef">
          <div v-if="loading" class="empty-state">
            <span class="icon"><AppIcon name="settings" :size="28" class="spin-slow" /></span>
            <h3>正在加载内容…</h3>
            <p>正在读取这篇指南</p>
          </div>

          <div v-else-if="error" class="empty-state is-error">
            <span class="icon"><AppIcon name="alert" :size="28" /></span>
            <h3>{{ error }}</h3>
            <p>请检查 content/guides/ 目录下是否存在对应文件</p>
          </div>

          <div v-else class="doc-panel">
            <div
              class="markdown-body"
              ref="contentRef"
              :data-reading-length="isLongRead ? 'long' : 'normal'"
              v-html="html"
              @click="copyCode"
            ></div>
          </div>
        </article>
      </main>

      <aside class="guide-toc" v-if="headings.length" aria-label="本页目录">
        <span class="toc-title"><AppIcon name="list" :size="15" />本页目录</span>
        <a
          v-for="(heading, index) in headings"
          :key="heading.id"
          :href="`#${heading.id}`"
          :class="['toc-item', 'toc-level-' + heading.level, 'is-' + tocState(index)]"
          :aria-current="tocState(index) === 'active' ? 'location' : undefined"
          @click.prevent="scrollToHeading(heading.id, index)"
        >
          <span class="toc-item__dot" aria-hidden="true"></span>
          <span>{{ heading.title }}</span>
        </a>
      </aside>
    </div>

    <footer class="related">
      <span class="eyebrow">Keep Going</span>
      <h3>沿着开服路线继续</h3>
      <div class="guide-sequence" v-if="previousGuide || nextGuide">
        <RouterLink v-if="previousGuide" :to="`/guide/${previousGuide.id}`" class="sequence-item">
          <span class="seq-dir"><AppIcon name="arrow-left" :size="14" />上一步</span>
          <span class="seq-main">
            <span class="seq-tile" :style="tileStyle('', previousGuide.id)"><AppIcon :name="guideIcon(previousGuide.id)" :size="19" /></span>
            <b>{{ previousGuide.name }}</b>
          </span>
        </RouterLink>
        <span v-else></span>
        <RouterLink v-if="nextGuide" :to="`/guide/${nextGuide.id}`" class="sequence-item next">
          <span class="seq-dir">下一步<AppIcon name="arrow-right" :size="14" /></span>
          <span class="seq-main">
            <b>{{ nextGuide.name }}</b>
            <span class="seq-tile" :style="tileStyle('', nextGuide.id)"><AppIcon :name="guideIcon(nextGuide.id)" :size="19" /></span>
          </span>
        </RouterLink>
        <span v-else></span>
      </div>

      <h4 class="related-subtitle"><AppIcon name="compass" :size="16" />全部指南</h4>
      <div class="related-list">
        <RouterLink
          v-for="g in relatedGuides"
          :key="g.id"
          :to="'/guide/' + g.id"
          class="related-item"
        >
          <span class="related-tile" :style="tileStyle('', g.id)"><AppIcon :name="guideIcon(g.id)" :size="20" /></span>
          <span class="related-body">
            <span class="related-name">{{ g.name }}</span>
            <span class="related-desc">{{ g.description }}</span>
          </span>
          <AppIcon name="arrow-up-right" :size="15" class="related-arrow" />
        </RouterLink>
      </div>
    </footer>

    <button class="back-to-top" :class="{ 'is-visible': showBackToTop }" aria-label="回到顶部" @click="scrollToTop">
      <AppIcon name="arrow-up" :size="19" />
    </button>
  </div>

  <div v-else class="guide-detail">
    <div class="empty-state">
      <span class="icon"><AppIcon name="book-open" :size="28" /></span>
      <h3>未找到该教程</h3>
      <p>这篇指南可能尚未收录，或链接已经失效。</p>
      <button class="btn btn-primary" @click="router.push('/')"><AppIcon name="home" :size="15" />返回首页</button>
    </div>
  </div>
</template>

<style scoped>
.guide-detail {
  width: min(1320px, calc(100% - 48px));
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
.guide-header {
  position: relative; overflow: hidden;
  display: flex; align-items: flex-start; gap: 24px;
  margin-bottom: 28px; padding: 30px;
  background: var(--bg-card);
  border: 1.5px solid var(--text-primary);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-hard);
}
.guide-header::before {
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
.guide-tile {
  position: relative; flex: none;
  width: 88px; height: 88px; display: grid; place-items: center;
  border: 1.5px solid var(--text-primary); border-radius: 20px;
  box-shadow: 3px 3px 0 var(--text-primary);
}
.tile-step {
  position: absolute; right: -9px; bottom: -9px;
  min-width: 34px; height: 34px; padding: 0 6px;
  display: grid; place-items: center;
  background: var(--brand-bg); color: var(--brand-fg);
  font: 800 13px var(--font-mono);
  clip-path: polygon(50% 0, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%);
}
.header-main { position: relative; min-width: 0; }
.guide-header h1 {
  margin: 8px 0; font-size: clamp(26px, 3.6vw, 38px); font-weight: 800;
  line-height: 1.2; letter-spacing: -.02em; color: var(--text-primary); overflow-wrap: anywhere;
}
.tagline { max-width: 46rem; margin: 0; font-size: var(--fs-body); line-height: 1.75; color: var(--text-secondary); }
.guide-meta { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
.meta-tag {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 4px 11px; border: 1.5px solid var(--border-strong); border-radius: var(--radius-full);
  background: var(--bg-secondary); color: var(--text-secondary); font-size: var(--fs-caption); font-weight: 600;
}

/* ---------- 三列布局（媒体查询降序，勿调换顺序） ---------- */
.guide-layout {
  display: grid;
  grid-template-columns: 252px minmax(0, 1fr) 260px;
  column-gap: 28px;
  align-items: start;
}
.guide-sidebar, .guide-toc {
  position: sticky; top: 88px; min-width: 0;
  display: flex; flex-direction: column; gap: 3px;
  max-height: calc(100vh - 120px); overflow-y: auto;
  padding: 16px 12px;
  background: var(--bg-card);
  border: 1.5px solid var(--border-strong);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
}
.sidebar-title, .toc-title {
  display: flex; align-items: center; gap: 8px;
  margin: 0 0 10px; padding: 0 10px 10px;
  border-bottom: 2px dashed var(--border);
  color: var(--text-primary); font-size: 13.5px; font-weight: 750;
}
.sidebar-title .app-icon, .toc-title .app-icon { color: var(--accent-strong); }
.guide-sidebar a {
  display: flex; align-items: center; gap: 9px; min-width: 0;
  padding: 9px 10px; border: 1.5px solid transparent; border-radius: var(--radius-sm);
  color: var(--text-secondary); text-decoration: none;
  font-size: 13px; line-height: 1.5;
  transition: all .16s var(--ease-standard);
}
.side-icon {
  flex: none; width: 30px; height: 30px; display: grid; place-items: center;
  border: 1px solid var(--border); border-radius: 9px;
  background: var(--accent-dim); color: var(--accent-strong);
}
.side-name { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.guide-sidebar a small { flex: none; color: var(--text-muted); font-size: 10.5px; font-weight: 600; }
.guide-sidebar a:hover { color: var(--accent-strong); background: var(--surface-hover); border-color: var(--border); }
.guide-sidebar a.active {
  color: var(--accent-strong); background: var(--accent-dim);
  border-color: var(--accent); font-weight: 700;
  box-shadow: 2px 2px 0 var(--accent);
}
.guide-sidebar a.active .side-icon { background: var(--accent); border-color: var(--text-primary); color: var(--button-text); }

.guide-toc { grid-column: 3; }
.guide-toc .toc-level-3 { padding-left: 24px; font-size: 12.5px; }
.guide-toc .toc-level-4 { padding-left: 36px; font-size: 12.5px; }

.article-column { min-width: 0; width: 100%; grid-column: 2; grid-row: 1; }
.article-content { min-width: 0; width: 100%; }
.doc-panel {
  padding: 10px 32px 28px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow);
}
.article-content .markdown-body { min-width: 0; width: 100%; max-width: var(--measure-guide); margin: 0 auto; }
.empty-state.is-error .icon { background: var(--danger-dim); color: var(--danger); }
.spin-slow { animation: spin 2.4s linear infinite; }

/* ---------- 底部：路线 + 全部指南 ---------- */
.related { margin-top: 48px; padding-top: 30px; border-top: 2px dashed var(--border-strong); }
.related > h3 { margin: 6px 0 20px; font-size: 22px; font-weight: 800; color: var(--text-primary); }
.guide-sequence { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin-bottom: 34px; }
.sequence-item {
  display: flex; flex-direction: column; gap: 12px; min-width: 0;
  padding: 18px; background: var(--bg-card);
  border: 1.5px solid var(--border-strong); border-radius: var(--radius);
  color: inherit; text-decoration: none;
  transition: all .18s var(--ease-standard);
}
.sequence-item:hover { border-color: var(--text-primary); box-shadow: 3px 3px 0 var(--accent); transform: translate(-1px,-1px); }
.seq-dir { display: inline-flex; align-items: center; gap: 7px; color: var(--accent-strong); font: 700 11px var(--font-mono); letter-spacing: .14em; text-transform: uppercase; }
.sequence-item.next { align-items: flex-end; text-align: right; }
.seq-main { display: flex; align-items: center; gap: 14px; min-width: 0; }
.seq-tile {
  flex: none; width: 46px; height: 46px; display: grid; place-items: center;
  border: 1.5px solid var(--text-primary); border-radius: 12px; box-shadow: 2px 2px 0 var(--text-primary);
}
.seq-main b { font-size: 15px; color: var(--text-primary); overflow-wrap: anywhere; }

.related-subtitle {
  display: flex; align-items: center; gap: 8px;
  margin: 0 0 16px; font-size: 16px; font-weight: 750; color: var(--text-primary);
}
.related-subtitle .app-icon { color: var(--accent-strong); }
.related-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(300px, 100%), 1fr)); gap: 14px; }
.related-item {
  display: flex; align-items: flex-start; gap: 14px; min-width: 0;
  padding: 18px; background: var(--bg-card);
  border: 1.5px solid var(--border); border-radius: var(--radius);
  color: inherit; text-decoration: none;
  transition: all .18s var(--ease-standard);
}
.related-item:hover { border-color: var(--text-primary); box-shadow: 3px 3px 0 var(--accent); transform: translate(-1px,-1px); }
.related-tile {
  flex: none; width: 50px; height: 50px; display: grid; place-items: center;
  border: 1.5px solid var(--text-primary); border-radius: 14px; box-shadow: 2px 2px 0 var(--text-primary);
}
.related-body { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.related-name { font-size: 14.5px; font-weight: 700; color: var(--text-primary); overflow-wrap: anywhere; }
.related-desc {
  font-size: 12px; line-height: 1.65; color: var(--text-muted);
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.related-arrow { margin-left: auto; color: var(--text-muted); transition: all .18s; }
.related-item:hover .related-arrow { color: var(--accent-strong); transform: translate(2px,-2px); }

/* 平板：目录移到顶部，双列 */
@media (max-width: 1199px) {
  .guide-detail { width: min(1120px, calc(100% - 48px)); }
  .guide-layout { grid-template-columns: 224px minmax(0, 1fr); column-gap: 24px; }
  .guide-toc { grid-column: 1 / -1; grid-row: 1; position: static; max-height: none; margin-bottom: 24px; }
  .guide-sidebar { grid-column: 1; grid-row: 2; }
  .article-column { grid-column: 2; grid-row: 2; }
  .article-content .markdown-body { max-width: none; }
}
/* 移动端：单列，隐藏侧栏 */
@media (max-width: 768px) {
  .guide-detail { width: calc(100% - 32px); padding: 18px 0 44px; }
  .guide-header { flex-direction: column; gap: 18px; padding: 22px 18px 22px 24px; }
  .guide-tile { width: 68px; height: 68px; border-radius: 16px; }
  .guide-layout { display: block; }
  .guide-sidebar { display: none; }
  .guide-toc { position: static; max-height: none; margin: 0 0 24px; }
  .article-column { display: block; width: 100%; }
  .doc-panel { padding: 6px 18px 22px; }
  .article-content .markdown-body { max-width: none; }
  .guide-sequence, .related-list { grid-template-columns: minmax(0, 1fr); }
  .sequence-item.next { align-items: flex-start; text-align: left; }
  .sequence-item.next .seq-main { flex-direction: row-reverse; }
}
</style>
