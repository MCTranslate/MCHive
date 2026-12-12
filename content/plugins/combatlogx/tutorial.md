---
id: combatlogx
name: CombatLogX
description: 战斗标记与防下线插件 — PvP 交战后进入战斗状态，期间下线会被惩罚，功能由可插拔扩展组成。
category: 玩家管理
pricing: free
version: 11.6.0.0.1286（官方推荐 MC 1.19.4 / 1.20.6 / 1.21.7）
tags: [战斗标记, 防下线, PvP, 惩罚, 扩展, 开源]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

## CombatLogX 安装教程

### 1. 它是什么 / 适合谁

CombatLogX 解决 PvP 服的一个老问题：**打不过就下线**。玩家与他人交战后会被「标记」进入战斗状态并开始倒计时，倒计时内主动断线会被惩罚——默认可配置为直接死亡掉落，也可以执行自定义命令。它本体只做标记、计时与惩罚，其余能力全部拆成**扩展（expansions）**：要什么功能就往扩展目录里放哪个 jar，不想要就删掉。

经核对官方分发：CombatLogX 本体与官方打包的扩展均为**免费开源（GPL-3.0）**，官方 SpigotMC 页与 GitHub 仓库未见付费版或付费扩展；若你在别处看到「CombatLogX 付费扩展」，先核对是不是第三方作品，不要默认当官方渠道。

| 能力 | 说明 |
|------|------|
| 战斗标记 | 攻击/被攻击玩家时双方进入战斗，计时可全局或按权限区分 |
| 下线惩罚 | 战斗中下线可判死、掉落，并可执行自定义命令 |
| 逃逸拦截（扩展） | 战斗中禁命令、禁传送、禁飞、禁末影珍珠续命等（Cheat Prevention） |
| 状态提示（扩展） | ActionBar、BossBar、计分板显示剩余战斗时间 |
| 新手保护（扩展） | 新玩家一段时间内免 PvP，也可自助开关 PvP（Newbie Helper） |
| 区域联动（扩展） | 战斗中禁止躲进安全区，兼容 WorldGuard 等领地/区域插件 |
| NPC 替代（扩展） | 下线后原地留一个可被击杀的 NPC，而非直接判死（Citizens 兼容） |

**适合**：生存 PvP、BoxPvP、Lifesteal、派系/领地战争等「死亡有代价」的服；规则越强调公平对决，越需要它堵下线逃逸。

**不适合**：

- 纯建筑/和平生存服：没有 PvP 就没有标记对象，装了只会多一层配置负担。
- 网络极不稳定、玩家常掉线的服：惩罚会误伤真掉线，先修网络与服务端稳定性，再谈惩罚强度。
- 只想禁某个命令或保护某个区域：用 [WorldGuard](#/plugin/worldguard) 区域标志或 [EssentialsX](#/plugin/essentialsx) 的冷却即可，不必引入整套战斗系统。

### 2. 安装与前置

官方分发（只认这几个渠道）：

- SpigotMC 资源页：<https://www.spigotmc.org/resources/combatlogx.31689/>
- 官方扩展文档（命令、权限、扩展清单）：<https://www.spigotmc.org/resources/combatlogx.31689/field?field=documentation>
- GitHub 源码与安装说明：<https://github.com/SirBlobman/CombatLogX>

前置与版本（以官方页为准）：

| 依赖 | 是否必须 | 说明 |
|------|----------|------|
| [BlueSlimeCore](#/plugin/blueslimecore) | 必须 | 官方要求 2.9.9 或更高，下载包内通常已附带；缺它插件直接无法启用 |
| Spigot / Paper / Folia | 必须 | 官方页推荐 MC 1.19.4、1.20.6、1.21.7 并说明其他版本未必测试；GitHub README 标注的范围更宽，但生产服请以推荐版本与实测为准 |
| Java | 必须 | README 标注 Java 8 起，但实际以你的 MC 版本要求的 Java 为准，不要为它降级 Java |
| [ProtocolLib](#/plugin/protocollib) | 仅 Force Field 扩展 | 力场视觉效果需要它，且还需一个区域兼容扩展 |
| [Citizens](#/plugin/citizens) 等 | 按扩展 | NPC 替代、区域、隐身、经济等兼容扩展各自需要对应插件 |

安装步骤（官方流程，它和普通插件不一样，是一个 zip 包）：

1. 从 SpigotMC 或官方 Jenkins 下载 `CombatLogX.zip` 并解压。
2. 停服后把 `CombatLogX.jar` 与 `BlueSlimeCore.jar` 放进 `plugins/`。
3. 把解压出的扩展 jar 放进 `plugins/CombatLogX/expansions/`——**只放你需要的**，不要无脑全装。
4. 完整重启服务器，确认控制台无报错，再用 `/clx version` 查看版本与已启用扩展列表。
5. 改完主配置、语言与各扩展配置后执行 `/clx reload` 重载；移除某扩展就是删掉它在扩展目录里的 jar 再重启。

> 最常见的安装错误是把扩展 jar 直接丢进 `plugins/` 根目录，或漏装 BlueSlimeCore。目录结构对不对，先对照上面第 2、3 步检查。

### 3. 核心配置

配置文件名以你版本实际生成的为准，新手先只动这几类：

| 位置 | 管什么 | 新手建议 |
|------|--------|----------|
| 主配置（`config.yml`） | 战斗计时长短、全局/按权限计时、豁免权限节点、标记/解除/惩罚时执行的命令 | 计时先给 10–20 秒量级，太短堵不住下线，太长误伤正常玩家 |
| 惩罚相关配置 | 战斗中下线是否判死、掉落如何处理、被踢出是否算惩罚 | 先想清「真掉线怎么办」，再决定判死还是只掉部分物品 |
| 语言文件 | 标记、倒计时、惩罚提示文本 | 提示要写清剩余秒数与下线后果，减少纠纷 |
| `expansions/` 下各扩展配置 | 每个扩展自己的开关与参数，目录内附 README | 一次只启用一个扩展并测试，不要一次全开再排查冲突 |

推荐的起步组合：

- **必开**：一种状态提示（ActionBar 或 BossBar 二选一）+ Cheat Prevention 里禁传送/禁逃逸命令的几项。
- **按玩法开**：新手保护（Newbie Helper）、怪物/环境伤害也触发标记（Mob Tagger / Damage Tagger）、战利品保护（Loot Protection）。
- **谨慎开**：Force Field 力场（假方块视觉效果，对性能与玩家体验都有代价）、发光标记（Glowing，等于给对手透视）、奖励命令（Rewards，先算好经济账）。
- **兼容扩展只装你有的**：如 [WorldGuard](#/plugin/worldguard)、[EssentialsX](#/plugin/essentialsx)、[HuskSync](#/plugin/husksync)、[HuskHomes](#/plugin/huskhomes)、[LuckPerms](#/plugin/luckperms)、[Lib's Disguises](#/plugin/libsdisguises)（战斗时解除伪装）等，没有对应插件就不要放它的兼容扩展。

几个原则：

- **豁免权限别乱给**：默认豁免节点 `combatlogx.bypass`（可在主配置改名）一旦被 `*` 通配或误发给玩家组，整个系统就形同虚设；用 [LuckPerms](#/plugin/luckperms) 显式管理，见 [权限设计](#/guide/permissions-design)。
- **惩罚与提示配套**：判死前必须让玩家明确知道自己在战斗中、还剩几秒，否则投诉会比下线逃逸还多。
- **改配置先备份**：备份 `plugins/CombatLogX/` 后再调惩罚与计时，参考 [备份与回滚](#/guide/backup-and-rollback)。

### 4. 常用命令

| 命令 | 说明 |
|------|------|
| `/combatlogx help` | 查看子命令列表（别名 `/clx`、`/combatlog` 等） |
| `/combat-timer` | 查看自己剩余战斗时间（别名 `/ct` 等） |
| `/combatlogx toggle <bossbar/actionbar/scoreboard>` | 开关自己的战斗状态提示 |
| `/combatlogx version` | 查看版本与已启用扩展（排查问题先跑这个） |
| `/combatlogx about <扩展>` | 查看某个扩展的信息 |
| `/combatlogx reload` | 重载主配置与扩展配置（管理员） |
| `/combatlogx tag <玩家>` / `/combatlogx untag <玩家>` | 强制标记 / 解除标记（管理员，处理纠纷用） |
| `/togglepvp` | 开关自己的 PvP（需 Newbie Helper 扩展） |

> 权限节点形如 `combatlogx.command.combat-timer`、`combatlogx.command.combatlogx.reload` 等，完整清单以官方扩展文档为准；`tag`/`untag`/`reload` 只给管理员，普通玩家只开查计时与开关提示。

### 5. 常见坑

**插件没启用 / 扩展一个都没加载**

先查 BlueSlimeCore 是否在 `plugins/` 且版本够新，再查扩展 jar 是否放在 `plugins/CombatLogX/expansions/` 而不是根目录；最后用 `/clx version` 看已启用扩展列表。

**打了人却不进战斗**

检查双方是否有人带豁免权限、所在区域是否被区域兼容扩展设为不标记（如 WorldGuard 的 no-tagging 标志）、新手保护是否还在生效，或对方处于隐身兼容扩展的豁免状态。

**战斗中还能 /spawn、/home 逃跑**

本体只管标记与下线惩罚，禁命令/禁传送在 Cheat Prevention 扩展里，[EssentialsX](#/plugin/essentialsx)、[HuskHomes](#/plugin/huskhomes) 的传送请求还要对应的兼容扩展。逐项启用并实测每条逃逸路线。

**真掉线也被判死，玩家投诉**

这是规则设计问题不是 bug：适当缩短计时、把惩罚改轻（如只掉部分物品或执行警告命令），或改用 Citizens 兼容扩展留 NPC 给对手击杀。规则页提前写清，客服口径统一。

**躲进安全区就没事了**

需要区域兼容扩展（如 WorldGuard 兼容）配置战斗中禁止进入非 PvP 区；Force Field 只是假方块视觉提示，官方明确说它不能当真正的拦截用，且玩家多时建议关闭以保性能。

**升级 MC 后行为异常**

官方推荐版本之外的 MC 版本「可能能跑但未测试」。大版本升级前在测试服验证标记、惩罚、传送拦截三条主线，参考 [版本兼容](#/guide/version-compat)；扩展与本体要成套升级，不要混用不同批次的 jar。

**与跨服同步、背包插件冲突**

[HuskSync](#/plugin/husksync) 等同步插件有官方兼容扩展，装了同步就把对应兼容扩展也装上；涉及死亡掉落、墓碑类插件时，实测下线判死后的物品去向，避免复制或吞物。

### 6. 与同类取舍

| | CombatLogX | 只用 [WorldGuard](#/plugin/worldguard) + [EssentialsX](#/plugin/essentialsx) | 自写脚本（如 [Skript](#/plugin/skript)） |
|--|------------|----------------------------------|----------------------------------------|
| 战斗标记/计时 | 内置，可按权限区分 | 没有，需另找插件 | 要自己写状态机 |
| 下线惩罚 | 内置判死/命令 | 无法处理下线瞬间 | 能写，但边界情况多 |
| 逃逸拦截 | 扩展齐全（传送/命令/区域） | 只有区域与命令冷却 | 逐项自己堵 |
| 维护成本 | 免费开源，扩展按需取舍 | 零新增插件但功能缺口大 | 规则一变就要改脚本 |

一句话：**认真做 PvP 规则就用 CombatLogX 的本体加少量扩展；只是偶尔打架的和平服，区域标志加口头规则就够了。** 不要同时装两个战斗标记插件，计时与惩罚会互相打架；组合思路见 [插件组合搭配](#/guide/plugin-combos)。

### 7. 参考来源

- 官方 SpigotMC 资源页（版本推荐、BlueSlimeCore 前置、安装流程）：<https://www.spigotmc.org/resources/combatlogx.31689/>
- 官方扩展文档（命令、权限、全部打包扩展清单）：<https://www.spigotmc.org/resources/combatlogx.31689/field?field=documentation>
- 官方 GitHub 仓库（GPL-3.0 开源、README 安装说明）：<https://github.com/SirBlobman/CombatLogX>
- MineBBS 中文社区介绍：未找到 CombatLogX 的中文介绍帖，故只引用上述官方来源，不引用第三方搬运。

> 本体与官方扩展均为免费开源；下载只走 SpigotMC / 官方 Jenkins / GitHub，版本与支持区间以官方页当前说明为准。
