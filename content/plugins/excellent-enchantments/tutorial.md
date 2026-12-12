---
id: excellent-enchantments
name: ExcellentEnchantments
description: NightExpress 的原版风格自定义附魔 — 官方名 ExcellentEnchants，80+ 附魔像原版附魔一样进附魔台、村民交易、战利品与铁砧，免费。
category: 功能插件
pricing: free
version: 5.4.3（Paper/Spigot 1.21.8 - 1.21.11，Java 21；2026-12-11 核对）
tags: [附魔, 装备, ExcellentEnchants, NightExpress, 原版风格, 诅咒]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

## ExcellentEnchantments 安装教程

> 命名先说清：本站条目名写作 ExcellentEnchantments，插件官方名是 **ExcellentEnchants**（作者 NightExpress），下载、查文档、看报错时认准官方名与命令 `/eenchants`，别搜错插件。

### 1. 它是什么 / 适合谁

ExcellentEnchants 给服务器加 **80+ 个原版风格的自定义附魔**（含新的诅咒类附魔）。它最大的卖点不是数量，而是**接入方式**：官方宣称这些附魔像原版/数据包附魔一样被服务端原生识别，不改战利品表、村民交易与附魔台的配置，附魔自然出现在附魔台、村民附魔书、箱子战利品、钓鱼与怪物装备里；铁砧合并、砂轮移除、创造模式附魔书也都按原版逻辑走。

| 能力 | 说明 |
|------|------|
| 原生式附魔 | 自定义附魔与原版附魔同体系，附魔台/交易/战利品/钓鱼/怪物装备全链路可出 |
| 逐附魔可调 | 每个附魔一个配置文件，属性、等级、互斥关系、获取渠道都能改 |
| 超限等级 | 可允许附魔超过默认最高等级继续缩放（overpowering） |
| 充能机制 | 部分附魔可设使用次数，耗尽后用燃料物品在铁砧充能 |
| 浏览 GUI | 游戏内菜单浏览全部附魔；物品 tooltip 可显示附魔说明（需发包插件，见下） |
| 按世界禁用 | 可只在某些世界关掉附魔效果，或整附魔移除 |

**适合**：想给生存服的装备成长加一层深度、又希望玩家获取方式完全沿用原版习惯（附魔台刷、村民买、探险捡）的服主；也适合不想为附魔单独维护商店/抽奖系统的中小服。

**不适合**：

- 老版本服：当前版官方兼容表只列 **1.21.8 - 1.21.11**（且 1.21.9 仅 Paper、Spigot 不支持），表外版本官方明确不支持，1.20 及以下别硬装新版。
- Folia 服：官方表 Folia 一栏为不支持。
- 想要「技能树式」附魔玩法（附魔靠合成/升级树解锁、带复杂触发条件编排）：它的定位是原版风格扩容，深度编排看 [EcoEnchants](#/plugin/ecoenchants) 一类。

### 2. 安装与前置

官方分发（免费，只认这几个渠道）：

- Modrinth：<https://modrinth.com/plugin/excellentenchants>
- Hangar：<https://hangar.papermc.io/NightExpress/ExcellentEnchants>
- 官方 Wiki：<https://nightexpressdev.com/excellentenchants/commands/>

前置情况（以官方页为准）：

| 依赖 | 是否必须 | 说明 |
|------|----------|------|
| [NightCore](#/plugin/nightcore) | **必须** | NightExpress 全家桶的库插件，不装 ExcellentEnchants 直接加载失败；版本要与插件匹配 |
| Java 21 + Paper/Spigot | 必须 | 1.21.8 - 1.21.11；1.21.9 仅 Paper；Folia 不支持 |
| PacketEvents 或 ProtocolLib | 可选（二选一） | 仅用于物品 tooltip 里的附魔说明文字，不装不影响附魔本身 |
| [PlaceholderAPI](#/plugin/placeholderapi) | 可选 | 占位符支持 |

安装步骤：

1. 先把 NightCore 放进 `plugins/`，再放 ExcellentEnchants 的 jar，一起启动服务器。
2. 控制台确认两个插件都正常启用，没有 `Unknown/missing dependency: [nightcore]` 之类报错。
3. 游戏内执行 `/eenchants list` 打开附魔浏览 GUI，能看到附魔列表即基本跑通。
4. 拿一本附魔书或去附魔台试附魔，确认新附魔能正常出现、铁砧能合并。

> 升级时 NightCore 与 ExcellentEnchants 要成对更新：库插件版本不匹配是最常见的 `NoSuchMethodError` 来源。升级前备份 `plugins/ExcellentEnchants/` 与 NightCore 目录，参考 [备份与回滚](#/guide/backup-and-rollback)。

### 3. 核心配置

配置面以「一个附魔一个文件」为核心，新手先只动这几处（文件名以你版本实际生成的为准）：

| 位置 | 管什么 | 新手建议 |
|------|--------|----------|
| `config.yml` | 全局开关：充能、tooltip 模块、按世界禁用效果等 | 先只看开关，别大改数值 |
| `enchants/` 目录 | 每个附魔一个配置文件：属性、最高等级、互斥、获取渠道 | 调强度逐个附魔来，一次改一类 |
| `distribution.yml` | 获取渠道总开关：附魔台、村民交易、战利品、怪物装备等 | 想让附魔更稀有先关渠道，再调概率 |
| `engine.yml` | 命令别名等引擎设置 | 改别名前先想清楚会不会和别的插件撞命令 |

几个关键机制：

- **彻底移除某个附魔**：把它的配置文件从 `enchants/` 移到 `enchants/_disabled_/`。注意这会让它从所有获取渠道和已有物品上消失，只含该附魔的附魔书可能变空书——生产服操作前先备份并通知玩家。
- **只关效果、不关获取**：在 `config.yml` 的 `Disabled.ByWorld` 里按世界列附魔 id（`*` 为全部），适合主城、活动世界、剧情世界禁用战斗/挖掘类附魔效果。
- **充能（Charges）**：`config.yml` 里开启后，每个附魔配置会出现充能段；耗尽后用燃料（默认青金石，可自定义）在铁砧给物品充能。开之前想清楚：它会显著改变附魔的「耐久」体感，老玩家可能不适应。
- **tooltip 说明**：`config.yml` 的模块开关控制，需要 PacketEvents 或 ProtocolLib 之一；创造模式下不显示（官方说明是防说明文字被写进物品数据），这不是 bug。
- **数值缩放**：附魔配置里的数值多为 Base / Per Level / Capacity 结构（基础值 + 每级增量，封顶值），改之前先算满级数值，别只看一级。

### 4. 常用命令

默认主命令 `/excellentenchants`，别名 `/eenchants`（可在 `engine.yml` 改）：

| 命令 | 说明 |
|------|------|
| `/eenchants list [玩家]` | 打开附魔浏览 GUI |
| `/eenchants book <附魔> [等级] [玩家] [-charged]` | 给附魔书，等级 `-1` 为随机 |
| `/eenchants randombook [玩家] [-custom] [-charged]` | 给随机附魔书，`-custom` 只抽自定义附魔 |
| `/eenchants enchant <附魔> <等级> [玩家] [槽位]` | 给手持/指定槽位物品加附魔 |
| `/eenchants disenchant <附魔> [玩家] [槽位]` | 移除物品上的指定附魔 |
| `/eenchants givefuel <附魔> [数量] [玩家]` | 给充能燃料物品 |
| `/eenchants reload` | 重载插件与附魔配置 |

> 权限节点形如 `excellentenchants.command.*`（以官方 Wiki 与你版本实际注册的为准）。给普通玩家只开 `list` 浏览类权限；`book`/`enchant`/`disenchant`/`reload` 只给管理员，误开等于给玩家发神装。

### 5. 常见坑

**插件加载失败，报缺 nightcore**

没装 NightCore，或 NightCore 版本与 ExcellentEnchants 不匹配。两个都从官方渠道下最新版成对安装，不要混用不同年份的 jar。

**附魔台刷不到新附魔**

先查 `distribution.yml` 的附魔台渠道总开关，再查该附魔自己配置里的可发现（Discoverable）类开关；也确认附魔没被移到 `_disabled_/`。概率类数值别调得过低，低到玩家刷几十次不见一个就会当成没装。

**物品上附魔名显示异常 / tooltip 没说明**

tooltip 说明需要 PacketEvents 或 ProtocolLib 且模块开关打开；创造模式不显示是官方设计。名字显示怪异先查语言文件与 NightCore 是否同步更新。

**移除附魔后玩家物品变空书**

这是官方注明的预期行为：整附魔移除会清掉物品上的该附魔。只想停用效果请用按世界禁用，或先在测试服验证影响面再上生产服。

**和别的附魔插件叠装打架**

多个自定义附魔插件同时接管附魔台/铁砧容易出现重复、冲突或数值失衡。选一个做主附魔系统，另一个要么不用、要么明确分工，见 [插件组合搭配](#/guide/plugin-combos)。

**升级后报错或附魔失效**

它带版本相关的服务端内部实现，MC 小版本升级后务必等官方兼容表更新再升服；先看官方更新日志、备份配置，参考 [版本兼容](#/guide/version-compat)。

### 6. 与同类取舍

| | ExcellentEnchants | [EcoEnchants](#/plugin/ecoenchants) | [CrazyEnchantments](#/plugin/crazyenchantments) |
|--|-----------|----------------------------------|----------------------------------------|
| 价格 | 免费 | 付费 | 免费 |
| 定位 | 原版风格附魔扩容 | eco 生态的真实注册附魔 + libreforge 效果编排 | 经典老牌自定义附魔，玩法向 |
| 获取方式 | 附魔台/村民/战利品等原版链路 | 附魔台/铁砧/村民/战利品全链路 | 以附魔书、GUI、商店等自有体系为主 |
| 前置 | NightCore | eco | 相对独立 |
| 适合 | 想要「像原版一样自然」的附魔扩容 | 已在 eco 生态、要深度定制效果 | 喜欢经典附魔书玩法与稀有度体系 |

一句话：**想让新附魔像原版附魔一样自然出现、且免费，选 ExcellentEnchants；要效果编排深度选 EcoEnchants；要经典附魔书玩法选 CrazyEnchantments。** 三者不要全装，附魔来源与铁砧逻辑会互相打架。

### 7. 参考来源

- 官方 Modrinth 页（功能、兼容表、前置）：<https://modrinth.com/plugin/excellentenchants>
- 官方 Hangar 页：<https://hangar.papermc.io/NightExpress/ExcellentEnchants>
- 官方 Wiki（命令、禁用、渠道、充能、tooltip）：<https://nightexpressdev.com/excellentenchants/commands/>
- MineBBS：2026-12-11 以 `site:minebbs.com ExcellentEnchantments` 与 `site:minebbs.com ExcellentEnchants 附魔` 检索，**未找到该插件的中文介绍帖**（仅有无关帖的相似主题里出现第三方魔改重构版字样，非官方介绍），故不引用 MineBBS，只引官方来源。
