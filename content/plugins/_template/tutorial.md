---
id: your-plugin-id
name: 插件展示名
description: 一句话说明这个插件解决什么问题、适合什么场景
category: 基础工具
# pricing 必填（付费必须明示，禁止隐瞒）：free 完全免费 / paid 付费 / freemium 含付费版 / unknown 价格未核实；非 free 时正文开头必须写付费声明
pricing: free
version: 插件版本号（MC 支持区间）
tags: [标签1, 标签2]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
  - id: lang
    name: Lang 汉化
    file: lang.md
    description: 中文语言文件说明（可选，删掉整行亦可）
  - id: config
    name: Config 汉化
    file: config.md
    description: 配置文件中文注释版说明（可选）
downloads:
  - name: 请填插件真实读取的文件名
    description: 说明这个文件的用途，以及该放到插件的哪个目录
    path: /downloads/plugins/your-plugin-id/<真实文件名>
---

<!--
  贡献指南：
  1. 复制整个 content/plugins/_template/ 文件夹，重命名为你的插件 id（必须与目录名一致、只含 a-z 0-9 -）。
  2. 替换上方 frontmatter 字段：
     - id 必须等于目录名
     - name / description 必填，用于卡片与搜索
     - category 用于左侧分组。已有「基础工具」，新增分类会自动建分组
     - tags 用于搜索关键字
     - version 建议填写：先写插件版本号，再用括号补充支持的 MC 区间，
       例如 `24.1（MC 1.16.5 - 26.2）`。本站按这个字段判断资料是否过时，不要留空。
     - sections 可省略。省略时自动扫描本目录下所有 .md：tutorial.md 按 Markdown 渲染，其它按代码块展示
     - downloads 列出本插件可下载文件的绝对路径，文件必须放在 public/downloads/plugins/<id>/ 下
  3. tutorial.md 用 Markdown 写正文，页面会自动渲染。
  4. lang.md / config.md 默认按代码块展示。删掉文件，它就不会出现在 sections 里。
  5. 运行 npm run validate && npm run build。它会校验 frontmatter，包括 pricing 和付费声明，并生成静态页面。不需要手写索引。
  6. 详细字段说明见 schemas/plugin.schema.json。

  ⚠ 语言文件先核实插件实际读取的格式和文件名，不要凭猜测：
     - EssentialsX 用 messages_<locale>.properties（Java properties，非 YAML），且自带简体中文，无需下载
     - WorldEdit 用 lang/*.json（内置 zh-CN）
     - 有些插件（如 LuckPerms）没有语言文件。这种情况「Lang 汉化」页只写启用方式，不要提供下载
     - 如果提供的文件插件根本不读（格式或文件名不对），读者照做也不会生效，比不提供更糟
     核对方法：下载官方 jar，解包后查看实际的语言资源文件；也可以查官方文档。
-->

## 插件名 安装教程

这里写安装教程和基础使用方法。支持 Markdown 语法，包括：

- 标题、列表
- **加粗**、*斜行*
- `行内代码`
- 表格
- 引用

### 1. 安装

下载插件 jar，放入 `plugins/`，重启服务器。

### 2. 常用命令

| 命令 | 说明 |
|------|------|
| /cmd1 | 说明1 |
| /cmd2 | 说明2 |

> 提示：在 `lang.md` 中写语言文件内容，在 `config.md` 中写配置注释版。