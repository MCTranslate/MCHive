---
id: executableitems
name: ExecutableItems
description: 自定义物品能力引擎 — 给任意物品挂触发器、条件与命令，做技能武器、工具与消耗品，无需写代码。
category: 功能插件
pricing: freemium
version: 7.26.12.5（MC 1.8 - 26.3；免费版 1.12 起，2026-12-11 核对）
tags: [自定义物品, 技能物品, 触发器, 激活器, RPG, 含付费版]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

> **付费声明**：ExecutableItems 有免费版与付费版（Premium，官方标价 19.99 欧元，一次性），完整功能**含付费版**，需通过官方渠道购买。本站仅提供文档，不提供 jar 下载，也不链接非官方/盗版来源；免费版可从官方渠道获取，先试再决定是否购买。

## ExecutableItems 安装教程

### 1. 它是什么 / 适合谁

ExecutableItems（简称 EI，作者 Ssomar / SPlugins）解决的不是「物品长什么样」，而是「物品能做什么」：你给一件物品挂上**激活器（activator）**——一个触发器加可选条件，再加触发时执行的命令列表——它就变成有技能的自定义物品。同一把剑可以攻击时点燃、右键冲刺、击杀回血，每种行为是一个激活器。

| 能力 | 说明 |
|------|------|
| 触发器 | 官方称 Premium 有 96 个触发器：点击、攻击、击杀、挖方块、投射物、钓鱼、穿甲、死亡等 |
| 命令与条件 | 190+ 条 SCore 内置命令（伤害、粒子、投射物、传送、效果等），也可执行服务器上任意命令；条件可查权限、世界、目标、占位符等 |
| 编辑方式 | 游戏内 GUI 编辑器（`/ei editor`）或直接写 YAML，编辑器生成的就是纯 YAML 文件 |
| 现成物品 | 首次启动装入 200+ 个预制物品（自动熔炼镐、补种工具、黑洞法杖等），可直接用也可拆开学 |
| 3D 武器 | Premium 附带 70 把带模型材质的 3D 武器（需 MC 1.21.4+，插件自动下发资源包） |
| 集成 | 官方列 50 个插件集成：领地/区域保护、[ItemsAdder](#/plugin/itemsadder)、[Nexo](#/plugin/nexo)、[MythicMobs](#/plugin/mythicmobs)、[PlaceholderAPI](#/plugin/placeholderapi) 等 |

**适合**：想给生存/RPG/小游戏服做技能武器、特殊工具、消耗品、传送卷轴这类「有行为的物品」，又不想写 Java 插件或学脚本语言的服主。免费版足够先验证玩法。

**不适合**：

- 主要需求是自定义贴图、方块、家具、HUD：EI 不是资源包管理器，那是 [ItemsAdder](#/plugin/itemsadder) / [Oraxen](#/plugin/oraxen) / [Nexo](#/plugin/nexo) / [CraftEngine](#/plugin/craftengine) 的活（EI 可以给它们的物品加能力，两者是互补关系）。
- 需要完整 RPG 数值体系（阶级、宝石、套装、随机词条生成）：看 [MMOItems](#/plugin/mmoitems)，EI 的强项是行为触发而不是数值生成。
- 只想做一两个简单右键命令物品且已经会 [Skript](#/plugin/skript)：脚本可能更轻；EI 的价值在成规模的物品库与现成触发器/条件。

### 2. 安装与前置

官方分发（只认这几个渠道）：

- 官方站 SPlugins（免费版与 Premium 购买）：<https://splugins.net/zh/plugins/executableitems>
- 官方文档 Wiki：<https://splugins.net/docs/executableitems>
- Modrinth（免费版）：<https://modrinth.com/project/g8Zwnnmn>
- Premium 另在 SpigotMC、BuiltByBit、Polymart 官方店铺出售，入口见官方站。

免费版与 Premium 的差别（官方口径，2026-12-11 核对）：

| | 免费版 | Premium（19.99 欧元） |
|--|--------|------------------------|
| 物品数量 | 最多 500 个 | 不限 |
| 每件物品激活器 | 1 个 | 不限 |
| 可用触发器 | 96 个中的 40 个 | 全部 96 个 |
| Lore 水印 | 有 | 无 |
| MC 版本 | 1.12 - 26.3 | 1.8 - 26.3 |

前置情况（以官方页为准）：

| 依赖 | 是否必须 | 说明 |
|------|----------|------|
| SCore | 必须 | Ssomar 的免费前置库，官方下载包内含；EI 与 SCore 版本要配套升级 |
| Spigot / Paper / Purpur / Folia | 必须 | 官方声明支持 Folia；纯 Bukkit 不兼容 |
| NBTAPI | 旧版本必须 | MC 1.12 及以下需要；1.14+ 才有全部功能，老版本功能有缺失 |
| [PlaceholderAPI](#/plugin/placeholderapi) | 可选 | 条件与文本里用占位符时需要 |
| [ItemsAdder](#/plugin/itemsadder) / [Nexo](#/plugin/nexo) / [Oraxen](#/plugin/oraxen) | 可选 | 给它们的自定义材质物品挂 EI 能力 |

安装步骤：

1. 把 `ExecutableItems.jar` 与 `SCore.jar` 一起放进 `plugins/`。
2. **完整重启**服务器（官方明确不要用插件管理器热加载，也不要用主机商一键装插件功能）。
3. 进游戏执行 `/ei editor`，确认能打开物品列表；首次启动会装入预制物品。
4. 先拿预制物品试效果，再用 `/ei create <id>` 手持任意物品导入成自己的 EI 物品。
5. 免费版跑通、确认触发器够用后再考虑 Premium；官方称 Premium 读同一份配置，换 jar 即可，不用重写物品。

> 价格与版本区间以官方页当时显示为准，购买前再核对一次自己的 MC 版本是否在支持范围内，尤其 1.13 以下的老版本服。

### 3. 核心配置

物品文件在 `plugins/ExecutableItems/items/`，一件物品一个 YAML；GUI 编辑器改的也是这些文件，可以用 Git 管理。核心结构就三层：

| 层 | 管什么 | 例子 |
|----|--------|------|
| 物品本体 | 材质、名称、lore、附魔、属性、自定义模型 | `material: PAPER`、`name:`、`customModelData` / `itemModel` |
| 激活器 | 何时触发、触发谁 | `option: PLAYER_RIGHT_CLICK`（右键）、攻击、挖方块等触发器 |
| 条件与命令 | 什么情况下生效、生效做什么 | `playerConditions` 查权限/冷却，`playerCommands` 列要执行的命令 |

一个最小例子（右键回城卷轴，30 秒冷却，结构来自官方文档示例）：

```yaml
name: '&6回城卷轴'
lore:
- '&7右键返回出生点'
material: PAPER
activators:
  activator0:
    name: '&e传送回城'
    option: PLAYER_RIGHT_CLICK
    typeTarget: NO_TYPE_TARGET
    cancelEvent: true
    cooldownFeatures:
      cooldown: 30
      isCooldownInTicks: false
    playerCommands:
    - SEND_MESSAGE text:&a传送中...
    - SUDO spawn
```

几个原则：

- **先 GUI 后 YAML**：新手用 `/ei editor` 点选配置，理解字段后再手写批量生成；手写时注意缩进，YAML 错一位整件物品就加载失败。
- **冷却与消耗先行**：技能物品上线前先想清楚冷却（`cooldownFeatures`）、使用次数/耐久、是否消耗本体，否则玩家会刷出无限传送、无限治疗。
- **权限门槛**：物品使用权限是 `ei.item.<id>`（全部物品 `ei.item.*`），配合权限插件控制谁能用；激活器内还可再加 `ifHasPermission` 条件。
- **领地尊重**：范围挖掘、爆炸类能力要确认与领地/区域保护插件的集成已生效，在别人领地里测试一遍再上线。
- **改完重载**：改 YAML 后 `/ei reload`；已发到玩家手里的旧物品不会自动更新外观/属性，需要时用官方的 refresh 类命令刷新（以你版本命令帮助为准）。

### 4. 常用命令

| 命令 | 说明 |
|------|------|
| `/ei editor`（或 `/ei show`） | 打开物品编辑器列表 |
| `/ei create <id>` | 把手持物品（或空手）创建/导入为 EI 物品 |
| `/ei edit <id>` | 直接编辑指定物品 |
| `/ei give <玩家> <id> [数量]` | 发放物品（参数顺序以官方命令页为准） |
| `/ei reload` | 重载物品配置 |
| `/ei inspect` | 查看手持物品的 EI 信息 |
| `/ei take <玩家> <id> <数量>` | 从玩家背包收回指定物品 |
| `/ei clear <玩家>` | 清除该玩家的 EI 冷却/延迟命令 |

权限节点（官方命令页口径）：物品使用 `ei.item.<id>` / `ei.item.*`；命令权限形如 `ei.cmd.create`、`ei.cmd.editor`，全部命令 `ei.cmds`，全权限 `ei.*`。**只给普通玩家物品使用权限，编辑/发放/重载类命令只给管理员**——能编辑物品等于能执行任意命令。

> 命令与权限随版本增删，完整清单以官方文档 Commands & Permissions 页为准，不要照抄旧教程。

### 5. 常见坑

**插件没加载 / 报错缺依赖**

多半是没装 SCore，或 SCore 与 EI 版本不配套。两个 jar 一起更新、完整重启，不要热加载。

**免费版物品 lore 有水印、第二个技能加不上**

这是免费版限制（500 物品、每件 1 个激活器、40/96 触发器、lore 水印），不是 bug。需要多激活器物品就得买 Premium，或把一件物品拆成多件凑合——长期运营建议直接评估 Premium。

**玩家点了没反应**

依次查：玩家有没有 `ei.item.<id>` 权限、触发器类型对不对（右键空气 vs 右键方块是不同目标类型）、条件是否把自己拦下（权限/世界/冷却）、物品是不是旧版本发放的。先用管理员账号和预制物品对照测试。

**技能在领地/主城里也能用，破坏平衡**

范围类、传送类能力默认不一定知道你的保护规则。确认保护插件集成已识别，并用小号在领地内外各测一遍；主城等区域可用世界/区域条件禁用。

**升级后物品失效或字段被改名**

EI 大版本会重命名字段（官方更新日志里有自动迁移说明）。升级前备份 `plugins/ExecutableItems/` 与 SCore 配置，先在测试服验证，参考 [备份与回滚](#/guide/backup-and-rollback) 与 [版本兼容](#/guide/version-compat)。

**老版本服功能缺失**

1.14 以下部分功能不可用，1.12 及以下还要 NBTAPI。老服购买 Premium 前先看官方版本兼容说明，别为用不上的触发器付费。

### 6. 与同类取舍

| | ExecutableItems | [MMOItems](#/plugin/mmoitems) | [ItemsAdder](#/plugin/itemsadder) / [Nexo](#/plugin/nexo) | [Skript](#/plugin/skript) |
|--|------------------|----------------------------------|------------------------------------------------------|----------------------------|
| 定位 | 物品行为/技能引擎 | RPG 物品数值体系 | 自定义内容与资源包框架 | 通用脚本 |
| 强项 | 触发器×条件×命令组合，现成物品多 | 阶级、词条、宝石、套装 | 贴图、方块、家具、HUD | 什么都能写，免费 |
| 上手成本 | 低，GUI 编辑 | 中，要理解数值模型 | 中，要管资源包 | 中高，要学脚本语法 |
| 价格 | 免费版 + Premium 19.99 欧元 | 付费 | 付费 | 免费 |
| 适合 | 技能武器/工具/消耗品 | 完整 RPG 装备线 | 服务器专属外观内容 | 定制逻辑、已有脚本基础 |

一句话：**要物品「会做事」选 EI，要物品「有数值成长」选 MMOItems，要物品「长得不一样」选 ItemsAdder/Nexo/Oraxen/CraftEngine**；EI 可以叠在后者之上给它们的物品加技能。组合思路见 [插件组合搭配](#/guide/plugin-combos)。

### 7. 参考来源

- 官方站 SPlugins（免费/Premium 对比、价格、版本支持）：<https://splugins.net/zh/plugins/executableitems>
- 官方文档 Wiki（触发器、命令与权限、安装）：<https://splugins.net/docs/executableitems>
- Modrinth 免费版页：<https://modrinth.com/project/g8Zwnnmn>
- MineBBS 中文社区介绍：2026-12-11 检索 minebbs.com 未找到 ExecutableItems 的中文介绍帖，故只引用官方来源；如后续出现社区帖，版本与价格仍以官方为准。
