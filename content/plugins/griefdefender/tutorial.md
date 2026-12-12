---
id: griefdefender
name: GriefDefender
description: 旗标式领地保护 — GriefPrevention 式的金铲圈地与信任系统，加上细粒度 flag、子区域、城镇/管理领地与 LuckPerms 深度整合。
category: 领地保护
pricing: paid
version: 以官方页面为准（SpigotMC 标题标注 MC 1.12.2 - 26.1.1，2026-12-11 核对）
tags: [领地, 保护, 防熊, flag, claim, 付费插件]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

> **付费声明**：GriefDefender 为**付费插件**（SpigotMC 官方构建约 15 美元，以官方页现价为准；Forge/NeoForge/Fabric 构建为 Patreon 订阅限定），需通过官方渠道购买后才能使用。本站仅提供文档，不提供 jar 下载，也不链接非官方/盗版来源。

## GriefDefender 安装教程

### 1. 它是什么 / 适合谁

GriefDefender（作者 bloodmc）是 [GriefPrevention](#/plugin/griefprevention) 路线的**进阶版领地保护**：玩家用金铲（可改）圈地、消耗 claim blocks、给朋友分级信任；在此之上它加了一套**细粒度 flag 系统**（PvP、怪物生成、容器访问等逐项开关）、子区域、城镇与管理领地、领地过期、经济模式等，并与 [LuckPerms](#/plugin/luckperms) 深度绑定——权限、配额、选项都可以按 LuckPerms 组下发。

| 能力 | 说明 |
|------|------|
| 自助圈地 | 金铲点选两角或命令圈地，claim blocks 随在线时长累积 |
| 信任分级 | accessor / container / builder / manager 等分级授权 |
| Flag 系统 | 两层 flag（root + 定义），连未圈的荒野也按领地处理，可 GUI 编辑 |
| 领地类型 | 普通、子区域、城镇、管理领地（主城等） |
| 经济模式 | 可改为花钱圈地，或买卖 claim blocks（需经济插件） |
| 过期与配额 | 按不活跃时长自动过期；初始/累积/上限可按组定制 |
| 多平台 | Bukkit/Folia 为主，另有 Sponge 版；Forge/NeoForge/Fabric 为 Patreon 限定 |

**适合**：想要 GriefPrevention 的自助圈地、但嫌它 flag 太粗、想按玩家组精细控制配额与规则的生存服；以及已经在用 LuckPerms 做权限体系的服。

**不适合**：

- 只想装完就不用管：GriefDefender 必须先配好 LuckPerms 权限才有玩家能圈地，配置面明显比 GriefPrevention 大。
- 不用 LuckPerms 的服：它是**硬前置**且只支持 LuckPerms v5，没有替代选项。
- 想要王国战争、城镇市政玩法：那是 [KingdomsX](#/plugin/kingdomsx)（站内同类见第 6 节）/ [Towny](#/plugin/towny) 的领域，GriefDefender 只做保护。

### 2. 安装与前置

官方分发（只认这几个渠道）：

- SpigotMC（官方购买/下载）：<https://www.spigotmc.org/resources/68900/>
- 官方文档站：<https://www.griefdefender.com/wiki/>
- 官方 GitHub（源码与 API）：<https://github.com/bloodmc/GriefDefender>

前置情况（以官方文档为准）：

| 依赖 | 是否必须 | 说明 |
|------|----------|------|
| [LuckPerms](#/plugin/luckperms) v5 | 必须 | 只支持 v5；且各组必须继承 `default` 组，否则插件行为异常 |
| Paper / Spigot / Folia | 必须（Bukkit 路线） | Sponge 仅支持 1.12.2 与 1.16.5 两个版本线 |
| `spawn-protection=0` | 必须改 | `server.properties` 里不关掉会覆盖领地判定 |
| 经济插件（经 [Vault](#/plugin/vault) 等） | 可选 | 经济模式、买卖 claim blocks 需要 |
| [PlaceholderAPI](#/plugin/placeholderapi) | 可选 | 领地名、所有者等占位符（内置支持） |
| GDHooks（官方附加插件） | 可选 | [Dynmap](#/plugin/dynmap) 领地显示、Denizen 脚本、webhook 等 |

安装步骤（官方流程）：

1. 先装好 LuckPerms v5（Bukkit/Folia 选对应构建），确认 `default` 组存在且各组都继承它。
2. 从 SpigotMC 购买并下载与你平台匹配的 GriefDefender jar，放进 `plugins/`。
3. 把 `server.properties` 的 `spawn-protection` 改为 `0`。
4. 启动服务器，控制台出现 `[GriefDefender] Loaded successfully` 后关服做配置。
5. 给玩家组授权：`/lp group default permission set griefdefender.user.* true`（管理员再加 `griefdefender.admin.*`）。**不给这条权限，玩家默认圈不了地。**

> 源码在 GitHub 公开，但官方构建与支持走付费渠道，Forge/NeoForge/Fabric 构建更是 Patreon 订阅限定。不要从第三方站点下载所谓「免费版/破解版」，那既是盗版也常带后门。

### 3. 核心配置

配置目录 Bukkit 为 `plugins/GriefDefender/`（Sponge/模组端为 `config/GriefDefender/`），默认 YAML 格式（可切换旧 HOCON）。新手先只动这几类：

| 文件 | 管什么 | 新手建议 |
|------|--------|----------|
| `global.yml` | 语言（支持 `zh_CN`/`zh_HK`）、经济模式、过期开关等 | 先改语言，再决定要不要经济模式 |
| `options.yml` | 初始 claim blocks、每小时累积、上限、圈地价格、PvP 选项 | 数值先用默认，观察一周再调 |
| `flags.yml` / 预设 | flag 默认值与定义 | 先用游戏内 `/cf` 或 `/gd flags` GUI 看懂再改文件 |
| `storage.yml` | 文件存储或 MySQL 等数据库存储 | 小服文件存储够用；要跨服再上数据库 |
| `blacklist.yml` | 忽略的嘈杂动作（粒子、环境事件等） | 排查问题时注意：被黑名单的动作不会出现在调试输出里 |

几个原则：

- **配额按组下发**：`options.yml` 只是默认值，`initial-blocks`、`block-accrual-per-hour`、`max-accrued-blocks` 等都可以用 LuckPerms meta 按组覆盖（如给 VIP 组更多配额），这是它相对 GriefPrevention 的主要优势之一。
- **flag 无处不在**：未圈地荒野也被当作领地处理 flag，所以「荒野能不能 PvP/刷怪」也要在这里定，别只盯着玩家领地。
- **经济模式先在测试服验**：官方明确警告，开启 `economy-mode` 前先在非生产服测试；圈地改花钱后，价格与回收比例（`economy-block-cost` / `economy-sell-return`）要和服内经济一起算。
- **过期规则提前公示**：领地按不活跃过期能回收死地，但天数（`claim-expiration`）要在开服时写进服规，避免玩家回来发现家没了。

### 4. 常用命令

主命令 `/gd`（另有 `/claim` 等快捷别名，以你版本实际注册为准）：

| 命令 | 说明 |
|------|------|
| 金铲右键点两角 | 最基础的圈地方式（工具可在配置里换） |
| `/gd claim create <半径>` | 以自身为中心按半径圈地 |
| `/gd claim info` / `/gd claim list` | 查看当前领地信息 / 自己的领地列表 |
| `/gd abandon claim` | 放弃当前领地 |
| `/gd trust player <玩家> <类型>` | 给信任（accessor/container/builder/manager） |
| `/cf` 或 `/gd flags` | 打开 flag 编辑 GUI |
| `/buyclaimblocks` / `/sellclaimblocks` | 买卖 claim blocks（需配好经济选项） |

> 命令、别名与权限节点随版本变化，完整清单以官方文档的 Command Reference 与 Permissions 页为准。权限上记住一条：普通玩家 `griefdefender.user.*`、管理员再加 `griefdefender.admin.*`；想收紧时逐个 deny 单节点，不要把 `user.*` 整条撤掉。

### 5. 常见坑

**装好了但玩家圈不了地**

九成是没给 `griefdefender.user.*` 权限，或 LuckPerms 的组没有继承 `default` 组。按第 2 节第 5 步补授权，并检查组继承链。

**主城附近圈地/保护不生效**

`server.properties` 的 `spawn-protection` 没改成 0，原版出生点保护在覆盖 GriefDefender。改完重启再试。

**LuckPerms 版本不对**

只支持 LuckPerms v5；Sponge API 7 还要用指定的旧版 LuckPerms（5.3.98）。装错大版本或平台构建都会直接出问题，先对齐平台再排查。

**荒野规则和预期不一样**

荒野也吃 flag：PvP、怪物生成等在荒野的表现由 flag 默认值决定。玩家反馈「野外不能打架/刷怪异常」时先查 flag，而不是查领地本身。

**经济模式开启后圈地价格乱套**

没在测试服验证就上线、或 `economy-block-cost` 与服内货币量级不匹配。先关回 claim blocks 模式，在测试服把价格算清楚再开。

**基岩版玩家兼容问题**

允许基岩版玩家进服时需要按官方 Bedrock 指南额外配置，不要假设装上就自动兼容。

### 6. 与同类取舍

| | GriefDefender | [GriefPrevention](#/plugin/griefprevention) | [HuskClaims](#/plugin/huskclaims) | [Residence](#/plugin/residence) | [WorldGuard](#/plugin/worldguard) |
|--|---------------|--------------------------------------------|----------------------------------|--------------------------------|----------------------------------|
| 定位 | flag 细粒度自助领地 | 极简自助领地 | 现代金铲领地 | 选区圈地+租赁 | 管理员区域保护 |
| 价格模式 | 付费 | 免费 | 付费 | 含付费版 | 免费 |
| 硬前置 | LuckPerms v5 | 无 | 无（跨服需另配） | CMILib（5.x 起） | WorldEdit |
| 强项 | flag、按组配额、多平台 | 零管理成本 | 聊天菜单、跨服同步 | 子区域、租赁出售 | 主城/活动区精确控制 |
| 适合 | 要精细规则的生存服 | 只想防熊的小服 | 群组服/跨服领地 | 要租赁玩法的服 | 与玩家领地插件搭配 |

一句话：**要 flag 与按组配额选 GriefDefender，要省心免费选 GriefPrevention，要跨服同步选 HuskClaims，要租赁选 Residence。** 玩家领地插件只装一套；[WorldGuard](#/plugin/worldguard) 管管理员区域，可以与之搭配，但边界规则要提前划清。

### 7. 参考来源

- 官方 SpigotMC 页（购买、版本与支持区间）：<https://www.spigotmc.org/resources/68900/>
- 官方文档站（安装、权限、配置、flag）：<https://www.griefdefender.com/wiki/>
- 官方 GitHub（源码与 API）：<https://github.com/bloodmc/GriefDefender>
- MineBBS：未找到 GriefDefender 的中文介绍帖，故只引用官方来源；如后续出现社区帖子，版本与价格信息也应以官方渠道为准。
