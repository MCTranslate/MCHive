<script setup>
import AppIcon from '../components/AppIcon.vue'
import BrandMark from '../components/BrandMark.vue'

const repository = 'https://github.com/MCTranslate/MCHive'

const contributionTypes = [
  {
    step: '01',
    icon: 'book-open',
    title: '新增教程',
    path: '/tree/master/content/guides',
    linkText: '查看现有教程'
  },
  {
    step: '02',
    icon: 'puzzle',
    title: '补充插件资料',
    path: '/tree/master/content/plugins/_template',
    linkText: '查看插件模板'
  },
  {
    step: '03',
    icon: 'languages',
    title: '贡献汉化文件',
    path: '/tree/master/public/downloads/plugins',
    linkText: '查看下载文件'
  }
]

const checklist = [
  '确认内容针对明确的服务端或插件版本；不确定时写明验证范围。',
  '保留上游项目名称、作者和许可信息，不把示例文件描述为官方文件。',
  '检查 Markdown 链接、代码围栏和下载路径，避免泄露服务器或玩家隐私。'
]
</script>

<template>
  <div class="contribute-page">
    <nav class="breadcrumb" aria-label="面包屑">
      <RouterLink to="/">首页</RouterLink>
      <AppIcon name="chevron-right" :size="12" />
      <span aria-current="page">贡献指南</span>
    </nav>

    <header class="page-heading">
      <div class="heading-copy">
        <span class="eyebrow">COMMUNITY CONTRIBUTIONS</span>
        <h1>让开服知识更容易找到。</h1>
        <p>补充一篇教程、完善一份插件资料，或修正文档中的错误，都能帮助下一位服主少走弯路。</p>
        <a class="btn btn-primary heading-action" :href="repository + '/issues'" target="_blank" rel="noreferrer">
          <AppIcon name="github" :size="16" />提出问题或建议<AppIcon name="arrow-up-right" :size="15" />
        </a>
      </div>
      <div class="heading-mark" aria-hidden="true">
        <BrandMark :size="104" />
        <span class="heading-hex hex-clip"><AppIcon name="users" :size="20" /></span>
      </div>
      <span class="header-hive" aria-hidden="true"><AppIcon name="hive" :size="150" :stroke-width="0.7" /></span>
    </header>

    <section class="contribution-types" aria-label="贡献方式">
      <article v-for="item in contributionTypes" :key="item.step" class="contribution-card">
        <div class="card-top">
          <span class="icon-tile"><AppIcon :name="item.icon" :size="21" /></span>
          <span class="step">{{ item.step }}</span>
        </div>
        <h2>{{ item.title }}</h2>
        <p v-if="item.step === '01'">在 <code>content/guides/</code> 新建 Markdown 文件，并在文件顶部用 frontmatter 写 <code>id</code>、<code>title</code>、<code>description</code>、<code>tags</code>。</p>
        <p v-else-if="item.step === '02'">复制 <code>content/plugins/_template/</code> 作为起点，在 <code>tutorial.md</code> 的 frontmatter 中写插件元数据（名称、版本、描述、分类等）。</p>
        <p v-else>将可直接使用的语言或配置文件放入对应插件下载目录，并在插件索引中列出文件名与用途。</p>
        <a :href="repository + item.path" target="_blank" rel="noreferrer">
          {{ item.linkText }}<AppIcon name="arrow-up-right" :size="14" />
        </a>
      </article>
    </section>

    <section class="workflow">
      <div class="workflow-intro">
        <span class="eyebrow">PULL REQUEST FLOW</span>
        <h2>提交前，先核对这些内容</h2>
        <p>准确、可复现、来源清晰，比数量更重要。</p>
      </div>
      <ol class="workflow-list">
        <li v-for="(text, index) in checklist" :key="text">
          <span class="check-hex hex-clip"><AppIcon name="check" :size="14" /></span>
          <span><b class="check-index">{{ String(index + 1).padStart(2, '0') }}</b>{{ text }}</span>
        </li>
        <li>
          <span class="check-hex hex-clip"><AppIcon name="terminal" :size="14" /></span>
          <span><b class="check-index">04</b>在本地运行 <code>npm run build</code>，再通过 GitHub Pull Request 提交。</span>
        </li>
      </ol>
    </section>

    <footer class="contribute-footer">
      <span class="footer-note">
        <span class="icon-tile footer-tile"><AppIcon name="hive" :size="19" /></span>
        内容维护以准确、可复现和来源清晰为优先。
      </span>
      <a class="btn btn-secondary" :href="repository + '/blob/master/CONTRIBUTING.md'" target="_blank" rel="noreferrer">
        <AppIcon name="file" :size="15" />阅读仓库贡献规范<AppIcon name="arrow-up-right" :size="14" />
      </a>
    </footer>
  </div>
</template>

<style scoped>
.contribute-page { width: min(var(--page-width), calc(100% - 48px)); margin: auto; padding: 28px 0 72px; }
.breadcrumb { display: flex; align-items: center; gap: 6px; color: var(--text-muted); font-size: 12px; font-weight: 600; }
.breadcrumb a { color: var(--text-muted); text-decoration: none; }
.breadcrumb a:hover { color: var(--accent-strong); }

/* 页头：深墨面板 */
.page-heading {
  position: relative; overflow: hidden;
  display: flex; justify-content: space-between; align-items: center; gap: 32px;
  margin-top: 18px; padding: 44px 40px;
  border: 1.5px solid var(--text-primary); border-radius: var(--radius-lg);
  background:
    linear-gradient(var(--hero-grid) 1px, transparent 1px),
    linear-gradient(90deg, var(--hero-grid) 1px, transparent 1px),
    var(--hero-bg);
  background-size: 26px 26px, 26px 26px, auto;
  color: var(--hero-text);
  box-shadow: var(--shadow-hard);
}
.heading-copy { position: relative; z-index: 1; max-width: 680px; min-width: 0; }
.page-heading .eyebrow { color: #fbbf24; }
.page-heading h1 { margin: 14px 0 0; font-size: clamp(32px, 4.4vw, 48px); line-height: 1.2; font-weight: 800; }
.page-heading p { max-width: 610px; margin: 16px 0 0; color: rgba(250,246,236,.8); font-size: 15px; line-height: 1.85; }
.heading-action { margin-top: 26px; min-height: 44px; padding-inline: 20px; }
.heading-mark { position: relative; z-index: 1; flex: none; padding-right: 14px; }
.heading-hex {
  position: absolute; right: -4px; bottom: -14px;
  display: grid; place-items: center; width: 44px; height: 49px;
  background: var(--accent); color: var(--button-text);
}
.header-hive { position: absolute; right: -36px; top: -48px; color: rgba(251,191,36,.14); pointer-events: none; }

.contribute-page code {
  padding: 2px 6px; border: 1px solid var(--border); border-radius: 6px;
  background: var(--bg-tertiary); color: var(--accent-strong);
  font: 11.5px var(--font-mono); overflow-wrap: anywhere;
}

/* 三种贡献方式 */
.contribution-types { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin-top: 26px; }
.contribution-card {
  display: flex; flex-direction: column; min-width: 0; padding: 24px;
  border: 1.5px solid var(--border); border-radius: var(--radius);
  background: var(--bg-card);
  transition: transform .18s var(--ease-standard), box-shadow .18s var(--ease-standard), border-color .18s;
}
.contribution-card:hover { border-color: var(--text-primary); transform: translate(-2px,-2px); box-shadow: 4px 4px 0 var(--accent); }
.card-top { display: flex; align-items: flex-start; justify-content: space-between; }
.step { font: 800 13px var(--font-mono); color: var(--border-strong); letter-spacing: .1em; }
.contribution-card h2 { margin: 18px 0 0; font-size: 18px; font-weight: 750; }
.contribution-card p { flex: 1; margin: 10px 0 0; color: var(--text-muted); font-size: 13px; line-height: 1.85; }
.contribution-card a {
  display: inline-flex; align-items: center; gap: 6px; margin-top: 18px;
  color: var(--accent-strong); font-size: 13px; font-weight: 700; text-decoration: none;
}
.contribution-card a:hover { color: var(--accent-hover); text-decoration: underline; text-underline-offset: 3px; }

/* PR 流程清单 */
.workflow {
  display: grid; grid-template-columns: .8fr 1.2fr; gap: 48px;
  margin-top: 26px; padding: 34px;
  border: 1.5px solid var(--border-strong); border-radius: var(--radius-lg);
  background: var(--bg-card); box-shadow: 3px 3px 0 var(--border);
}
.workflow h2 { margin: 12px 0 0; font-size: 24px; font-weight: 800; line-height: 1.35; }
.workflow-intro p { margin: 12px 0 0; color: var(--text-muted); font-size: 13.5px; line-height: 1.8; }
.workflow-list { display: flex; flex-direction: column; gap: 12px; margin: 0; padding: 0; list-style: none; }
.workflow-list li {
  display: flex; align-items: flex-start; gap: 14px; padding: 15px 17px;
  border: 1.5px solid var(--border); border-radius: var(--radius-sm);
  background: var(--bg-secondary); color: var(--text-secondary);
  font-size: 13.5px; line-height: 1.8;
}
.check-hex {
  display: grid; place-items: center; flex: none; width: 30px; height: 34px;
  background: var(--accent); color: var(--button-text);
}
.check-index { margin-right: 10px; font: 800 11px var(--font-mono); color: var(--accent-strong); letter-spacing: .08em; }

.contribute-footer {
  display: flex; align-items: center; justify-content: space-between; gap: 20px;
  margin-top: 26px; padding: 20px 24px;
  border: 1.5px dashed var(--border-strong); border-radius: var(--radius);
  background: var(--surface-accent); color: var(--text-secondary); font-size: 13px; font-weight: 600;
}
.footer-note { display: flex; align-items: center; gap: 14px; min-width: 0; }
.footer-tile { width: 40px; height: 40px; border-radius: 11px; }
.contribute-footer .btn { flex: none; }

@media (max-width: 900px) {
  .contribution-types { grid-template-columns: 1fr; }
  .workflow { grid-template-columns: 1fr; gap: 24px; }
}
@media (max-width: 700px) {
  .contribute-page { width: calc(100% - 32px); padding-top: 20px; }
  .page-heading { padding: 32px 24px; }
  .heading-mark { display: none; }
  .workflow { padding: 24px 20px; }
  .contribute-footer { flex-direction: column; align-items: flex-start; }
  .contribute-footer .btn { width: 100%; }
}
</style>
