---
id: mmocore
name: MMOCore
description: 付费 MMORPG 核心 — 职业、等级、技能树、副职业、属性与组队公会，与 MythicLib/MMOItems 同属 Phoenix Development 套件。
category: 功能插件
pricing: paid
version: 1.13（2026-12-11 核对；MC 支持范围以官方页为准）
tags: [RPG, 职业, 技能树, 等级, 副职业, 组队, 付费插件]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

> **付费声明**：MMOCore 为**付费插件**，需通过官方渠道购买后才能使用。本站仅提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**；购买前请确认价格、授权范围与版本支持。

## MMOCore 安装教程

### 1. 它是什么 / 适合谁

MMOCore 是 Phoenix Development（Indyuce）出品的 MMORPG 核心插件：它给玩家加上职业（class）、主等级、技能与技能树、副职业（professions）、属性点、法力/体力等资源、组队与公会，把原版生存改造成一套完整的 RPG 成长体系。

它适合这些服务器：

- MMORPG / 职业冒险服：选职业、升级、点技能树、刷副本的完整闭环；
- 与 MMOItems（同套件的装备系统）搭配：装备的职业/等级需求、属性面板与职业成长互通；
- 与 [MythicMobs](#/plugin/mythicmobs) 搭配：怪物经验、掉落与技能释放接入职业系统。

先说清边界：MMOCore 是「玩家成长框架」，不提供怪物、装备外观和任务内容本身。怪物靠 MythicMobs，装备数值靠 MMOItems，任务要另配任务插件。它也是重型插件：职业、技能、经验曲线、属性公式都要自己设计，只想给生存服加个等级头衔的服不要上它，轻量方案见文末取舍。

### 2. 版本与获取

截至 **2026-12-11** 核对，官方更新页列出的最新正式版为 **1.13**（技能树、路点等更新），配套组合为 **MythicLib 1.7 / MMOItems 6.10 / MMOCore 1.13 / MMOProfiles 1.1 / MMOInventory 1.9**。官方在 voxel.shop（原 Polymart）的商品页标价 **22.99 USD**；SpigotMC 也有官方商品页，价格以页面实时显示为准。

获取渠道只认官方：SpigotMC 官方资源页、voxel.shop 官方商品页，以及购买后通过官方网站/Discord 验证取得的开发构建。本站不提供 jar，也不链接任何非官方来源。

> **版本边界**：MMO 套件各插件强绑定配套版本，升级时按官方更新日志写的兼容组合整套升，不要只升其中一个。MC 大版本支持范围以官方商品页标注为准；1.12、1.13 这类更新多次要求重新生成部分 GUI/职业配置文件，升级前务必读日志并备份。

### 3. 安装与前置

**MythicLib 是硬前置**（SpigotMC 上名为 MMOLib (MythicLib)，免费）：MMOCore 的属性、技能与资源系统都跑在 MythicLib 上，缺了它插件无法加载。安装步骤：

1. 停服，确认 MC 版本在官方页标注的支持范围内；
2. 把 MythicLib jar 放入 `plugins/`；
3. 把购买取得的 MMOCore jar 放入 `plugins/`；
4. 如需装备需求判定与装备属性，再装同套件的 MMOItems（同样付费，单独购买）；
5. 启动服务器，确认无依赖报错，用 `/class` 打开职业选择菜单验证默认职业（Mage、Marksman、Paladin、Rogue、Warrior 等）能正常显示。

可选搭配：MythicMobs（怪物经验/技能）、[PlaceholderAPI](#/plugin/placeholderapi)（占位符，MMOCore 占位符需它才能在其他插件里用）、[Vault](#/plugin/vault)（经济）、[Citizens](#/plugin/citizens)（NPC 职业导师等）。玩家数据默认存 YAML，人数多或多服同步时再按官方文档切 SQL，切换前用官方导出命令迁移数据。Folia 支持未在本文核对的官方页面中明确确认，不要默认可用。

### 4. 核心配置

MMOCore 的配置面很宽，先抓四条主线：

| 位置 | 用途 |
|------|------|
| `plugins/MMOCore/classes/` | 职业定义，一职业一文件（显示、属性公式、技能、技能槽等） |
| `plugins/MMOCore/config.yml` | 主配置：模块开关、资源、经验、组队/公会等全局项 |
| `plugins/MMOCore/commands.yml` | 命令名、别名与权限可改（MythicLib/MMOCore 支持） |
| `plugins/MythicLib/stats.yml` | 属性基础值与上下限，与职业/装备属性叠加计算 |

上手顺序建议：

1. **先跑默认职业**：不要一上来就删光默认职业重写。官方文档提醒至少保留一个职业；不想用职业系统时可只留 Human 类职业。新建职业最稳的做法是复制 Mage 的配置文件改。
2. **再调经验与属性**：主等级、副职业经验来源（挖矿、钓鱼、击杀等）和经验曲线决定成长节奏，先小服测试再定稿。
3. **最后接技能**：技能可来自 MythicLib 内置技能或 MythicMobs 技能，绑定到职业的技能槽；1.12 起技能槽要在每个职业配置里显式声明，老配置升级要补。
4. **模块按需开关**：组队、公会、路点、掉落表等都是模块，不用的关掉，减少与现有插件（如已有组队/公会插件）的功能重叠。

注意职业配置里 `display` 段的 lore 只是菜单文案，改文案不等于改属性；真正的属性来自职业的属性公式段与 MythicLib 的属性定义，两边要对齐。占位符如 `%mmocore_level%`、`%mmocore_class%`、`%mmocore_mana%` 可接到计分板/Tab，见官方占位符页。

开服前建议做一轮最小闭环验收：

- 新玩家进服能选职业、面板数值与职业公式一致；
- 击杀/采集能正确获得主等级与副职业经验，升级给点正常；
- 技能能绑定技能槽并施放，法力/冷却消耗正确；
- 下线重进后职业、等级、技能点不丢失。

### 5. 常用命令

以下来自官方 Wiki 的 Commands 页，玩家命令与管理员命令分开看：

| 命令 | 说明 |
|------|------|
| `/class` | 打开职业选择菜单 |
| `/mmocore` | 显示主帮助页 |
| `/cast` | 进入技能施放模式（权限 `mmocore.cast`，可在 `commands.yml` 改） |
| `/player`（别名 `/p`、`/profile`） | 查看玩家属性面板（权限 `mmocore.profile`） |
| `/mmocore reload` | 重载插件配置 |
| `/mmocore admin exp give <玩家> <main/副职业> <值> <split>` | 给玩家主职业/副职业经验 |
| `/mmocore admin level <main/副职业> ...` | 直接给等级（参数同经验命令） |
| `/mmocore admin class-points <玩家> <数量>` | 给职业点（选/换职业消耗） |
| `/mmocore admin skill-points <give/set> ...` | 给/设置技能点 |
| `/mmocore admin info` | 查看玩家等级概况 |
| `/mmocore admin reset <玩家>` | 硬重置玩家职业、等级与经验（慎用） |

`/mmocore admin` 全家桶只给管理员，普通玩家只开放职业、面板、施放、组队等玩家命令；权限节点以官方 Wiki 与 `commands.yml` 为准，配合 [LuckPerms](#/plugin/luckperms) 分配，权限设计可参考 [权限设计指南](#/guide/permissions-design)。

### 6. 常见坑

- **插件加载失败**：先查 MythicLib 是否安装、版本是否与 MMOCore 配套。套件版本错位是最常见的启动报错。
- **升级后 GUI/技能槽错乱**：1.12、1.13 更新要求重新生成技能树 GUI、职业技能槽等配置。按官方日志 regen 对应文件，别拿旧配置硬套新版。
- **属性数值对不上**：职业公式、装备属性、MythicLib 基础值三处叠加。排查时用面板和 `/mmocore admin info` 对照，逐层关掉来源定位。
- **删职业导致玩家数据悬空**：已有玩家选了被删的职业会出问题。改职业体系前备份玩家数据，先在测试服演练迁移。
- **经验来源刷爆**：挖矿/击杀等经验来源没设上限或区域限制时，玩家能挂机刷满级。经验曲线和来源倍率开服前先压测一轮。
- **与现有系统重叠**：已经有组队、公会、经济或等级插件时，先决定谁主谁从，关掉 MMOCore 对应模块，避免双系统各记一份数据。
- **数据存储切换**：YAML 切 SQL 要走官方导出流程，不要直接改存储类型就重启，丢数据很难找回。

### 7. 与同类取舍

- **MMOCore vs AuraSkills / mcMMO**：[AuraSkills](#/plugin/auraskills) 与 [mcMMO](#/plugin/mcmmo) 是「技能熟练度」路线，没有强制职业，适合生存服加成长感；MMOCore 是「职业 + 技能树」路线，适合从零设计 RPG 玩法的服。已有成熟生存玩法、只想加等级的，优先前者。
- **MMOCore vs Jobs Reborn**：[Jobs Reborn](#/plugin/jobs-reborn) 管职业赚钱（经济向），MMOCore 的副职业管成长与属性，两者定位不同，可以并存但要分清经验与奖励别双发。
- **单买 MMOCore vs 套件齐全**：只做职业成长可以单用 MMOCore + MythicLib；要装备需求、随机装备再加 MMOItems。预算和配置工作量随套件件数陡增，先定玩法闭环再买。组合思路可参考 [插件组合搭配](#/guide/plugin-combos)。

### 8. 参考来源

- 官方商品/更新页（voxel.shop，含价格与版本）：[MMOCore Updates](https://voxel.shop/product/3412/mmocore/updates)
- 官方 Wiki · 命令：[Commands](https://docs.phoenixdevt.fr/mmocore/general/commands.html)
- 官方 Wiki · 职业系统：[Classes](https://docs.phoenixdevt.fr/mmocore/features/classes.html)
- 官方 Wiki · 占位符：[Placeholders](https://docs.phoenixdevt.fr/mmocore/general/placeholders)
- 官方 Wiki · 属性系统（MythicLib）：[Player Stats](https://docs.phoenixdevt.fr/mythiclib/features/stats)
- MythicLib（硬前置）SpigotMC 页：[MMOLib (MythicLib)](https://www.spigotmc.org/resources/mmolib-mythiclib.90306/)

本文未找到 MMOCore 本体在 MineBBS 的中文介绍帖（检索到的只有提及它的附属/整合插件帖），故只引用官方来源。价格与 MC 支持范围以官方页面为准。
