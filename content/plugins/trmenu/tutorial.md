---
id: trmenu
name: TrMenu
description: 动态 GUI 菜单插件 — 用 YAML 布局与 Kether 脚本做主菜单、商店与传送面板，支持占位符、条件与丰富点击动作；原版已归档，慎选维护分支。
category: 菜单界面
pricing: freemium
version: v3.x（原版仓库 2024-09 已归档；2026-12-11 核对）
tags: [GUI, 菜单, Kether, 脚本, PlaceholderAPI, 动态菜单, 含付费版]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

> **付费声明**：TrMenu 为**含付费版的插件**——原版是付费（Premium）开源插件，作者在许可证说明中表示不阻止用户自行下载构建产物或编译，但禁止分发；购买是对开发的支持。本站仅提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**；使用前请确认你所用分支的来源、授权范围与版本支持。

## TrMenu 安装教程

### 1. 它是什么 / 适合谁

TrMenu 是基于 TabooLib 的动态菜单插件：用 YAML 描述菜单布局（Layout）、图标（Icons）、打开条件与点击动作，再用 Kether 脚本（及 JavaScript）写条件判断、变量与复杂逻辑，配合 PlaceholderAPI 把玩家数据实时显示进菜单。

它适合：

- 想做高度动态菜单的服：同一按钮按权限、余额、等级显示不同图标与 lore；
- 需要脚本级逻辑的商店、任务面板、传送选择器，而不只是「点按钮执行命令」；
- 已有 TrMenu 菜单资产、需要继续维护的老服；
- 配合本站 `itemsadder`、`oraxen` 等内容插件，用自定义物品做菜单图标与背景字形的服。

先说清现状：**TrMenu 原版仓库已于 2024 年 9 月归档，不再积极维护**（Oraxen 官方文档的 TrMenu 页有明确标注）。现在能用到的多是社区 fork（如 TrMenu Continued、TrMenu-Rebirth 及若干 GitHub 分支），各分支支持的 MC 版本、修复情况与可信度参差不齐。新服选型时请把这一点算进总成本，不要只看功能表。

### 2. 版本与获取

截至 **2026-12-11** 核对：

- 原版为 **v3.x** 线，SpigotMC 的开源付费插件列表标注 TrMenu Premium 已「Moved to GitHub」；原作者 Arasple 的仓库现为公开归档状态。
- 原版文档记载的支持范围约为 Spigot / Paper **1.8–1.20.4**（含部分 Forge 混合端）；更高版本依赖社区 fork，例如有 fork 宣称支持 1.8.9–1.21.11，但这属于该 fork 自己的声明，不是原版保证。
- VoxelShop 上的 TrMenu Continued 页面标价为 0.00 USD、支持版本列到 1.17，更新记录停留在 2022 年的 3.1.4——这类页面信息明显滞后，只能作参考，不能当作当前维护状态的证明。

获取原则：只从你选定分支的官方仓库/发布页获取，并核对该分支最近提交、目标 MC 版本与许可证说明。本站不提供 jar，也不链接来路不明的整合包。

- 社区 fork 示例（支持范围以其 README 为准）：[GitHub · Heleguo/TrMenu-v3](https://github.com/Heleguo/TrMenu-v3)
- 原版归档状态说明：[Oraxen 文档 · TrMenu](https://docs.oraxen.com/compatibility/archives/trmenu)
- SpigotMC 开源付费插件列表：[List of open source premium plugins](https://www.spigotmc.org/wiki/list-of-open-source-premium-plugins/)

> **选型警告**：如果你的服务器在 1.21+ 且是新项目，优先评估仍在积极维护的本站 `deluxemenus`、`commandpanels`；只有当你明确需要 Kether 脚本能力或已有 TrMenu 资产时，才值得承担 fork 的维护风险。

### 3. 安装与前置

TrMenu 基于 TabooLib，首次启动通常需要联网下载依赖库；网络不通或目录无写权限时会在加载阶段卡住或报错。建议：

1. 先确认你选的分支明确支持你的核心与 MC 版本，再下载对应 jar。
2. 把 jar 放入 `plugins/` 启动，观察 TabooLib 依赖下载是否完成、`plugins/TrMenu/` 是否生成 `config.yml` 与菜单目录。
3. 强烈建议同时安装本站已收录的 `placeholderapi`（菜单变量几乎都依赖它）；涉及经济动作时再配 `vault` 与经济插件。
4. 用默认/示例菜单进服测试打开、点击、关闭都正常，再开始写自己的菜单。

加载卡住的常见处理顺序：查网络与代理、查目录写权限、清理半成品的依赖缓存后重试、看控制台最后停在哪一步。不要在依赖没下完时反复强行重启。

### 4. 核心配置

TrMenu 菜单是「布局字符 + 图标定义」的写法。下面是结构示意，字段细节以你所用分支的文档/示例菜单为准，不同 fork 可能有差异：

```yaml
Title: '&8主菜单'
Layout:
  - '         '
  - '  A B C  '
  - '         '
Icons:
  A:
    display:
      material: COMPASS
      name: '&a传送'
      lore:
        - '&7点击打开传送菜单'
    actions:
      all:
        - 'command: warp'
  B:
    display:
      material: GOLD_INGOT
      name: '&e余额: %vault_eco_balance%'
    actions:
      all:
        - 'tell: &a你的余额已显示在图标上'
```

要点：

- `Layout` 每行 9 个字符，字符对应 `Icons` 里的键，空格为留空；行数决定菜单大小。
- 图标的 `display` 定义材质、名称、lore，可用 PlaceholderAPI 占位符做动态文本。
- `actions` 按点击类型（左键/右键/全部等）组织动作，如执行命令、发消息、打开子菜单、扣钱发物品；条件判断用 Kether 表达式写在动作或图标的显示条件里。
- 绑定打开方式有多种：命令打开、绑定物品右键、NPC/方块点击触发命令等；具体绑定语法看分支文档。
- 用自定义物品做图标时，按内容插件的引用语法写材质来源（如 ItemsAdder 的 source 写法），并确认资源包已正常下发。

写菜单时先做一个只有两三个按钮的最小菜单验证语法，再逐步加条件与脚本；Kether 表达式写错通常表现为菜单打不开或点击无反应，控制台日志是第一排查入口。

### 5. 常用命令

以下为 v3 线常见命令，确切子命令与权限以你所用分支的帮助输出为准，本文不保证每个 fork 都一致：

| 命令 | 说明 |
|------|------|
| `/trmenu open <菜单名> [玩家]` | 打开指定菜单（可为其他玩家打开） |
| `/trmenu reload` | 重载菜单与配置 |
| `/trmenu list` | 列出已加载菜单（部分分支支持） |
| `/trmenu` | 查看帮助/版本信息 |

把菜单入口交给玩家时，通常在 `config.yml` 或菜单配置里给菜单绑定自定义命令（如 `/menu`），或用 NPC、物品绑定触发 `/trmenu open`。管理类子命令不要给普通玩家权限，用本站 `luckperms` 精细分配。

### 6. 常见坑

- **装错分支/版本**：原版只保证到约 1.20.4，高版本必须选明确支持的 fork；「能加载」不等于菜单、脚本、占位符都正常，逐项测试。
- **首次启动卡住**：多为 TabooLib 依赖下载或写权限问题，先解决网络与权限，不要乱删配置。
- **占位符不解析**：确认 PlaceholderAPI 已安装且对应扩展已下载；菜单里写对了占位符、扩展没装，显示的就是原文。
- **Kether 语法错误**：条件/动作写错会导致整菜单失效；一次只改一处，改完 reload 并看日志。
- **经济动作无校验**：扣钱、扣物品类动作必须先判断余额/数量再执行，否则容易被刷；涉及真实经济的菜单上线前做并发与重复点击测试。
- **把 fork 当原版**：fork 的 bug、后门风险与更新节奏由 fork 作者决定；来源不明的「修复版」jar 不要上生产服。

### 7. 与同类取舍

- 对比本站 `deluxemenus`：DeluxeMenus 仍在维护、YAML 直观、与 PlaceholderAPI 联动成熟，适合绝大多数主菜单/商店入口；TrMenu 的脚本能力更强，但维护状态是硬伤。
- 对比本站 `commandpanels`：CommandPanels 上手与编辑体验更友好，适合快速做面板；复杂条件逻辑仍是 TrMenu 的长项。
- 已有大量 TrMenu 菜单的老服：选一个活跃 fork 延续资产通常比整体迁移便宜，但要预留将来迁移的预算。
- 新服且无历史资产：默认不推荐从 TrMenu 起步，除非团队明确需要 Kether 且能接受 fork 风险。

### 8. 参考来源

- 原版归档与 fork 说明：[Oraxen 文档 · TrMenu](https://docs.oraxen.com/compatibility/archives/trmenu)
- SpigotMC 开源付费插件列表（TrMenu Premium 已移至 GitHub）：[List of open source premium plugins](https://www.spigotmc.org/wiki/list-of-open-source-premium-plugins/)
- 社区 fork 示例（许可证与支持范围见其 README）：[GitHub · Heleguo/TrMenu-v3](https://github.com/Heleguo/TrMenu-v3)
- TrMenu Continued 商店页（信息滞后，仅作参考）：[VoxelShop · TrMenu Continued](https://voxel.shop/product/1337/trmenu-continued-menu-plugin/reviews)

> MineBBS 说明：2026-12-11 以 `site:minebbs.com TrMenu` 检索，未找到 TrMenu 本体的中文介绍帖（结果为使用 TrMenu 的服务器帖、配套菜单配置与提及迁移的其他插件帖），故本文只引用上述来源，不编造社区帖链接。
