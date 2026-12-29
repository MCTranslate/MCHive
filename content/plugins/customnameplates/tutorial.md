---
id: customnameplates
name: CustomNameplates
description: 付费自定义名牌插件 — 基于 TextDisplay 做多行头顶名牌、聊天气泡与基础 HUD，支持占位符、边框样式与资源包图片。
category: 美化
pricing: paid
version: 3.0.45（Paper；官方页列 MC 1.20 / 1.21 / 26.1；2026-12-11 核对）
tags: [名牌, 称号, 聊天气泡, HUD, TextDisplay, 付费插件]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

> **付费声明**：CustomNameplates 为**付费插件**（官方 BuiltByBit 页标价 11.98 USD，2026-12-11 核对），需通过官方渠道购买后才能使用。本站仅提供文档，不提供 jar 下载，也不链接非官方/盗版来源；购买前请确认价格、授权范围与版本支持。

## 它是什么 / 适合谁

CustomNameplates（作者 XiaoMoMi）用 Minecraft 1.19.4 起引入的 TextDisplay 实体渲染玩家头顶名牌，可以做原版队伍前缀做不到的效果：

- **多行名牌**：名字上方再叠一行称号、公会、血量或等级，行距与偏移可调；
- **名牌边框/背景**：给 VIP、捐赠者、活动优胜者做醒目的边框样式，作为外观奖励；
- **聊天气泡**：玩家发言时头顶冒出气泡，可与聊天插件联动并配置频道黑名单，避免私聊内容被展示；
- **基础 HUD**：用文本图片做 bossbar / actionbar 形式的简单 HUD（复杂 HUD 官方更推荐专门的 HUD 插件）；
- **占位符与条件**：支持 PlaceholderAPI 及关系占位符（relational placeholders），同一块名牌对不同观察者可以显示不同内容。

适合谁：

- 想把称号、头衔做成可售卖/可解锁外观的生存服、RPG 服、大厅服；
- 已经在用资源包做自定义字体/图片，希望名牌风格与全服 UI 统一的团队；
- 想让玩家身份在头顶可辨的服主。

不适合：只想给名字加个颜色前缀的小服。用 [TAB](#/plugin/tab) 或权限插件的前缀就够了，不必为多行名牌付费并维护资源包字体。

该插件官方同时开源，作者在销售页写明「无法购买时可自行编译」。但官方成品分发是付费的，本站按付费插件标注；自行编译请遵守其开源许可证，不要把编译产物再分发。

## 安装与前置

截至 2026-12-11 核对，官方 BuiltByBit 页当前版本为 **3.0.45**，支持服务端为 **Paper**，列出的 MC 版本为 **1.20、1.21、26.1**。购买与更新请走官方渠道：

- 官方商店页：[BuiltByBit · CustomNameplates](https://Builtbybit.com/resources/customnameplates.36359/?ref=discover)
- 官方文档：[XiaoMoMi Plugins Wiki · CustomNameplates](https://mo-mi.gitbook.io/xiaomomi-plugins/customnameplates/plugin-wiki/customnameplates/command-and-permission)

安装步骤：

1. 停服，确认服务端是 Paper 且 MC 版本在官方支持列表内；不在列表内的新版本先在测试服验证，不要直接上生产服。
2. 把购买取得的 jar 放入 `plugins/`。
3. 如需在名牌里显示等级、金币、称号等动态信息，另装 [PlaceholderAPI](#/plugin/placeholderapi)（官方列为可选依赖），并下载对应扩展。
4. 启动服务器，等待配置目录生成完整后再改配置；首次启动不要中途强行关服。
5. 用两个测试账号进服互相看名牌：名牌是「给别人看」的东西，单人第一人称看不到自己的效果，务必双人验证。

资源包不是必需的：官方 FAQ 说明，只用多行名牌、不需要资源包相关功能时可以不用资源包，相关模块可自由开关。一旦要用边框图片、自定义字体、气泡背景等图片类效果，就需要把生成的资源包正确分发给玩家客户端；这一步的坑与 [ItemsAdder](#/plugin/itemsadder) / [Oraxen](#/plugin/oraxen) 类似，端口、托管地址、客户端是否接受资源包都要逐项验证。

跨服场景下，官方支持 MySQL、MariaDB、MongoDB、Redis 同步玩家数据（如已装备的名牌）。单服默认本地存储即可，不要一上来就上数据库。

## 核心配置

配置思路是「先定义样式，再决定谁能用、谁能看到」。建议按这个顺序推进，每步都进服验证：

### 1. 先跑通默认名牌

先不改样式，确认默认名牌能正常显示、玩家进出服不残留、潜行/隐身时表现符合预期。默认效果不正常时，先查版本、资源包和与 TAB 类插件的冲突，不要先写自定义边框。

### 2. 名牌内容与占位符

在名牌配置里组织多行文本：常见版式是第一行称号/公会、第二行玩家名、第三行血量或等级。动态信息通过 PlaceholderAPI 占位符注入，例如把权限组前缀、经济余额、技能等级拼进名牌；关系占位符则用于「队友看到一种颜色、敌人看到另一种颜色」这类按观察者区分的显示。

注意占位符刷新频率：名牌是全服玩家互相可见的高频渲染对象，占位符越多、刷新越勤，包量与 CPU 压力越大。能静态写的不要动态算。

### 3. 边框、气泡与 HUD 模块

- **边框（nameplate）**：每种边框是一个可装备的外观，玩家通过权限解锁。设计时控制宽度，边框太宽在人群中会互相遮挡。
- **聊天气泡（bubble）**：配置气泡样式、持续时间，以及哪些聊天频道不触发气泡。私聊、管理员频道务必进黑名单。
- **HUD**：bossbar / actionbar 形式的简单提示可以做，但它与其它插件的 bossbar、actionbar 会抢位置；全服只保留一个插件负责同一块屏幕区域。

### 4. 权限与发放

官方文档确认的权限节点包括：

| 权限 | 作用 |
|------|------|
| `nameplates.equip.[nameplate]` | 解锁/装备某个名牌边框 |
| `bubbles.equip.[bubble]` | 解锁/装备某个聊天气泡 |

把边框权限挂到 [LuckPerms](#/plugin/luckperms) 的权限组或临时权限上，即可实现「VIP 专属边框」「活动期间限时边框」。权限过期后的自动卸下等行为以你所用版本的官方文档为准，上线前用测试账号验证一遍过期场景。

## 常用命令

该插件的命令与权限**完全可自定义**（官方文档明确说明，默认定义见其 `commands.yml`），所以本站不写死一套命令表，避免与你的配置对不上。通用做法：

- 先在插件生成的 `commands.yml` 里确认你这版的命令名与子命令（装备、卸下、预览、列表、重载等功能都在其中定义）；
- 管理员重载配置后，同样进服双人验证名牌是否刷新，不要只看控制台无报错；
- 把玩家能用的子命令（装备/预览/卸下自己已解锁的边框）与管理员子命令（强制给他人装备、重载）在权限上分开，具体节点以 `commands.yml` 为准。

如果你改过命令名，记得同步更新服内菜单、NPC 对话和新手引导里写死的命令，否则玩家点菜单会执行到不存在的命令。

## 常见坑

- **和 TAB 抢名牌**：[TAB](#/plugin/tab) 的队伍管理、名牌排序与本插件的 TextDisplay 名牌容易互相冲突。两者同装时，先想清楚谁负责头顶显示、谁只负责 TAB 列表，并按官方文档做兼容设置；出现名牌闪烁、双名牌、排序错乱时，优先怀疑这一项。相关取舍可看 [TAB 与计分板指南](#/guide/tab-scoreboard)。
- **资源包没发下去**：边框显示成方框、乱码或纯文本，多半是客户端没拿到资源包，或资源包与其它插件（ItemsAdder、Oraxen 等）生成的包互相覆盖。多个插件都要发资源包时，必须规划合并/托管方案，不要让它们各发各的。
- **隐身与潜行泄露位置**：名牌在隐身、潜行、旁观模式下是否隐藏，直接影响 PVP 公平。官方配置里有对应的显示条件，上线前逐个模式测试，尤其别让隐身玩家头顶还顶着一块发光名牌。
- **占位符刷爆**：给每块名牌塞十几个高频占位符，人多时明显掉 TPS。先用 [spark](#/plugin/spark) 看热点，再决定砍占位符还是降刷新频率。
- **版本超前**：官方页列到 26.1，不代表更新的 MC 版本开箱可用。新版本先在测试服验证名牌生成、气泡、资源包三件事，再考虑生产服升级，流程参考 [版本兼容指南](#/guide/version-compat)。
- **边框附带属性**：边框是外观；一旦附带属性加成，就变成付费数值。

## 与同类取舍

| 方案 | 定位 | 适合 |
|------|------|------|
| CustomNameplates | 多行名牌 + 边框 + 气泡 + 基础 HUD | 想把头顶显示做成外观系统的服 |
| [TAB](#/plugin/tab) | TAB 列表、计分板、队伍前缀排序 | 只需前缀颜色与列表美化，免费够用 |
| [PlayerTitle](#/plugin/playertitle) 等称号插件 | 称号的获取与佩戴管理 | 重点在称号玩法本身，而非名牌版式 |
| [MythicPrefixes](#/plugin/mythicprefixes) / [Prefix](#/plugin/prefix) | 前缀/后缀管理 | 轻量前缀需求，不想引入资源包 |

需要「多行 + 图片边框 + 气泡」这套组合，可以考虑 CustomNameplates；只需要一行彩色前缀，先用免费方案。插件组合的整体规划可参考 [插件组合指南](#/guide/plugin-combos)。

## 参考来源

- 官方商店页（价格 11.98 USD、版本 3.0.45、Paper 与 MC 1.20 / 1.21 / 26.1 支持）：[BuiltByBit · CustomNameplates](https://Builtbybit.com/resources/customnameplates.36359/?ref=discover)
- 官方文档（命令可自定义、`nameplates.equip.[nameplate]` 与 `bubbles.equip.[bubble]` 权限）：[XiaoMoMi Plugins Wiki](https://mo-mi.gitbook.io/xiaomomi-plugins/customnameplates/plugin-wiki/customnameplates/command-and-permission)
- MineBBS：2026-12-11 检索未找到该插件在 MineBBS 的中文介绍/搬运帖（仅有服务器宣传帖顺带提及），故不引用，避免给出错误链接。
