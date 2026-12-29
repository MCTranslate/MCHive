---
id: beautyquests
name: BeautyQuests
description: GUI 任务系统：在游戏内图形界面中创建任务，支持多阶段目标、NPC 对话、分支与任务池。本体免费，另有付费 Expansion 扩展。
category: 任务系统
pricing: freemium
version: 2.1.0（Paper，MC 1.20.6 / 1.21.x / 26.1 - 26.2；2026-12-11 核对 Modrinth 官方页）
tags: [任务, GUI编辑器, NPC对话, 任务池, RPG, 含付费版]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

> **付费声明**：BeautyQuests 本体免费开源（MIT），但官方另有**付费的 Expansion 扩展**（任务点数、目标追踪等高级功能），需通过官方渠道购买后才能使用。本站仅提供文档，不提供 jar 下载，也不链接非官方/盗版来源；本体免费功能不买扩展也能完整使用，购买前请到官方页确认扩展包含什么。

## BeautyQuests 安装教程

### 1. 它是什么 / 适合谁

BeautyQuests（作者 SkytAsul）的任务在游戏内 GUI 中创建：阶段、条件、奖励、对话都在箱子界面里点选完成，基本不用聊天栏命令，也不用手写 YAML。玩家侧有任务菜单、进度计分板和 NPC 头顶粒子标记。

| 能力 | 说明 |
|------|------|
| GUI 编辑器 | `/bq create` 进编辑界面，点选添加阶段与选项，金锭确认保存 |
| 阶段类型 | 20+ 种：击杀、挖掘/放置、收集上交、与 NPC 对话、到达地点、钓鱼、合成、在线时长等 |
| 对话与分支 | NPC 对话系统，玩家可回复选项，任务可走多分支路线 |
| 任务池（Pools） | 把任务分组做成日常/分类，菜单可按池分类展示，池可设起止奖励与冷却 |
| 奖励与条件 | 物品、经验、金钱（需经济插件）、权限、命令、传送等；条件含等级、区域、权限等 |
| 进度展示 | 任务菜单（进行中/未开始/已完成）、计分板进度、可钉选任务 |

**适合**：运营/策划不写代码、想在游戏里搭任务线的生存服、RPG 服、活动服；需要 NPC 发任务 + 对话剧情的中型服。

**不适合**：

- 纯 Spigot 服：2.1.0 起官方**只支持 Paper 及分支**，不再支持 Spigot；老版本（1.17 - 1.19 用 2.0.0、1.8 - 1.16 用 1.0.5）不再更新，新服请直接上 Paper。
- 想用 Git 管理几百条任务配置、做代码评审的团队：GUI 产出的数据文件不适合手写与 diff，这类需求看 [BetonQuest](#/plugin/betonquest) 的 YAML 路线。
- 只需要简单的「挖矿给奖励」：BeautyQuests 功能较多，先评估 [Quests](#/plugin/quests) 是否够用。

### 2. 安装与前置

官方分发（只认这几个渠道）：

- Modrinth（当前主分发）：<https://modrinth.com/plugin/beautyquests/version/2.1.0>
- Hangar 与 GitHub 发布页见官方仓库：<https://github.com/SkytAsul/BeautyQuests>
- 官方文档：<https://beautyquests.skytasul.fr/guides/getting-started/>
- SpigotMC 页已停更（官方声明新版只发 Modrinth），仅作历史参考：<https://www.spigotmc.org/resources/beautyquests.39255/>

前置情况（以官方页为准）：

| 依赖 | 是否必须 | 说明 |
|------|----------|------|
| Paper（或分支） | 必须 | 2.1.0 支持 MC 1.20.6 / 1.21.x / 26.1 - 26.2；26.3 仅见 2.2 开发构建，生产服慎用 |
| [Citizens](#/plugin/citizens) | 可选 | 用 NPC 发任务/对话时需要；不用 NPC 也可从菜单接任务 |
| [PlaceholderAPI](#/plugin/placeholderapi) | 可选 | `%beautyquests_…%` 占位符，用于聊天、Tab 与菜单 |
| 经济插件（Vault 接口） | 可选 | 发金钱奖励时需要；不发钱可不装 |
| 全息插件 | 可选 | NPC 头顶任务标记；2.1.0 增加 FancyHolograms 支持 |

安装步骤（官方 Getting started 流程）：

1. 把 BeautyQuests jar 放进 `plugins/`，启动服务器。
2. 游戏内执行 `/bq version` 确认插件正常加载（命令主名为 `/quests`，`/bq` 为常用别名）。
3. 执行 `/bq create` 进入创建编辑器：先加几个简单阶段（如「挖 10 个石头」），点钻石进入选项页设任务名，并打开「可从菜单开始」。
4. 点金锭完成创建，执行 `/bq` 打开任务菜单，自己接一遍验证流程。
5. 需要中文界面时在 `config.yml` 里把语言切到中文（官方语言列表含 Chinese，完整度以你版本实际语言文件为准），改完重启。

> 升级大版本（如 1.x → 2.x、2.0 → 2.1）前务必备份整个 `plugins/BeautyQuests/` 目录、用数据库的连数据库一起备，官方在多个版本说明里都强调了这一点，参考 [备份与回滚](#/guide/backup-and-rollback)。

### 3. 核心配置

BeautyQuests 的任务本体在 GUI 里做，文件配置主要管全局行为（文件名以你版本实际生成的为准）：

| 位置 | 管什么 | 新手建议 |
|------|--------|----------|
| `config.yml` | 语言、菜单分类、计分板、全息、最大同时进行任务数、数据库等 | 先只改语言与菜单相关项，改完重启，不要热改 |
| 任务数据目录 | GUI 创建出的任务文件 | 不要手改；要迁移/备份整目录一起处理 |
| 任务池（Pools） | 日常/分类分组、池奖励与冷却 | 先用单任务跑通，再用池做日常轮换 |
| `scoreboard.yml` 等展示文件 | 进度计分板样式 | 与其他计分板插件冲突时先关一边 |
| 数据库段 | YAML / SQLite / MySQL 等存储方式 | 小服默认文件存储即可；跨服或大数据再上数据库 |

几个原则：

- **先做一条完整任务再批量**：接取 → 阶段推进 → 奖励发放 → 菜单状态，整条链验证完再复制思路做任务线。
- **NPC 任务先绑后测**：用 [Citizens](#/plugin/citizens) 的 NPC 发任务时，先确认 NPC 本体稳定存在（不被清理/重生覆盖），再绑任务，免得任务入口凭空消失。
- **奖励数值与经济对齐**：金钱/物品奖励先小后大，日常池尤其要算日产出上限，避免任务奖励产出过多货币，组合思路见 [插件组合搭配](#/guide/plugin-combos)。
- **重载慎用**：`/bq reload data` 只重载任务与池数据、不重载配置，官方明确提醒生产环境慎用；改配置请重启。

### 4. 常用命令

主命令 `/quests`（别名 `/bq`）。玩家常用前两条，其余为管理命令，权限节点形如 `beautyquests.command.<子命令>`，只给管理员；玩家侧主要是 `beautyquests.start`（接任务）与菜单权限。

| 命令 | 说明 |
|------|------|
| `/bq` | 打开任务菜单（进行中/未开始/已完成） |
| `/bq create` | 打开任务创建编辑器（管理员） |
| `/bq edit <id>` | 编辑已有任务（管理员） |
| `/bq list` | 列出全部任务 |
| `/bq start <玩家> [id]` | 手动为玩家开启任务（管理员） |
| `/bq seePlayer <玩家>` | 查看某玩家的任务数据（管理员） |
| `/bq resetPlayerQuest <玩家> [id]` | 重置玩家某条任务进度（管理员） |
| `/bq pools` | 任务池管理入口（管理员） |
| `/bq reload data` | 重载任务/池数据（官方提醒生产慎用） |
| `/bq version` | 查看插件版本 |

> 子命令与权限随版本有增删（2.1.0 就调整过 reload 与菜单分类相关命令），完整清单以官方文档为准，不要照抄旧教程；任务 id 只对 OP 显示，普通玩家看不到，排查问题时用管理员账号看。

### 5. 常见坑

**装到 Spigot 上起不来 / 功能缺失**

2.1.0 起只支持 Paper 及分支，Spigot 页也已停更。换 Paper，或退回对应老版本并接受不再更新。

**下错了开发构建**

Modrinth 上 2.2 的 build 系列是 Alpha 开发构建（如 2.2.0+build.160，含 26.3 支持），官方标注「不是正式版、谨慎使用」。生产服请用 2.1.0 这类 Release 版，尝鲜先上测试服并备份。

**任务建好了玩家接不到**

检查任务选项里是否开启「可从菜单开始」或正确绑定了 NPC 入口；再查玩家是否有接任务权限、是否达到条件（等级/前置任务/池冷却）。

**计分板冲突**

BeautyQuests 自带进度计分板，与 Tab/计分板类插件同时开会互相覆盖。保留一边：要么关 BeautyQuests 的计分板只用菜单，要么让其他插件让出侧边栏。

**升级后任务数据异常**

大版本改过数据存储结构。升级前备份 `plugins/BeautyQuests/` 与数据库，先在测试服用旧数据启动验证，再动生产服。

**想要点数/目标追踪却找不到开关**

那是付费 Expansion 的功能，本体没有。先确认需求是否真的要扩展，再通过官方渠道购买；不要下载第三方所谓「完整版」jar。

### 6. 与同类取舍

| | BeautyQuests | [Quests](#/plugin/quests) | [BetonQuest](#/plugin/betonquest) |
|--|--------------|---------------------------|-------------------------------------|
| 创建方式 | 全 GUI 点选 | 聊天编辑器逐项输入 | 手写 YAML 配置 |
| 上手成本 | 最低，不写配置 | 中，要熟悉聊天流程 | 高，要学语法与变量体系 |
| 剧情能力 | 对话 + 分支，够用 | 任务链为主 | 最强，长线主线剧情引擎 |
| 任务池/日常 | 内置池与菜单分类 | 需自行组合 | 靠条件与变量拼 |
| 价格 | 本体免费，扩展付费 | 免费 | 免费 |
| 适合 | 运营在游戏内搭任务 | 经典多阶段任务 | 策划写主线、配置进 Git |

不想写配置选 BeautyQuests，常规任务链选 Quests，长线剧情选 BetonQuest。三套任务系统不要同服全开，玩家会面对三套菜单与进度展示；已有 [EliteMobs](#/plugin/elitemobs) 这类自带任务的玩法插件时，先想清楚任务入口到底归谁管。

### 7. 参考来源

- 官方 Modrinth 页（2.1.0 版本、支持区间与更新说明）：<https://modrinth.com/plugin/beautyquests/version/2.1.0>
- 官方文档（安装与首个任务流程）：<https://beautyquests.skytasul.fr/guides/getting-started/>
- 官方源码仓库（MIT，本体免费）：<https://github.com/SkytAsul/BeautyQuests>
- 官方 SpigotMC 页（已停更声明与付费 Expansion 说明）：<https://www.spigotmc.org/resources/beautyquests.39255/>
- MineBBS 中文社区介绍：2026-12-11 检索未找到 BeautyQuests 的中文介绍帖，故只引用官方来源；如后续出现真实帖子再补充。

> 付费 Expansion 的价格与功能以官方页面为准；购买一律走官方渠道，不要使用第三方「破解扩展」。
