---
id: hmccosmetics
name: HMCCosmetics
description: 付费时装/化妆品插件 — 帽子、背包、气球、副手与化妆护甲等槽位、衣柜预览与染色，为资源包服做玩家外观系统。
category: 美化
pricing: paid
version: 2.9.2（支持至 MC 26.3；2026-12-11 核对）
tags: [时装, 化妆品, 帽子, 背包, 气球, 衣柜, 资源包, 付费插件]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

> **付费声明**：HMCCosmetics 为**付费插件**（官方 BuiltByBit 页标价 9.99 USD，2026-12-11 核对），需通过官方渠道购买后才能使用。本站仅提供文档，不提供 jar 下载，也不链接非官方/盗版来源；购买前请确认价格、授权范围与版本支持。

## HMCCosmetics 安装教程

### 1. 它是什么 / 适合谁

HMCCosmetics（HibiscusMC 团队）是给**资源包服**用的时装/化妆品系统：它本身不生产模型，而是把你资源包（或 [ItemsAdder](#/plugin/itemsadder) / [Nexo](#/plugin/nexo) / [Oraxen](#/plugin/oraxen) 等物品插件）里的物品，挂到玩家的化妆槽位上穿戴展示，并提供菜单、衣柜预览、染色与权限解锁这一整套运营层。

| 能力 | 说明 |
|------|------|
| 化妆槽位 | 帽子、背包、胸甲/裤子/靴子化妆层、副手、气球等多种类型 |
| 衣柜系统 | 第三人称预览时装、试穿与装备，位置与权限可配 |
| 自定义菜单 | 时装 GUI 可按分类、多页、已装备/未解锁状态自由排版 |
| 染色 | 可染色时装支持自定义颜色与染色菜单 |
| 存储 | SQLite / MySQL，玩家穿戴数据可跨子服共享 |
| 集成 | ItemsAdder、Nexo、Oraxen、CraftEngine、ModelEngine、WorldGuard、PlaceholderAPI 等 |

**适合**：已经有资源包与自定义物品体系、想把帽子/背包/翅膀类外观做成可运营系统（活动奖励、商店售卖、会员福利）的生存服、RPG 服与大厅服。外观不影响数值，天然适合做 EULA 友好的付费/奖励内容。

**不适合**：

- 没有资源包、也不打算做的服：它不是建模插件，没有模型与贴图就没有时装可穿，买回来只会看到原版物品。
- 纯原版无资源包下发的小服：玩家不接受资源包时，时装只会显示成纸、皮革马铠之类的基础物品。
- 只想要称号/聊天装饰：那是 [PlayerTitle](#/plugin/playertitle) 这类插件的活，不必为此买时装系统。

### 2. 安装与前置

官方分发（付费，只认官方渠道）：

- BuiltByBit 官方页（购买）：<https://builtbybit.com/resources/hmccosmetics.31893/>
- 官方文档：<https://docs.hibiscusmc.com/hmccosmetics%20remapped/Commands>

前置与集成（以官方文档与更新日志为准，版本间有变化）：

| 依赖 | 是否必须 | 说明 |
|------|----------|------|
| HibiscusCommons | **必须** | Hibiscus 全家桶的库插件，HMCCosmetics 硬依赖它，不装加载失败；从官方渠道获取与版本匹配的构建 |
| 资源包 / 物品插件 | 实际上必须 | 时装模型来自你的资源包，或 [ItemsAdder](#/plugin/itemsadder) / [Nexo](#/plugin/nexo) / [Oraxen](#/plugin/oraxen) / [CraftEngine](#/plugin/craftengine) 的物品定义 |
| HMCColor | 可选 | 染色增强；较新版本染色菜单已不再强制要求它，高级染色功能仍可接 |
| [ModelEngine](#/plugin/modelengine) | 可选 | 模型类气球等需要；不用 ModelEngine 时气球可退化为物品型，能力受限 |
| [PlaceholderAPI](#/plugin/placeholderapi) / [WorldGuard](#/plugin/worldguard) | 可选 | 占位符；区域内禁用时装、衣柜区域等 |
| ProtocolLib | 不再需要 | 官方 2.8.0 更新已移除该依赖，旧教程写「必须装 ProtocolLib」的已过时 |

版本提示：2.9.2 已支持到 **MC 26.3**，且移除了 1.20.6 支持；你的服务端版本是否在支持区间，以购买页与官方更新日志的当期说明为准，不要拿旧版 jar 硬套新核心。

安装步骤：

1. 先装 HibiscusCommons，再把购买得到的 HMCCosmetics jar 放进 `plugins/`，启动一次生成配置目录。
2. 确认控制台无缺依赖报错，游戏内 `/cosmetic` 能打开默认菜单。
3. 把时装定义放进 `cosmetics/` 配置、菜单放进 `menus/` 配置（目录名以你版本实际生成的为准），或按官方文档接入 ItemsAdder/Nexo/Oraxen 的现成物品。
4. 重新生成并下发资源包，确认客户端接受后时装模型正常显示，再 `/cosmetic reload` 加载配置。
5. 给测试玩家发一件时装的权限，完整走一遍：菜单装备 → 衣柜预览 → 染色 → 下线重进仍保持。

> 购买与下载只走 BuiltByBit / SpigotMC 等官方渠道；所谓「免费版/破解版」既是盗版也常带后门，且无法获得与新核心匹配的更新与支持。

### 3. 核心配置

配置分工大致如下（文件名以你版本实际生成的为准）：

| 位置 | 管什么 | 新手建议 |
|------|--------|----------|
| `cosmetics/` 下的时装文件 | 每件时装的槽位类型、物品/模型、权限、是否可染色 | 一件时装一个条目，id 全服唯一，权限节点规划好再批量加 |
| `menus/` 下的菜单文件 | 时装 GUI 的分类、分页、已装备/未解锁图标与点击动作 | 先抄默认菜单改，改完 reload 看效果 |
| 主配置 | 槽位行为、衣柜、数据库（SQLite/MySQL）等 | 单服先 SQLite；多子服共享穿戴数据再上 MySQL |
| 衣柜配置 | 衣柜 NPC/观察/退出位置、距离、权限 | 用命令在游戏内设位置，别手算坐标 |

几个关键概念：

- **槽位类型**：帽子（HELMET）、背包（BACKPACK）、化妆胸甲/裤子/靴子、副手（OFFHAND）、气球（BALLOON）等。帽子与化妆护甲是「假穿戴」：玩家真实护甲还在，显示的是时装层——配置里注意与真实装备的显示优先级选项。
- **权限即拥有权**：每件时装可绑一个权限节点，玩家有权限才能装备。发奖、售卖、会员福利本质都是发权限，用 [LuckPerms](#/plugin/luckperms) 的限时权限还能做限时时装。
- **染色**：时装条目开 `dyeable: true`，但前提是模型在 Blockbench 里做了可染色面、且基础物品是可染色材质（如皮革马铠），用 PAPER 做基础物品染不了色。
- **背包第一人称**：背包默认在第一人称可能挡视线，官方有「双模型」方案（自己看的与别人看的各一个模型），配置较繁琐，新手可先只做第三人称效果。
- **资源包是另一半工程**：模型、贴图、CustomModelData / item model 的对应关系都在资源包与物品插件那侧，HMCCosmetics 只引用。资源包基础见 [数据包与资源包](#/guide/datapack-resourcepack)。

### 4. 常用命令

主命令 `/cosmetic`（官方文档写法；部分版本/别名可能是 `/cosmetics`，以你版本实际注册的为准）：

| 命令 | 权限（官方文档） | 说明 |
|------|------------------|------|
| `/cosmetic` | `hmccosmetics.cmd.default` | 打开时装 GUI |
| `/cosmetic wardrobe <衣柜>` | `hmccosmetics.cmd.wardrobe` | 打开指定衣柜 |
| `/cosmetic dye <类型> [#HEX]` | `hmccosmetics.cmd.dye` | 染色，不给色值则开染色菜单 |
| `/cosmetic apply <id> <玩家>` | 管理类 | 给玩家装备指定时装 |
| `/cosmetic unapply <类型> <玩家>` | 管理类 | 卸下玩家某槽位时装 |
| `/cosmetic menu <菜单> <玩家>` | `hmccosmetics.cmd.menu` | 给玩家打开指定菜单 |
| `/cosmetic hide/show <玩家>` | `hmccosmetics.cmd.hide` / `.show` | 隐藏/恢复显示时装 |
| `/cosmetic reload` | `hmccosmetics.cmd.reload` | 重载配置 |
| `/cosmetic dataclear <玩家>` | `hmccosmetics.cmd.dataclear` | 清除离线玩家时装数据 |

> `apply`/`unapply`/`dye` 支持末尾加 `-s` 静默执行（不发提示消息），适合挂在商店/发奖命令链里。管理类命令的权限节点官方文档个别处标注可能对不上，分配前以你版本实际注册的权限为准；普通玩家只给开菜单、衣柜、染色类权限。

### 5. 常见坑

**插件起不来，报缺 HibiscusCommons**

硬依赖没装或版本不匹配。HibiscusCommons 与 HMCCosmetics 成对从官方渠道更新，不要混用不同时期的构建。

**时装显示成纸 / 皮革马铠**

资源包没下发成功、玩家没接受资源包，或时装引用的模型数据与资源包/物品插件那侧对不上。先确认资源包本身在客户端生效，再查引用 id。

**菜单里有时装但点不动 / 装不上**

多半是权限：时装条目绑的权限节点玩家没有，或菜单条目与时装 id 对不上。先用管理员账号验证功能，再逐项给普通玩家补权限。

**染色没反应**

检查三件事：条目开了 `dyeable: true`、模型做了可染色面、基础物品是可染色材质。老版本还要确认 HMCColor 是否在场。

**背包挡视线 / 气球不动**

背包第一人称遮挡用官方双模型方案解决；气球若没装 ModelEngine 只能用物品型，物理与表现受限，这是预期而非故障。

**跨子服穿戴不一致**

各子服时装配置与数据库必须一致：同一套 cosmetics/menus 文件 + 同一个 MySQL。只同步数据库不同步配置会出现「有数据没时装」。

**升级后配置报错**

2.x 的 Remapped 重构与 1.x 配置不兼容，跨大版本升级先看官方迁移文档并备份整个插件目录，参考 [备份与回滚](#/guide/backup-and-rollback) 与 [版本兼容](#/guide/version-compat)。

### 6. 与同类取舍

HMCCosmetics 的替代关系主要不在「另一个时装插件」，而在你已有的内容框架：

| 方案 | 定位 | 取舍 |
|------|------|------|
| HMCCosmetics | 专职时装层：槽位、衣柜、染色、菜单、跨服数据 | 时装运营功能最完整，但要付费且需自备模型/资源包 |
| [ItemsAdder](#/plugin/itemsadder) / [Nexo](#/plugin/nexo) / [Oraxen](#/plugin/oraxen) 自带能力 | 自定义物品与资源包框架 | 它们解决「物品与模型从哪来」，与 HMCCosmetics 是上下游关系，常组合使用而非二选一 |
| [PlayerTitle](#/plugin/playertitle) | 称号系统 | 只做称号/聊天装饰时更轻，不涉及模型与资源包 |

一句话：**已经有资源包物品体系、要把外观做成系统，买 HMCCosmetics 当时装层；还没有模型与资源包，先解决内容框架，时装插件本身变不出时装。** 组合思路见 [插件组合搭配](#/guide/plugin-combos)。

### 7. 参考来源

- 官方 BuiltByBit 页（价格 9.99 USD、版本更新）：<https://builtbybit.com/resources/hmccosmetics.31893/>
- 官方文档（命令与权限）：<https://docs.hibiscusmc.com/hmccosmetics%20remapped/Commands>
- 官方文档（背包/装备槽位配置示例）：<https://docs.hibiscusmc.com/hmccosmetics%20remapped/cosmetics/Backpack>
- MineBBS：2026-12-11 以 `site:minebbs.com HMCCosmetics` 与 `site:minebbs.com/resources HMCCosmetics 时装` 检索，**未找到该插件的中文介绍帖**（仅有服务器宣传帖、其他插件帖中提及 HMCCosmetics，非本插件介绍），故不引用 MineBBS，只引官方来源。

> 价格与版本支持变化较快，购买与下载一律以官方渠道当期页面为准。
