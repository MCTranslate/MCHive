---
id: nexo
name: Nexo
description: 付费自定义内容插件 — 用 YAML 与资源包添加自定义物品、方块、家具、盔甲、字形与配方，面向 Paper / Folia 高版本服务器。
category: 美化
pricing: paid
version: 1.31（Paper / Folia 1.21.4+；2026-12-11 核对）
tags: [自定义物品, 资源包, 家具, 方块, 字形, Folia, 付费插件]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

> **付费声明**：Nexo 为**付费插件**，需通过官方渠道购买后才能使用。本站仅提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**；购买前请确认价格、授权范围与版本支持。

## Nexo 安装教程

### 1. 它是什么 / 适合谁

Nexo 是面向现代 Paper / Folia 服务器的自定义内容框架：服主用 YAML 配置定义物品、方块、家具、盔甲、食物、工具、配方和字形（glyph），它负责生成、合并并分发资源包，玩家进服接受资源包即可看到自定义模型与贴图，不需要装客户端模组。

它适合：

- 已经在 Paper / Folia 1.21.4+、想做专属物品与家具的生存 / RPG 服；
- 需要可坐、可睡、可开关灯、可染色的家具，以及点击触发命令的方块与家具；
- 用字形做聊天称号、表情、菜单图标和界面贴图的服务器；
- 从本站已收录的 `oraxen`、`itemsadder` 迁移过来的团队——官方提供转换工具。

Nexo 常被视为 Oraxen 路线的后继选择，但两者是独立产品。它的门槛不在装 jar，而在内容组织、模型贴图路径和资源包分发；任何一环错了，玩家看到的都可能是原版纸片或紫黑方块。

### 2. 版本与获取

截至 **2026-12-11** 核对，官方产品页列出的最新版本为 **v1.31**（2026-12-09 发布），明确兼容 **Paper 和 Folia（1.21.4+）**。注意下限：1.21.1–1.21.3 的支持已在较早版本中移除，不要把新版 Nexo 套到 1.21.4 以下或纯 Spigot 服务器上。

Nexo 是付费插件，无免费版；另有 Carpentry（楼梯/台阶/门等）、Scaffolding（经 Geyser 的基岩版支持）等付费附加组件，是否需要按服务器情况单独购买。价格以官方商店当前标价为准，本站不写死金额。

- 官方产品页：[NexoMC · Nexo](https://dev.nexomc.com/products/nexo)
- 官方文档：[docs.nexomc.com](https://docs.nexomc.com/configuration/items)
- 命令文档：[Commands](https://docs.nexomc.com/general-usage/commands.md)

> **版本边界**：官方更新日志已涉及 26.3 / 26.4 的组件变化，但具体某个 MC 小版本是否受支持，以你购买版本对应的官方更新日志为准；跨大版本升级前先在测试服验证加载、资源包生成和已放置家具。

### 3. 安装与前置

Nexo 没有像 ProtocolLib 那样的硬性前置插件（PlaceholderAPI 等为可选联动，按需安装）。基本流程：

1. 停服，确认核心是 Paper / Folia 且 MC 版本 ≥ 1.21.4，Java 版本满足该核心要求。
2. 把购买取得的 Nexo jar 放入 `plugins/`，启动服务器等待首次生成配置。
3. 检查 `plugins/Nexo/` 是否生成 `settings.yml`、`items/`、`pack/` 等目录，控制台无报错。
4. 按官方文档配置资源包托管（内置托管或外部托管），确认玩家客户端能下载并接受资源包。
5. 用测试账号进服，领取一个默认物品验证贴图正常，再开始加自己的内容。

从 Oraxen / ItemsAdder 迁移时，官方流程是把旧插件文件夹复制到 `plugins/Nexo/converter/` 下对应子目录、删除旧 jar 后启动，由 Nexo 转换配置。迁移前务必整服备份，并在测试服先跑一遍——已放置的展示型家具是随区块加载逐步转换的，不要在生产服直接试。

常见目录（以你版本的实际生成结果为准）：

| 路径 | 用途 |
|------|------|
| `plugins/Nexo/settings.yml` | 主设置，如资源包、盔甲类型、全局开关 |
| `plugins/Nexo/items/` | 自定义物品/方块/家具等 YAML 定义 |
| `plugins/Nexo/glyphs/` | 字形/表情定义 |
| `plugins/Nexo/pack/` | 资源包素材与外部包合并目录 |

### 4. 核心配置

一个最小物品定义大致如下（字段以官方 Items 文档为准，不同版本可能增删）：

```yaml
ruby:
  itemname: "<red>红宝石"
  material: PAPER
  lore:
    - "<gray>一颗闪闪发光的宝石"
  Pack:
    texture: custom/items/ruby
```

要点：

- `material` 是物品的原版载体，未指定时默认为 `PAPER`；工具、武器类应选对应载体。
- 名称与 lore 支持 MiniMessage 风格写法，如 `<red>`、`<bold>`。
- 1.20.6+ 的物品组件（Components）可直接写在配置里，如 `item_model`、`enchantable` 等；旧教程的写法可能已被新版替换或自动转换，新增内容优先照当前官方文档写。
- 方块有 NOTEBLOCK / CHORUSBLOCK / STRINGBLOCK 等类型，分别借用音符盒、紫颂、绊线等原版状态，数量有上限且会占用对应原版行为；规划大型内容包前先估算用量。
- 家具的座位、床、灯光、点击动作（clickActions）都是配置项，条件与动作语法见官方 mechanics 文档，不要照抄其他插件的动作格式。

改完配置后执行 `/nexo reload`（或 `/nexo reload all`）重新生成并下发资源包，再进服验证。

### 5. 常用命令

以下为常见命令，确切子命令与权限节点以官方 Commands 文档和游戏内补全为准，本文不逐一保证权限名：

| 命令 | 说明 |
|------|------|
| `/nexo` / `/n` | 主命令入口，查看帮助/物品界面 |
| `/nexo give <玩家> <物品ID>` | 给予指定 Nexo 物品（也可用 `@s` 给自己） |
| `/nexo reload` / `/nexo reload all` | 重载配置并重新生成资源包 |
| `/nexo reload pack` | 仅重新生成/下发资源包 |
| `/nexo inv` | 打开 Nexo 物品浏览界面 |
| `/nexo recipes ...` | 配方相关子命令（含游戏内配方构建） |

物品浏览界面如果对普通玩家开放，等于让玩家能浏览甚至取得全部自定义物品；生存服应只给管理员组，权限用本站已收录的 `luckperms` 等权限插件精细控制。

### 6. 常见坑

- **版本不对**：Spigot、1.21.4 以下核心装不上或行为异常，先查核心与 MC 版本，不要先怀疑配置。
- **玩家看不到贴图**：按顺序查资源包托管地址/端口、客户端是否拒绝资源包、`/nexo reload` 是否成功生成新包。不要一上来重写全部物品配置。
- **改了配置没生效**：只改 YAML 不重载资源包，玩家客户端拿的还是旧包；贴图路径与 `Pack.texture` 不一致也会表现为原版外观。
- **方块类型占满**：音符盒等状态槽位有限，内容包越堆越多时要监控用量；同时这些方块会牺牲原版音符盒/绊线等行为，红石服需提前评估。
- **迁移想当然**：Oraxen / ItemsAdder 转换不是无损魔法，家具、字形、配方都要逐项抽查；转换前备份世界与旧插件目录。
- **附加组件另收费**：楼梯台阶门、基岩版支持等可能需要单独购买附加组件，预算时把这部分算进去。

### 7. 与同类取舍

- 对比本站 `itemsadder`：ItemsAdder 支持 Spigot 且功能面更宽（HUD、表情、生物等），Nexo 只做 Paper / Folia 1.21.4+，但家具机制与现代组件支持更贴合高版本。纯 Spigot 或低版本只能选前者。
- 对比本站 `oraxen`：两者定位最接近，Nexo 提供官方 Oraxen 转换器，新服通常直接上 Nexo；已在 Oraxen 上稳定运行的服不必为迁移而迁移。
- 对比本站 `craftengine`：CraftEngine 有免费社区版且注册真实新方块，Nexo 是付费闭源但家具/字形生态与附加组件更成熟。预算敏感先试 CraftEngine，追求开箱内容与支持选 Nexo。
- 无论选哪个，同一服务器只应有一个插件负责生成并分发主资源包；多个内容插件并存时要明确谁合并谁的包，避免互相覆盖。

### 8. 参考来源

- 官方产品页（付费、Paper/Folia 1.21.4+、最新版本 v1.31）：[NexoMC · Nexo](https://dev.nexomc.com/products/nexo)
- 官方文档（物品配置、组件、Pack 选项）：[docs.nexomc.com · Items](https://docs.nexomc.com/configuration/items)
- 官方命令文档：[docs.nexomc.com · Commands](https://docs.nexomc.com/general-usage/commands.md)

> MineBBS 说明：2026-12-11 以 `site:minebbs.com Nexo` 检索，未找到 Nexo 本体的中文介绍帖（结果均为提及 Nexo 兼容的其他插件帖），故本文只引用官方来源，不编造社区帖链接。
