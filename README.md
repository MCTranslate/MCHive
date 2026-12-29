# MCHive

> Minecraft 服务器知识库：开服指南、服务端教程、插件资料和配置说明。

## 在线访问

站点部署在 GitHub Pages。代码推送到 `master` 分支后，GitHub Actions 自动构建并发布。

## 技术栈

- Astro 7 + TypeScript，纯静态输出（`output: 'static'`，无 SSR、无服务器运行时），托管在 GitHub Pages
- Markdown Content Collections：构建时按 schema 校验 `content/` 里的教程与插件资料，并生成静态 HTML。贡献内容只需加 Markdown 文件
- 原生 JS islands：全局搜索、筛选、核心三问向导、脚本生成器按需加载；内容页是静态 HTML
- 全文搜索：Pagefind 在构建后索引插件和指南详情页正文；构建时还生成 `search-index.json`，供搜索弹窗使用，也作离线兜底
- URL 为 `/plugin/<id>/`、`/guide/<id>/` 等形式；旧 Hash 链接（`/#/plugin/<id>`）会自动跳转
- GitHub Actions 部署到 GitHub Pages；PR 自动运行内容校验、`astro check` 和完整构建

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

`npm run build` 先运行 `validate`，检查 schema、id 与目录/文件名是否一致、sections/downloads 是否存在、非免费插件正文是否有付费声明。之后 Astro 内容集合按 `src/content.config.ts` 的 schema 再校验一遍并生成静态页面。最后 Pagefind 建全文索引。任一步校验失败，构建都会停止。

## 内容与贡献

内容分开服指南和插件资料两类，都放在 `content/`，用 Markdown 写。元数据写在每个 md 文件顶部的 YAML frontmatter 里。不需要手写 JSON 索引，构建时内容集合会自动汇总。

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

新增一个目录，写好 frontmatter 即可。不用改 JSON，也不用改前端代码：

1. **复制模板**：复制 `content/plugins/_template/` 整个目录，改名为插件 id。id 必须与目录名一致，只含 `a-z 0-9 -`。
2. **改 frontmatter**：在新的 `tutorial.md` 顶部 `---` 块里填：
   - `id` — 必须等于目录名
   - `name` / `description` — 必填，用于卡片与搜索
   - `category` — 分组；新增分类会自动建分组
   - `pricing` — 必填。付费必须明示，禁止隐瞒：`free` 完全免费，`paid` 付费，`freemium` 含付费版或付费扩展，`unknown` 官方来源与价格未核实。非 `free` 时，教程正文开头必须写付费声明，写明付费性质、官方购买渠道，并说明本站不提供 jar。列表、搜索和详情页顶部会显示付费徽标或横幅。缺这个字段，或正文没有声明，校验会失败
   - `tags` / `version` — 可选，搜索关键字与版本区间
   - `sections` — 可省略。省略时自动扫描本目录下所有 `.md`：`tutorial.md` 按 Markdown 渲染，其余按代码块展示
   - `downloads` — 列出可下载文件路径，文件必须放在 `public/downloads/plugins/<id>/` 下
3. **写正文**：`tutorial.md` 用 Markdown 写教程正文。`lang.md` / `config.md` 粘贴 YML、properties 等纯文本文件原文，页面会按代码块展示，可以一键复制。
4. **放置下载文件**（可选）：有可下载的 YML 等文件时，放到 `public/downloads/plugins/<id>/`。
5. **验证**：运行 `npm run validate && npm run build`。通过后发起 Pull Request，PR 会自动再跑一遍校验和构建。

### 如何添加新教程

新建 `content/guides/<id>.md`，id 是去掉后缀的文件名。顶部写 frontmatter：

```yaml
---
id: my-guide
title: 教程展示标题
description: 一句话说明这篇教程解决什么问题
tags: [标签1, 标签2]
order: 6
---
```

`order` 控制侧边栏顺序，从小到大排。省略时按文件名字典序。frontmatter 下方写 Markdown 正文。

### 字段契约

字段定义在两处，两处一致：

- `src/content.config.ts` — Astro 内容集合 schema，构建时校验 frontmatter
- `schemas/` 目录 — JSON Schema（`plugin` / `guide` / `section`），`npm run validate` 用它做跨文件校验

### 发起 PR

提交后发起 Pull Request。仓库有 PR 模板，里面含付费声明核对项。合并后 Actions 自动部署到 GitHub Pages。

## 目录结构

```
.
├── content/                   ← Markdown 内容（内容以这里为准）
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
2. 不用手改 base。`astro.config.mjs` 从 Actions 提供的 `GITHUB_REPOSITORY` 推导子路径：项目站是 `/<repo>/`，用户/组织主页 `<owner>.github.io` 是根路径。内部链接、静态资源、下载文件、favicon 和搜索索引都会带上对应前缀。
3. 本地模拟子路径构建：`GITHUB_REPOSITORY=MCTranslate/MCHive npm run build`，产物链接应带 `/MCHive/` 前缀。

## License

GPL-3.0
