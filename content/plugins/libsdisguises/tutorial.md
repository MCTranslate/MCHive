---
id: libsdisguises
name: Lib's Disguises
description: 实体伪装插件 — 把玩家或任意实体伪装成生物、玩家皮肤或掉落物等，并可细调外观选项，提供命令与 API。
category: 功能插件
pricing: freemium
version: 26.11.10（免费版官方更新页所载；MC 支持区间以官方页为准）
tags: [伪装, 变身, 皮肤, 实体, 小游戏, API, 含付费版]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

> **付费声明**：Lib's Disguises 分免费版与付费的 Premium 版。免费版可供依赖它的插件与管理员/OP、控制台、命令方块使用，但普通玩家直接用命令伪装、保存伪装、自定义翻译/消息等功能属于 Premium（以官方页当前列出的差异为准）；Premium 需通过官方渠道购买。本站仅提供文档，不提供 jar 下载，也不链接非官方/盗版来源。

## Lib's Disguises 安装教程

### 1. 它是什么 / 适合谁

Lib's Disguises（常写作 LibsDisguises）是一个**实体伪装**插件：它在发包层面改变实体在其他玩家眼中的样子，本体实体并没有真的变成另一种生物。玩家可以伪装成牛、苦力怕等生物，也可以伪装成某个玩家的外观与皮肤，甚至伪装成掉落物、下落方块、矿车等非生物对象；伪装还能附加幼年、隐形、发光、装备、自定义名、颜色等大量选项。

| 能力 | 说明 |
|------|------|
| 生物伪装 | 伪装成各类生物，并可调幼年/成年、隐形、装备等选项 |
| 玩家伪装 | 显示为指定玩家名与皮肤，可与名牌显示配合 |
| 物品/对象伪装 | 掉落物、下落方块等，趣味性强但稳定性通常不如生物伪装 |
| 批量伪装 | 对单个实体、指定玩家或半径内实体施加/解除伪装 |
| 自定义伪装 | 在配置里预定义常用伪装，命令里直接调用 |
| API | 供其他插件编程控制伪装，如小游戏、Boss 换皮 |

**适合**：

- 躲猫猫、变身小游戏、活动服：免费版作为前置被其他插件调用，往往就够了。
- RPG / 剧情服：给 NPC、Boss 换外观，或让管理员以生物形态巡查、扮演角色；与 [MythicMobs](#/plugin/mythicmobs) 等怪物插件组合时也常用它做外观层。
- 想把伪装当玩家福利/赞助权益的服：这正是 Premium 版的主要卖点——普通玩家可用命令、伪装可保存。

**不适合**：

- 只想换皮肤或改显示名：那是 [SkinsRestorer](#/plugin/skinsrestorer) 或名牌类插件的事，不必引入整套伪装系统。
- 要求伪装改变真实碰撞箱、血量、AI 的玩法：伪装只改外观与发包表现，碰撞、受击判定仍按本体实体算，设计玩法时要先想清楚。
- 不愿跟进版本适配的服：伪装强依赖发包层，MC 大版本更新后通常要等插件与前置一起适配，见 [版本兼容](#/guide/version-compat)。

### 2. 安装与前置

官方分发（只认这几个渠道）：

- 免费版 SpigotMC 更新页：<https://www.spigotmc.org/resources/libs-disguises-free.81/updates>
- Premium 版 SpigotMC 资源页（官方购买）：<https://www.spigotmc.org/resources/libs-disguises.32453/>
- 官方 Wiki（命令、权限、开发文档）：<https://www.spigotmc.org/wiki/lib-s-disguises/>

前置情况（以官方页与你所装版本的更新说明为准）：

| 依赖 | 是否必须 | 说明 |
|------|----------|------|
| [PacketEvents](#/plugin/packetevents) | 新版必须 | 官方 Wiki 载明 11.0.0 起由 [ProtocolLib](#/plugin/protocollib) 改为 PacketEvents；所需 PacketEvents 版本随发布变化，按该版更新说明配，不要照旧教程装 ProtocolLib |
| [ProtocolLib](#/plugin/protocollib) | 仅旧版 | 10.0.44 是官方标注的最后一个 ProtocolLib 版本线（MC 1.12–1.20.4）；老服停留在旧版时才用它 |
| 依赖它的玩法插件 | 按需 | 如小游戏、Boss 插件要求 Lib's Disguises 时，免费版通常即可满足前置需求 |

安装步骤：

1. 先确认服务端 MC 版本在官方页支持区间内，并装好与该发布匹配的 PacketEvents（或旧版对应的 ProtocolLib）。
2. 把 Lib's Disguises 的 jar 放进 `plugins/`，完整重启服务器，不要用热加载。
3. 看控制台日志确认插件正常启用、没有前置版本不匹配的报错。
4. 若已购买 Premium：按官方说明把购买的 Premium jar 放进 `plugins/LibsDisguises/` 文件夹内以启用付费功能（免费本体仍在 `plugins/`），再重启验证；具体放置方式以购买页当前说明为准。
5. 用 OP 号进服测试 `/disguise cow` 与 `/undisguise`，并让另一名玩家确认外观是否正常显示。

> 免费版命令只对 OP、控制台与命令方块开放是**设计如此**，不是权限没配好。想让普通玩家自己变身，要么购买 Premium，要么由其他插件通过 API 代为施加伪装。

### 3. 核心配置

配置目录与文件名以你版本实际生成的为准，新手先只动这几类：

| 位置 | 管什么 | 新手建议 |
|------|--------|----------|
| `plugins/LibsDisguises/configs/` 下的权限配置 | 伪装权限是「显式逐项给」还是放宽默认行为 | 玩家服建议保持显式，逐个生物、逐个选项授权 |
| 同目录的名牌相关配置 | 玩家伪装时名牌如何显示（如盔甲架名牌方式） | 与 [TAB](#/plugin/tab) 等名牌插件冲突时先查这里 |
| 自定义伪装配置 | 预定义可复用的伪装组合 | 活动常用造型先写成自定义伪装，避免每次敲长命令 |
| 语言/消息配置 | 提示文本自定义 | 属于 Premium 功能，免费版不要指望改文案 |

权限设计要点（节点以官方 Wiki 权限页为准）：

- 伪装权限是细粒度节点，如 `libsdisguises.disguise.<伪装名>` 只给某一种伪装，再往后加选项名可只给某个选项；`.*` 则是全给。
- 给玩家福利时只开白名单生物与安全选项，隐形、玩家伪装（冒充他人）、半径伪装这类容易滥用的不要默认开放。
- 用 [LuckPerms](#/plugin/luckperms) 按组授权并善用否定节点排除危险选项，思路见 [权限设计](#/guide/permissions-design)。

几个原则：

- **先小范围测试**：伪装与名牌、隐身、反作弊、计分板插件都可能互相影响，上线前在测试服逐个组合验证。
- **升级成套升**：Lib's Disguises 与 PacketEvents 版本要配套升级，单升一边最容易出现「能启用但伪装不显示/报错」。
- **备份配置**：改自定义伪装与权限前备份 `plugins/LibsDisguises/`，参考 [备份与回滚](#/guide/backup-and-rollback)。

### 4. 常用命令

| 命令 | 说明 |
|------|------|
| `/disguise <伪装> [选项...]` | 把自己伪装成指定生物/玩家/对象，如 `/disguise cow`、`/disguise player <玩家名>` |
| `/undisguise` | 解除自己的伪装 |
| `/disguiseentity <伪装>` | 伪装你接下来右键点击的实体（限时内） |
| `/disguiseplayer <玩家> <伪装>` | 把指定玩家伪装成目标外观 |
| `/disguiseradius <半径> <伪装>` | 把半径内实体批量伪装（管理员慎用） |
| `/undisguiseplayer <玩家>` / `/undisguiseradius <半径>` | 解除指定玩家 / 半径内实体的伪装 |
| `/disguisehelp [伪装类型]` | 查看可用伪装与选项说明 |
| `/libsdisguises reload` | 重载配置（管理员） |

示例：`/disguise sheep setcolor RED setbaby` 把自己变成红色幼年羊；选项名与可用范围用 `/disguisehelp` 现查，不要背旧教程的选项表。

> 免费版下普通玩家执行这些命令会被拒绝（见付费声明）；权限节点如 `libsdisguises.disguise.<伪装名>`、`libsdisguises.undisguise` 以官方 Wiki 为准，节点拼写与默认值随版本可能调整。

### 5. 常见坑

**装了 ProtocolLib，新版却不工作**

11.0.0 起新版改用 PacketEvents。看清你装的是哪条版本线：新版配 [PacketEvents](#/plugin/packetevents)，只有停留在 10.0.44 及更旧的老服才配 [ProtocolLib](#/plugin/protocollib)。

**普通玩家用不了 /disguise**

免费版的正常限制：命令仅限 OP、控制台、命令方块。需要玩家自助伪装就购买 Premium，或让玩法插件走 API 施加；不要去下所谓「破解 Premium」。

**买了 Premium 却没生效**

多半是 Premium jar 没按官方说明放进 `plugins/LibsDisguises/` 文件夹，或与免费本体版本不配套。核对放置位置与版本后完整重启，看日志是否仍提示免费版。

**伪装了但别人看不到 / 自己看不到**

先确认观察者与被伪装者不在隐身、旁观等特殊状态，再排查名牌/计分板插件冲突；自己看自己的伪装通常要切第三人称视角才明显。高个子伪装挡视线一类问题可查配置里的相关开关。

**伪装成玩家后名牌、Tab 列表对不上**

玩家伪装与名牌显示方式、[TAB](#/plugin/tab)、[EssentialsX](#/plugin/essentialsx) 的昵称系统容易打架。先定好「谁负责显示名」，其余插件关掉重复功能，再逐项打开测试。

**下线或区块卸载后伪装没了**

保存伪装属于 Premium 功能；免费版伪装在退出、区块卸载后不保留是预期行为。活动服若依赖持久伪装，提前按 Premium 规划。

**MC 大版本升级后报错或伪装错位**

发包层插件对版本最敏感。等官方发布适配版、成套升级 PacketEvents，并在测试服验证常用伪装后再上生产，参考 [版本兼容](#/guide/version-compat)。

### 6. 与同类取舍

| | Lib's Disguises | [Citizens](#/plugin/citizens) | [SkinsRestorer](#/plugin/skinsrestorer) |
|--|---------------|------------------------------|------------------------------------------|
| 定位 | 任意实体伪装 + API | NPC 创建与管理 | 皮肤/外观恢复 |
| 能否把玩家变生物 | 能（玩家自助命令需 Premium） | 不能，对象是 NPC | 不能，只换皮肤 |
| 典型用途 | 小游戏、Boss 换皮、变身福利 | 商店/任务 NPC | 离线服换皮肤 |
| 前置 | 新版需 PacketEvents | 自有体系 | 相对轻量 |

一句话：**要「变成别的实体」选 Lib's Disguises，要「站一个 NPC」选 Citizens，只「换皮肤」选 SkinsRestorer。** 若是给 [MythicMobs](#/plugin/mythicmobs) 的 Boss 做外观，Lib's Disguises 常作为它的伪装层与之搭配，而不是二选一；组合思路见 [插件组合搭配](#/guide/plugin-combos)。

### 7. 参考来源

- 官方免费版 SpigotMC 更新页（版本与更新日志）：<https://www.spigotmc.org/resources/libs-disguises-free.81/updates>
- 官方 Premium 版 SpigotMC 资源页（购买与免费/Premium 差异）：<https://www.spigotmc.org/resources/libs-disguises.32453/>
- 官方 Wiki（命令、权限、PacketEvents/ProtocolLib 版本线说明）：<https://www.spigotmc.org/wiki/lib-s-disguises/>
- MineBBS 中文社区介绍：未找到 Lib's Disguises 的中文介绍帖，故只引用上述官方来源，不引用第三方搬运。

> 价格与免费/Premium 功能差异以官方资源页当前说明为准；本站不提供 jar 下载，也不链接非官方/盗版来源。
