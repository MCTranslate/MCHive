---
id: mmoitems
name: MMOItems
description: 付费 RPG 物品系统 — 用类型、品阶、属性与宝石做可成长的武器防具，与 MythicLib/MMOCore 同属 Phoenix Development 套件。
category: 功能插件
pricing: paid
version: 6.10（2026-12-11 核对；MC 支持范围以官方页为准）
tags: [RPG, 自定义物品, 装备, 属性, 宝石, 品阶, 付费插件]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

> **付费声明**：MMOItems 为**付费插件**，需通过官方渠道购买后才能使用。本站仅提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**；购买前请确认价格、授权范围与版本支持。

## MMOItems 安装教程

### 1. 它是什么 / 适合谁

MMOItems 是 Phoenix Development（Indyuce）出品的 RPG 物品系统：它把「物品」做成带类型、品阶（tier）、等级、属性、宝石槽、套装与技能绑定的装备体系，物品数值可以按区间随机生成，适合做刷宝式掉落。

它适合这些服务器：

- MMORPG / 冒险服：武器防具分品阶、带随机属性，Boss 和副本掉装备；
- 与 MMOCore（同套件的职业系统）搭配：装备带职业/等级需求，属性与职业面板互通；
- 与 [MythicMobs](#/plugin/mythicmobs) 搭配：怪物掉落表直接发 MMOItems 装备，物品技能可调用 MythicMobs 技能。

先说清边界：MMOItems 管的是物品的数值与规则，不管物品长相。自定义贴图/模型要靠资源包方案（如 [ItemsAdder](#/plugin/itemsadder)、[Oraxen](#/plugin/oraxen)）或原版 custom model data 配合；它也不管玩家职业与等级成长，那是 MMOCore 的地盘。只想给原版生存加几件特殊道具的服，用它属于杀鸡用牛刀。

### 2. 版本与获取

截至 **2026-12-11** 核对，官方更新页列出的最新正式版为 **6.10**（主题为自定义物品类型），配套组合为 **MythicLib 1.7 / MMOItems 6.10 / MMOCore 1.13**。官方在 voxel.shop（原 Polymart）的商品页标价 **22.99 USD**；SpigotMC 也有官方商品页，价格以页面实时显示为准。

获取渠道只认官方：SpigotMC 官方资源页、voxel.shop 官方商品页，以及购买后通过官方网站/Discord 验证取得的开发构建。本站不提供 jar，也不链接任何非官方来源。

> **版本边界**：MMO 套件各插件强绑定配套版本，升级时 MythicLib、MMOItems、MMOCore 要按官方更新日志里写的兼容组合一起升，不要只升其中一个。MC 大版本支持范围以官方商品页标注为准，服务器先升 MC、插件未跟上时不要硬上生产服，先在测试服验证。

### 3. 安装与前置

**MythicLib 是硬前置**（SpigotMC 上名为 MMOLib (MythicLib)，免费）：MMOItems 的属性、技能与元素系统都跑在 MythicLib 上，缺了它插件直接无法加载。安装步骤：

1. 停服，确认 MC 版本在官方页标注的支持范围内；
2. 把 MythicLib jar 放入 `plugins/`；
3. 把购买取得的 MMOItems jar 放入 `plugins/`；
4. 如需职业/等级需求判定，再装同套件的 MMOCore（同样付费，单独购买）；
5. 启动服务器，确认控制台无依赖缺失报错，再用 `/mi browse` 打开物品浏览器验证。

可选搭配：MythicMobs（掉落与物品技能）、[PlaceholderAPI](#/plugin/placeholderapi)（占位符）、[Vault](#/plugin/vault)（经济相关功能）。Folia 支持未在本文核对的官方页面中明确确认，不要默认可用。

### 4. 核心配置

MMOItems 的核心概念是「物品类型 + 物品模板」：先有 SWORD、ARMOR 等类型，再在类型下定义具体物品，生成时按等级与品阶随机roll属性。常用位置：

| 路径 / 入口 | 用途 |
|------|------|
| `plugins/MMOItems/item/` | 各物品类型的 YAML 定义，一类一个文件 |
| `plugins/MMOItems/item-types.yml` | 物品类型注册，6.10 起可自定义新类型 |
| `/mi browse` | 游戏内物品浏览器，右键进入编辑器 |
| `/mi edit <类型> <id>` | 游戏内 GUI 编辑器，官方推荐的改物品方式 |

做一件物品有两条路：游戏内编辑器（`/mi create <类型> <id>` 创建后在 GUI 里调）或直接写 YAML。YAML 最小骨架长这样：

```yaml
YOUR_ITEM_ID:
  base:
    material: IRON_SWORD
    name: '&f示例长剑'
    # 其余属性（攻击力、品阶、宝石槽、技能等）按官方 Wiki 的物品选项页添加
```

保存后执行 `/mi reload`，再用 `/mi give <类型> <id>` 拿出来测试。属性字段非常多（攻击、防御、暴击、元素、需求、套装、宝石、强化等），不要凭记忆拼字段名，照官方 Wiki 对应页面写；GUI 编辑器能避免大部分拼写错误，新手优先用编辑器。

几个要先想清楚的设计项：

- **品阶（tier）**：决定物品的稀有度表现与属性区间，掉落体系的地基，先规划品阶表再做物品；
- **等级缩放**：物品可按玩家等级生成，掉落表与 `/mi generate` 都能匹配等级；
- **鉴定与灵魂绑定**：未鉴定物品、绑定规则等开关在主配置里，涉及经济与交易规则，开服前定好；
- **制作站与配方**：锻造台等制作站 GUI 是独立配置，配方改完要 `/mi reload` 对应部分。

### 5. 常用命令

以下来自官方 Wiki 的 Commands 页，`/mi` 是主命令别名：

| 命令 | 说明 |
|------|------|
| `/mi browse` | 打开全部物品的浏览器（按类型分类） |
| `/mi create <类型> <id>` | 创建新物品并打开编辑器 |
| `/mi edit <类型> <id>` | 打开指定物品的编辑器 |
| `/mi give <类型> <id> [玩家] ...` | 把物品给玩家，可带数量区间、未鉴定概率等参数 |
| `/mi generate <玩家> [参数...]` | 按条件随机生成物品，如 `-matchlevel` 匹配等级、`-tier:<品阶>` 指定品阶 |
| `/mi copy <类型> <原id> <新id>` | 复制物品为新 id |
| `/mi delete <类型> <id>` | 删除物品定义 |
| `/mi list [type/ability...]` | 列出可用类型、技能等 |
| `/mi stations list` / `/mi stations open <站id> <玩家>` | 查看/为玩家打开制作站 |
| `/mi reload` | 重载插件配置 |

这些基本都是管理员命令，不要给普通玩家；具体权限节点以官方 Wiki 与游戏内 tab 补全为准，配合 [LuckPerms](#/plugin/luckperms) 分配。制作站如需玩家自助打开，给制作站配置独立的打开命令并单独配权限，不要把 `/mi stations open` 本身放给玩家。

### 6. 常见坑

- **插件加载失败**：先查 MythicLib 是否装了、版本是否与 MMOItems 配套组合一致。套件版本错位是最常见的启动报错来源。
- **改了 YAML 不生效**：改完要 `/mi reload`；物品已发到玩家手里的旧实例不会自动更新，需要物品更新机制或重新发放，批量更新注意性能。
- **属性不生效/数值不对**：属性系统在 MythicLib 侧，`MythicLib/stats.yml` 里的基础值、上下限会叠加到物品与职业属性上，排查时三处一起看。
- **装备人人能穿**：职业/等级需求依赖 MMOCore 的玩家数据；没装 MMOCore 时需求判定无从谈起，别指望物品自己拦人。
- **品阶与掉落失衡**：随机属性区间开太大，低品阶可能roll出碾压高品阶的数值。先小范围测试掉落，再放量。
- **升级跨版本**：6.x 各小版本改过配置结构（如物品类型、制作站），升级前读官方更新日志，该重新生成（regen）的配置文件按日志处理，并全量备份 `plugins/MMOItems/` 与 `plugins/MythicLib/`。
- **把付费 jar/配置包乱传**：购买授权通常限自有服务器使用，不要把 jar 或付费配置包转发给其他服务器。

### 7. 与同类取舍

- **MMOItems vs ItemsAdder / Oraxen**：后两者解决「物品长什么样」（贴图、模型、家具），MMOItems 解决「装备数值怎么成长」（属性、品阶、宝石、套装）。RPG 服常见组合是 MMOItems 管数值、资源包插件管外观。
- **MMOItems vs 原版附魔/属性手搓**：只需要几件固定强度的特殊武器时，原版 attribute + 附魔或轻量物品插件就够；需要成体系的随机掉落、品阶与强化时，MMOItems 才值得它的价格与学习成本。
- **单买 MMOItems vs 套件齐全**：只做装备系统可以单用 MMOItems + MythicLib；要职业、技能树、副职业就再加 MMOCore，但预算与配置工作量都会翻倍，先想清楚玩法闭环再买。组合思路可参考 [插件组合搭配](#/guide/plugin-combos)。

### 8. 参考来源

- 官方商品/更新页（voxel.shop，含价格与版本）：[MMOItems Updates](https://voxel.shop/product/3413/mmoitems/updates)
- 官方 Wiki · 命令：[Commands](https://docs.phoenixdevt.fr/mmoitems/general/commands.html)
- 官方 Wiki · 创建物品：[Create An Item](https://docs.phoenixdevt.fr/mmoitems/items/creation.html)
- 官方 Wiki · 物品类型：[Item Types](https://docs.phoenixdevt.fr/mmoitems/features/types.html)
- 官方 Wiki · 获取物品（generate/掉落表）：[Obtain Items](https://docs.phoenixdevt.fr/mmoitems/items/obtain-item.html)
- MythicLib（硬前置）SpigotMC 页：[MMOLib (MythicLib)](https://www.spigotmc.org/resources/mmolib-mythiclib.90306/)

本文未找到 MMOItems 本体在 MineBBS 的中文介绍帖（检索到的只有提及它的附属/整合插件帖），故只引用官方来源。价格与 MC 支持范围以官方页面为准。
