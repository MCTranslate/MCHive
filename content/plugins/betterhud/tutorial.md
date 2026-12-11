---
id: betterhud
name: BetterHud
description: 免费开源的自定义 HUD — 无需客户端模组，用资源包在屏幕上常驻显示文字、图片、动画与占位符信息，适合 RPG / 生存 / 大厅服做专属界面。
category: 美化
pricing: free
version: 2.0.0（Bukkit/Paper MC 1.21 - 26.1.2，需 Java 25；2026-12-11 核对）
tags: [HUD, 界面, 资源包, 占位符, 动画, 免费, 开源]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

## BetterHud 安装教程

### 1. 它是什么 / 适合谁

BetterHud 是 toxicity188 开发的**免费开源**（MIT 协议）服务端 HUD 插件：玩家不用装任何客户端模组，服务器通过自动生成的资源包，就能在屏幕任意位置常驻显示自定义文字、图片、动画、GIF、玩家头像和指南针等元素，还能挪动原版快捷栏位置、隐藏经验值文字。

它解决的是「记分板太丑、BossBar 位置太死、想做游戏式界面却没工具」的问题，典型场景：

- RPG / 职业服：血量、魔力、技能冷却做成条形 HUD，数值来自 [PlaceholderAPI](#/plugin/placeholderapi) 占位符；
- 生存 / 经济服：常驻显示余额、在线人数、坐标、季节时间，不用反复打命令查询；
- 大厅 / 小游戏服：活动倒计时、队伍状态、指南针指引点（pointer）；
- 已经在用 [ItemsAdder](#/plugin/itemsadder) / [Oraxen](#/plugin/oraxen) 的服：把 HUD 素材合并进同一份资源包统一分发。

不适合的情况：只想在侧边栏放几行字——那用 [TAB](#/plugin/tab) 或 [SimpleScore](#/plugin/simplescore) 就够了，BetterHud 的学习成本明显更高；玩家普遍拒绝接受服务器资源包的服，HUD 也根本显示不出来。

### 2. 版本与获取方式

截至 **2026-12-11** 核对，正式版为 **2.0.0**：Bukkit 版（Spigot / Paper / Purpur / Folia）支持 **MC 1.21 - 26.1.2**，需要 **Java 25**；另有 Velocity 版和 Fabric 服务端版，jar 不通用，按平台选文件。停留在 1.20.3 - 1.21.11 的服可用上一代 **1.14.1**。

> 注意：Modrinth 上还能看到 2.1 / 2.2 的 SNAPSHOT（alpha）构建，面向 26.2 / 26.3。生产服优先用正式版，追新版本前先在测试服验证资源包与着色器（shaders）是否正常。

官方分发渠道（免费下载）：

- Modrinth：[modrinth.com/plugin/betterhud2](https://modrinth.com/plugin/betterhud2/versions)
- GitHub（源码 / Releases / Wiki）：[github.com/toxicity188/BetterHud](https://github.com/toxicity188/BetterHud/releases)
- SpigotMC 亦有官方资源页，可从 GitHub / Modrinth 页面跳转确认。

### 3. 安装与前置

**无硬性前置依赖。** 官方说明 Dependency 为「无」；[PlaceholderAPI](#/plugin/placeholderapi) 是可选联动——想在 HUD 里显示余额、等级等其他插件的数据时才需要装。

1. 确认服务器 MC 版本与 Java 版本落在所选构建的支持区间内（2.0.0 需 Java 25）。
2. 下载与平台对应的 jar（Bukkit 服选 bukkit 版），放入 `plugins/`，重启服务器。
3. 首次启动会在插件目录生成配置与示例 HUD，并构建资源包。
4. 用测试账号进服，确认客户端收到并接受了资源包、示例 HUD 正常显示，再开始改配置。
5. 若服务器已有 [ItemsAdder](#/plugin/itemsadder) 等资源包分发插件，按官方 Wiki 的合并方式把 BetterHud 生成的资源包内容并入同一份包，避免两份资源包互相覆盖、玩家只收到其中一份。

> 资源包是 BetterHud 的命门：HUD 的图片与字体都靠它渲染。玩家在客户端设置里拒绝服务器资源包、或资源包下发失败时，看到的只会是缺失贴图甚至一片空白，排查时先确认这一点。

### 4. 核心配置

BetterHud 的配置是「素材 → 布局 → HUD」三层结构，理解分层比背字段重要：

| 层 | 作用 | 说明 |
|----|------|------|
| texts / images / heads | 素材定义 | 字体（支持 TTF/OTF，放 fonts 目录后在 texts 里声明）、图片、头像的样式 |
| layouts | 布局 | 把文字/图片/头像按相对坐标排好，文字内容可写占位符 |
| huds | HUD 本体 | 引用一个或多个 layout，决定整块界面显示在屏幕什么位置 |
| config.yml | 全局开关 | `default-hud` 列表决定玩家进服默认显示哪些 HUD |

最小流程（照官方 Wiki 教程的思路）：

1. 把字体文件放进 fonts 目录，在 texts 目录新建 yml 声明字体名与缩放；
2. 在 layouts 目录新建 yml，引用该字体并写显示文本（可含占位符表达式）；
3. 在 huds 目录新建 yml，引用 layout 并给坐标（50/50 即屏幕中心附近）；
4. 把 HUD 的 id 加进 `config.yml` 的 `default-hud` 列表；
5. 执行 `/hud reload`，再重新下发资源包（用 ItemsAdder 合并时执行其重打包命令，如 `/iazip`）。

几个容易忽略的点：

- **改文字内容**通常 `/hud reload` 即可；**改图片、字体、纵向位置**涉及资源包重新生成，必须让玩家重新接收资源包才生效；
- 占位符走 BetterHud 内置的表达式系统，也能读 PlaceholderAPI 变量；写之前先在游戏里验证变量本身有值；
- 动画、GIF、序列图、popup（弹窗）、compass（指南针）都是独立元素类型，先把静态 HUD 跑通再逐个加；
- 配置文件较多，建议用 Git 管理整个插件目录，改坏了能回滚。

### 5. 常用命令

以下为官方 Wiki 命令页列出的核心命令（权限节点以游戏内 `/hud help` 与官方 Wiki 为准，本文不逐条列权限）：

| 命令 | 说明 |
|------|------|
| `/hud help [页码]` | 查看命令列表 |
| `/hud reload` | 重载 HUD 配置与资源 |
| `/hud turn [on/off]` | 开关自己的 HUD 显示 |
| `/hud hud [add/remove] [玩家] [hud]` | 给玩家添加 / 移除指定 HUD |
| `/hud popup [show/hide] [玩家] [popup]` | 显示 / 隐藏弹窗（需预设持续时间） |
| `/hud popup [add/remove] [玩家] [popup]` | 添加 / 移除弹窗 |
| `/hud compass [add/remove] [玩家] [compass]` | 添加 / 移除指南针 |
| `/hud pointer set [玩家] [名称] [世界] [x,y,z] [图标]` | 在指南针上设置指引点 |
| `/hud pointer clear [玩家] [名称]` | 清除指引点 |

权限建议：`reload`、`hud add/remove` 等管理命令只给管理员组，用 [LuckPerms](#/plugin/luckperms) 按组分配；玩家侧一般只需保留开关自己 HUD 的能力。

### 6. 常见坑

- **HUD 不显示 / 显示成方块**：先查玩家是否接受了服务器资源包；再查资源包是否成功下发（自托管端口、代理、合并包流程）。这一步没通，改配置毫无意义。
- **升级后贴图错乱**：BetterHud 多次在更新说明中要求删除旧的 `BetterHud/shaders` 目录再重载生成新着色器（如 1.13.x、2.0.0 面向新客户端时）。跨大版本升级前务必读该版本的 Release 说明，不要直接覆盖 jar 了事。
- **与 ItemsAdder 合并后一方失效**：两边都在生成资源包时，必须走官方的合并流程并重新打包；只 reload 其中一个，另一边的新素材不会进包。
- **Java 版本不对**：2.0.0 需要 Java 25，老 Java 环境请停留在 1.14.x 线或先升级运行时，参考站内 [Java 运行时选择](#/guide/java-runtime-choice)。
- **坐标在不同 GUI 缩放下漂移**：用相对坐标与官方的固定定位写法，并在不同 GUI scale 下实测，别只在自己的客户端上调好就上线。
- **占位符显示原文**：多半是 PlaceholderAPI 扩展没装或变量拼写错误，先用 PAPI 自身命令验证变量，再回头查 HUD 布局。
- **把 SNAPSHOT 当正式版**：alpha 构建面向更新的 MC 版本，生产服慎用；升级路径看官方 Releases 页的正式版节奏。

### 7. 与同类取舍

| 方案 | 定位 | 取舍 |
|------|------|------|
| BetterHud | 自由排版的屏幕 HUD | 表现力最强（图片/动画/字体/指南针），代价是资源包依赖与配置学习成本 |
| [TAB](#/plugin/tab) | Tab 列表 / 记分板 / BossBar | 开箱即用、不用资源包；但版式被原版 UI 框死，做不了真正的 HUD |
| [SimpleScore](#/plugin/simplescore) | 动态侧边栏记分板 | 轻量、按世界/区域切换；只解决侧边栏一处 |
| [DirectionHUD](#/plugin/directionhud) | 方向指示 | 只做「队友在哪个方位」一件事，需求单一时更省事 |
| [ItemsAdder](#/plugin/itemsadder) 自带 HUD | 自定义内容框架的一部分 | 已付费在用 IA 时可顺带做 HUD；只为 HUD 买 IA 不划算，BetterHud 免费 |

一句话：需要「游戏式界面」选 BetterHud；只需要「信息展示」先用 TAB / 记分板，别为几行字引入整套资源包流程。组合搭配可参考站内 [插件组合](#/guide/plugin-combos) 与 [Tab 与记分板](#/guide/tab-scoreboard)。

### 8. 参考来源

- 官方 Modrinth 页（版本与兼容区间）：<https://modrinth.com/plugin/betterhud2/versions>
- 官方 GitHub Releases（正式版 / 更新说明 / shaders 变更提示）：<https://github.com/toxicity188/BetterHud/releases>
- 官方 Wiki（教程、命令、配置结构，从 GitHub 仓库进入）

> 本文核对日 2026-12-11，未找到 BetterHud 在 MineBBS 的中文介绍/搬运专帖，故只引用官方来源；如后续社区有帖子，欢迎补充真实链接。
