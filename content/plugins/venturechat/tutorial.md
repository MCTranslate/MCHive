---
id: venturechat
name: VentureChat
description: 频道制聊天系统 — 全球/本地/管理/交易多频道、私聊与组队频道、JSON 悬停点击、过滤与禁言，支持 BungeeCord 跨服频道，Aust1n46 出品。
category: 聊天美化
pricing: free
version: 3.8.0（MC 1.7 - 1.21，更新至 1.21.8；Java 17+）
tags: [聊天, 频道, 私聊, 跨服, BungeeCord, JSON格式]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

## VentureChat 安装教程

### 1. 它是什么 / 适合谁

VentureChat 是 Aust1n46 的老牌频道聊天插件，SpigotMC 上长期以「频道聊天」为卖点：把聊天拆成多个**频道**（全球、本地、管理、交易、捐赠者……），玩家自己决定加入/监听哪些频道，管理员给每个频道设权限、距离、冷却与格式。它同时包了私聊、组队（party）频道、聊天过滤、禁言管理与 JSON 悬停/点击格式，属于「聊天这一件事全包」型插件。

| 能力 | 说明 |
|------|------|
| 频道系统 | 每频道独立颜色、权限、距离、冷却、别名、自动加入与默认频道 |
| 跨服频道 | BungeeCord 网络频道与分组服务器频道，子服间共享聊天 |
| JSON 格式 | 前缀/名字悬停提示、点击执行或建议命令，按权限组分档 |
| 私聊与组队 | `/msg`、回复、忽略、party 私人频道 |
| 管理工具 | 按频道或全局禁言（可限时）、审核 GUI、聊天过滤、反刷屏 |
| 占位符 | 深度支持 [PlaceholderAPI](#/plugin/placeholderapi)，格式里可拼前缀、称号等变量 |
| 特殊频道 | 可为 Towny、Factions 等玩法建专属频道（以配置说明为准） |

**适合**：

- 中大型生存/群组服，聊天量大到需要分频道（交易刷屏、本地聊天、管理频道）。
- BungeeCord 群组服，想让全球频道跨子服互通、私聊跨服可达。
- 想用悬停名片、点击私聊等 JSON 交互，但不想自己拼格式的服主。

**不适合**：

- 只想要「前缀 + 颜色」的小服：VentureChat 配置面很大，杀鸡用牛刀，可先看更轻的方案或 [聊天系统指南](#/guide/chat-system) 的选型。
- 追最新 MC 版本的服：官方 3.8.0 更新至 1.21.8，测试版本列表到 1.21；更新的 MC（如 1.21.10 以后及 26.x）未见官方确认，评论区已有兼容性反馈，上新版本前必须在测试服验证，不要假设可用。
- 需要消息删除审核的服：官方页明示 message remover 在 1.19+ 不可用，这是已知问题，别把审核流程押在它上面。

### 2. 安装与前置

官方分发（只认这几个渠道）：

- SpigotMC 资源页（下载、更新日志、依赖说明）：<https://www.spigotmc.org/resources/venturechat.771/>
- GitHub 仓库（源码与问题追踪）：<https://github.com/Aust1n46/VentureChat>

前置情况（以官方页与仓库说明为准）：

| 依赖 | 是否必须 | 说明 |
|------|----------|------|
| Java 17+ | 必须 | 官方页明确要求 |
| [Vault](#/plugin/vault) + 权限插件 | 必须 | 官方安装说明要求 Vault 配兼容的权限系统（如 [LuckPerms](#/plugin/luckperms)），前缀/后缀靠它取 |
| [ProtocolLib](#/plugin/protocollib) | 必须 | 官方安装说明列为依赖，版本要与你的 MC 版本匹配 |
| [PlaceholderAPI](#/plugin/placeholderapi) | 必须 | 官方安装说明列为依赖；Player、Vault 等扩展按需安装 |
| BungeeCord 代理端 | 跨服时必须 | 跨服频道/私聊需要在代理端也装 VentureChat 并开启对应开关 |

安装步骤：

1. 先装好 Vault、权限插件、ProtocolLib、PlaceholderAPI，重启确认全部正常启用。
2. 把 VentureChat 放进 `plugins/`，重启生成配置（不要用 reload 热加载首装）。
3. 先只保留默认频道进游戏测试：普通聊天、私聊、切换频道是否正常，前缀是否显示。
4. 再逐个加管理/交易/本地频道，每加一个就用不同权限组的小号验证「看得见/看不见、发得出/发不出」。
5. 群组服最后再开跨服：子服与代理端版本保持一致，按官方说明开启 BungeeCord messaging 后逐服测试。

> VentureChat 本体免费。只从 SpigotMC 官方页或 GitHub 下载，不要用第三方站点转发的构建——聊天插件能监听全部聊天内容，来路不明的 jar 风险尤其高。

### 3. 核心配置

主配置在 `plugins/VentureChat/config.yml`（以你版本实际生成的为准），新手先只动这几类：

| 配置块 | 管什么 | 新手建议 |
|--------|--------|----------|
| `channels` | 每频道的颜色、聊天颜色、权限、距离、冷却、别名、autojoin/default、是否跨服 | 先设计频道表再写配置：全球/本地/交易/管理四档足够起步 |
| `jsonformatting` | 按权限组的悬停/点击格式，`Default` 组为必填不可删改名 | 先只改 Default 的悬停文案，跑通再给管理组做专属档 |
| 私聊格式（tell/reply format） | `/msg` 双向与 spy 格式，支持 sender_/receiver_ 前缀的占位符 | 改完用两个账号互发验证，别只看一端 |
| `filters` / `antispam` | 脏话过滤正则、刷屏判定与自动禁言时长 | 默认过滤词表是英文语境，中文服要自己补词表并防误伤 |
| `bungeecordmessaging` | 是否开启跨服消息 | 单服保持关闭；群组服子服与代理端配置要对齐 |
| `mysql` | 聊天/命令日志入 MySQL | 默认关闭；要开先建好库并填对连接信息，密码不要外泄 |

几个原则：

- **频道权限先行**：管理/捐赠频道务必设 `permissions` 节点并在 [LuckPerms](#/plugin/luckperms) 里只给对应组，配完用小号验证，参考 [权限设计](#/guide/permissions-design)。
- **距离频道要实测**：本地频道 `distance` 设多少取决于你的地图密度，设太小玩家以为没人说话，配合空频道提示一起调。
- **格式变量别乱删**：JSON 格式与私聊格式里的占位符删错会导致整段不显示，改前备份 config，改后 `/chatreload` 前先在测试服验证。
- **过滤词表本地化**：英文默认表挡不住中文脏话与广告，中文服需自建词表并定期看误伤反馈；过滤只是辅助，人工审核不能省。

### 4. 常用命令

以下为常见命令，完整清单与权限以官方页链接的命令/权限文档为准，不同版本可能增删：

| 命令 | 说明 |
|------|------|
| `/channel <频道>`（别名 `/ch`） | 切换当前发言频道 |
| `/<频道别名> [消息]` | 快速聊天：带消息直接发进该频道，不切换当前频道 |
| `/chlist` | 列出自己可用的频道 |
| `/listen <频道>` / `/leave <频道>` | 监听/离开某频道（不改变当前发言频道） |
| `/msg <玩家> <消息>` | 私聊（跨服需开启 BungeeCord 消息） |
| `/reply <消息>` | 回复最近私聊对象 |
| `/ignore <玩家>` | 忽略某玩家（是否连频道聊天一起屏蔽看配置） |
| `/mute <玩家> [频道] [分钟]` / `/unmute ...` | 按频道或全局禁言/解禁（管理） |
| `/chatinfo` | 查看自己的聊天设置 |
| `/chatreload` | 重载配置（管理，改配置后用） |

权限节点形如 `venturechat.channel.*` 一类频道权限与各频道在配置里自定的节点，管理类命令另有对应节点。不要照抄旧教程的权限表：以你版本官方文档为准，普通玩家只给频道加入/私聊/忽略，禁言与重载只给管理组。

### 5. 常见坑

**装上聊天没前缀/格式乱套**

先查三件套是否齐全且版本匹配：Vault 有没有接到权限插件、PlaceholderAPI 扩展装没装、ProtocolLib 与 MC 版本对不对。格式里用了未安装扩展的占位符会原样显示或报错，逐个排查。

**管理频道普通玩家也能看**

频道 `permissions` 没设或权限组继承给了所有人。用无权限小号实测加入、监听、快速聊天三条路径都挡住才算过关。

**跨服频道不互通**

子服与代理端都要装、版本要一致、`bungeecordmessaging` 要开，且频道本身要设为跨服。逐服发消息验证，不要只测一台子服就上线。

**新版本 MC 报错或功能异常**

3.8.0 官方只更新到 1.21.8，message remover 在 1.19+ 已知不可用；更新的 MC 版本未见官方确认。升级服务端前先在测试服验证聊天、私聊、JSON 悬停全流程，参考 [版本兼容](#/guide/version-compat)；若长期等不到更新，要提前评估迁移到其他聊天插件。

**和其他聊天插件打架**

VentureChat 接管聊天事件后，再装 EssentialsChat、[InteractiveChat](#/plugin/interactivechat) 等改格式/物品展示的插件容易双重处理：格式重复、悬停失效或消息发两遍。原则是**一个服只留一个聊天格式主控**，其余功能逐个实测兼容性，见 [聊天系统指南](#/guide/chat-system)。

**过滤误伤或漏放**

正则过滤对中文谐音、拆字、广告变体效果有限，词表太激进又会误伤正常聊天。把过滤当第一道筛子，配合禁言与人工审核，不要指望它全自动解决。

### 6. 与同类取舍

| | VentureChat | [HuskChat](#/plugin/huskchat) | [Carbon](#/plugin/carbon) |
|--|-------------|------------------------------|---------------------------|
| 定位 | 全包型频道聊天 | 轻量频道聊天 | 频道制聊天（新锐） |
| 跨服 | BungeeCord 频道/私聊 | Spigot + Velocity/Bungee 同步 | 跨服同步、Discord 转发 |
| 格式 | JSON 悬停/点击、Hex 颜色 | 相对简洁 | MiniMessage 体系 |
| 维护状态 | 更新至 1.21.8，更高版本待确认 | 作者已宣布停止维护 | 仍为 beta 测试版 |
| 适合 | Bungee 群组服、多频道运营 | 已在用且版本匹配的老服 | 愿意尝鲜、追新版本的新服 |

一句话：**Bungee 群组服且版本在 1.21 区间内，VentureChat 仍是稳妥的全包选择；追新 MC 版本或用 Velocity 的，先看 Carbon 的成熟度再决定；HuskChat 已停更，新服不建议新装。** 聊天与 Discord 互通另有 [DiscordSRV](#/plugin/discordsrv) 这条线，与频道插件组合前先想清消息流向，避免双向转发成环。

### 7. 参考来源

- 官方 SpigotMC 页（版本、Java 17+、message remover 已知问题、功能说明）：<https://www.spigotmc.org/resources/venturechat.771/>
- 官方 GitHub 仓库（依赖说明：Vault、ProtocolLib、PlaceholderAPI）：<https://github.com/Aust1n46/VentureChat>
- MineBBS：本次检索未找到 VentureChat 的 MineBBS 中文社区介绍帖，故只引用官方来源；如后续出现真实帖子再补充，不编造链接。

> 版本与兼容信息以 SpigotMC 官方页为准；第三方站点的「支持版本」列表可能与官方测试区间不一致，升级前务必实测。
