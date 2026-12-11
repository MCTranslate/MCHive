---
id: litebans
name: LiteBans
description: 付费跨服处罚系统 — 封禁/禁言/警告/踢出统一管理，数据库同步全网生效，带模板阶梯、历史查询与可选网页界面。
category: 安全管理
pricing: paid
version: 以官方页面为准（Spigot / Folia / BungeeCord / Velocity 等多平台；2026-12-11 核对）
tags: [封禁, 禁言, 警告, 跨服同步, 处罚历史, 付费插件]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

> **付费声明**：LiteBans 为**付费插件**，需通过官方渠道购买后才能使用。本站仅提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**；购买前请确认价格、授权范围与版本支持。

## LiteBans 安装教程

### 1. 它是什么、适合谁

LiteBans（作者 Ruan）是老牌的付费处罚管理插件，定位是「跨服处罚系统」：所有处罚写入同一数据库后，在连接同一数据库的各服务器上全局生效。它可以原生运行在 Spigot、Folia、BungeeCord、Velocity 等平台上（官方介绍口径；具体平台与 MC 版本支持以销售页当前标注为准），单服不用 MySQL 也能独立运行。

核心能力包括：

- 完整处罚类型：封禁（永久/临时）、IP 封禁、禁言（永久/临时）、警告、踢出，全部基于 UUID；
- 跨服同步：处罚、广播、禁言在各子服间即时同步，不装在代理端、只装各子服连同一数据库也能同步；
- 模板系统（templates）：预设处罚阶梯，玩家每次被同一模板处罚自动加重；警告模板可累计触发后续处罚命令；
- 历史查询：`/history` 查玩家处罚史、`/staffhistory` 查管理员处罚记录，支持回滚某管理员一段时间的全部处罚；
- 关联账号检测：同 IP 的已封禁账号进服时通知管理员（dupeip 相关功能）；
- 高度可定制：踢出界面、全部消息（`messages.yml`）、悬停文本与十六进制颜色、Discord Webhook 通知；
- 可选网页界面：把封禁/禁言/警告/踢出记录展示到网站上（需自备网站空间，见下文）；
- 数据导入：可从原版（含 Essentials）及多个常见处罚插件导入既有封禁。

适合谁：

- 群组/多子服网络：需要「一处封禁、全网生效」和统一处罚历史；
- 有专职管理团队的服务器：需要模板阶梯、时长上限分级、管理员行为可审计；
- 想把处罚记录公开到网页、做申诉流程的服务器。

不适合谁：单人小服、朋友服——原版封禁或基础插件自带功能通常够用，为处罚系统单独付费不划算；预算为零时优先看免费的 [LibertyBans](#/plugin/libertybans) 一类开源方案。

### 2. 版本与获取

LiteBans 是付费（Premium）插件，在 SpigotMC 销售。本文核对时未能从官方页面直接确认当前确切版本号、售价与最高支持 MC 版本（第三方站点给出的价格口径互相不一致），因此 frontmatter 的 version 写「以官方页面为准」，正文不写具体价格数字。购买前请在销售页确认：价格、当前版本、支持的平台与 MC 版本、授权范围（可装几台自己的服务器等以条款为准）。

- 官方销售页（SpigotMC Premium）：<https://www.spigotmc.org/resources/litebans.3715/>
- 官方网页界面安装指南（GitLab Wiki）：<https://gitlab.com/ruany/litebans-php/-/wikis/Installation>

平台口径提醒：官方介绍称可原生运行于 Spigot、Folia、BungeeCord、Velocity，更新记录中还出现过 Fabric 支持的说明；但每个平台的支持范围随版本变化，部署前以销售页与更新日志的当前说明为准，先在测试环境验证你的服务端类型。

### 3. 安装与前置

LiteBans 没有强制的 Bukkit 前置插件，真正的「前置」是数据库选型：

| 场景 | 推荐存储 |
|------|----------|
| 单服、无跨服需求 | 默认 H2 本地数据库即可，不必装 MySQL |
| 多子服/群组同步 | MySQL / MariaDB（也支持 PostgreSQL），所有实例连同一数据库 |
| 要上网页处罚页 | 必须用 MySQL/MariaDB/PostgreSQL 等外部数据库，网页端读同一库 |

官方支持的数据库类型包括 MySQL、MariaDB、PostgreSQL 与 H2；H2 为默认，意味着单服开箱可用。SQLite 仅为向后兼容保留、不再受支持，新部署不要选它。

推荐安装顺序：

1. 停服并备份（现有封禁数据、玩家数据、权限配置）。
2. 决定部署位置：装代理端（BungeeCord/Velocity）还是装每个子服。二选一并全网统一，不要混装导致重复处罚/广播。
3. 如用外部数据库，先建好空数据库与专用账号，只给该库所需权限，数据库不要对公网裸奔开放。
4. 把购买取得的 LiteBans jar 放入对应 `plugins/` 目录；多实例时每个实例的 `server_name` 必须各不相同。
5. 启动后检查控制台，确认 `plugins/LiteBans/config.yml` 与 `messages.yml` 已生成、数据库表已创建。
6. 用测试账号实测：封禁、临时封禁到期、禁言、警告、解封、跨服同步、广播范围，全部通过再给管理团队开放权限。

从旧处罚系统迁移时，用官方导入功能导入既有封禁前先备份原数据，并在测试服验证导入结果（数量、时长、IP 封禁是否完整）。网页界面是独立组件：官方提供免费网页程序但不含网站空间，需要你自备支持 PHP 的网站托管并按官方 GitLab 指南安装；数据库凭据只填在网页端配置里，不要把数据库端口直接暴露给公网。

### 4. 核心配置

配置文件主要是 `plugins/LiteBans/config.yml`（行为与数据库）与 `plugins/LiteBans/messages.yml`（全部提示文本）。上线前优先定好这几件事（具体键名以你所装版本的默认配置注释为准）：

| 事项 | 要定的规则 |
|------|-----------|
| 数据库与同步 | 存储类型、连接信息、是否开启跨服同步与广播同步；多实例 `server_name` 唯一 |
| 处罚范围 | 默认全局处罚（`default_server_scope: '*'`）还是分服处罚；分服需理解 server scope 规则 |
| 时长上限分级 | 不同管理组（helper/moderator 等）临时封禁/禁言的最长时长；无上限权限者会被配置上限截断 |
| 模板阶梯 | 常见违规（刷屏、外挂、辱骂等）的模板与递增时长，先写进管理手册再配进插件 |
| 广播与静默 | 处罚是否公开广播、谁能看静默处罚通知；与服务器的公示政策一致 |
| 豁免 | 哪些账号/组豁免处罚（`litebans.exempt` 等），名单从严，避免管理号被误封也避免滥用豁免 |

两个关键机制要先理解再配权限：

- **时长上限**：`/ban`、`/mute` 不写时长即永久；但没有 `litebans.unlimited` 等权限的管理员，其处罚时长会被 `config.yml` 里对应组的上限截断。给初级管理员设上限是 LiteBans 防误封/滥权的核心设计，不要一上来全员 unlimited。
- **覆盖规则**：已有处罚不能被更短的处罚随意覆盖，除非有相应权限；这是防「用 1 分钟封禁顶掉长期封禁」的设计，管理员培训时要讲清。

消息文本全部可在 `messages.yml` 定制，支持变量、悬停文本与十六进制颜色。汉化时保留变量占位符原样，只译文本部分；改完用测试账号逐个触发封禁/禁言/警告界面确认排版。

### 5. 常用命令

处罚命令的通用形态（以封禁为例）：`/ban [-s] <目标> [时长] [原因] [server:*]`，目标可以是玩家名、UUID 或 IP；时长单位支持 s/m/h/d/w/mo（月）/年等。`-s` 为静默处罚（仅有相应通知权限者可见广播）。

| 命令 | 说明 | 常见权限 |
|------|------|----------|
| `/ban <目标> [时长] [原因]` | 封禁（不写时长为永久） | `litebans.ban` |
| `/tempban <目标> <时长> [原因]` | 临时封禁 | `litebans.tempban` |
| `/ipban <目标> [时长] [原因]` | IP 封禁（同时封 UUID 与 IP） | `litebans.ipban` |
| `/unban <目标>` | 解封 | `litebans.unban` |
| `/mute <目标> [时长] [原因]` / `/tempmute ...` | 禁言 / 临时禁言 | `litebans.mute` / `litebans.tempmute` |
| `/unmute <目标>` | 解除禁言 | `litebans.unmute` |
| `/warn <目标> <原因>` / `/unwarn <目标>` | 警告 / 撤销最近警告 | `litebans.warn` / `litebans.unwarn` |
| `/kick <玩家> <原因>` | 踢出在线玩家（记入历史） | `litebans.kick` |
| `/history <目标>` | 查看玩家处罚历史 | `litebans.history` |
| `/staffhistory <管理员>` | 查看管理员处罚记录 | 见官方权限表 |
| `/checkban <目标>` | 检查是否被封禁 | 见官方权限表 |
| `/dupeip <目标>` | 查看同 IP 关联账号 | 见官方权限表 |
| `/litebans reload` | 重载配置 | `litebans.admin` |

权限用 [LuckPerms](#/plugin/luckperms) 等权限插件按管理组分级授予：初级组只给 kick/warn/短期 tempban/tempmute 并配时长上限，高级组再给 ban/ipban/unban，`litebans.*` 通配只给最高管理员。命令被其他插件占用时（如 `/kick` 冲突），可用带命名空间的写法或官方别名排查，先确认实际执行的是 LiteBans。

### 6. 常见坑

- **多实例 `server_name` 重复**：跨服同步与分服处罚会错乱；每个实例唯一命名，代理端与子服部署方式全网统一。
- **数据库连不上还硬开服**：处罚不落库等于没封；上线前实测落库与同步，数据库账号只给最小权限、不要公网裸奔。
- **全员 unlimited**：初级管理员可永久封禁且无上限截断，误封/滥权成本极高；用组上限 + 模板阶梯约束。
- **离线模式 UUID 问题**：处罚基于 UUID，离线模式/改名环境要先确认 UUID 策略稳定，否则封禁可能绕过或误伤。
- **IP 封禁误伤**：同 IP 多人（宿舍、网吧、家庭宽带）会被连带；IP 封禁从严使用，保留 `/litebans allow` 等放行手段并写进申诉流程。
- **网页端暴露数据库**：网页处罚页需要读库，但数据库端口不应直接对公网开放；按官方指南部署并做好访问控制。
- **只买不用模板与历史**：LiteBans 的价值在模板阶梯、历史审计与同步；若只用 `/ban`，免费方案可能已足够，购买前先对照需求。

### 7. 与同类取舍

- **vs [LibertyBans](#/plugin/libertybans)**：LibertyBans 免费开源，同样覆盖封禁/禁言/警告/踢出与跨服同步，是预算为零时的首选对照；LiteBans 付费，胜在模板阶梯、网页界面生态、长期口碑与细节打磨。先列需求清单再决定是否付费，不要为用不上的功能买单。
- **vs 基础插件自带封禁**（如 EssentialsX 的 ban/mute）：够单服简单管理，但缺跨服同步、模板、完整历史与审计；服务器规模上来后再迁移，导入成本要提前算。
- **vs 原版封禁**：只适合朋友服；无禁言/警告体系、无历史、无同步。

账号与服务器安全可配合本站指南 [安全加固](#/guide/security-hardening) 与 [账号安全](#/guide/account-security) 一起看。

### 8. 参考来源

- LiteBans 官方销售页（SpigotMC Premium）：<https://www.spigotmc.org/resources/litebans.3715/>
- LiteBans 官方网页界面安装指南（GitLab Wiki）：<https://gitlab.com/ruany/litebans-php/-/wikis/Installation>
- MineBBS 中文社区介绍（授权转载帖，付费闭源标注）：<https://www.minebbs.com/resources/litebans-ban.8160/reviews>

说明：价格、当前版本与平台支持以官方销售页为准；本站不提供 jar 下载，也不链接非官方来源。
