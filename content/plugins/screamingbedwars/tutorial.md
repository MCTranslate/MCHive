---
id: screamingbedwars
name: Screaming BedWars
description: 起床战争小游戏 — 免费开源的 BedWars/EggWars/CakeWars 竞技场插件，地图自动重置，支持单服多竞技场与 BungeeCord/Velocity 子服部署。
category: 社区互动
pricing: free
version: 0.2.45（MC 1.8.8 - 26.4，核对 2026-12-11）
tags: [起床战争, 小游戏, 竞技场, BedWars, 团队竞技, 地图重置]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

## Screaming BedWars 安装教程

### 1. 它是什么 / 适合谁

Screaming BedWars（ScreamingSandals 团队出品，LGPL-3.0 开源、免费）是经典 BedwarsRel 的完整重制版，玩法就是大家熟悉的**起床战争**：每队守一座岛和一张床，床还在就能复活，床被拆后死亡即淘汰；资源点定时产出铁/金/钻石类货币，玩家在商店村民处买方块、装备与特殊道具，搭桥进攻、拆床、清队，最后活下来的队伍获胜。

它不止 BedWars 一种目标物：同一套竞技场框架还能跑 EggWars（蛋）、CakeWars（蛋糕）、AnchorWars（重生锚）等变体，本质是「守目标物 + 团队淘汰」规则的自由组合。官方标注支持 MC 1.8.8 到 26.4 的超宽版本区间，这是它在同类里最突出的优势。

| 能力 | 说明 |
|------|------|
| 竞技场 | 命令式建场：定边界、队伍、出生点、床、资源点、商店、等待大厅 |
| 地图重置 | 对局结束后竞技场快速重建，玩家搭的桥、炸的坑全部还原 |
| 商店 | 高度可定制，一个竞技场可放多个不同商店，含特殊道具（救援平台、TNT 羊等） |
| 观战 | 观战模式，观战者也可中途加入进行中的对局 |
| 奖励 | Vault 经济奖励与奖励命令，可接服务器货币体系 |
| 群组服 | 简单的 BungeeCord / Velocity 集成，适合独立小游戏子服 |
| 计时显示 | 大厅与局内可用 BossBar 或经验条显示剩余时间 |

**适合**：想给服务器加一个常驻小游戏模式的服主——无论是生存服旁挂几个竞技场，还是专门开一个起床战争子服；也适合想跑老版本（如 1.8.8 经典 PVP 手感）又不想用停更插件的服。

**不适合**：

- 只想要「装上就有现成地图开打」：它不自带竞技场地图，地图要自己建或另行准备，建场是实打实的工作量。
- 想和生存主世界共用背包/经济无隔离地混跑：小游戏对局会接管玩家的背包、模式与位置，混跑容易出事故，部署方式见第 2 节。
- 追求 Hypixel 原版一比一复刻：它提供的是可配置的框架，商店布局、道具、节奏都要自己调，不承诺与任何商业服完全一致。

### 2. 安装与前置

官方分发（只认这几个渠道）：

- SpigotMC：<https://www.spigotmc.org/resources/screaming-bedwars-1-8-8-26-4.63714/>
- Modrinth：<https://modrinth.com/plugin/screamingbedwars>
- 官方文档：<https://docs.screamingsandals.org/BedWars>
- 源码（GitHub）：<https://github.com/ScreamingSandals/BedWars>

前置情况（以官方页为准）：

| 依赖 | 是否必须 | 说明 |
|------|----------|------|
| Paper/Purpur/Spigot/Bukkit | 必须 | 官方标注 MC 1.8.8 - 26.4；注意官方提示未来的 0.3.0 起将要求 Java 17，升级前看更新日志 |
| [Vault](#/plugin/vault) | 可选 | 胜利金币等经济奖励需要，不装则不用经济奖励 |
| [Multiverse-Core](#/plugin/multiverse-core) | 建议 | 单服多竞技场时用独立世界隔离地图，见 [多世界搭建](#/guide/multi-world-setup) |
| 权限插件（如 [LuckPerms](#/plugin/luckperms)） | 建议 | 管理员建场权限 `bw.admin` 要精确下放，不要靠 OP |

**部署方式先想清楚，这是 BedWars 最重要的一步：**

1. **独立子服（推荐给认真运营的服）**：单独开一个 Paper 子服只跑 BedWars，经 Velocity/BungeeCord 接入群组，玩家从大厅服传送进来开打。好处是竞技场重置、背包接管、插件冲突都与生存服物理隔离，崩了也不拖主服。群组搭建见 [Velocity 群组服](#/guide/velocity-network)。
2. **单服独立世界**：在生存服里用 Multiverse 开一个专用世界放所有竞技场。成本低，但要确认背包隔离、世界规则（刷怪、天气、昼夜）与生存世界互不干扰。
3. **和生存同世界混跑**：不推荐。对局会改玩家模式与背包，竞技场方块重置也可能波及周边建筑。

安装步骤：

1. 把 jar 放进 `plugins/`，启动服务器生成配置。
2. 准备竞技场地图（自己建，或把地图存档放进专用世界）。
3. 按第 3 节命令逐项建场，最后 `save` 启用。
4. 在大厅放加入告示牌（第一行 `[BedWars]`、第二行竞技场名，离开牌第二行写 `leave`，以官方文档为准）或让玩家用命令加入。

### 3. 核心配置

竞技场创建是全命令流程（官方文档的 arena 页有完整说明），以竞技场名 `castle` 为例：

```
/bw admin castle add                  # 创建竞技场（进入编辑模式）
/bw admin castle pos1                 # 站在竞技场一角设定边界点 1
/bw admin castle pos2                 # 对角设定边界点 2
/bw admin castle spec                 # 设定观战出生点
/bw admin castle lobby                # 设定等待大厅位置
/bw admin castle spawner add iron     # 在当前位置添加资源点（bronze/gold/iron）
/bw admin castle store add            # 在当前位置放置商店村民
/bw admin castle team add red red 4   # 建队：队名 颜色 每队人数上限（至少 2 队）
/bw admin castle team spawn red       # 站在该队出生点执行
/bw admin castle team bed red         # 看着该队床执行（目标方块可为任意方块）
/bw admin castle save                 # 保存并启用竞技场
```

改已启用的竞技场先 `/bw admin castle edit` 切回编辑模式，改完再 `save`。

全局与单场配置分两层：

| 位置 | 管什么 | 新手建议 |
|------|--------|----------|
| `config.yml` | 全局规则：默认权限、奖励、群组服模式、特殊道具等 | 先只改语言与奖励，其余默认跑通一局再说 |
| 商店配置（shop 相关文件） | 商品、价格、分类，支持单场多商店 | 先用默认商店验证经济节奏，再改价格 |
| `/bw admin <竞技场> config <项> <值>` | 单竞技场覆盖项（时长、人数等） | 不同地图节奏不同就靠它，不要复制整份全局配置 |

几个原则：

- **边界框要包住整张地图**：pos1/pos2 漏掉的区域不会被重置，玩家搭出去的桥会残留到下一局；也别把大厅和生存建筑框进去。
- **地图重置依赖竞技场记录**：重置的是对局期间的方块变化，所以开局前的地图状态就是「模板」。改地图前先 `edit`，改完 `save`，不要在启用状态下手动改图。
- **资源点节奏决定对局时长**：铁/金产出太快会速通，太慢会拖局；先按默认打几局，统计平均时长再微调产出与商店价格。
- **语言**：官方有 Weblate 翻译项目，中文覆盖程度以你版本实际生成的语言文件为准，不要假设全汉化。

### 4. 常用命令

玩家命令（官方文档标注默认允许，可在 `config.yml` 的 `default-permissions` 里关）：

| 命令 | 说明 |
|------|------|
| `/bw join [竞技场]` | 加入竞技场 |
| `/bw leave` | 离开当前对局 |
| `/bw list` | 列出可用竞技场 |
| `/bw autojoin` | 自动加入第一个等待中的对局 |
| `/bw rejoin` | 重新加入上一局 |
| `/bw stats` | 查看自己的战绩 |
| `/bw help` | 命令列表 |

管理员命令需要 `bw.admin` 权限：`/bw admin <竞技场> ...` 系列建场命令（见第 3 节）、`/bw admin <竞技场> info` 查看竞技场信息、`/bw admin <竞技场> remove` 删除竞技场、`/bw reload` 重载配置。

> 权限节点以官方文档 Commands and Permissions 页为准：玩家命令对应 `bw.cmd.join`、`bw.cmd.leave` 等节点，旧版 `misat11.` 前缀写法官方已标注弃用。给普通玩家只开 `bw.cmd.*` 里需要的几项，`bw.admin` 只给建场管理员。

### 5. 常见坑

**对局结束后地图没还原 / 残留方块**

多半是边界框没包全，或有玩家在竞技场范围外搭方块。重新 `edit` 扩大 pos1/pos2 包住整图与可能的搭桥空域，再 `save`；同时确认没有其他插件在对局外改竞技场世界。

**玩家进场背包没了 / 回生存服东西丢了**

这是单服混跑的典型事故：对局接管背包，异常退出或插件冲突时还原失败。优先改独立子服或独立世界 + 背包隔离，并先用小号完整测一局「加入—打完—离开」再开放。

**商店村民不出现 / 点了没反应**

检查竞技场是否已 `save` 启用、商店是否在边界框内、世界是否禁止刷 NPC；商店文件改坏也会导致商店打不开，先用默认商店文件对比排查。

**人满开不了局 / 等待太久**

检查每队人数上限与最少开局人数类配置是否与你的玩家量匹配：小服把队伍改小（如 2v2、4 队各 2 人），并用 `/bw autojoin` 和大厅告示牌把人往同一场里引，而不是开一堆空竞技场分散人流。

**跨版本升级后竞技场报错**

它支持区间极宽，但每个 MC 大版本都要等对应插件更新。升级服务端前确认官方已发布支持该版本的构建，备份 `plugins/` 下的 BedWars 配置与竞技场世界，参考 [版本兼容](#/guide/version-compat) 与 [备份与回滚](#/guide/backup-and-rollback)。

**和空岛类玩法混淆部署**

起床战争是「一局一重置」的竞技场，空岛是「一人一岛长期经营」，两者世界管理方式完全不同。想做空岛看 [BentoBox](#/plugin/bentobox) 或 [SuperiorSkyblock2](#/plugin/superiorskyblock2)，不要试图用 BedWars 竞技场改空岛。

### 6. 与同类取舍

| | Screaming BedWars | 付费 BedWars 插件（如 MBedwars 类） | 老牌免费插件（BedWars1058 等） |
|--|-----------|----------------------------------|----------------------------------------|
| 价格 | 免费开源（LGPL-3.0） | 付费，功能与 GUI 编辑更完整 | 免费，但部分已长期停更 |
| 版本支持 | 官方标注 1.8.8 - 26.4，更新活跃 | 以各自官方页为准 | 停在旧版本的风险高 |
| 建场方式 | 命令式，学习成本中等 | 多带 GUI 编辑器 | 各不相同 |
| 适合 | 新服、跨版本、预算敏感 | 想要开箱即用的精细运营功能 | 只跑其支持的旧版本存量服 |

一句话：**新开起床战争，默认先试 Screaming BedWars**；只有当你明确需要某个付费插件的独有功能时再考虑付费方案，购买只走其官方渠道。与其他小游戏/生存模式的组合部署思路见 [插件组合搭配](#/guide/plugin-combos)。

### 7. 参考来源

- 官方 SpigotMC 页（版本、特性、建场流程）：<https://www.spigotmc.org/resources/screaming-bedwars-1-8-8-26-4.63714/>
- 官方 Modrinth 页：<https://modrinth.com/plugin/screamingbedwars>
- 官方文档（竞技场创建、命令与权限）：<https://docs.screamingsandals.org/BedWars>
- 官方源码（GitHub，LGPL-3.0）：<https://github.com/ScreamingSandals/BedWars>
- MineBBS 中文社区介绍：未找到该插件本体的中文介绍帖（2026-12-11 检索 minebbs.com，仅检索到依赖它的第三方原创插件帖），故只引用上方官方来源，不编造社区链接。

> 版本与支持区间变化快，下载与升级前请再核对官方页的最新构建。
