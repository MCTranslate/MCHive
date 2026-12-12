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
        <BrandMark :size="92" />
      </div>
    </header>

    <section class="contribution-types" aria-label="贡献方式">
      <article v-for="item in contributionTypes" :key="item.step" class="contribution-card">
        <div class="card-top">
          <span class="icon-tile"><AppIcon :name="item.icon" :size="21" /></span>
          <span class="step">{{ item.step }}</span>
        </div>
        <h2>{{ item.title }}</h2>
        <p v-if="item.step === '01'">在 <code>content/guides/</code> 新建 Markdown 文件，并在文件顶部用 frontmatter 写 <code>id</code>、<code>title</code>、<code>description</code>、<code>tags</code>。</p>
        <p v-else-if="item.step === '02'">复制 <code>content/plugins/_template/</code> 作为起点，在 <code>tutorial.md</code> 的 frontmatter 中写插件元数据（名称、版本、描述、分类等），其中 <code>pricing</code> 必填：付费插件必须特别声明、禁止隐瞒，非免费时正文开头要写付费声明。</p>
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
          <span class="check-mark"><AppIcon name="check" :size="14" /></span>
          <span><b class="check-index">{{ String(index + 1).padStart(2, '0') }}</b>{{ text }}</span>
        </li>
        <li>
          <span class="check-mark"><AppIcon name="terminal" :size="14" /></span>
          <span><b class="check-index">04</b>在本地运行 <code>npm run build</code>，再通过 GitHub Pull Request 提交。</span>
        </li>
      </ol>
    </section>

    <section class="citation-note" aria-label="引用规范">
      <span class="icon-tile"><AppIcon name="book-open" :size="19" /></span>
      <div>
        <h2>引用规范</h2>
        <p>引用外部社区或官方文档资料时，请注明来源并链接原文，例如中文社区 <a href="https://www.minebbs.com/" target="_blank" rel="noreferrer">MineBBS</a>、<a href="https://docs.papermc.io/" target="_blank" rel="noreferrer">PaperMC 文档</a>、<a href="https://modrinth.com/" target="_blank" rel="noreferrer">Modrinth</a> 与 <a href="https://www.spigotmc.org/" target="_blank" rel="noreferrer">SpigotMC</a>；不要整段转载他人内容。推荐付费插件时仍须特别声明其付费性质，禁止隐瞒。</p>
      </div>
    </section>

    <footer class="contribute-footer">
      <span class="footer-note">
        <span class="icon-tile footer-tile"><AppIcon name="users" :size="19" /></span>
        内容维护以准确、可复现和来源清晰为优先。
      </span>
      <a class="btn btn-secondary" :href="repository + '/blob/master/CONTRIBUTING.md'" target="_blank" rel="noreferrer">
        <AppIcon name="file" :size="15" />阅读仓库贡献规范<AppIcon name="arrow-up-right" :size="14" />
      </a>
    </footer>
  </div>
</template>

<style scoped>
.contribute-page { width: min(var(--page-width), calc(100% - 2 * var(--gutter))); margin: auto; padding: var(--page-top) 0 var(--page-bottom); }
.breadcrumb { display: flex; align-items: center; gap: 6px; color: var(--text-muted); font-size: 12.5px; }
.breadcrumb a { color: var(--text-muted); text-decoration: none; }
.breadcrumb a:hover { color: var(--accent-strong); }

/* 轻量页头：衬线大标题 + 留白，右侧仅留品牌标记 */
.page-heading {
  display: flex; justify-content: space-between; align-items: center; gap: 40px;
  padding: 32px 0 34px;
  border-bottom: 1px solid var(--border);
}
.heading-copy { max-width: 680px; min-width: 0; }
.page-heading h1 {
  margin: 16px 0 0; font-family: var(--font-display);
  font-size: clamp(32px, 4.4vw, 44px); line-height: 1.22; font-weight: 600; letter-spacing: .01em;
}
.page-heading p { max-width: 600px; margin: 16px 0 0; color: var(--text-muted); font-size: 15px; line-height: 1.9; }
.heading-action { margin-top: 28px; min-height: 44px; padding-inline: 22px; }
.heading-mark { flex: none; opacity: .92; }

.contribute-page code {
  padding: 2px 7px; border-radius: 6px;
  background: var(--accent-dim); color: var(--accent-strong);
  font: 11.5px var(--font-mono); overflow-wrap: anywhere;
}

/* 三种贡献方式：柔和分栏，衬线大序号 */
.contribution-types { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; margin-top: 40px; }
.contribution-card {
  display: flex; flex-direction: column; min-width: 0; padding: 28px;
  border: 1px solid var(--border); border-radius: 20px;
  background: var(--bg-card);
  backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
  transition: transform .2s var(--ease-standard), box-shadow .2s var(--ease-standard), border-color .2s;
}
.contribution-card:hover { border-color: var(--border-strong); transform: translateY(-3px); box-shadow: var(--shadow-lg); }
.card-top { display: flex; align-items: flex-start; justify-content: space-between; }
.step {
  font-family: var(--font-display); font-size: 38px; line-height: 1; font-weight: 600;
  background: linear-gradient(140deg, var(--accent), var(--blush));
  -webkit-background-clip: text; background-clip: text; color: transparent; opacity: .55;
}
.contribution-card h2 { margin: 22px 0 0; font-family: var(--font-display); font-size: 20px; font-weight: 600; }
.contribution-card p { flex: 1; margin: 12px 0 0; color: var(--text-muted); font-size: 13.5px; line-height: 1.9; }
.contribution-card a {
  display: inline-flex; align-items: center; gap: 6px; margin-top: 22px;
  color: var(--accent-strong); font-size: 13px; font-weight: 650; text-decoration: none;
}
.contribution-card a:hover { color: var(--accent-hover); text-decoration: underline; text-underline-offset: 3px; }

/* PR 流程：左说明、右清单的柔和分栏 */
.workflow {
  display: grid; grid-template-columns: .75fr 1.25fr; gap: 56px;
  margin-top: 64px; padding-top: 48px;
  border-top: 1px solid var(--border);
}
.workflow h2 { margin: 14px 0 0; font-family: var(--font-display); font-size: 28px; font-weight: 600; line-height: 1.35; }
.workflow-intro p { margin: 14px 0 0; color: var(--text-muted); font-size: 14px; line-height: 1.9; }
.workflow-list { display: flex; flex-direction: column; gap: 12px; margin: 0; padding: 0; list-style: none; }
.workflow-list li {
  display: flex; align-items: flex-start; gap: 16px; padding: 18px 20px;
  border: 1px solid var(--border); border-radius: 16px;
  background: var(--surface); color: var(--text-secondary);
  backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
  font-size: 13.5px; line-height: 1.85;
}
.check-mark {
  display: grid; place-items: center; flex: none; width: 32px; height: 32px; margin-top: 1px;
  border-radius: 50%;
  background: linear-gradient(145deg, var(--accent-dim), var(--accent-2-dim));
  color: var(--accent-strong);
}
.check-index {
  margin-right: 10px; font-family: var(--font-display);
  font-size: 16px; font-weight: 600; color: var(--accent); opacity: .75;
}

.citation-note {
  display: flex; align-items: flex-start; gap: 18px;
  margin-top: 56px; padding: 26px 28px;
  border: 1px solid var(--border); border-radius: 20px;
  background: linear-gradient(120deg, var(--accent-2-dim), var(--surface) 70%);
}
.citation-note h2 { margin: 2px 0 8px; font-family: var(--font-display); font-size: 19px; font-weight: 600; }
.citation-note p { margin: 0; max-width: 44rem; color: var(--text-secondary); font-size: 13.5px; line-height: 1.9; }
.citation-note a { font-weight: 650; }
.contribute-footer {
  display: flex; align-items: center; justify-content: space-between; gap: 20px;
  margin-top: 56px; padding: 24px 28px;
  border: 1px solid var(--border); border-radius: 20px;
  background: linear-gradient(120deg, var(--surface-accent), var(--surface));
  color: var(--text-secondary); font-size: 13.5px; font-weight: 550;
}
.footer-note { display: flex; align-items: center; gap: 16px; min-width: 0; }
.footer-tile { width: 42px; height: 42px; border-radius: 50%; }
.contribute-footer .btn { flex: none; }

@media (max-width: 900px) {
  .contribution-types { grid-template-columns: 1fr; }
  .workflow { grid-template-columns: 1fr; gap: 28px; }
}
@media (max-width: 700px) {
  .contribute-page { width: calc(100% - 2 * var(--gutter-mobile)); padding-top: var(--page-top); }
  .page-heading { padding: 24px 0 28px; }
  .heading-mark { display: none; }
  .contribution-types { margin-top: 28px; }
  .contribution-card { padding: var(--card-pad); }
  .citation-note { padding: 20px; }
  .workflow { margin-top: 44px; padding-top: 36px; }
  .contribute-footer { flex-direction: column; align-items: flex-start; padding: 20px 22px; }
  .contribute-footer .btn { width: 100%; }
}
</style>
