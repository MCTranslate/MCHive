---
id: coinsengine
name: CoinsEngine
description: 多货币经济引擎（现名 ExcellentEconomy）— 一个插件管金币/点券/代币等无限种自定义货币，带 Vault 接入、兑换、钱包与排行榜。
category: 经济交易
pricing: free
version: 2.8.0（现名 ExcellentEconomy，MC 1.21.8 - 26.1.2，Java 25）
tags: [多货币, 经济, Vault, PlaceholderAPI, NightExpress, ExcellentEconomy]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

## CoinsEngine 安装教程

> **先说清改名**：CoinsEngine 是 NightExpress 的多货币插件，**2.8.0 起已正式更名为 ExcellentEconomy**。新装请直接装 ExcellentEconomy；还在用旧版 CoinsEngine 的，按官方升级指南迁移，不要把两个 jar 同时放进 `plugins/`。下文以现行 ExcellentEconomy 为准，旧名处会特别标注。

### 1. 它是什么 / 适合谁

普通经济插件只管一种钱。CoinsEngine / ExcellentEconomy 的定位是**货币引擎**：你可以定义任意多种货币——金币、点券、活动代币、副本徽章——每种货币独立配置，统一在一个插件里管理，不用为每种货币各装一个插件。

| 能力 | 说明 |
|------|------|
| 无限种货币 | 每种货币一个 YAML 文件，可增删、复制、分享配置 |
| 每货币独立规则 | 名称/符号/格式/图标、小数或整数、初始余额、余额上限 |
| 自定义命令 | 每种货币可有自己的命令，如 `/coins`、`/gems` |
| 权限门槛 | 可要求玩家有特定权限才能使用某种货币 |
| 玩家间转账 | 可逐货币开关，并设最低转账额 |
| 货币兑换 | 内置兑换系统，按你设的汇率互换 |
| 钱包与排行榜 | 一条命令看全部余额；可启用各货币的富豪榜 |
| Vault 接入 | 指定一种货币作为主经济，供其他插件通过 [Vault](#/plugin/vault) 扣费/发钱 |
| 存储与同步 | SQLite 或 MySQL；可配置跨服同步或各服独立余额 |
| 数据导入 | 可从其他经济插件导入玩家余额（以官方文档支持列表为准） |
| 格式化 | MiniMessage 文本、金额缩写（如 `1k`、`1m`）、操作日志 |

**适合**：

- 同时需要主货币 + 点券/代币的服，不想再叠 [PlayerPoints](#/plugin/playerpoints) 等多个单货币插件。
- RPG / 小游戏服有多种活动货币，且希望商店、菜单统一对接。
- 群组服需要 MySQL 跨服同步余额，或相反地需要各子服余额隔离。

**不适合**：

- 只需要一种主货币：[EssentialsX](#/plugin/essentialsx) 自带经济 + [Vault](#/plugin/vault) 就够，加货币引擎是过度设计。
- 老版本服务端：现行版要求较新（见第 2 节），1.20 及以下不要硬装新版，应找与你版本匹配的旧版并接受不再更新。
- Folia 服：官方兼容表明确标注 **Folia 不支持**，不要假设能跑。

### 2. 安装与前置

官方分发（免费；作者接受自愿捐赠，但插件本体不收费）：

- 官方文档站：<https://nightexpressdev.com/excellenteconomy/>
- Modrinth（ExcellentEconomy）：<https://modrinth.com/project/r0FB9U1e>
- Hangar：<https://hangar.papermc.io/NightExpress/ExcellentEconomy/versions/2.8.0>

> 注意辨别同名/仿名插件：SpigotMC 上另有他人发布的 `sCoinsEngine` 等付费插件，与 NightExpress 的 CoinsEngine 不是同一个东西，别下错、别付错钱。

前置情况（以官方文档为准）：

| 依赖 | 是否必须 | 说明 |
|------|----------|------|
| [nightcore](#/plugin/nightcore) | **必须** | NightExpress 系插件的框架前置，版本要与经济插件匹配 |
| Paper / Spigot（官方表内版本） | 必须 | 2.8.0 官方标注 MC 1.21.8 - 26.1.2、**Java 25**；表外版本官方明确不支持 |
| [Vault](#/plugin/vault) | 可选 | 想让其他插件把某种货币当主经济时需要 |
| [PlaceholderAPI](#/plugin/placeholderapi) | 可选 | 在菜单/计分板/聊天里显示各货币余额 |

安装步骤：

1. 确认服务端 MC 与 Java 版本在官方兼容表内（尤其 Java 25 这一条，老服最容易卡）。
2. 把 nightcore 与 ExcellentEconomy 两个 jar 一起放进 `plugins/`，重启服务器。
3. 确认 `plugins/ExcellentEconomy/` 已生成（含 `currencies/` 货币配置目录），控制台无依赖报错。
4. 先用默认货币小额测试：发钱、查余额、转账、重启后余额是否还在。
5. 测试通过后再建正式货币、接 Vault 主经济与商店插件。

从旧版 CoinsEngine 升级：先备份 `plugins/CoinsEngine/` 与数据库，再照官方文档的升级指南操作；改名涉及插件名、配置目录与对接插件的识别方式（如商店插件里货币提供方的写法），逐个检查下游插件是否已支持 ExcellentEconomy，不要只换 jar 就开服。

### 3. 核心配置

配置面主要分三层（文件名以你版本实际生成的为准）：

**① 货币文件：`currencies/` 下每种货币一个 `.yml`**

| 配置项 | 管什么 | 新手建议 |
|--------|--------|----------|
| 名称 / 符号 / 格式 | 玩家看到的货币名与余额样式（支持 MiniMessage） | 先定死再开服，改名会影响玩家认知 |
| 小数开关 | 整数货币还是带小数 | 点券/代币用整数，主货币按经济设计决定 |
| 初始余额 / 余额上限 | 新玩家起步钱与封顶 | 上限可防刷钱滚雪球，但要留足正常成长空间 |
| 自定义命令 | 如 `/coins` 查该货币 | 别与现有插件命令撞名，撞了就改别名 |
| 权限要求 | 无权限玩家不可用该货币 | 活动货币常用；注意菜单里也要同步隐藏 |
| 转账开关 / 最低额 | 能否玩家间互转 | 不可交易的奖励货币务必关转账 |
| 兑换汇率 | 与其他货币互换的比例 | 汇率即经济政策，改前想清套利空间 |
| 数据库列名 / 同步开关 | MySQL 下的存储列与跨服同步 | 群组服先设计好再开服，中途改列名等于换账本 |

新建货币可用官方命令快速创建（见第 4 节），也可复制一份货币文件改名后重载；官方提示新增货币命令可能需要完整重启才能正确注册。

**② 全局配置：`config.yml` 等**

- **Vault 主经济**：指定哪种货币通过 Vault 对外提供。只能有一种是「主货币」，商店/领地等只认 Vault 的插件扣的都是它，选错会全服扣错钱。
- **存储方式**：单服 SQLite 足够；群组服或要跨服同步才上 MySQL，并按官方跨服同步文档配置同步间隔与每种货币的同步开关。
- **前缀/日志/清理**：货币前缀、交易日志、长期未上线玩家数据清理等都在全局层，按需开启。

**③ 展示对接**

- 余额显示靠内置 PAPI 占位符，确切写法以官方文档占位符页为准，不要照抄旧 CoinsEngine 时代的教程（改名后占位符与提供方标识都可能变化）。
- 商店类插件对接时，货币提供方要选 ExcellentEconomy 并填货币 ID；还写着 CoinsEngine 的旧配置要逐个核对是否被自动迁移。

### 4. 常用命令

主命令默认 `/execo`（别名 `/excellenteconomy`），可在配置中改别名。以下为官方文档中出现的用法，子命令与参数以游戏内补全和官方命令页为准：

| 命令 | 说明 |
|------|------|
| `/execo create <名称> <符号> [小数位]` | 快速创建一种新货币（管理员） |
| `/wallet` | 查看自己全部货币的余额 |
| `/<货币命令>` | 查某货币余额，如默认的 `/coins`（按货币配置） |
| 货币的转账/兑换子命令 | 玩家间转账、货币互换（按该货币是否开启） |
| 管理类子命令（发放/扣除/设定/重置） | 给玩家增减余额，金额支持 `1k`、`1m` 缩写（管理员） |

> 权限节点随版本与货币配置变化，本文不列具体节点表：原则是发放/扣除/创建货币只给管理员，普通玩家只开查余额、转账、兑换。给权限前先在测试服验证，并确认不可交易货币的转账确实被关。

### 5. 常见坑

**装了没反应 / 插件被禁用**

先查两件事：nightcore 是否装了且版本匹配；Java 是否达到官方要求（2.8.0 要 Java 25）。NightExpress 系插件对前置版本较敏感，不要新旧混搭。

**商店扣的是另一种货币**

Vault 主经济指错了货币，或商店插件里货币提供方/ID 还停留在旧 CoinsEngine 配置。逐个核对主货币设置与下游插件配置，再用小号实测扣费。

**改名升级后余额「不见了」**

多半是配置目录/数据库没按升级指南迁移，或下游插件仍按旧名识别。先停服恢复备份，再对照官方升级指南逐步迁移，不要在生产服反复试。

**新货币命令用不了**

官方说明新增货币后可能需要完整重启来注册命令；重载不够时重启，不要怀疑货币文件写错就乱改 ID——**货币 ID 改了等于新账本**，旧余额不会自动跟过去。

**跨服余额不一致**

检查 MySQL 是否同一库、该货币同步开关是否打开、同步间隔是否合理；设计为各服独立的货币则应使用不同数据库列名，避免互相覆盖。

**汇率被套利**

兑换汇率与商店定价要一起算：只要存在「低买高换」的环，玩家一定会找到。开兑换前用小号完整走一遍套利路径。

### 6. 与同类取舍

| 方案 | 定位 | 取舍 |
|------|------|------|
| CoinsEngine / ExcellentEconomy | 多货币引擎，一插件管全部货币 | 货币种类多时最省事；要接受 nightcore 前置与较新的版本要求 |
| [EssentialsX](#/plugin/essentialsx) 经济 + [Vault](#/plugin/vault) | 单主货币 | 最简单、生态最广；第二种货币要另想办法 |
| [PlayerPoints](#/plugin/playerpoints) | 独立点券钱包 | 与主经济隔离清晰；货币再多就要再叠插件 |
| [VaultUnlocked](#/plugin/vaultunlocked) 等多货币 Vault 方案 | 在 Vault 层扩展多货币 | 适合已深度绑定 Vault 生态的服，与本插件是不同路线，二选一别叠 |

一句话：**一种钱用 EssentialsX，主货币+点券可用 PlayerPoints 补，三种以上货币或要兑换/跨服同步设计时，ExcellentEconomy 更成体系。** 无论选哪条路线，同一时间只能有一个插件当 Vault 主经济提供方，重复提供会让扣费行为不可预测。

### 7. 参考来源

- 官方文档站（功能、兼容表、货币与命令说明）：<https://nightexpressdev.com/excellenteconomy/>
- 官方 Modrinth 页（ExcellentEconomy，含 CoinsEngine 升级指南入口）：<https://modrinth.com/project/r0FB9U1e>
- Hangar 2.8.0 发布页（改名说明与平台范围）：<https://hangar.papermc.io/NightExpress/ExcellentEconomy/versions/2.8.0>
- MineBBS：未找到 CoinsEngine / ExcellentEconomy 的中文社区介绍帖（检索结果仅有其他插件帖提及对接支持），故只引官方来源；如后续发现真实介绍帖再补充。

> 下载与版本信息一律以官方渠道为准；第三方搬运站的旧 CoinsEngine 版本与说明可能滞后。
