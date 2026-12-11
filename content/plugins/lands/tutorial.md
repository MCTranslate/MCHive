---
id: lands
name: Lands
description: GUI 领地与国家系统 — 以区块为单位圈地，包含角色权限、税收、升级、国家与战争，适合需要完整领地玩法的生存服。
category: 领地保护
pricing: paid
version: 9.4.0（MC 1.20 / 1.21 / 26.1，Spigot / Paper，核对 2026-12-11）
tags: [领地, 国家, 税收, 战争, GUI, 付费插件]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

> **付费声明**：Lands 为**付费插件**，需通过官方渠道购买后才能使用。本站仅提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**；购买前请确认价格、授权范围与版本支持。

## Lands 安装教程

> **付费插件说明**：Lands 为付费插件。本站只提供文档说明，不提供 jar 下载。请从官方销售页面购买后下载。

### 1. 它和普通圈地插件有什么不同

Lands 不是只给玩家一块矩形保护区。它以 **16×16 区块**为基本单位，玩家创建 land 后逐步 claim 相邻区块，再通过 GUI 管理成员、角色、flag、税收、升级、子区域、国家和战争。

适合这类服务器：

- 生存服希望领地成为核心玩法，而不只是防熊工具；
- 玩家需要城镇、国家、税收和外交关系；
- 服主希望大部分操作在 GUI 中完成，减少玩家背命令。

如果只需要“每人保护自己的房子”，Lands 可能过重。此时 GriefPrevention 一类自助圈地插件更容易维护。

### 2. 官方来源与版本

- 官方 Wiki：<https://wiki.incredibleplugins.com/lands>
- 安装说明：<https://wiki.incredibleplugins.com/lands/configuration/installation>
- 命令表：<https://wiki.incredibleplugins.com/lands/for-players/commands>
- 官方销售页：<https://voxel.shop/product/876>

本站于 **2026-12-11** 核对到 **9.4.0**，销售页标注支持 **Minecraft 1.20、1.21、26.1** 与 **Spigot、Paper**，并要求 **Java 21 或更高版本**。更新的 Minecraft 版本应以购买页和更新日志为准，不要把旧版本 jar 直接塞进新服务端试运气。

### 3. 依赖与可选联动

Lands 本体不要求额外前置插件即可运行。常见可选联动包括：

- Vault 与经济插件：领地创建费、claim 费用、税收、升级费用；
- PlaceholderAPI：计分板、聊天和菜单变量；
- Dynmap / BlueMap 等地图插件：显示领地边界；
- 权限插件：控制可拥有领地数、可 claim 区块数和管理员能力。

没有经济插件时，应检查配置中所有收费项是否已关闭或改为可接受的替代方式。不要让玩家在创建领地时才发现经济系统未连接。

### 4. 安装步骤

1. 从官方销售页面购买并下载 Lands。
2. 停止服务器并备份世界与 `plugins/`。
3. 把 `Lands.jar` 放入 `plugins/`。
4. 启动服务器，生成 `plugins/Lands/`。
5. 编辑 `plugins/Lands/config.yml`，先确定可 claim 的世界、经济、税收和功能开关。
6. 配置玩家权限与数量上限。
7. 完整重启，用普通玩家账号测试创建、claim、trust 和删除流程。

官方安装说明特别强调：更新插件前应停服。配置与语言文件会自动补齐或移除条目，热替换 jar 可能让配置迁移在中途被打断。

### 5. 第一项必须改的配置：可 claim 世界

`config.yml` 中的 `claim-worlds_list` 决定玩家能在哪些世界圈地。官方示例：

```yaml
claim-worlds_list:
  - 'world'
  - 'world:true:30:319'
  - 'spawn:false'
```

含义分别是：

- `world`：允许普通玩家 claim，使用世界默认高度范围；
- `world:true:30:319`：允许 claim，但保护高度限制为 Y 30 到 319；
- `spawn:false`：普通玩家不能 claim，只允许管理员创建管理领地。

修改后需要重启。世界名必须与服务端实际名称一致；主城、资源世界、活动世界应分别决定是否开放。

### 6. 玩家核心命令

Lands 的大多数命令作用于当前 **edit land**。玩家只属于一个领地时通常自动选中；属于多个领地时，先用 `/lands edit <领地>` 指定目标。

| 命令 | 说明 |
|------|------|
| `/lands` | 打开主菜单 |
| `/lands menu` | 打开指定菜单页 |
| `/lands create [名称]` | 创建领地 |
| `/claim` | 创建以自己命名的领地并 claim 脚下区块，或直接 claim |
| `/lands claim` | claim 脚下区块 |
| `/lands claim auto` | 开关行走自动 claim |
| `/lands claim radius <半径>` | 按半径 claim 周围区块 |
| `/lands claim expand <数量>` | 朝面向方向扩张边界 |
| `/lands unclaim` | 取消 claim 脚下区块 |
| `/lands view` | 用粒子显示附近领地边界 |
| `/lands edit <领地>` | 选择后续命令作用的领地 |
| `/lands trust <玩家>` | 信任玩家进入并参与领地 |
| `/lands untrust <玩家>` | 移除信任 |
| `/lands setspawn` | 设置领地出生点 |
| `/lands spawn [领地]` | 传送到领地出生点 |
| `/lands help` | 查看命令帮助 |

国家命令以 `/nations` 为入口，战争命令位于 `/lands war ...` 与 `/nations war ...`。是否可用取决于配置是否启用对应功能。

### 7. 权限与上限

Lands 的数量限制大量通过权限节点控制，例如可 claim 区块数、可拥有领地数。配置时应：

1. 先给默认组最小可用权限；
2. 用权限插件按会员组设置上限；
3. 管理员 bypass 权限单独成组，不要给协管默认全开；
4. 用普通账号验证，而不是只用 OP 测试。

OP 会绕过许多限制，无法发现默认组权限缺失。正式开放前至少测试：创建领地、claim 到上限、邀请成员、成员建造、访客交互、删除领地和税收扣除。

### 8. 税收、升级与战争要分阶段开启

Lands 功能很多，不建议第一天全开：

- **第一阶段**：只开 claim、成员、角色和基础保护；
- **第二阶段**：加入创建费、claim 费和领地升级；
- **第三阶段**：确认经济产出稳定后再开税收；
- **第四阶段**：玩家形成城镇后，再评估国家与战争。

税收过高会让新手领地被系统回收，战争规则不清则会引发大量投诉。官方配置提供 `basic-mode`，只想保留简单 claim 时可启用；但开启再关闭可能保留已被禁用的功能状态，切换前应备份配置并逐项复核。

### 9. 汉化与语言机制

Lands 的玩家消息、标题和 GUI 文本位于 `plugins/Lands/Language/`，语言选择在 `config.yml` 的语言选项中。官方配置注释列出过社区维护的简体中文 `zh-CN` 与繁体中文 `zh-TW`，但社区翻译可能落后于新版本，更新日志也提到更新后的 locale 文件会通过官方 Discord 分发。

操作建议：

1. 首次启动后先查看 `Language/` 实际生成了哪些文件；
2. 按 `config.yml` 注释把语言设为对应的 `zh-CN`；
3. 重启后检查主菜单、claim 提示、国家与战争页面；
4. 缺失文本不要靠改 jar，优先更新官方 locale 或在语言目录中补齐。

本站不提供未经当前版本核对的语言包下载。GUI 物品名、菜单 lore 和系统消息可能分散在不同语言文件中，只替换一个文件不等于全站汉化。

### 10. 导入旧领地

官方安装页说明可通过以下命令导入其他插件的 claim 与信任成员：

```text
/lands admin import <plugin>
```

官方列出的来源包括 Towny、WorldGuard、GriefPrevention、GriefDefender、Residence、ClaimChunk、RedProtect 和 Factions。导入前必须：

- 停服备份世界、旧插件数据和 Lands 数据；
- 在复制出来的测试服先导入；
- 抽查领地边界、所有者、成员和子区域；
- 确认无误后再安排正式迁移窗口。

导入成功提示不等于所有 flag 都能一一对应。不同插件的权限模型不同，迁移后要重新检查访客、容器、PvP、爆炸和红石等关键规则。

### 11. 常见问题

**玩家在某个世界不能 claim**

先查 `claim-worlds_list` 是否包含该世界、是否写成 `false`、世界名是否拼错，以及玩家是否达到区块上限。

**命令改到了另一个领地**

玩家属于多个领地时，命令作用于 edit land。先执行 `/lands edit <领地>`，再做 trust、claim 或设置操作。

**更新后配置或语言条目变化**

这是 Lands 自动迁移配置与 locale 的行为。更新前备份整个 `plugins/Lands/`，更新后对比关键项，不要直接把旧配置整份覆盖回去。

**税收把玩家领地扣没了**

检查税收周期、每区块费用、领地银行余额和欠费处理规则。新服应先用低税率或关闭税收观察经济循环。

## 下一步

- 先决定 Lands 是防熊工具还是城镇玩法核心；
- 分阶段开启税收、国家和战争；
- 正式开放前用普通账号完整跑一遍创建、扩张、邀请、离开和删除流程。
