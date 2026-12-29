# Contributing to MCHive

MCHive 是面向 Minecraft 服务器服主的中文开源知识库。贡献内容时，请优先保证它可复现、来源清晰，并适用于明确的服务端或插件版本。

站点是 Astro 静态站（GitHub Pages 托管）。内容贡献只需要写 Markdown，不需要改前端代码，也不需要手抄任何 JSON 索引——构建时内容集合会自动聚合，PR 还会自动跑内容校验、`astro check` 与完整构建。

本地需要 Node.js >= 22.23.4。

## 添加教程

1. 在 `content/guides/` 创建 Markdown 文件（文件名即教程 `id`）。
2. 在文件顶部用 frontmatter 写 `id`、`title`、`description`、`tags`、`order`（`id` 必须等于文件名）。
3. 使用 fenced code block 标记配置和命令，并注明语言。

## 添加插件资料

1. 复制 `content/plugins/_template/` 到新的插件目录（目录名即插件 `id`，只含 `a-z 0-9 -`）。
2. 编辑 `tutorial.md` 的 frontmatter：`id`（必须等于目录名）、`name`、`description`、`category`、`pricing`、`version`、`tags`。
3. **`pricing` 必填，付费必须明示、禁止隐瞒**：`free` 完全免费 / `paid` 付费 / `freemium` 含付费版或付费扩展 / `unknown` 官方来源与价格未核实。非 `free` 时，教程正文开头必须写付费声明（付费性质、官方购买渠道、本站不提供 jar）。缺失 `pricing` 或正文无声明，校验会直接失败；列表、搜索与详情页顶部也会显示付费徽标/横幅。
4. 按需创建 `config.md`（配置注释版）和 `lang.md`（语言机制说明）；`sections` 可省略，省略时按目录下 `.md` 自动派生。
5. 可下载文件放在 `public/downloads/plugins/<id>/`，并在 frontmatter 的 `downloads` 中列出路径。

> ⚠ **语言文件务必先核实插件真实读取的格式与文件名**，不要想当然——详见 `_template/tutorial.md` 里的告警。

## 提交 Pull Request

- 不要提交服务器地址、玩家隐私、凭据或未公开配置。
- 保留上游插件的作者、版本和许可信息；引用外部资料注明来源并链接原文。
- 在本地运行 `npm install`、`npm run validate` 和 `npm run build`。
- PR 描述中写明内容验证的 Minecraft、服务端和插件版本（仓库 PR 模板含核对清单）。
- frontmatter 的 `version` 字段写**插件版本号 + MC 支持区间**（如 `24.1（MC 1.16.5 - 26.2）`）。

内容会经过维护者审阅后合并，合并后自动部署到 GitHub Pages。
