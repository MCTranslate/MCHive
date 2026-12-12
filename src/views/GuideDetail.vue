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
      <div class="guide-tile" :style="tileStyle('', guide.id)">
        <AppIcon :name="guideIcon(guide.id)" :size="30" :stroke-width="1.6" />
        <span class="tile-step" v-if="guide.order">{{ String(guide.order).padStart(2, '0') }}</span>
      </div>
      <div class="header-main">
        <span class="eyebrow">Server Setup Guide</span>
        <h1>{{ guide.name }}</h1>
        <p class="tagline">{{ guide.description }}</p>
        <div class="guide-meta">
          <span class="reading-time"><AppIcon name="clock" :size="13" />约 {{ readingMinutes }} 分钟</span>
          <span class="reading-time" v-if="guide.order"><AppIcon name="flag" :size="13" />开服路线第 {{ guide.order }} 步</span>
          <span class="meta-tag" v-for="tag in guide.tags || []" :key="tag">{{ tag }}</span>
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
/* Material Design 3 / Material You — GuideDetail
   颜色/形状/阴影全部走 --md-* 令牌，深色模式由令牌切换。
   正文 type scale 靠全局 .markdown-body，此处只做布局与页面特有。 */
.guide-detail{
  width:min(1240px,calc(100% - 2 * var(--gutter,24px)));
  margin:0 auto;padding:var(--page-top,28px) 0 calc(var(--page-bottom,72px) + env(safe-area-inset-bottom));
  min-width:0;color:var(--md-on-surface);
}
/* 阅读进度：primary 实色细条 */
.reading-progress{position:fixed;top:0;left:0;right:0;height:3px;z-index:60;pointer-events:none;background:color-mix(in srgb,var(--md-primary) 16%,transparent)}
.reading-progress__bar{height:100%;width:0;background:var(--md-primary);transition:width .1s linear}
.breadcrumb{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:20px;color:var(--md-on-surface-variant);font-size:12px;line-height:16px;font-weight:500}
.breadcrumb a{display:inline-flex;align-items:center;gap:5px;padding:4px 8px;border-radius:var(--md-shape-full,999px);color:var(--md-on-surface-variant);text-decoration:none}
.breadcrumb a:first-child{margin-left:-8px}
.breadcrumb a:hover{background:color-mix(in srgb,var(--md-on-surface) 8%,transparent);color:var(--md-primary)}
.breadcrumb [aria-current]{color:var(--md-on-surface);overflow-wrap:anywhere}
.crumb-sep{opacity:.5}

/* 页头：tonal container，xl 圆角 */
.guide-header{
  display:flex;align-items:flex-start;gap:22px;margin-bottom:32px;padding:32px;
  border-radius:var(--md-shape-xl,28px);
  background:color-mix(in srgb,var(--md-primary-container) 62%,var(--md-surface));
  color:var(--md-on-surface);
}
/* 图标砖：container 底（覆盖 tileStyle 的内联渐变，统一 MD tonal） */
.guide-tile{
  position:relative;flex:none;width:72px;height:72px;display:grid;place-items:center;
  border-radius:var(--md-shape-lg,16px);box-shadow:var(--md-elevation-1);
  background:var(--md-secondary-container)!important;color:var(--md-on-secondary-container)!important;
}
.tile-step{
  position:absolute;right:-7px;bottom:-7px;min-width:30px;height:30px;padding:0 7px;display:grid;place-items:center;
  border-radius:var(--md-shape-full,999px);background:var(--md-primary);color:var(--md-on-primary);
  font:700 12px var(--font-mono,monospace);box-shadow:var(--md-elevation-1);
}
.header-main{min-width:0}
.eyebrow{display:block;color:var(--md-primary);font-size:12px;line-height:16px;font-weight:600;letter-spacing:.14em;text-transform:uppercase}
.guide-header h1{margin:8px 0;font-size:clamp(28px,3.6vw,36px);line-height:1.22;font-weight:600;color:var(--md-on-surface);overflow-wrap:anywhere}
.tagline{max-width:44rem;margin:0;font-size:16px;line-height:26px;color:var(--md-on-surface-variant)}
.guide-meta{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:16px}
.reading-time{display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:var(--md-shape-full,999px);background:var(--md-surface-container-high);color:var(--md-on-surface);font-size:12px;line-height:16px;font-weight:500}
.meta-tag{padding:5px 12px;border:1px solid var(--md-outline-variant);border-radius:var(--md-shape-full,999px);color:var(--md-on-surface-variant);font-size:12px;line-height:16px;font-weight:500}

/* 三列：指南侧栏 / 正文 / TOC */
.guide-layout{display:grid;grid-template-columns:248px minmax(0,1fr) 256px;column-gap:28px;align-items:start}
.guide-sidebar,.guide-toc{
  position:sticky;top:92px;min-width:0;display:flex;flex-direction:column;gap:2px;
  max-height:calc(100vh - 128px);overflow-y:auto;scrollbar-width:thin;
  padding:16px 12px;border-radius:var(--md-shape-lg,16px);background:var(--md-surface-container-low);
}
.sidebar-title,.toc-title{display:flex;align-items:center;gap:8px;margin:0 0 12px;padding:0 12px;color:var(--md-on-surface-variant);font-size:12px;line-height:16px;font-weight:600;letter-spacing:.12em}
.sidebar-title :deep(svg),.toc-title :deep(svg){color:var(--md-primary)}
/* 侧栏项：navigation drawer pill，active secondary-container */
.guide-sidebar a{
  display:flex;align-items:center;gap:10px;min-width:0;padding:8px 12px;
  border-radius:var(--md-shape-full,999px);color:var(--md-on-surface-variant);
  text-decoration:none;font-size:14px;line-height:20px;font-weight:500;
  transition:background-color .2s var(--md-motion-emphasized,cubic-bezier(.2,0,0,1)),color .2s;
}
.side-icon{flex:none;width:28px;height:28px;display:grid;place-items:center;border-radius:50%;background:var(--md-surface-container-highest);color:var(--md-primary)}
.side-name{flex:1;min-width:0;overflow-wrap:anywhere}
.guide-sidebar a small{flex:none;font-size:11px;line-height:16px;opacity:.75}
.guide-sidebar a:hover{background:color-mix(in srgb,var(--md-on-surface) 8%,transparent);color:var(--md-on-surface)}
.guide-sidebar a.active{background:var(--md-secondary-container);color:var(--md-on-secondary-container);font-weight:600}
.guide-sidebar a.active .side-icon{background:transparent;color:var(--md-on-secondary-container)}
/* TOC：active 项 secondary-container pill */
.guide-toc{grid-column:3}
.toc-item{
  display:flex;align-items:flex-start;gap:9px;padding:7px 12px;
  border-radius:var(--md-shape-full,999px);color:var(--md-on-surface-variant);
  text-decoration:none;font-size:13.5px;line-height:20px;font-weight:500;overflow-wrap:anywhere;
  transition:background-color .2s var(--md-motion-emphasized,cubic-bezier(.2,0,0,1)),color .2s;
}
.toc-item:hover{background:color-mix(in srgb,var(--md-on-surface) 8%,transparent);color:var(--md-on-surface)}
.toc-item__dot{flex:none;width:7px;height:7px;margin-top:.45em;border-radius:50%;border:1.5px solid var(--md-outline);transition:background-color .2s,border-color .2s}
.toc-item.is-read{color:var(--md-on-surface-variant)}
.toc-item.is-read .toc-item__dot{border-color:var(--md-outline);background:var(--md-outline)}
.toc-item.is-active{background:var(--md-secondary-container);color:var(--md-on-secondary-container);font-weight:600}
.toc-item.is-active::before{display:none}
.toc-item.is-active .toc-item__dot{border-color:var(--md-primary);background:var(--md-primary)}
.guide-toc .toc-level-3{margin-left:16px;font-size:13px}
.guide-toc .toc-level-4{margin-left:30px;font-size:13px}
/* 正文阅读栏 */
.article-column{min-width:0;width:100%;grid-column:2;grid-row:1}
.article-content{min-width:0;width:100%}
.doc-panel{padding:2px 0 10px}
.article-content .markdown-body{min-width:0;width:100%;max-width:var(--measure-guide,42rem);margin:0 auto}
.empty-state.is-error .icon{background:var(--md-error-container);color:var(--md-on-error-container)}
.spin-slow{animation:spin 2.4s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}

/* 底部：上下篇 outlined 卡 + 全部指南 elevated 卡 */
.related{margin-top:56px}
.related>h3{margin:6px 0 20px;font-size:24px;line-height:32px;font-weight:600;color:var(--md-on-surface)}
.guide-sequence{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-bottom:40px}
.sequence-item{
  display:flex;flex-direction:column;gap:12px;min-width:0;padding:20px;
  border:1px solid var(--md-outline-variant);border-radius:var(--md-shape-lg,16px);
  color:inherit;text-decoration:none;
  transition:background-color .2s var(--md-motion-emphasized,cubic-bezier(.2,0,0,1)),border-color .2s;
}
.sequence-item:hover{background:var(--md-surface-container-low);border-color:var(--md-outline)}
.seq-dir{display:inline-flex;align-items:center;gap:7px;color:var(--md-on-surface-variant);font-size:12px;line-height:16px;font-weight:600;letter-spacing:.1em}
.sequence-item.next{align-items:flex-end;text-align:right}
.seq-main{display:flex;align-items:center;gap:14px;min-width:0}
.seq-tile{flex:none;width:44px;height:44px;display:grid;place-items:center;border-radius:var(--md-shape-md,12px);background:var(--md-secondary-container)!important;color:var(--md-on-secondary-container)!important}
.sequence-item.next .seq-tile{background:var(--md-tertiary-container)!important;color:var(--md-on-tertiary-container)!important}
.seq-main b{font-size:16px;line-height:24px;font-weight:600;color:var(--md-on-surface);overflow-wrap:anywhere}
.sequence-item:hover .seq-main b{color:var(--md-primary)}
.related-subtitle{display:flex;align-items:center;gap:8px;margin:0 0 18px;font-size:18px;line-height:26px;font-weight:600;color:var(--md-on-surface)}
.related-subtitle :deep(svg){color:var(--md-primary)}
.related-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr));gap:16px}
.related-item{
  display:flex;align-items:flex-start;gap:14px;min-width:0;padding:20px;
  background:var(--md-surface-container-lowest);border-radius:var(--md-shape-lg,16px);
  box-shadow:var(--md-elevation-1);color:inherit;text-decoration:none;
  transition:box-shadow .25s var(--md-motion-emphasized,cubic-bezier(.2,0,0,1)),transform .25s var(--md-motion-emphasized,cubic-bezier(.2,0,0,1));
}
.related-item:hover{box-shadow:var(--md-elevation-2);transform:translateY(-2px)}
.related-tile{flex:none;width:48px;height:48px;display:grid;place-items:center;border-radius:var(--md-shape-md,12px);background:var(--md-primary-container)!important;color:var(--md-on-primary-container)!important}
.related-item:nth-child(3n+2) .related-tile{background:var(--md-secondary-container)!important;color:var(--md-on-secondary-container)!important}
.related-item:nth-child(3n) .related-tile{background:var(--md-tertiary-container)!important;color:var(--md-on-tertiary-container)!important}
.related-body{display:flex;flex-direction:column;gap:3px;min-width:0}
.related-name{font-size:16px;line-height:24px;font-weight:600;color:var(--md-on-surface);overflow-wrap:anywhere}
.related-desc{font-size:13px;line-height:19px;color:var(--md-on-surface-variant);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.related-arrow{margin-left:auto;flex:none;color:var(--md-on-surface-variant);transition:color .2s,transform .2s}
.related-item:hover .related-arrow{color:var(--md-primary);transform:translate(2px,-2px)}

/* 回到顶部：MD FAB */
.back-to-top{
  position:fixed;right:24px;bottom:calc(24px + env(safe-area-inset-bottom));z-index:50;
  width:56px;height:56px;display:grid;place-items:center;border:0;cursor:pointer;
  border-radius:var(--md-shape-lg,16px);background:var(--md-primary-container);color:var(--md-on-primary-container);
  box-shadow:var(--md-elevation-3);
  opacity:0;pointer-events:none;transform:translateY(12px);
  transition:opacity .25s var(--md-motion-emphasized,cubic-bezier(.2,0,0,1)),transform .25s var(--md-motion-emphasized,cubic-bezier(.2,0,0,1));
}
.back-to-top.is-visible{opacity:1;pointer-events:auto;transform:none}
.back-to-top:hover{box-shadow:var(--md-elevation-3),inset 0 0 0 999px color-mix(in srgb,var(--md-on-primary-container) 8%,transparent)}

.breadcrumb a:focus-visible,.guide-sidebar a:focus-visible,.toc-item:focus-visible,
.sequence-item:focus-visible,.related-item:focus-visible,.back-to-top:focus-visible{
  outline:2px solid var(--md-primary);outline-offset:2px;
}

@media (max-width:1199px){
  .guide-detail{width:min(1120px,calc(100% - 2 * var(--gutter,24px)))}
  .guide-layout{grid-template-columns:228px minmax(0,1fr);column-gap:24px}
  .guide-toc{grid-column:1/-1;grid-row:1;position:static;max-height:none;margin-bottom:26px}
  .guide-sidebar{grid-column:1;grid-row:2}
  .article-column{grid-column:2;grid-row:2}
  .article-content .markdown-body{max-width:none}
}
@media (max-width:768px){
  .guide-detail{width:calc(100% - 2 * var(--gutter-mobile,16px));padding-bottom:calc(104px + env(safe-area-inset-bottom))}
  .guide-header{flex-direction:column;gap:18px;padding:24px 20px}
  .guide-layout{display:block}
  .guide-sidebar{display:none}
  .guide-toc{position:static;max-height:none;margin:0 0 26px}
  .article-column{display:block;width:100%}
  .article-content .markdown-body{max-width:none}
  .guide-sequence,.related-list{grid-template-columns:minmax(0,1fr)}
  .sequence-item.next{align-items:flex-start;text-align:left}
  .sequence-item.next .seq-main{flex-direction:row-reverse}
  .back-to-top{right:16px;bottom:calc(96px + env(safe-area-inset-bottom))}
}
@media (prefers-reduced-motion:reduce){
  .related-item,.sequence-item,.guide-sidebar a,.toc-item,.related-arrow,.back-to-top,.reading-progress__bar{transition:none}
  .related-item:hover,.related-item:hover .related-arrow,.back-to-top{transform:none}
  .spin-slow{animation:none}
}
</style>
