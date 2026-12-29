# MCHive

> Minecraft 服务器知识平台 — 从零开服指南、服务端教程、插件资料与配置说明。

## 在线访问

通过 GitHub Pages 自动部署。推送代码到 `master` 分支后，Actions 会自动构建并上线。

## 技术栈

- Astro 7 + TypeScript，纯静态输出（`output: 'static'`，无 SSR、无服务器运行时），专为 GitHub Pages 托管
- Markdown Content Collections：`content/` 里的教程与插件资料在构建时按 schema 校验并生成静态 HTML，贡献者只加 Markdown 就能 PR
- 少量原生 JS islands：全局搜索、筛选、核心三问向导、脚本生成器等交互按需加载，内容页本身是静态 HTML
- 全文搜索：Pagefind 在构建后索引插件/指南详情页正文；另有构建期生成的紧凑 `search-index.json` 供搜索弹窗与离线兜底
- 干净 URL（`/plugin/<id>/`、`/guide/<id>/` 等）；旧 Hash 链接（`/#/plugin/<id>`）会自动跳转到新地址
- GitHub Actions 自动部署到 GitHub Pages；PR 自动跑内容校验、`astro check` 与完整构建

## 本地开发

需要 Node.js >= 22.23.4（Astro 7 要求）。

```bash
npm install
npm run dev        # http://localhost:4321
npm run validate   # 仅校验 content/ 下所有 frontmatter 与跨文件引用
npm run check      # astro check（类型与模板检查）
npm run build      # validate + astro build + Pagefind 索引，产物在 dist/
npm run preview    # 本地预览 dist/
```

`npm run build` 会先跑 `validate`（schema + id=目录/文件名 + sections/downloads 存在 + 非免费插件正文付费声明），再由 Astro 内容集合按 `src/content.config.ts` 的 schema 二次校验并生成静态页面，最后用 Pagefind 建全文索引。任何校验失败都会阻断构建。

## 内容与贡献

MCHive 同时维护开服指南与插件资料。所有内容都以 Markdown 形式存放在 `content/`，元数据写在每个 md 文件顶部的 YAML frontmatter 里。**不需要手抄 JSON 索引**，构建时由内容集合自动聚合。

### 目录约定

```
content/
├── guides/<id>.md             # 开服教程（每个 md 顶部带 frontmatter）
└── plugins/
    ├── <id>/                  # 每个插件一个目录
    │   ├── tutorial.md        # 必填；含 frontmatter 元数据 + 教程正文
    │   ├── lang.md            # 可选；展示为代码块
    │   └── config.md          # 可选；展示为代码块
    └── _template/             # 贡献模板（贡献时复制整个目录）
```

### 如何添加新插件

只需新增一个目录并写好 frontmatter，无需修改任何 JSON 或前端代码：

1. **复制模板**：把 `content/plugins/_template/` 整个目录复制一份，重命名为你的插件 id（必须与目录名一致、只含 `a-z 0-9 -`）。
2. **改 frontmatter**：在新的 `tutorial.md` 顶部 `---` 块里填：
   - `id` — 必须等于目录名
   - `name` / `description` — 必填，用于卡片与搜索
   - `category` — 分组；新增分类会自动建分组
   - `pricing` — **必填，付费必须明示、禁止隐瞒**：`free` 完全免费 / `paid` 付费 / `freemium` 含付费版或付费扩展 / `unknown` 官方来源与价格未核实。非 `free` 时教程正文开头必须写付费声明（付费性质、官方购买渠道、本站不提供 jar）；界面会在列表、搜索与详情页顶部显示付费徽标/横幅。缺失该字段或正文无声明，校验会失败
   - `tags` / `version` — 可选，搜索关键字与版本区间
   - `sections` — 可省略；省略时自动扫描本目录下所有 `.md`（`tutorial.md` 走 Markdown 渲染，其余走代码块）
   - `downloads` — 列出可下载文件路径，文件必须放在 `public/downloads/plugins/<id>/` 下
3. **写正文**：`tutorial.md` 写 Markdown 教程正文；`lang.md` / `config.md` 粘贴 YML 或 properties 等「纯文本文件」原文（页面会自动以代码块渲染，可一键复制）。
4. **放置下载文件**（可选）：如果有可下载的 YML 等，放到 `public/downloads/plugins/<id>/`。
5. **验证**：`npm run validate && npm run build`，通过后发起 Pull Request。PR 会自动再跑一遍校验与构建。

### 如何添加新教程

直接新建 `content/guides/<id>.md`（id 即文件名去后缀），顶部 frontmatter：

```yaml
---
id: my-guide
title: 教程展示标题
description: 一句话讲清楚这篇教程解决什么问题
tags: [标签1, 标签2]
order: 6
---
```

`order` 控制侧边栏顺序（升序），省略则按文件名字典序。文件下方写 Markdown 正文即可。

### 字段契约

完整契约有两处，口径一致：

- `src/content.config.ts` — Astro 内容集合 schema，构建时校验 frontmatter
- `schemas/` 目录 — JSON Schema 契约（`plugin` / `guide` / `section`），供 `npm run validate` 做跨文件校验

### 发起 PR

完成上述步骤后提交并发起 Pull Request（仓库带 PR 模板，含付费声明核对项）。合并后 Actions 会自动部署到 GitHub Pages。

## 目录结构

```
.
├── content/                   ← Markdown 内容（唯一真实源）
│   ├── guides/                ← 开服教程
│   └── plugins/               ← 插件资料（_template 为贡献模板）
├── schemas/                   ← JSON Schema 契约
├── scripts/                   ← 内容校验脚本
├── public/                    ← favicon、.nojekyll、可下载文件
├── src/
│   ├── content.config.ts      ← 内容集合与 frontmatter schema
│   ├── layouts/               ← 全局布局（页眉/页脚/搜索弹窗/主题）
│   ├── components/            ← 图标、品牌标记、索引页组件
│   ├── pages/                 ← 路由：首页/索引/详情/核心/工具/搜索/贡献/404
│   ├── lib/                   ← 内容读取、核心数据、base 链接 helper
│   ├── scripts/               ← 原生 JS islands（搜索/筛选/向导等）
│   ├── data/cores-*.json      ← 服务器核心数据
│   └── styles/                ← main.css 设计 token + 页面样式（见 DESIGN.md）
├── .github/workflows/
│   ├── deploy.yml             ← 构建并部署到 GitHub Pages
│   └── validate.yml           ← PR 校验（validate + astro check + build）
├── astro.config.mjs           ← 静态输出；base 由 GITHUB_REPOSITORY 推导
└── package.json
```

## 部署配置（GitHub Pages）

1. 在仓库 Settings → Pages → Build and deployment 选择 **GitHub Actions**。
2. 无需手改 base：`astro.config.mjs` 会从 Actions 提供的 `GITHUB_REPOSITORY` 推导子路径（项目站为 `/<repo>/`，用户/组织主页 `<owner>.github.io` 为根路径），内部链接、静态资源、下载文件、favicon 与搜索索引都会带上正确前缀。
3. 本地模拟子路径构建：`GITHUB_REPOSITORY=MCTranslate/MCHive npm run build`，产物链接应带 `/MCHive/` 前缀。

## License

GPL-3.0
