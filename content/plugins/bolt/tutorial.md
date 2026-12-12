---
id: bolt
name: Bolt
description: 方块/实体单体保护 — 现代版 LWC/Lockette 思路，锁箱子、门、展示框乃至任意方块与实体，带信任名单与访问类型，pop4959 出品。
category: 领地保护
pricing: free
version: 1.2.37（MC 1.20.6 - 26.3 · Paper/Folia，以 Hangar 为准）
tags: [保护, 锁箱, 防熊, LWC, 实体保护, 生存服]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

## Bolt 安装教程

### 1. 它是什么 / 适合谁

Bolt 是作者 pop4959（也是 Chunky、LWC Extended 的维护者）做的**单体保护**插件：不圈地、不划区域，而是给单个方块或实体上锁。官方定位是「LWC 与 Lockette 思路的现代重做」——为新版本 Minecraft 重新设计，配置更灵活。

| 能力 | 说明 |
|------|------|
| 任意方块/实体 | 不限于箱子门，展示框、盔甲架、船等实体也能保护（以配置的 protectable 列表为准） |
| 自动上锁 | 默认放置箱子、展示框等时自动锁定，玩家不用学命令也能受益 |
| 保护类型 | private / public / deposit / withdrawal / display 等，决定别人能看、能存、能取还是只能围观 |
| 访问管理 | 单个保护加人、全局信任名单（trust）、玩家组（group）、密码等多种来源 |
| 存储 | SQLite 或 MySQL，保护数据进数据库而非方块元数据 |
| 文案 | 完整的 MiniMessage 翻译支持，可本地化提示语 |
| 迁移 | 提供从 LWC、告示牌类保护插件迁移的路径（见官方 wiki） |

**适合**：

- 公开生存服，想防偷箱子、防拆展示框，但不想强迫玩家学圈地。
- 从 LWC/Lockette 迁移过来的老服，想换一个跟得上新版本的实现。
- 已经有 [GriefPrevention](#/plugin/griefprevention) 或 [WorldGuard](#/plugin/worldguard) 做区域保护，只缺「单个容器/实体上锁」这一层。

**不适合**：

- 想保护整片建筑不被拆：Bolt 只管单个方块/实体，墙体本身不在保护范围，仍需领地/区域方案，见 [区域保护指南](#/guide/region-protection)。
- 需要经济扣费、领地买卖、GUI 管理的服：Bolt 没有这些，定位就是轻量上锁。
- 老版本服硬套新版：当前 Hangar 版面向 Paper 1.20.6 起的版本区间，老服应找对应旧构建并自行验证，不要跨区间硬装。

一句话：**Bolt 管「这个箱子谁能开」，领地插件管「这片地谁能动」**，两者是互补关系，不是替代关系。

### 2. 安装与前置

官方分发（只认这几个渠道）：

- Hangar（Paper 官方插件站，版本最新）：<https://hangar.papermc.io/pop4959/Bolt>
- GitHub 仓库与 wiki（命令、配置、迁移说明）：<https://github.com/pop4959/Bolt>、<https://github.com/pop4959/Bolt/wiki>
- SpigotMC 资源页也有发布，但版本可能滞后于 Hangar，下载前先对版本号。

前置情况（以官方页为准）：

| 依赖 | 是否必须 | 说明 |
|------|----------|------|
| Paper/Folia（新版） | 必须 | Hangar 当前版标注 Paper 1.20.6 - 26.3 并支持 Folia；Spigot/Bukkit 构建的版本区间不同，以你下载页标注为准 |
| Java | 必须 | 跟随你的 MC 版本要求即可，不要用低于服务端要求的 Java |
| MySQL | 可选 | 默认 SQLite 足够中小服；多服共享或保护量极大再考虑 MySQL |
| [LuckPerms](#/plugin/luckperms) 等权限插件 | 建议 | 用来精细分配 `bolt.command.*` 等节点，见 [权限设计](#/guide/permissions-design) |
| [WorldGuard](#/plugin/worldguard) | 可选 | 区域来源可参与访问判定（是否启用看你的配置） |

安装步骤：

1. 从 Hangar 下载与你 MC 版本匹配的构建，放进 `plugins/`。
2. 重启服务器（不要用 reload 热加载），确认日志无报错并生成 `plugins/Bolt/` 配置目录。
3. 进游戏放一个箱子，验证是否自动上锁；再用 `/bolt info` 点它看所有者信息。
4. 用小号或请朋友试开，确认陌生人打不开、自己能正常开关。
5. 从 LWC 迁移的，先在测试服按官方 wiki 的迁移章节演练一遍，备份好旧数据再上生产服。

> Bolt 本体免费开源（GPL-3.0）。只从 Hangar/GitHub/SpigotMC 官方页下载，不要用第三方「整合包」里的不明构建。

### 3. 核心配置

配置文件在 `plugins/Bolt/` 下（文件名以你版本实际生成的为准），新手先只动这几类：

| 配置项 | 管什么 | 新手建议 |
|--------|--------|----------|
| protectable 方块/实体列表 | 哪些东西能被锁、哪些放置时自动锁 | 默认已覆盖箱子等常见对象；加自定义方块前先在测试服验证 |
| protection types / access types | private、public、deposit 等类型的具体权限组合 | 先用默认类型，理解 deposit/withdrawal 区别后再改 |
| 存储类型 | SQLite / MySQL | 单服 SQLite；切 MySQL 前先备份并停服操作 |
| 自动上锁开关 | 放置即锁是否开启、玩家能否用 mode 关闭 | 公开服建议开；创造/建筑服可考虑关 |
| 语言/文案 | MiniMessage 翻译文件 | 改提示语时保留占位符，不要删变量 |

几个原则：

- **先想清楚默认体验**：自动上锁 + private 是最省心的组合；若你的服主打共享仓库，默认 public 或 deposit 更合适，但要在开服公告里写明。
- **信任名单要克制**：`/bolt trust` 是对你**全部**保护生效的，给错人等于把所有箱子钥匙交出去；日常共享优先用单保护的 `/bolt edit` 或玩家组。
- **改 protectable 列表要谨慎**：把高频交互方块全加进去会增加判定开销，也可能和红石、漏斗等机制互相影响，先小范围试。
- **升级前备份**：保护数据在数据库里，升级 Bolt 或换存储前先备份 `plugins/Bolt/` 与数据库，参考 [备份与回滚](#/guide/backup-and-rollback)。

### 4. 常用命令

以下以官方 wiki 为准，实际可用子命令随版本增删，进游戏用 `/bolt` 看帮助、靠补全确认：

| 命令 | 说明 |
|------|------|
| `/bolt lock [type]`（别名 `/lock`） | 给下一个点击的方块/实体上锁，默认 private |
| `/bolt unlock`（别名 `/unlock`） | 解除自己一个保护 |
| `/bolt info` | 查看下一个点击保护的所有者与访问信息 |
| `/bolt edit (add\|remove) <玩家>` | 给单个保护加/删一名玩家 |
| `/bolt modify (add\|remove) <access> <source-type> <来源...>` | 精细修改访问列表（玩家/组/区域/密码等） |
| `/bolt trust (add\|remove) <source-type> <来源> [access]` | 管理全局信任名单（对全部保护生效，慎用） |
| `/bolt group (create\|delete\|add\|remove\|list) ...` | 管理玩家组，批量授权 |
| `/bolt transfer <玩家>` | 把一个保护转让给别人 |
| `/bolt mode <mode>` | 切换 persist（连续操作）、nolock、nospam 等玩家模式 |
| `/bolt password <密码>` | 输入密码解锁密码保护的对象 |

权限节点形如 `bolt.command.lock`、`bolt.command.unlock`、`bolt.command.trust`，管理员另有 `bolt.admin.*` 一类节点（如查看/处理他人保护）。完整清单以官方 wiki 的命令与权限章节为准；普通玩家只给 lock/unlock/edit/info 等基础节点，admin 节点只给管理组。

### 5. 常见坑

**箱子没自动上锁**

先确认该方块在 protectable/自动上锁列表里、玩家没有开 `nolock` 模式、所在世界或区域没有被配置排除。再看日志里 Bolt 是否正常启用。

**朋友打不开共享箱子**

多半是只给了 trust 的某种 access，或 edit 加错了对象。用 `/bolt info` 点箱子核对访问列表；共享仓库场景优先用 group 统一管理，人员变动时只改组。

**锁了箱子却还是被拆/被偷**

Bolt 防的是「开」和受保护对象本身，防不住别人拆你家墙、挖箱子下面的方块搞破坏，或用爆炸、活塞等机制绕。建筑本体仍需 [GriefPrevention](#/plugin/griefprevention)/[HuskClaims](#/plugin/huskclaims) 等领地保护，事后追查靠 [CoreProtect](#/plugin/coreprotect) 回滚。

**和漏斗/红石/商店插件冲突**

容器被锁后，漏斗抽取、商店插件代扣等「非玩家访问」如何判定取决于配置与对方插件实现。上线前把自动农场、玩家商店、拍卖行仓库逐个实测，不要假设全兼容。

**迁移 LWC 后保护对不上**

迁移前先备份、停服或在测试服演练，核对官方 wiki 对你 LWC 版本的迁移说明；迁移后抽查主城与老玩家基地的箱子所有者是否正确，再开放服务器。

**版本对不上装不上**

Hangar、SpigotMC、Modrinth 各渠道版本号与 MC 区间可能不一致（例如 SpigotMC 曾滞后数个版本）。以你实际下载页标注的平台与 MC 区间为准，跨大版本升级参考 [版本兼容](#/guide/version-compat)。

### 6. 与同类取舍

| | Bolt | [GriefPrevention](#/plugin/griefprevention) | [WorldGuard](#/plugin/worldguard) |
|--|------|----------------------------------------------|----------------------------------|
| 保护粒度 | 单个方块/实体 | 玩家自助圈地（claim） | 管理员划区域（region） |
| 防什么 | 开箱、拿展示框、骑走实体等 | 领地内建造/破坏/容器 | 区域内建造、PVP、刷怪等规则 |
| 玩家学习成本 | 极低，放置自动锁 | 中，要学圈地与信任 | 玩家无感，管理员配置 |
| 适合 | 公开生存防偷 | 生存服防熊主防线 | 主城/活动区/资源区规则 |

一句话：**防偷用 Bolt，防拆用领地，定规则用 WorldGuard**，三者叠加是公开生存服的常见组合；只装 Bolt 就宣称「防熊」是误导玩家。组合思路见 [插件组合搭配](#/guide/plugin-combos) 与 [区域保护指南](#/guide/region-protection)。

### 7. 参考来源

- 官方 Hangar 页（版本、MC 区间、Folia 支持）：<https://hangar.papermc.io/pop4959/Bolt>
- 官方 GitHub 仓库（GPL-3.0）：<https://github.com/pop4959/Bolt>
- 官方 wiki（命令、权限、配置与 LWC 迁移）：<https://github.com/pop4959/Bolt/wiki>
- MineBBS：本次检索未找到 Bolt 的 MineBBS 中文社区介绍帖，故只引用官方来源；如后续出现真实帖子再补充，不编造链接。

> 下载与版本信息一律以 Hangar/GitHub 官方渠道为准；第三方站点的版本号与 MC 支持区间可能滞后。
