---
id: husksync
name: HuskSync
description: 跨服玩家数据同步 — 用 Redis 缓存 + 数据库在群组服各子服间同步背包、末影箱、经验、成就等玩家数据，适合 Velocity/BungeeCord 网络。
category: 运维工具
pricing: paid
version: 4.2.0（MC 26.1.2 / 26.2 / 26.3 / 1.21.x 各有对应构建，核对 2026-12-11）
tags: [跨服, 数据同步, 背包同步, Redis, 群组服, 付费插件]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

> **付费声明**：HuskSync 为**付费插件**，需通过官方渠道购买后才能使用。本站仅提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**；购买前请确认价格、授权范围与版本支持。

## HuskSync 安装教程

### 1. 它是什么 / 适合谁

HuskSync 是 William278 开发的跨服玩家数据同步系统，解决群组服的一个老问题：
玩家从生存服切到资源服，背包、经验、成就应该跟着走，而不是每服一份。

它的工作方式是两层存储：

- **Redis** 做高速缓存：玩家切服时，数据先经 Redis 传递，目标服几乎立刻就能应用；
- **数据库**（MySQL / MariaDB / PostgreSQL / MongoDB）做持久化存储与历史快照。

可同步的数据包括（每一项都可在配置中开关，以官方同步功能文档为准）：

| 数据 | 说明 |
|------|------|
| 背包 | 含盔甲、副手、选中栏位 |
| 末影箱 | |
| 经验 | 等级与经验值 |
| 状态 | 生命、饥饿、饱和度、游戏模式、药水效果、属性等 |
| 成就与统计 | advancements 与 statistics |
| 锁定地图画 | 官方注明地图画同步仅 Paper 可用 |
| 位置 | 可选，默认是否同步以你版本的配置为准 |
| 持久化数据 | PersistentDataContainer 等插件数据 |

另外它保留多份玩家数据快照，管理员可以查看、恢复、固定（pin）某个时间点的数据，
玩家数据出问题时能回滚到之前的状态；也提供从 MySQLPlayerDataBridge
或现有世界数据导入的迁移路径。

适合：

- 已经有 Velocity / BungeeCord 代理 + 多个后端服，想让玩家数据全网一份；
- 子服之间是同一玩法体系（如多个生存分服），切服不应丢东西。

不适合：

- 单服——没有跨服就没有同步需求，装了只增加运维负担；
- 各子服玩法互相隔离（如小游戏服与生存服背包必须分开）——
  要么用 cluster 分组隔离，要么根本不要同步；
- 没有能力维护 Redis + 数据库：这是它的硬前置，缺一不可。

> 注意：官方明确经济余额不在同步范围内，建议另配跨服经济插件处理余额，
> 不要指望 HuskSync 把钱也同步了。

### 2. 安装与前置

前置条件（以官方 setup 文档为准）：

- 一组兼容的 Spigot 系（Paper 等）或 Fabric 后端服，挂在
  Velocity / BungeeCord / Waterfall 代理之后；
- 数据库：MySQL 8.0+，或 MariaDB / PostgreSQL / MongoDB；
- Redis 5.0+ 服务器（官方建议约 1GB 内存，尽量与游戏服同机或同内网）；
- **自 v3.7 起必须按 MC 版本下载对应构建**，各子服的 MC 版本与插件版本要对齐，
  Java 版本要求随 MC 版本变化，查官方兼容表；
- 插件只装后端服，**不要装到代理端**。

安装步骤（官方流程概要）：

1. 通过官方渠道购买后，从官方下载页取得与每个子服 MC 版本对应的构建；
2. 先关掉全网所有子服，并做好玩家数据与世界备份；
3. 把 jar 放进每个后端服的 `plugins/`（Fabric 放 `mods/`）；
4. 每台服启动一次再停下，生成配置文件——此时连不上数据库报错并自动禁用是正常的，
   因为凭据还没填；
5. 在每台服的 `plugins/HuskSync/config.yml` 里填数据库与 Redis 连接信息，
   全网保持一致；
6. 在每台服的 `server.yml` 里把服务器名设为代理配置中定义的该服 ID；
7. 全部启动后用测试账号在子服之间来回切，验证背包、末影箱、经验是否正确跟随，
   再开放给玩家。

### 3. 核心配置

以下键名来自官方配置文档；不同版本可能调整，以你版本生成的 `config.yml` 注释为准。

**数据库与 Redis 连接**

- `database.type`：`MYSQL` / `MARIADB` / `POSTGRES` / `MONGO` 四选一；
- `database.credentials`：主机、端口、库名、账号、密码；
- `redis.credentials`：主机、端口、密码（无密码留空）、是否用 SSL；
- 连接池等高级项官方建议不要乱改，默认值即可。

**集群分组 `cluster_id`**

- 默认留空表示全网同一份数据；
- 只有当你想在同一网络里分出多组互不共享数据的子服时才改它，
  同组子服填相同的值，不同组填不同的值；
- 改错的典型症状是「切服后背包变空/变成另一份」，改之前想清楚分组。

**同步项开关**

- 配置的同步段落里逐项决定同步什么：背包、末影箱、状态、成就、位置等；
- 位置同步要慎开：子服地图不同的时候，同步坐标可能把玩家送到奇怪的地方；
- 全网各子服的同步项设置应保持一致，否则会出现 A 服写、B 服不读的数据不一致。

**同步模式**

- 官方有 `LOCKSTEP`（默认，靠检查机制保证数据交接）与 `DELAY`（靠延迟等待）两种模式；
- 同一集群内所有子服必须用同一种模式；
- 网络延迟大或跨机房部署时，官方更推荐 `LOCKSTEP`，不要靠调大延迟硬撑。

**快照保留**

- 可配置每个玩家保留多少份历史快照、自动轮换策略；
- 快照是回滚保险，但也占数据库空间，按玩家量与磁盘预算设定保留数。

### 4. 常用命令

以下命令与权限节点来自官方命令文档；实际以你版本的文档和游戏内帮助为准。
这些基本都是管理员命令，不要给普通玩家组。

| 命令 | 说明 | 权限节点（官方文档） |
|------|------|----------------------|
| `/husksync about` | 查看插件信息 | `husksync.command.husksync.about` |
| `/husksync status` | 查看系统状态 | `husksync.command.husksync.status` |
| `/husksync reload` | 重载配置 | `husksync.command.husksync.reload` |
| `/husksync update` | 检查更新 | `husksync.command.husksync.update` |
| `/husksync migrate` | 从其他插件/旧版本迁移数据 | 仅控制台 |
| `/userdata list` | 列出某玩家的数据快照 | `husksync.command.userdata.list` |
| `/userdata view` | 查看一份快照 | `husksync.command.userdata.view` |
| `/userdata restore` | 把玩家恢复到某份快照 | `husksync.command.userdata.restore` |
| `/userdata save` | 手动保存一份当前快照 | `husksync.command.userdata.save` |
| `/userdata delete` / `pin` | 删除 / 固定快照 | 对应的 `husksync.command.userdata.*` |
| `/inventory <玩家>` | 查看（可编辑）玩家背包，含离线玩家 | `husksync.command.inventory`，编辑另需 `.edit` |
| `/enderchest <玩家>` | 查看（可编辑）玩家末影箱 | `husksync.command.enderchest`，编辑另需 `.edit` |

用 [LuckPerms](#/plugin/luckperms) 分配时注意：`inventory` / `enderchest`
的编辑权限等于能改任何玩家的物品，只给可信管理员。

### 5. 常见坑

**装上就报错禁用**

第一次启动连不上数据库会自动禁用，这是官方流程里的预期现象。
填好数据库与 Redis 凭据再重启；若仍报错，逐项核对主机、端口、密码与数据库权限。

**切服后背包变空或回档**

优先查：各子服 `cluster_id` 是否一致、同步项开关是否一致、
`server.yml` 里的服务器名是否与代理配置的服 ID 对应、
Redis 是否真的连通。先在测试账号上复现，不要拿真实玩家试错。

**子服版本混装**

各子服 MC 版本或 HuskSync 构建不一致是数据损坏的高发原因。
升级时全网一起升，先备份数据库，再逐服替换并验证。

**Redis 暴露在公网**

Redis 里缓存着玩家数据快照，绝不能裸奔在公网：设密码、绑内网地址、
防火墙只放行游戏服 IP。数据库同理。

**以为余额也同步了**

HuskSync 不管经济余额。余额跨服要另配跨服经济方案，
并确认它与现有经济插件（如 [Vault](#/plugin/vault) 生态）的配合方式。

**迁移旧数据时没备份**

从 MySQLPlayerDataBridge 或世界数据导入前，先备份数据库与玩家数据目录，
在测试环境跑一遍迁移并抽查几个玩家的背包，再动正式服。

### 6. 与同类取舍

| 方案 | 取舍 |
|------|------|
| HuskSync（付费） | Redis 缓存切服快、同步项全、带快照回滚；要付费且必须维护 Redis + 数据库 |
| MySQLPlayerDataBridge | 老牌同类，官方对比表里同步项与缓存能力弱于 HuskSync；是否仍适合你的版本需自行核实其维护状态 |
| 只同步背包的轻量插件 | 需求只有背包/末影箱时更简单，但成就、统计、状态等不会跟随 |
| 不做同步 | 子服玩法本就隔离时最省事，玩家在各服各玩各的 |

一句话：群组服且要求「切服像没切一样」，HuskSync 是为这个场景做的；
只是偶尔跨服或子服玩法隔离，先想清楚是不是真的需要全量同步再付费部署。

延伸阅读：[Velocity 网络](#/guide/velocity-network)、
[数据库配置](#/guide/database-setup)、[备份与回滚](#/guide/backup-and-rollback)、
[插件组合](#/guide/plugin-combos)。同作者的跨服传送可看 [HuskHomes](#/plugin/huskhomes)，
玩家分析联动可看 [Plan](#/plugin/plan)。

### 7. 参考来源

- 官方项目页：<https://william278.net/project/husksync>
- 官方安装文档：<https://william278.net/docs/husksync/Setup>
- 官方配置文件文档：<https://william278.net/docs/husksync/config-file>
- 官方命令文档：<https://william278.net/docs/husksync/commands>
- 官方 Redis 文档：<https://william278.net/docs/husksync/redis>
- 官方仓库（开源代码，官方二进制与支持为付费模式）：<https://github.com/WiIIiam278/HuskSync>

> MineBBS 说明：2026-12-11 以 `site:minebbs.com HuskSync` 检索，未找到 HuskSync 本体的中文介绍帖，故本文只引用官方来源，不编造社区帖链接。
