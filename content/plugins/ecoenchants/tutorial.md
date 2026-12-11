---
id: ecoenchants
name: EcoEnchants
description: 付费自定义附魔插件 — 把数百种附魔注册为真实服务端附魔，附魔台、铁砧、村民与战利品全链路可用，效果由 libreforge 配置驱动。
category: 功能插件
pricing: paid
version: 2026.49（需 eco 2026.49.1；Paper/Spigot/Folia 1.21.8+；2026-12-11 核对）
tags: [附魔, 装备, libreforge, eco 生态, RPG, 付费插件]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

> **付费声明**：EcoEnchants 为**付费插件**（官方 MCModels 页标价 18.49 USD，2026-12-11 核对），需通过官方渠道购买后才能使用。本站仅提供文档，不提供 jar 下载，也不链接非官方/盗版来源；购买前请确认价格、授权范围与版本支持。

## 它是什么 / 适合谁

EcoEnchants 是 Auxilor 的 eco 生态里的自定义附魔插件。它的核心卖点不是「附魔数量多」，而是**注册方式**：它把自定义附魔注册成服务端真实存在的附魔，而不是靠 lore 文案 + NBT 假装附魔。由此带来几个实际差别：

- **全链路原版体验**：附魔台能出、铁砧能合、砂轮能洗、村民能卖、自然战利品（末地城等结构）能刷，和原版附魔走同一套规则；
- **与其它插件天然兼容**：只要某插件认原版附魔，它就认 EcoEnchants 的附魔，[EssentialsX](#/plugin/essentialsx) 的 `/enchant` 等命令可直接使用；
- **可自创附魔**：每个附魔是一个 YAML 文件，效果由 libreforge 效果系统（官方称 200+ 效果、100+ 条件、100+ 触发器）拼装，不写代码也能做新附魔；社区附魔可通过 lrcdb 用命令导入；
- **类型与稀有度可扩展**：默认有 Special（每件装备限一个）、Spell（主动技能类）等类型，类型与稀有度本身也能增删改；
- **显示可定制**：附魔在物品上的名称、描述、颜色、排序、每行几个都可配置，原版附魔也能套同一套显示。

适合谁：

- 想把附魔做成长期成长线（刷附魔书、配装、交易）的生存/RPG 服；
- 已经在用或打算用 eco 生态其它插件，希望物品、附魔、技能共用一套效果系统的团队；
- 有耐心做数值平衡、愿意逐个调附魔强度与获取概率的服主。

不适合：只想加三五种附魔点缀一下的小服——EcoEnchants 的配置面很大，默认数百种附魔全开很容易强度失控；轻量需求先看免费的 [CrazyEnchantments](#/plugin/crazyenchantments) 是否够用。

说明：EcoEnchants 源码公开（GPL-3.0），其前置 eco 本身免费开源；但 EcoEnchants 的官方成品分发是付费的，官方文档亦将其列为 premium 插件，本站按付费插件标注。自行编译请遵守许可证，不要再分发成品。

## 安装与前置

截至 2026-12-11 核对，官方更新日志最新版本为 **2026.49**，要求 **eco 2026.49.1**；官方文档称 eco 生态当前支持 **Paper / Spigot / Folia 1.21.8 及以上**。eco 与 EcoEnchants 的版本必须配对升级，版本对不上插件会直接拒绝加载，这是 eco 生态最常见的「装不上」原因。

获取渠道（只走官方）：

- 官方商店页：[MCModels · EcoEnchants](https://mcmodels.net/products/16910/ecoenchants)
- 官方文档：[EcoHub · EcoEnchants](https://hub.auxilor.io/wiki/ecoenchants)
- 命令与权限：[EcoHub · Commands and Permissions](https://hub.auxilor.io/wiki/ecoenchants/commands-and-permissions)

安装步骤：

1. 停服并备份世界与玩家数据——附魔会写进玩家装备，装错版本回滚的代价比普通插件大。
2. 确认服务端版本在 1.21.8+ 且平台受支持；老版本服不要硬装新版，先规划服务端升级，参考 [版本兼容指南](#/guide/version-compat)。
3. 把免费前置 **eco** 与购买取得的 **EcoEnchants** jar 一起放入 `plugins/`，两者版本按官方更新日志配对。
4. 启动服务器，检查控制台 eco 与 EcoEnchants 均正常启用、无版本不匹配报错。
5. 进服执行 `/ecoenchants gui` 打开附魔图鉴 GUI，确认附魔列表正常显示，再用测试装备验证附魔台与铁砧。

升级时同样注意：先看更新日志要求的 eco 版本，把 eco 生态所有插件一起升到配对版本，不要只升其中一个。

## 核心配置

主要配置文件在 `plugins/EcoEnchants/` 下，官方文档确认的几个关键点：

### 1. config.yml：获取与显示的总开关

`config.yml` 控制附魔的获取渠道与显示方式，包括：

- 附魔台是否出自定义附魔、附魔书概率倍率、可获取的最高等级；
- 村民交易是否带自定义附魔书及其概率；
- 自然战利品是否生成自定义附魔；
- 附魔在物品上的显示格式（描述、颜色、排序等）与附魔 GUI；
- 禁用 EcoEnchants 的世界列表（`disabled-in-worlds`），大厅/小游戏世界建议关掉。

改完执行 `/ecoenchants reload` 生效。**新开服建议先收紧获取渠道**：默认全渠道开放意味着玩家第一天就能从附魔台刷到大量强力附魔，成长曲线会被打穿。先只开一两个渠道，观察一周再放宽。

### 2. enchants/：每个附魔一个文件

自创附魔的方法是往 `EcoEnchants/enchants/` 里放一个 YAML 文件，**文件名即附魔 ID**，可复制官方的 `_example.yml` 改。每个文件分四部分：显示（名称/描述/类型）、获取（稀有度、目标装备、冲突）、效果（libreforge 的触发器 + 条件 + 效果链）等，具体字段以官方「How to Make an Enchantment」指南为准。

改完已有附魔只需 `/ecoenchants reload`；**新增**附魔后玩家必须重新登录才能看到，否则可能被踢——这是注册真实附魔的代价，安排在维护窗口批量加，不要在高峰期随手加。

不想自己写的话，可用 `/ecoenchants import <id>` 从社区配置库 lrcdb 导入现成附魔；导入前先看清它的强度与你的服是否匹配，别整包无脑导入。

### 3. 类型与稀有度

`types.yml` / `rarity.yml` 定义附魔类型与稀有度，决定「每件装备能带几个同类附魔」「附魔书长什么样」「各稀有度出现概率」等。平衡调整的优先级：先调稀有度概率与获取渠道，再调单个附魔数值——前者影响全服节奏，后者只影响一件装备。

### 4. 权限控制获取

除命令权限外，官方还提供 `ecoenchants.fromtable.<id>`：控制某附魔能否从附魔台获得（默认给予）。可以用它做「某些附魔只能靠活动/交易获得，附魔台刷不到」的分层设计，配合 [LuckPerms](#/plugin/luckperms) 按玩家组开放。

## 常用命令

以下为官方文档（2026-10-29 更新）确认的命令与权限，权限默认授予 OP：

| 命令 | 作用 | 权限 |
|------|------|------|
| `/ecoenchants reload` | 重载配置（新增附魔需玩家重登） | `ecoenchants.command.reload` |
| `/enchant <附魔> <等级>` | 给手持物品附魔 | `ecoenchants.command.enchant` |
| `/enchantinfo <附魔> [等级]` | 打开某附魔的信息 GUI | `ecoenchants.command.enchantinfo` |
| `/ecoenchants gui` | 打开附魔图鉴 GUI | `ecoenchants.command.gui` |
| `/ecoenchants givebook <玩家> <附魔:等级,...> [数量]` | 发放附魔书（原版/自定义均可） | `ecoenchants.command.givebook` |
| `/ecoenchants giverandombook <玩家> [类型/稀有度/all] [最低] [最高] [含原版]` | 发放随机附魔书 | `ecoenchants.command.giverandombook` |
| `/ecoenchants import <id>` | 从 lrcdb 导入附魔 | `ecoenchants.command.import` |
| `/ecoenchants export <id>` | 导出附魔到 lrcdb | `ecoenchants.command.export` |
| `/ecoenchants toggledescriptions` | 开关附魔描述显示 | `ecoenchants.command.toggledescriptions` |

给玩家开放时，建议只给 `gui`、`enchantinfo`、`toggledescriptions` 这类查询型权限；`enchant`、`givebook` 是直接发装备的管理员命令，不要下放。权限分层原则参考 [权限设计指南](#/guide/permissions-design)。

## 常见坑

- **eco 版本不配对**：EcoEnchants 与 eco 强绑定，更新日志会写明要求的 eco 版本。只升一个、或 eco 生态插件新旧混装，是加载失败的头号原因。升级前把整套版本对齐，并先在测试服启动一遍。
- **新增附魔不重登被踢**：注册新附魔后，在线玩家看到带新附魔的物品可能被踢出。批量加附魔安排在维护时段，并提前公告玩家重登。
- **默认全开强度爆炸**：数百种附魔 + 全获取渠道默认开放，等于把终局装备送给第一批玩家。先关村民/战利品渠道、调低附魔台概率，跑一段时间再逐步放开。
- **与其它附魔插件叠装**：再装一套自定义附魔插件，两套附魔会互相叠加、冲突规则互不认账。附魔系统只能有一套主力，其它插件（如 [MythicMobs](#/plugin/mythicmobs) 的自定义物品）要明确是「产出带 EcoEnchants 附魔的装备」还是各走各的。
- **卸载/换插件的存量装备**：附魔注册在服务端，玩家装备上存的是真实附魔。贸然卸载 EcoEnchants，存量装备上的自定义附魔会失效甚至引发异常；决定引入前先想清楚长期维护，退出成本很高。
- **汉化工作量**：数百种附魔的名称与描述默认英文，全汉化是持续工程。先汉化高频附魔与 GUI，低频的慢慢补，方法参考 [插件汉化指南](#/guide/plugin-localization)。

## 与同类取舍

| 方案 | 定位 | 适合 |
|------|------|------|
| EcoEnchants | 真实注册附魔 + libreforge 自创效果 + eco 生态 | 把附魔做成核心成长线、愿意调平衡的服 |
| [CrazyEnchantments](#/plugin/crazyenchantments) | 免费、80+ 附魔开箱即用 | 先验证玩法、预算优先的小中型服 |
| 原版附魔 + 数据包 | 零插件、纯原版规则 | 原版向/生电服，不想引入附魔通胀 |

一句话：EcoEnchants 买的是「附魔与原版完全同构 + 可编程效果系统」，代价是价格、eco 生态绑定和平衡维护成本；只想要「多几种附魔」，免费方案先跑起来再说。整体搭配可参考 [插件组合指南](#/guide/plugin-combos)。

## 参考来源

- 官方商店页（价格 18.49 USD、真实注册附魔、libreforge 效果系统）：[MCModels · EcoEnchants](https://mcmodels.net/products/16910/ecoenchants)
- 官方文档（功能说明、premium 定位、Paper/Spigot/Folia 1.21.8+ 支持）：[EcoHub · EcoEnchants](https://hub.auxilor.io/wiki/ecoenchants)
- 官方命令与权限表：[EcoHub · Commands and Permissions](https://hub.auxilor.io/wiki/ecoenchants/commands-and-permissions)
- 官方自创附魔指南（`enchants/` 目录、文件名即 ID、新增需重登）：[EcoHub · How to Make an Enchantment](https://hub.auxilor.io/wiki/ecoenchants/how-to-make-a-custom-enchant)
- MineBBS：2026-12-11 检索未找到该插件在 MineBBS 的中文介绍/搬运帖（仅有标签页顺带提及的衍生插件），故不引用，避免给出错误链接。
