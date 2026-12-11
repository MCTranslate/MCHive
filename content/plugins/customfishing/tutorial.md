---
id: customfishing
name: CustomFishing
description: 付费自定义钓鱼系统 — 钓鱼小游戏、自定义鱼获/鱼竿/鱼饵、钓鱼袋、卖鱼市场与钓鱼比赛，把原版钓鱼改造成可运营的玩法。
category: 功能插件
pricing: paid
version: 2.3.28（Paper，更新日志含 MC 26.3 支持；2026-12-11 核对）
tags: [钓鱼, 小游戏, 自定义鱼获, 比赛, 经济, 付费插件]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

> **付费声明**：CustomFishing 为**付费插件**（官方商店标价 11.98 USD，2026-12-11 核对），需通过官方渠道购买后才能使用。本站仅提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**；购买前请确认价格、授权范围与版本支持。官方同时开源源码并表示负担不起可自行编译，但官方分发的成品 jar 为付费资源，不要从第三方站点下载来路不明的构建。

## CustomFishing 安装教程

### 1. 它是什么 / 适合谁

CustomFishing（作者 XiaoMoMi）把原版「甩竿等咬钩、右键收杆」的钓鱼，改造成一套完整的玩法系统：上钩前先玩一个小游戏（默认提供 5 种类型、启用 3 种，其余按 Wiki 配置），鱼获、鱼竿、鱼钩、鱼饵、图腾全部可自定义，还带钓鱼袋、卖鱼市场、钓鱼比赛和统计占位符。

核心卖点一览：

- **钓鱼小游戏**：增加操作感，也能挡住自动钓鱼模组/脚本挂机刷鱼；
- **权重概率系统**：所有掉落概率由权重控制（权重 10 对 30 即 25% 对 75%），配合群系、时间、天气、区域等条件做分层鱼获表；
- **岩浆钓鱼、虚空钓鱼**：在岩浆甚至虚空里也能钓，适合地狱/空岛主题服；
- **鱼钩与鱼饵**：鱼饵放副手或钓鱼袋随竿抛出，鱼钩拖到鱼竿上装备，都有独立效果配置；
- **钓鱼袋**：专存鱼饵/鱼竿/道具的容器，行数由权限控制，支持数据库存储；
- **卖鱼市场**：预设每种鱼价格，GUI 一键出售，可限制钓鱼收益上限防刷钱；
- **钓鱼比赛**：定时/手动开赛，支持 Redis 跨服同步分数；
- **联动广泛**：可钓 [MythicMobs](#/plugin/mythicmobs) 怪物，鱼获可来自 [ItemsAdder](#/plugin/itemsadder) / [Oraxen](#/plugin/oraxen) 物品库，并与 [mcMMO](#/plugin/mcmmo)、[AuraSkills](#/plugin/auraskills) 等技能插件、[PlaceholderAPI](#/plugin/placeholderapi) 占位符对接（具体兼容版本以官方更新日志为准）。

适合：生存经济服想把钓鱼做成一条赚钱/收集线、RPG 服需要钓鱼职业深度、活动服要办钓鱼比赛。不适合：只想给原版钓鱼加点自定义掉落的小服——这套系统的配置量（鱼获、条件、小游戏、市场、比赛）远超那个需求，买之前先想清楚运营投入。

### 2. 版本与获取方式

截至 **2026-12-11** 核对，最新版本为 **2.3.28**（2026-09-29 发布，更新日志标注新增 MC 26.3 支持；此前 2.3.26 增加 26.2、2.3.21 增加 26.1 支持）。官方商店页将其定位为 **Paper 插件**，BuiltByBit 页列出的支持版本包含 1.20 / 1.21 / 26.1 等区间——你的服务器版本是否在支持内，以购买页当前标注为准，不要凭旧教程的版本号下单。

官方渠道（付费购买与文档）：

- 官方商店页（voxel.shop，原 Polymart）：[voxel.shop/product/2723](https://voxel.shop/product/2723)
- BuiltByBit 官方页（更新日志）：[builtbybit.com/resources/customfishing.36361](https://builtbybit.com/resources/customfishing.36361/updates?ref=499383)
- 官方 Wiki（GitBook）：[mo-mi.gitbook.io](https://mo-mi.gitbook.io/xiaomomi-plugins/customfishing/plugin-wiki/customfishing/how-to-configure-each-file)
- 中国大陆用户：官方商店页注明可在爱发电购买，从商店页跳转确认，不要轻信搜索到的第三方「代购/合购」。

> 配套资源包需加入官方 Discord 并验证购买后获取（官方商店页说明）。没有资源包也能运行，但自定义鱼的贴图表现会打折，预算和预期要一起算。

### 3. 安装与前置

CustomFishing 本体无强制前置插件才能启动，但几个功能依赖外部插件，装之前先规划：

| 功能 | 需要 |
|------|------|
| 卖鱼市场发钱 | 经济系统（通常经 [Vault](#/plugin/vault) 对接经济插件） |
| 占位符展示（比赛排名、钓鱼统计等） | [PlaceholderAPI](#/plugin/placeholderapi) |
| 钓出自定义怪物 | [MythicMobs](#/plugin/mythicmobs) |
| 鱼获使用自定义物品/贴图 | [ItemsAdder](#/plugin/itemsadder) / [Oraxen](#/plugin/oraxen) 等物品库 + 对应资源包 |
| 跨服比赛分数同步 | Redis |
| 区域条件（在指定领地内才出某鱼） | [WorldGuard](#/plugin/worldguard) 等区域插件 |

安装步骤：

1. 从官方渠道购买并下载 jar，确认版本与服务器 MC 版本匹配。
2. 停服后把 jar 放入 `plugins/`，启动服务器生成默认配置。
3. 先用默认配置实测一遍：甩竿、小游戏、上钩、鱼获入包、钓鱼袋、卖鱼，确认全流程无报错。
4. 再逐项改配置：鱼获表 → 鱼竿/鱼饵 → 市场价格 → 比赛规则，每改一类就重载验证一类。
5. 数据存储默认可用文件方式；玩家量大或要跨服时，再按 Wiki 切换到 MySQL/MariaDB 等数据库（官方支持 YAML/JSON/H2/SQLite/MySQL/MariaDB/MongoDB + Redis 同步），切换前务必备份。

### 4. 核心配置

配置按「内容（contents）」分目录组织，官方 Wiki 的 *How to Configure Each File* 是总索引。先理解这几类文件：

| 目录/文件 | 管什么 |
|-----------|--------|
| `contents/item` | 自定义鱼/物品本体：材质、名称、lore、custom-model-data，以及是否进图鉴、是否触发小游戏等 loot 属性 |
| `contents/entity` | 可钓出的生物（如 MythicMobs 怪物）及其飞出速度等 |
| `contents/rod` / `contents/bait` / `contents/hook` | 鱼竿、鱼饵、鱼钩：外观、耐久与效果（上钩时间、难度修正、权重加成等） |
| `contents/enchant` | 附魔加成（如海之眷顾等级对权重组的影响） |
| `contents/block` / `contents/totem` | 可钓出的方块、提升钓鱼效率的图腾结构 |
| `contents/competition` / `contents/minigame` | 比赛规则与小游戏类型参数 |
| `loot/game-conditions.yml` 等条件文件 | 什么条件下出什么鱼：群系、时间、高度、液体类型、权限、区域等 |

配置要点：

- **先读权重系统**：官方 Wiki 把 Weight System 标为必读。概率不是百分比直填，而是相对权重；新增一种稀有鱼会稀释所有鱼的概率，改表后要整体重算，而不是只盯着新鱼。
- **条件分简单/高级两种写法**：简单写法适合白名单/黑名单（如群系列表，前缀 `!` 表示黑名单）；需要「不满足时给玩家反馈」时用高级 requirement 写法（如鱼竿权限不足弹提示）。
- **效果（effects）是统一语言**：鱼竿、鱼饵、鱼钩、附魔都通过 effects 修改上钩时间、小游戏难度、权重组等，叠加关系要实测，别把三件装备都拉满导致难度归零。
- **市场价格与经济平衡**：卖鱼是直接产出货币的口子，定价前先估算玩家每小时钓鱼收益，对照服务器其他赚钱方式（可与 [Jobs Reborn](#/plugin/jobs-reborn) 的工资水平一起看），并用官方的收益限制功能兜底，参考站内 [经济系统搭建](#/guide/economy-setup)。
- **命令与权限可自定义**：官方 Wiki 说明命令和权限在 `commands.yml` 中完全可改，默认表以该文件为准；唯一写死的是钓鱼袋行数权限 `fishingbag.rows.1~6`（如 `fishingbag.rows.2` 给 2 行）。

### 5. 常用命令

默认命令以插件生成的 `commands.yml` 为准（可自行改名/改权限），以下为官方资料中出现的常用项，部署后请用游戏内补全核对：

| 命令 | 说明 |
|------|------|
| `/customfishing reload` | 重载插件配置 |
| `/customfishing items get/give [ID]` | 获取 / 给予插件物品库中的物品（鱼竿、鱼饵等） |
| `/customfishing import [文件名]` | 把手中物品一键导入为插件配置 |
| `/customfishing competition ...` | 钓鱼比赛相关（开启/结束/查询等子命令以补全为准） |
| `/customfishing debug loot ...` | 调试鱼获概率（排查权重表时用） |

权限方面：管理类命令（如 reload、items give、competition 管理）只给管理员组，用 [LuckPerms](#/plugin/luckperms) 分配；玩家侧按需开放钓鱼袋行数权限 `fishingbag.rows.<行数>`，可做成会员/等级福利。占位符方面，官方提供比赛状态、倒计时、排名、钓鱼统计等 PlaceholderAPI 变量（如 `%cfcompetition_goingon%`、`%fishingstats_total%`），完整列表见 Wiki 的 Placeholder & Expression 页。

### 6. 常见坑

- **买错版本/平台**：这是 Paper 插件且版本跟随 MC 大版本频繁更新（如 1.21.11 曾要求最低 Paper 构建号）。下单和升级前先看官方更新日志对你的 MC 版本与 Paper 构建的要求。
- **权重表越改越歪**：只加鱼不重算权重，稀有鱼实际概率和预期差几倍。改表后用 debug 命令验证，再开给玩家。
- **卖鱼刷钱失控**：市场价 + 高权重贵鱼 + 难度拉低的装备叠加，能把钓鱼变成印钞机。先小范围测试收益/小时，再逐步放开。
- **小游戏劝退新手**：难度、判定区间默认值为通用取向，休闲服应调低难度或关闭部分小游戏类型，别让钓鱼比打 Boss 还累。
- **资源包没到位**：自定义鱼贴图依赖资源包（购买验证后获取，或与 ItemsAdder/Oraxen 的包合并分发）；玩家没收到包时鱼会显示为原版材质，排查顺序是资源包下发 → custom-model-data 对应 → 配置 ID。
- **自动钓鱼与误判**：小游戏能挡脚本挂机，但也要注意正常玩家在高延迟下的判定体验，比赛期间尤其要实测。
- **数据存储迁移**：从文件切数据库、或跨服开 Redis 前先备份玩家钓鱼数据（统计、钓鱼袋），迁移失败丢的是玩家资产。
- **联动插件版本漂移**：mcMMO、AuraSkills、BetonQuest 等联动随对方 API 变化多次调整兼容，升级任一插件后都要回归测试钓鱼全流程。

### 7. 与同类取舍

| 方案 | 定位 | 取舍 |
|------|------|------|
| CustomFishing | 付费全套钓鱼系统 | 小游戏+权重+市场+比赛+跨服一站式，配置深度最高；代价是付费与持续调参成本 |
| [mcMMO](#/plugin/mcmmo) 钓鱼技能 | 技能成长的一部分 | 已在用 mcMMO 时钓鱼能涨技能、挖宝藏，但没有小游戏与自定义鱼获表，两者可共存需调平衡 |
| [AuraSkills](#/plugin/auraskills) | 免费技能系统 | 同理是「技能」而非「钓鱼玩法」，适合轻量服；与 CustomFishing 联动给经验 |
| 原版 + 数据包/战利品表 | 零插件改掉落 | 只能改钓到什么，没有小游戏、市场、比赛；预算为零且需求简单时成立，参考站内 [数据包与资源包](#/guide/datapack-resourcepack) |

一句话：想把钓鱼做成服务器的招牌玩法或活动线，CustomFishing 的完成度对得起价格；只是想让钓鱼「有点新东西」，先用技能插件或战利品表，别一上来就买全套系统。

### 8. 参考来源

- 官方商店页（价格 11.98 USD、功能与条款、资源包说明）：<https://voxel.shop/product/2723>
- BuiltByBit 官方更新日志（2.3.28 / 26.3 支持等）：<https://builtbybit.com/resources/customfishing.36361/updates?ref=499383>
- 官方 Wiki · 配置文件总览：<https://mo-mi.gitbook.io/xiaomomi-plugins/customfishing/plugin-wiki/customfishing/how-to-configure-each-file>
- 官方 Wiki · 命令与权限：<https://mo-mi.gitbook.io/xiaomomi-plugins/customfishing/plugin-wiki/customfishing/command-and-permission>
- 官方 Wiki · 占位符与表达式：<https://mo-mi.gitbook.io/xiaomomi-plugins/customfishing/plugin-wiki/customfishing/placeholder-and-expression>

> 本文核对日 2026-12-11，未找到 CustomFishing 在 MineBBS 的中文介绍/搬运专帖（搜索结果仅有其他帖子顺带提及），故只引用官方来源；如后续社区有帖子，欢迎补充真实链接。
