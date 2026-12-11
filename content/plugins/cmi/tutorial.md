---
id: cmi
name: CMI
description: 付费全能基础插件 — 近 300 条命令整合传送、家、经济、聊天、礼包、传送门、全息与管理工具，定位为 Essentials 的一体化替代。
category: 基础工具
pricing: paid
version: 以官方页面为准（Spigot / Paper 1.7.x 起，9.x 起需 CMILib；2026-12-11 核对）
tags: [基础插件, 传送, 经济, 聊天, 礼包, 全息, 付费插件]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

> **付费声明**：CMI 为**付费插件**，需通过官方渠道购买后才能使用。本站仅提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**；购买前请确认价格、授权范围与版本支持。

## CMI 安装教程

### 1. 它是什么、适合谁

CMI（作者 Zrips）是 Spigot / Paper 生态里最典型的「全家桶」基础插件：官方称它面向 Spigot 与 Paper 1.7.x 及以上版本，目标是用一个插件替代多个老旧插件，并可完整替代 Essentials / EssentialsX，还提供把 Essentials 玩家数据导入 CMI 的转换命令。

它把近 300 条命令和大量子系统装进同一个 jar，常见模块包括：

- 传送体系：家（home）、地标（warp）、出生点、TPA、返回（back）、随机传送等；
- 经济系统：余额、排行榜、支票（把钱做成物品）、出售手持物品等；
- 聊天管理：十六进制颜色、私聊、聊天过滤、悬停信息、把物品展示进聊天；
- 礼包（kit）系统：带游戏内 GUI 编辑器；
- 传送门、全息图（可点击）、BossBar、Tab 列表、告示牌自动更新；
- 管理工具：查看/编辑在线与离线玩家背包和末影箱、封禁、监狱（jail）、隐身、维护模式、定时任务等；
- 模块化开关：不需要的功能可以在配置里关掉，减少资源占用。

适合谁：

- 想少装插件、希望传送/经济/聊天/礼包风格统一的生存服、综合服；
- 从 EssentialsX 迁移、又想要全息/传送门/更细权限控制的服主；
- 愿意花时间读英文文档、逐项调配置的团队。

不适合谁：只想要 `/home`、`/spawn` 等几个命令的小服——免费的 [EssentialsX](#/plugin/essentialsx) 往往更轻、资料更多；也不适合不愿为基础插件付费、或希望每个功能都能单独替换的服务器。CMI 功能越多，配置面越大，第一次上手的学习成本明显高于 EssentialsX。

### 2. 版本与获取

CMI 是付费（Premium）插件。官方站 zrips.net 明确写道「This is a premium plugin」，并在页面上以 15 欧元的价格口径介绍（实际售价、折扣与币种以销售页面结算为准，不要按本文数字下单预期）。

- 官方站与文档：<https://www.zrips.net/cmi/>
- 官方命令表：<https://www.zrips.net/cmi/commands/>
- 官方 FAQ：<https://www.zrips.net/cmi/faq/>
- 官方销售页（SpigotMC）：<https://www.spigotmc.org/resources/cmi-300-commands-insane-kits-portals-essentials-economy-mysql-sqlite-much-more.3742/>
- 必需前置 CMILib（免费，SpigotMC）：<https://www.spigotmc.org/resources/cmilib.87610/>

版本方面，本文核对时官方站只给出「Spigot / Paper 1.7.x and up」的宽泛口径，没有在可核对页面上确认某个具体最新版本号与最高支持 MC 版本，因此 frontmatter 的 version 写「以官方页面为准」。购买和升级前请在销售页确认：当前 CMI 版本、支持的 MC 版本、需要的 Java 版本，以及对应版本的 CMILib。跨 MC 大版本时先等官方明确支持，不要把旧 jar 直接丢进新版本生产服。

群组服注意：官方另外提供免费的 CMI Bungee / CMI Velocity 配套插件，装在代理端以便跨服功能完整；不用它时部分跨服能力会受限。具体下载入口见官方站 CMI 页面，本站不转载 jar。

### 3. 安装与前置

**CMILib 是必需依赖**（CMI 9.x 起）。CMILib 本身免费，是 Zrips 多个插件共用的前置库；没有它 CMI 无法正常工作，升级 CMI 时通常也要同步更新 CMILib。

推荐安装顺序：

1. 停服并完整备份（世界、玩家数据、现有基础插件配置）。
2. 确认服务端类型与 MC 版本在官方支持范围内，Java 版本符合销售页要求。
3. 把 CMILib jar 放入 `plugins/`。
4. 把购买取得的 CMI jar 放入 `plugins/`。
5. 启动服务器，检查控制台是否有 CMI / CMILib 报错，确认 `plugins/CMI/` 配置目录已生成。
6. 先用测试账号验证传送、家、经济、聊天等核心功能，再逐项开启全息、传送门等进阶模块。

可选联动（按需安装，不要默认全装）：

- [PlaceholderAPI](#/plugin/placeholderapi)：全息、告示牌、Tab 等大量文本功能依赖占位符；
- [Vault](#/plugin/vault)：让其他插件通过 Vault 调用经济/权限接口。注意官方特别说明：要让 CMI 经济被其他插件正确识别，需要使用官方提供的重编译 Vault，或官方的 economy injector 方案，并在 CMI 配置里启用 Economy；普通 Vault 可能出现加载时序问题。装之前先读官方站 Economy 一节；
- [LuckPerms](#/plugin/luckperms) 等权限插件：CMI 命令默认不给普通玩家，必须逐项配权限节点（见下文）。

从 EssentialsX 迁移时，官方提供导入命令（见第 5 节），可导入家、地标、昵称、余额、邮件、登出位置等。迁移前务必备份 Essentials 数据，并在测试服先跑一遍；不要在生产服上边开服边导入。迁移完成后不要让 CMI 与 EssentialsX 长期同时接管同一批命令（家、经济、聊天），命令冲突和数据双写是最常见的翻车点。

### 4. 核心配置

CMI 的配置量很大，正确姿势是「先关不需要的，再开需要的」，而不是全开后逐个排错。官方强调其模块化设计：不用的功能可以在配置中禁用。

配置时优先处理这几件事：

| 事项 | 说明 |
|------|------|
| 模块开关 | 只启用本服真正用到的子系统（经济、聊天、全息、传送门等），减少冲突面 |
| 数据库 | 支持 MySQL / SQLite；单服可用本地存储，群组/多服共享数据时再考虑 MySQL，并先备份 |
| 经济 | 决定是否用 CMI 自带经济；若用，按官方说明处理 Vault 联动并在配置中启用 Economy |
| 传送规则 | 家数量、传送冷却/预热（warmup）、费用等通常按权限组区分，先想好玩家组与 VIP 组的差异 |
| 聊天 | 聊天格式、颜色权限、过滤规则；与现有聊天插件二选一，不要双开接管 |
| 别名 | 默认多数命令需用 `/cmi <命令>` 全称，短命令需在 `alias.yml` 启用或用别名编辑器自建 |

两个容易忽略的点：

- **权限默认关闭**：官方 FAQ 明确说，默认玩家无权使用 CMI 命令，必须为每个命令定义权限节点。装完发现「玩家什么命令都用不了」通常不是坏了，而是还没配权限。
- **别名要主动开**：默认只有少量命令启用了短别名。想让玩家用 `/heal`、`/home` 这类短命令，要么在 `alias.yml` 里启用对应别名，要么用 `/cmi aliaseditor` 创建自定义别名；别名与 EssentialsX 等插件同名时，先解决冲突再开服。

具体配置键名随版本演进，本文不逐项抄录；改配置时以你所装版本的默认配置文件注释和官方文档为准，改完用测试账号验证，不要整段复制网上旧教程的配置。

### 5. 常用命令

CMI 命令的通用形态是 `/cmi <子命令> [参数]`，可用 `/cmi checkcommand <关键词>` 按关键词查找命令。权限节点的基本格式是 `cmi.command.<命令名>`（如治疗自己需要 `cmi.command.heal`，治疗他人还需要额外的 `.others` 节点）；基础节点 `cmi.command` 默认给所有人。把鼠标悬停在游戏内的无权限提示上，通常能看到所需节点。

| 命令 | 说明 | 备注 |
|------|------|------|
| `/cmi checkcommand <关键词>` | 按关键词查找命令 | 不确定命令名时先用它 |
| `/cmi heal [玩家]` | 治疗 | 权限 `cmi.command.heal`，对他人需 `.others` |
| `/cmi importfrom essentials [类型...]` | 从 Essentials 导入数据 | 类型含 home/warp/nick/logoutlocation/money/mail，可多选 |
| `/cmi aliaseditor` | 别名编辑器 | 创建/管理短命令别名 |
| `/cmi <命令> ?` | 查看该命令说明与权限 | 官方命令表推荐用法 |

家、地标、礼包、经济、封禁等日常命令都在 `/cmi` 体系下（启用别名后可用短命令），完整列表与参数见官方命令表。给玩家组配权限时，建议按「传送一组、经济一组、管理一组」分批授予并逐批测试，不要图省事直接给 `cmi.command.*` 通配——那等于把近 300 条命令（含管理类）一起放出去。

### 6. 常见坑

- **忘了装 CMILib 或版本不配**：CMI 9.x 起必须有 CMILib；升级时两者一起更新，先在测试服验证。
- **玩家用不了命令**：多半是没配 `cmi.command.<命令名>` 权限，或短别名没启用只能用 `/cmi ...` 全称。
- **与 EssentialsX 双开**：家、经济、聊天、封禁等功能双写，表现为余额对不上、传送点丢失、聊天格式叠两层。迁移期短暂共存可以，长期必须二选一。
- **经济接不上其他插件**：没按官方说明处理 Vault（重编译版或 injector），或忘了在 CMI 配置里启用 Economy。
- **全模块全开**：传送门、全息、Tab、聊天、封禁全开后与现有插件逐个冲突。按模块逐个启用、逐个验证。
- **跨版本硬升**：MC 大版本更新后旧 CMI/CMILib 可能直接报错或功能异常；等官方支持声明，备份后再升。
- **把付费 jar 分发给他人**：购买授权范围以销售页条款为准，不要把 jar 转发给其他服务器或公开分享。

### 7. 与同类取舍

- **vs [EssentialsX](#/plugin/essentialsx)**：EssentialsX 免费、开源、生态与中文资料丰富，覆盖大多数基础需求；CMI 付费，但把全息、传送门、礼包 GUI、聊天、Tab 等更多子系统整合进一个插件，风格与权限更统一。预算有限或需求简单选 EssentialsX；想用一个插件收拢很多小插件、且愿意付费和调配置选 CMI。
- **vs 拆分式组合**：用 EssentialsX + 专门的全息/传送门/聊天插件，可替换性强、单点故障小，但插件数量多、风格与权限要自己对齐。CMI 胜在整合，输在「一个插件出问题，影响面大」且深度绑定单一作者的更新节奏。
- 封禁、领地、记分板等专项系统仍建议用专门插件（如本站的处罚、领地类条目），不要因为 CMI 里有就默认用它替代已经跑稳的专项方案。

权限设计可配合本站指南 [权限设计](#/guide/permissions-design) 一起看。

### 8. 参考来源

- CMI 官方站（功能、付费说明、CMILib 前置、Vault 经济说明）：<https://www.zrips.net/cmi/>
- CMI 官方命令表（命令形态与权限格式）：<https://www.zrips.net/cmi/commands/>
- CMI 官方 FAQ（默认权限、别名、Essentials 导入）：<https://www.zrips.net/cmi/faq/>
- CMI 官方销售页（SpigotMC Premium）：<https://www.spigotmc.org/resources/cmi-300-commands-insane-kits-portals-essentials-economy-mysql-sqlite-much-more.3742/>
- CMILib 官方页（免费前置，SpigotMC）：<https://www.spigotmc.org/resources/cmilib.87610/>

说明：本文核对时未检索到 CMI 的 MineBBS 中文介绍/搬运帖（搜索结果均为其他插件提及 CMI），因此不引用 MineBBS 链接，只引用官方来源。价格与版本以官方销售页为准。
