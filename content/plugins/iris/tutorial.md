---
id: iris
name: Iris
description: 付费世界生成引擎 — 用可编辑的 JSON 包定义地形、生物群系、洞穴与结构，替换原版区块生成器造自定义维度，适合想做独一无二地图的服务器。
category: 世界管理
pricing: paid
version: 以官方页面为准（4.x，Paper/Purpur/Folia/Spigot，MC 26.1.2 - 26.3，Java 25；2026-12-11 核对官方文档）
tags: [世界生成, 地形, 生物群系, 维度, JSON包, 付费插件]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

> **付费声明**：Iris 为**付费插件**（官方商店标价约 15.99 USD，2026-12-11 核对，价格以购买页为准），官方分发的成品 jar 需通过官方渠道购买后才能使用。本站仅提供文档，不提供 jar 下载，也不链接非官方/盗版来源。项目源码在 GitHub 开源（GPL-3.0），有能力者可按许可证自行编译，但不要从第三方站点下载来路不明的构建。

## Iris 安装教程

### 1. 它是什么 / 适合谁

Iris（VolmitSoftware 出品，全名 Iris - Dimension Engine）不是「装上就换地形」的成品地图插件，而是一台**世界生成引擎**：它直接替换原版区块生成器，地形、生物群系、洞穴、结构、装饰物与实体都来自可编辑的 JSON「包」（pack）。官方提供现成的 overworld / underworld 包开箱可用，也可以自己写包、或用内置 Studio 在游戏里边改边看，造出浮岛、悬崖、瀑布河流乃至完全自创的维度。

| 能力 | 说明 |
|------|------|
| JSON 包驱动 | dimension / region / biome / generator 分层定义，包可分享、可版本管理 |
| 官方现成包 | overworld（主世界风）、underworld（下界风），命令下载后建世界 |
| Studio 编辑 | 临时测试世界热加载包修改，新区块即时呈现，配 VS Code schema 提示 |
| 自定义维度 | 一个世界一套规则：高度范围、环境、群系分布都由 dimension 文件决定 |
| 预生成 | 内置 pregen，可在开服前把出生区周边区块生成好 |
| 多平台 | 同一引擎有 Bukkit 插件版与 Fabric/Forge/NeoForge 模组版（本文只讲插件版） |

**适合**：想让服务器地图与众不同、愿意花时间调包或至少挑选现成包的服主；做 RPG / 冒险 / 自定义维度玩法的服。

**不适合**：

- 只想「地形好看一点、别折腾」：Iris 的学习与调参成本明显高于成品型生成器，先看 [TerraformGenerator](#/plugin/terraformgenerator)。
- 老版本服：当前 4.x 插件版面向 **MC 26.1.2 - 26.3、Java 25**（2026-12-11 核对官方文档）；1.21 及更早的服不要硬装新版，需找对应旧版本并自行确认支持情况。
- 已有成熟主世界想无痛换生成器：换生成器只影响新区块，旧区块与新地形交界会出现断层，务必先读 [世界生成与种子](#/guide/worldgen-and-seed) 并在测试服验证。

### 2. 安装与前置

官方渠道（只认这几个）：

- 官方文档：<https://docs.volmitsoftware.com/iris/00-overview>
- 官方商店页（购买）：<https://mcmodels.net/products/15167/iris-dimension-engine>；SpigotMC 上同样有官方 premium 资源页，购买前核对作者为 VolmitSoftware。
- 源码（GPL-3.0）：<https://github.com/volmitsoftware/iris/blob/HEAD/README.md>

前置情况（以官方文档为准）：

| 依赖 | 是否必须 | 说明 |
|------|----------|------|
| Java 25 + Paper/Purpur/Folia/Spigot | 必须 | MC 26.1.2 - 26.3；Paper 系为官方参考平台，功能最全 |
| 世界包（pack） | 必须 | 首次启动不会自动下载包，需手动下载官方包或放入自制包 |
| [Multiverse-Core](#/plugin/multiverse-core) | 可选 | 管理多世界传送/入口；注意官方文档对 Multiverse 能否操作 Iris 世界有专门说明 |
| [PlaceholderAPI](#/plugin/placeholderapi) | 可选 | `%iris_…%` 占位符，用于聊天与 Tab |
| WorldEdit | 可选 | 结构/对象导入等作者向工作流会用到 |

安装步骤（官方流程）：

1. 把购买得到的 Iris jar 放进 `plugins/`，启动服务器一次生成数据目录。
2. 下载官方包：`/iris download pack=overworld`（或 `pack=underworld`），等下载完成再下下一个，不要并发。
3. **重启服务器**，让 Minecraft 加载包声明的维度类型与生物群系；不重启就建世界会被 Iris 拦下并提示。
4. 创建世界：`/iris create name=myworld type=overworld seed=1337`，等成功提示后 `/iris tp myworld` 进入。
5. 正式开放前先预生成出生区：`/iris pregen start 352 world=myworld center=0,0 gui=false`（半径按你的需求改），或配合 [Chunky](#/plugin/chunky) 的思路规划预生成范围。

> 注意平台差异：纯 Spigot/CraftBukkit 只能用受管的 `iris:*` 世界创建，**不能**用 `/iris replace` 把原版主世界/下界/末地槽位直接替换成 Iris 生成；要替换原版槽位需 Paper 系服务端。Folia 可在不重启的情况下创建受管世界。

### 3. 核心配置

Iris 的配置面分两层：插件自身配置 + 世界包。新手先只动这几处（路径以你版本实际生成的为准）：

| 位置 | 管什么 | 新手建议 |
|------|--------|----------|
| `plugins/Iris/iris.json` | 插件全局配置，如默认世界类型 `generator.defaultWorldType` | 先保持默认，只确认默认包指向你装好的包 |
| `plugins/Iris/packs/<包名>/` | 世界包本体：`dimensions/`、`regions/`、`biomes/`、`generators/` 等 JSON | 改之前整包备份；先用 Studio 预览再上生产世界 |
| dimension 文件 | 高度范围、环境、引用哪些 region——即「世界契约」 | 世界建好后改高度/环境等于要重建世界，不要在生产世界乱改 |
| 世界存档内 `iris/generation/` | 世界保存的包历史副本 | 备份世界时必须连它一起备，不要手删手改 |

几个原则：

- **包改动只影响新区块**：已生成的区块不会因为改包而重塑。想让改动全图生效只能换新世界或删区块重生成，规划时先想清楚。
- **先 Studio、后生产**：`/iris studio open overworld seed=1337` 打开临时世界验证包，关掉即删；确认无误再用 `/iris pack validate pack=overworld` 校验、最后才建正式世界。
- **更新包走正规流程**：给已有世界应用新版包用官方的 pack update-world 流程并先整世界备份，参考 [备份与回滚](#/guide/backup-and-rollback)，不要直接覆盖 packs 目录了事。
- **种子先试后定**：同一种子在不同包/版本下地形完全不同，定种子前在 Studio 或测试世界多看几个出生点，思路见 [世界生成与种子](#/guide/worldgen-and-seed)。

### 4. 常用命令

插件版（Bukkit）可选参数用 `key=value` 形式；命令别名 `/ir`、`/irs`。多数命令需要 `iris.all` 权限（默认 OP），不要给普通玩家。

| 命令 | 说明 |
|------|------|
| `/iris download pack=overworld` | 下载官方 overworld 包（下完需重启） |
| `/iris pack validate pack=overworld` | 校验包，无阻断错误才能建世界 |
| `/iris create name=myworld type=overworld seed=1337` | 用指定包与种子创建 Iris 世界 |
| `/iris worlds` | 列出 Iris 世界与普通 Bukkit 世界 |
| `/iris tp myworld` | 传送到 Iris 世界出生点 |
| `/iris pregen start 352 world=myworld center=0,0 gui=false` | 预生成指定半径区块 |
| `/iris studio open overworld seed=1337` | 打开 Studio 临时预览世界 |
| `/iris studio close` | 关闭 Studio 世界（临时世界会被删除） |
| `/iris replace …` | 替换原版维度槽位（仅 Paper 系，危险操作，先备份） |

> 命令树很大（find、pack 管理、tree feller 等），且插件版与模组版参数风格不同，不要把模组版的位置参数写法抄到插件版。完整清单以官方文档 Commands & Permissions 页为准；`iris` 与 `benchmark` 是保留世界名，不能用作世界名。

### 5. 常见坑

**装上插件却建不了世界 / 提示包缺失**

首次启动不会自动下包。先 `/iris download pack=overworld`，下载完成后**重启**再建世界；跳过重启是新手最常见的卡点。

**和光影模组 Iris 搞混**

同名的 Iris Shaders 是客户端光影模组，与本插件毫无关系。给玩家发说明时写清「服务端世界生成插件，客户端无需安装」（官方另有可选客户端模组提供地图/HUD，不装也能玩）。

**改了包，旧地图没变化**

正常现象：改动只作用于新生成区块。想验证改动去 Studio 或飞到未生成区域看；想全图换新貌请新开世界，不要指望热更新重塑地形。

**新旧地形交界断层 / 结构悬空**

在已有世界中途换生成器或大改包必然出现。生产服做法是新开 Iris 世界、用传送门/多世界插件衔接，老世界保留或逐步迁移。

**Spigot 上 replace 用不了**

官方明确：纯 Spigot 不支持替换原版维度槽位。要么换 Paper 系，要么接受独立的 `iris:*` 受管世界。

**预生成把服务器拖垮**

pregen 是重活：半径别一上来拉满，避开玩家高峰，先小半径验证速度再放大；生成期间盯 TPS 与磁盘空间，世界文件涨得比原版快。

**升级 Iris / MC 后世界报错**

生成器与 MC 版本强绑定。升级前看官方更新说明、整世界备份（含 `iris/generation/`），在测试服加载旧世界确认无误再动生产服。

### 6. 与同类取舍

| | Iris | [Terra](#/plugin/terra) | [TerraformGenerator](#/plugin/terraformgenerator) |
|--|------|---------------------------|--------------------------------------------------------|
| 定位 | 付费维度引擎，JSON 包 + Studio | 免费数据驱动生成平台，配置包 | 增强原版风味的成品生成器 |
| 上手成本 | 中高，要理解包结构 | 高，配置包体系庞大 | 低，装上建世界即可 |
| 自由度 | 最高，可造完全自创维度 | 高 | 中，在原版框架内强化 |
| 价格 | 付费（源码开源可自编译） | 免费 | 含付费版（免费版功能相同） |
| 适合 | 定制维度/RPG 地图、愿意调包 | 想深度定制且偏好免费开源 | 只想换一张好看的新地图 |

一句话：**想亲手造维度选 Iris，想免费深度定制选 Terra，只想换地图选 TerraformGenerator。** 三者都是生成器，同一个世界只能用一个，不要叠装指望叠加效果；组合思路见 [插件组合搭配](#/guide/plugin-combos)。

### 7. 参考来源

- 官方文档（平台、版本、安装与命令）：<https://docs.volmitsoftware.com/iris/00-overview>
- 官方入门流程：<https://docs.volmitsoftware.com/iris/02-getting-started>
- 官方商店页（价格与购买）：<https://mcmodels.net/products/15167/iris-dimension-engine>
- 官方源码仓库（GPL-3.0）：<https://github.com/volmitsoftware/iris/blob/HEAD/README.md>
- MineBBS 中文社区介绍：2026-12-11 检索未找到 Iris 世界生成插件的中文介绍帖（搜到的同名结果为 Iris 光影模组，与本插件无关），故只引用官方来源；如后续出现真实帖子再补充。

> 价格、版本支持与命令细节以官方页面为准；购买与下载一律走官方渠道，不要使用第三方「免费版」jar。
