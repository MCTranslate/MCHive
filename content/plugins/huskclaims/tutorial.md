---
id: huskclaims
name: HuskClaims
description: 现代金铲领地保护 — 可点击聊天菜单、发光边界显示、可自定义信任等级，支持跨服同步领地与 claim blocks，适合生存服与群组服。
category: 领地保护
pricing: paid
version: 1.5.10（新增 MC 1.21.7 支持，核对 2026-12-11）
tags: [领地, 保护, 防熊, 跨服, 金铲圈地, 付费插件]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

> **付费声明**：HuskClaims 为**付费插件**，需通过官方渠道购买后才能使用。本站仅提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**；购买前请确认价格、授权范围与版本支持。

## HuskClaims 安装教程

### 1. 它是什么 / 适合谁

HuskClaims 是 William278 开发的领地保护插件，玩法骨架和经典金铲圈地一致：
玩家自己圈地、消耗 claim blocks、给朋友不同等级的信任，管理员不用逐块审批。

它和老牌同类插件的差别主要在体验层：

| 特点 | 说明 |
|------|------|
| 可点击聊天菜单 | 领地列表、管理操作走聊天框里的可点击按钮，不是箱子 GUI |
| 发光边界显示 | 在支持的 Paper / Fabric 服务端上用发光方块样式显示领地边界；也支持传统的幽灵方块显示 |
| 基岩版兼容 | 经 Floodgate 进入的基岩版玩家会自动调整显示方式 |
| 可自定义信任等级 | 默认有 access / container / build / manage 四档，也可以在配置里改甚至新增 |
| 跨服同步 | 多个后端服共享 claim blocks 与领地列表，玩家能看到自己在全网络的领地 |
| 地图联动 | 领地可显示在 BlueMap、Pl3xMap、Dynmap 等网页地图上 |
| 可导入旧数据 | 官方提供从 GriefPrevention 导入玩家领地与资料的功能 |

适合：

- 生存服，想让玩家自助保护建筑，又嫌老插件界面太旧；
- 群组服，需要领地数据和 claim blocks 在多个子服之间共享；
- 正在用 [GriefPrevention](#/plugin/griefprevention)，考虑迁移到更现代的同类方案。

不太适合：

- 只需要管理员划主城、活动区等公共区域——那是 [WorldGuard](#/plugin/worldguard) 的活；
- 想要国家、税收、战争等完整领地玩法——看 [Lands](#/plugin/lands)；
- 预算为零：这是付费插件，免费替代见文末取舍一节。

### 2. 安装与前置

前置条件（以官方文档为准，版本支持随更新变化）：

- Spigot 系服务端（Paper 等）或 Fabric；官方仓库说明为 MC 1.17.1+、Java 17+，
  但每个插件版本实际支持的 MC 区间不同，下载前先对官方兼容说明；
- 单服可先用默认存储跑起来；**跨服模式需要共享数据库**，具体数据库类型与
  连接方式按官方 setup 文档配置，不要照搬旧教程的键名；
- 可选联动：[LuckPerms](#/plugin/luckperms)（按权限组给信任）、
  [HuskHomes](#/plugin/huskhomes)（管理员从领地列表点击传送）、
  [BlueMap](#/plugin/bluemap) / [Dynmap](#/plugin/dynmap)（地图显示领地）。

安装步骤：

1. 通过官方渠道购买后，从官方下载页取得与你的服务端类型、MC 版本对应的构建；
2. 把 jar 放进每个需要领地功能的后端服的 `plugins/`（Fabric 则放 `mods/`）；
3. 启动一次生成配置目录，停服后按需修改配置；
4. 跨服部署时，各子服指向同一个共享数据库，并确认代理层与各服配置一致；
5. 重启后用测试账号实际圈一块地，验证圈地、信任、删除全流程再开放给玩家。

> 注意：不要把插件装到 Velocity / BungeeCord 代理端上，它是后端服插件。

### 3. 核心配置

配置文件名与键名以你所装版本的官方文档和生成文件注释为准，下面只讲要先想清楚的几件事：

**claim blocks 经济**

- 领地按占地面积消耗 claim blocks，领地纵向贯穿整个世界高度；
- 新玩家初始额度、在线积累速度、上限，决定了玩家扩张的速度；
- 跨服时 claim blocks 是全网络共享的，额度设计要按整个网络算，不要按单服算。

**信任等级（`trust_levels.yml`）**

- 默认四档：access（开门、按钮）、container（开箱子等容器）、
  build（放置/破坏方块）、manage（管理信任、子领地等）；
- 信任对象可以是玩家、玩家自建的 `@groups` 分组，或插件提供的 `#tags` 标签，
  也可以信任 LuckPerms 权限组，适合给整个职位组开权限；
- 每个对象在同一领地里只能处于一个信任等级，等级之间不自动继承，
  改等级定义时要把每档允许的操作写全。

**默认行为开关（`config.yml`）**

- 配置里有普通领地、管理员领地、荒野各自的默认 flag 段落，
  决定爆炸、生物生成、作物生长等自然事件在各区域是否发生；
- 领地最小尺寸/面积、圈地工具（默认金铲）、查看工具（默认木棍）也可配置；
- 改完默认 flag 后，建议分别在荒野、普通领地、管理员领地里实测一遍。

**管理员领地与子领地**

- 管理员领地用于主城、出生点等公共区域，规则和玩家领地分开配；
- 子领地（child claim）是在父领地内再划一块，单独给不同的人信任，
  适合合租基地、商店摊位等场景。

### 4. 常用命令

以下命令与权限节点来自官方命令文档；实际可用命令以游戏内 `/huskclaims help` 为准。

| 命令 | 说明 | 备注 |
|------|------|------|
| `/claim` | 切换圈地模式；`/claim <半径>` 以自己为中心圈地 | 默认所有玩家可用 |
| `/childclaim` | 切换子领地圈地模式，可带半径 | 在父领地内使用 |
| `/adminclaim` | 切换管理员领地模式，可带半径 | 默认仅 OP |
| `/claimslist` | 查看自己的领地列表；带玩家名查看他人 | 查看他人默认仅 OP |
| `/extendclaim <格数>` | 朝面向方向扩展当前领地 | |
| `/unclaim` | 删除所站的领地 | 删前确认，别误删 |
| `/accesstrust <对象>` | 给 access 信任（开门、按钮等） | 对象可为玩家、`@分组`、`#标签` |
| `/containertrust <对象>` | 给 container 信任（开容器） | 同上 |
| `/trust <对象>` | 给 build 信任（建造） | 同上 |
| `/permissiontrust <对象>` | 给 manage 信任（管理领地） | 谨慎发放 |
| `/ignoreclaims` | 管理员忽略领地限制 | 默认仅管理员 |
| `/huskclaims help` | 查看命令列表 | |

圈地操作本身：手持圈地工具（默认金铲）右键点一个角，再右键点对角，
两点之间的矩形区域即为领地；手持查看工具（默认木棍）右键方块可查看该处是否已被圈。

权限节点形如 `huskclaims.claim`、`huskclaims.command.trust` 等，
具体节点与默认开放情况查官方命令/权限文档，再用 [LuckPerms](#/plugin/luckperms) 分配，
不要把管理员类节点给普通玩家组。

### 5. 常见坑

**买了却下不到对应版本**

官方下载需要先购买并按官方流程验证购买记录。下载时认准与你的
服务端类型（Paper / Fabric）和 MC 版本匹配的构建，错版本 jar 放进去只会报错。

**跨服后领地对不上**

各子服没连同一个共享数据库，或某个子服装了不同版本的插件。
统一插件版本、统一数据库，并逐服看启动日志确认连接成功。

**玩家说「圈不了地」**

先查三件事：claim blocks 余额够不够、领地是否小于配置的最小尺寸、
目标区域是否与他人领地或管理员领地重叠。

**信任给了却还是动不了东西**

信任等级不继承：只给了 access 就开不了箱子，只给了 container 就拆不了方块。
按需求给到对应档位，并确认是站在正确的领地（或子领地）里执行的命令。

**边界显示异常 / 基岩版玩家看不到**

发光显示依赖服务端支持；不支持时切回幽灵方块显示。
基岩版玩家经 Floodgate 进入时会自动适配，仍异常先查 Floodgate 与插件版本兼容。

**从 GriefPrevention 迁移后数据对不上**

导入前先完整备份旧数据，在测试服先跑一遍导入并抽查领地位置、主人与额度，
确认无误再在正式服执行；不要在玩家在线时边玩边迁移。

### 6. 与同类取舍

| 方案 | 定位 | 取舍 |
|------|------|------|
| HuskClaims（付费） | 现代化金铲圈地，跨服同步 | 界面与跨服体验好，但要付费，且要维护数据库 |
| [GriefPrevention](#/plugin/griefprevention)（免费） | 经典自助领地 | 免费、成熟，玩家零学习成本；界面旧，跨服能力弱 |
| [Lands](#/plugin/lands)（付费） | 区块领地 + 国家/税收/战争 | 玩法最全，学习与配置成本也最高 |
| [WorldGuard](#/plugin/worldguard)（免费） | 管理员区域保护 | 适合主城等公共区域，不是玩家自助领地，可与上面任一共存 |

一句话：单服、预算优先选 GriefPrevention；群组服且在意跨服领地体验，
HuskClaims 的付费才花得值；想要领地玩法本身成为核心系统，再看 Lands。

延伸阅读：[区域保护指南](#/guide/region-protection)、
[权限系统设计](#/guide/permissions-design)、[数据库配置](#/guide/database-setup)。

### 7. 参考来源

- 官方项目页：<https://william278.net/project/huskclaims>
- 官方下载/购买说明（premium 资源，需购买后登录下载）：<https://william278.net/project/huskclaims/download>
- 官方命令文档：<https://william278.net/docs/huskclaims/commands>
- 官方领地机制文档：<https://william278.net/docs/huskclaims/claims>
- 官方信任等级文档：<https://william278.net/docs/huskclaims/trust>
- 官方仓库（开源代码，官方二进制与支持为付费模式）：<https://github.com/WiIIiam278/HuskClaims>

> MineBBS 说明：2026-12-11 以 `site:minebbs.com HuskClaims` 检索，未找到 HuskClaims 本体的中文介绍帖，故本文只引用官方来源，不编造社区帖链接。
