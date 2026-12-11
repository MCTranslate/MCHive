---
id: plotsquared
name: PlotSquared
description: 地皮世界系统 — 生成整齐的道路与地皮网格，玩家自助认领、合并、授权和设置 flag，是创造服与建筑服的经典方案。
category: 世界管理
pricing: paid
version: 7.6.1（核对 2026-12-11；Minecraft 26.x 支持以官方发布页为准）
tags: [地皮, 创造服, 建筑, WorldEdit, 付费插件]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

> **付费声明**：PlotSquared 为**付费插件**，需通过官方渠道购买后才能使用。本站仅提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**；购买前请确认价格、授权范围与版本支持。

## PlotSquared 安装教程

> **付费分发说明**：PlotSquared v7 在 SpigotMC 以付费资源分发，同时项目公开源码。本站只提供安装说明，不提供 jar 下载。请通过官方页面获取与你服务端匹配的构建。

### 1. 它适合什么服务器

PlotSquared 会生成由道路分隔的地皮网格。玩家认领一块地后，可以在自己的地皮内建造、邀请朋友、设置天气/时间/PvP 等 flag；管理员则统一控制地皮大小、数量、道路样式和 WorldEdit 限制。

最适合：

- 创造建筑服；
- 建筑比赛、作品展示世界；
- 需要整齐分区管理的商店或活动地皮；
- 希望玩家自助认领、管理员少介入的服务器。

它不适合自然地形生存领地。生存服的家园保护应考虑 Lands、GriefPrevention 等 claim 插件，而不是把整个世界切成地皮网格。

### 2. 官方来源与版本

- 官方源码：<https://github.com/IntellectualSites/PlotSquared>
- 官方翻译项目：<https://intellectualsites.crowdin.com/plotsquared>
- 官方分发入口应从项目 README 或 IntellectualSites 官方渠道进入。

本站于 **2026-12-11** 核对到 **7.6.1**。公开资料对 Minecraft 26.x 的支持描述并不完全一致，因此本页不把某个 26.x 小版本写成保证支持。安装前必须在官方发布页确认你的 **服务端核心、Minecraft 版本、Java 版本**，并在测试服生成一个地皮世界验证。

### 3. 依赖关系

| 组件 | 说明 |
|------|------|
| Spigot / Paper | Bukkit 系服务端；不要装到 Fabric、Forge 或原版服务端 |
| WorldEdit | PlotSquared 的地皮编辑与限制功能依赖 WorldEdit 生态 |
| FastAsyncWorldEdit | 可作为 WorldEdit 的高性能替代/联动方案，版本必须匹配 |
| Vault 与经济插件 | 仅在启用地皮购买、出售、合并收费时需要 |
| Multiverse-Core | 可选，用于创建和管理地皮世界；也可使用 PlotSquared setup |

WorldEdit 与 PlotSquared 的大版本必须匹配。只更新其中一个，容易出现命令存在但粘贴、清理、合并或限制失效的问题。

### 4. 安装步骤

1. 备份服务端、世界和 `plugins/`。
2. 安装与服务端版本匹配的 WorldEdit 或 FAWE。
3. 从官方渠道获取 PlotSquared，放入 `plugins/`。
4. 完整启动服务器，确认 PlotSquared 与 WorldEdit 都正常启用。
5. 使用 `/plot setup` 创建地皮世界，或按官方文档用多世界插件指定 PlotSquared 生成器。
6. 重启后进入新世界，用普通玩家账号测试 `/plot auto`、建造、授权和回家。

不要把 PlotSquared 生成器套到已有生存世界。地皮尺寸、道路宽度和生成器类型应在创建世界前定好，事后修改 `worlds.yml` 不会把已有地形自动重排。

### 5. 配置文件入口

PlotSquared 的主要配置位于 `plugins/PlotSquared/config/`：

| 文件 | 作用 |
|------|------|
| `settings.yml` | 全局设置、语言、组件开关、路径等 |
| `worlds.yml` | 每个地皮世界的地皮尺寸、道路、生成器、默认 flag 与经济价格 |
| `storage.yml` | SQLite / MySQL 等存储配置 |

翻译文件位于 `plugins/PlotSquared/translations/`，schematic 位于插件目录下的 schematics 路径。实际目录以首次启动生成结果为准。

#### 地皮尺寸怎么选

- **42×42**：适合小型创造服，认领密度高；
- **64×64**：中型建筑服常用；
- **128×128**：大型建筑项目，但世界文件和玩家加载范围增长明显。

尺寸不是越大越好。地皮越大，玩家越容易堆实体、红石和光照更新；道路宽度也要与建筑风格一起设计。开服后改尺寸通常意味着新建世界，而不是改一个数字。

#### 存储选择

单服可先用默认 SQLite。需要跨服共享地皮数据或已有统一数据库运维时，再评估 MySQL。迁移存储前备份 `plugins/PlotSquared/` 与地皮世界，数据库记录和世界方块必须保持一致。

### 6. 玩家常用命令

主命令是 `/plot`，常见别名包括 `/p`、`/plots`、`/ps`。

| 命令 | 说明 |
|------|------|
| `/plot help` | 查看命令帮助 |
| `/plot auto` | 自动认领一块空地皮 |
| `/plot claim` | 认领脚下地皮 |
| `/plot home [编号]` | 传送到自己的地皮 |
| `/plot visit <玩家> [编号]` | 参观其他玩家的地皮 |
| `/plot info` | 查看当前地皮信息 |
| `/plot list mine` | 列出自己的地皮 |
| `/plot add <玩家>` | 添加成员，权限范围受配置控制 |
| `/plot trust <玩家>` | 给予更高信任权限 |
| `/plot deny <玩家>` | 拒绝某玩家进入或交互 |
| `/plot remove <玩家>` | 移除成员或信任 |
| `/plot merge` | 合并相邻且同属自己的地皮 |
| `/plot unlink` | 取消地皮合并 |
| `/plot flag` | 查看或设置地皮 flag |
| `/plot clear` | 清空地皮建筑 |
| `/plot delete` | 删除并释放地皮 |

`add` 与 `trust` 的区别必须向玩家讲清：trust 通常权限更高，甚至可在主人离线时操作。不要把陌生人直接 trust。

`clear` 与 `delete` 都是破坏性操作。正式服应确认权限、确认提示和备份策略，避免玩家误操作后要求管理员回档。

### 7. 管理员常用入口

| 命令 | 说明 |
|------|------|
| `/plot setup` | 启动地皮世界创建向导 |
| `/plot reload` | 重载翻译与世界设置 |
| `/plot database` | 数据库转换与备份相关操作 |
| `/plot plugin` | 查看插件信息 |

管理员权限应按职责拆分。能创建世界、改数据库和绕过地皮保护的权限，不应与普通协管共用一个权限包。

PlotSquared 提供 `plots.permpack.basic` 等权限包，可作为默认组起点，但仍要逐项检查：玩家能认领几块、能否合并、能否改 flag、能否使用 WorldEdit。

### 8. Flag 与 WorldEdit 限制

Flag 是 PlotSquared 的核心管理手段，可控制天气、时间、游戏模式、PvP、生物、爆炸、进入提示等行为。默认 flag 应写在世界配置中，单个地皮再按需覆盖。

WorldEdit 限制尤其重要：

- 普通玩家只能在自己有权限的地皮内编辑；
- 大范围粘贴、替换和生成操作应设置上限；
- FAWE 的异步队列不能代替权限检查；
- 管理员绕过权限要单独授权并记录。

如果玩家能在道路或他人地皮上使用 WorldEdit，应立即停用相关权限并检查 PlotSquared 与 WorldEdit/FAWE 版本组合。

### 9. 汉化与语言机制

PlotSquared 通过 Crowdin 管理翻译，官方项目中包含简体中文 `zh-CN` 与繁体中文 `zh-TW`。翻译完整度会随版本变化，Crowdin 页面显示的百分比不等于当前 jar 内每个新键都已翻译。

`settings.yml` 中有默认语言与 per-user locale 相关选项。操作时：

1. 先查看 `plugins/PlotSquared/translations/` 实际生成了哪些语言文件；
2. 在 `settings.yml` 中把默认 locale 改为与文件对应的代码；
3. 如需按玩家客户端语言显示，再评估 per-user locale；
4. 执行 `/plot reload` 或完整重启后，用中文客户端测试命令提示与 flag 说明。

不要把旧版 `PlotSquared.use_THIS.yml` 之类的历史语言文件直接塞进新版目录。v6 以后翻译系统已经重构，旧文件格式可能根本不会被读取。

### 10. 常见问题

**装好后没有地皮世界**

PlotSquared 不会自动把主世界变成地皮世界。需要用 `/plot setup` 或多世界插件创建专用世界。

**`/plot auto` 提示没有可用地皮**

检查玩家地皮上限、世界是否正确生成、道路与地皮网格是否损坏，以及数据库是否能写入。

**玩家能认领但不能建造**

检查地皮所有者、成员/trust 状态、世界保护插件和默认 flag。还要确认玩家站的不是道路区域。

**WorldEdit 能改到别人地皮**

这是高优先级安全问题。立即收回普通玩家的 WorldEdit 权限，核对 PlotSquared、WorldEdit/FAWE 版本与限制配置，再在测试服复现。

**改了地皮大小却没有变化**

已有世界不会因 `worlds.yml` 数值变化而重新生成。尺寸调整通常需要新建地皮世界并迁移建筑。

## 下一步

- 先在测试服确定地皮尺寸、道路样式和默认 flag；
- 给默认组只开认领、回家、基础成员管理；
- 把 WorldEdit 限制作为上线前必测项，而不是出事后再补。
