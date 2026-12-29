---
id: featherboard
name: FeatherBoard
description: 付费动画记分板 — 用数据包发送侧边栏，支持动画效果、条件切换多块板与 PlaceholderAPI 占位符。
category: 聊天美化
pricing: paid
version: 以官方页面为准（需与 MC / Java / ProtocolLib / PlaceholderAPI 版本匹配；2026-12-11 核对）
tags: [记分板, 侧边栏, 动画, 占位符, 界面, 付费插件]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

> **付费声明**：FeatherBoard 为**付费插件**，需通过官方渠道购买后才能使用。本站仅提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**；购买前请确认价格、授权范围与版本支持。

## FeatherBoard 安装教程

### 1. 它是什么、适合谁

FeatherBoard（作者 Maximvdw / MVdW-Software）是付费侧边栏记分板插件，用数据包发送动画记分板：标题与每一行都可以做动画帧、滚动、渐变等效果，内容通过占位符实时显示玩家与服务器数据。

主要功能：

- 多块记分板：可创建任意多块板（默认板、VIP 板、活动板等），按权限、权限组、世界、时间、占位符值等条件分配给不同玩家；
- 动画系统：预设动画与效果（滚动、打字机、渐变等），每行可设独立刷新间隔；
- 占位符驱动：通过 [PlaceholderAPI](#/plugin/placeholderapi) 显示余额、在线人数、TPS、领地、职业等级等几乎任何插件的数据；
- 长行与样式：支持较长的行文本、隐藏/修改右侧红色数字等细节控制；
- 玩家可开关：玩家可以自行切换记分板显示/隐藏；
- 与其他记分板/队伍插件共存的设计取向（数据包发送，不占用原版记分板对象）。

适合谁：

- 大厅服、RPG 服、小游戏服；
- 需要按世界/权限组/活动状态切换不同侧边栏的网络服；
- 愿意花时间调 YAML 动画与占位符的团队。

不适合：只需要一块静态信息板（在线人数+余额+坐标）的小服，免费的 [SimpleScore](#/plugin/simplescore) 或 [TAB](#/plugin/tab) 自带的记分板通常够用；也不适合不愿为界面插件付费、或没人维护配置的服务器。它的代价是价格与配置复杂度。

### 2. 版本与获取

FeatherBoard 是付费（Premium）插件，在 SpigotMC 销售。本文核对时未能从官方页面直接确认当前确切版本号、售价与最高支持 MC 版本（第三方页面给出的版本口径无法核实），因此 frontmatter 的 version 写「以官方页面为准」，正文不写具体价格与版本号。购买前请在销售页确认：价格、当前版本、支持的 MC 版本与 Java 版本、所需前置版本。

- 官方销售页（SpigotMC Premium）：<https://www.spigotmc.org/resources/featherboard.2691/>
- 官方配置文档（SpigotMC Wiki）：<https://www.spigotmc.org/wiki/featherboard-configuration/>

版本匹配需要注意：它依赖数据包与占位符接口，不同 MC 版本往往对应不同插件版本线。不要把旧 MC 的 jar 放进新版本服务器，也不要默认最新版兼容旧服；按销售页的版本说明选构建，并在测试服验证后再上生产。购买前确认你的 MC 版本在官方明确支持范围内，不要指望后续补丁。

### 3. 安装与前置

FeatherBoard 需要两个前置（以你所购版本的官方说明为准）：

| 前置 | 作用 | 说明 |
|------|------|------|
| [ProtocolLib](#/plugin/protocollib) | 数据包收发 | 记分板以数据包方式发送，版本需与 MC 匹配 |
| [PlaceholderAPI](#/plugin/placeholderapi) | 占位符 | 当前版本线使用 PlaceholderAPI 占位符（如 `%player_name%`） |

历史提醒：很旧的 FeatherBoard 版本使用的是 MVdWPlaceholderAPI 与 `{变量}` 写法；较新版本已改用 PlaceholderAPI 与 `%占位符%` 写法。照网上旧教程抄配置前，先确认教程对应的插件大版本，变量写法对不上是「占位符原样显示」的最常见原因。

安装顺序：

1. 停服并备份现有记分板/Tab 相关配置。
2. 确认 MC、Java、ProtocolLib、PlaceholderAPI、FeatherBoard 五者版本互相匹配（以销售页说明为准）。
3. 把 ProtocolLib、PlaceholderAPI、FeatherBoard 的 jar 一并放入 `plugins/`。
4. 启动服务器，确认控制台无报错、`plugins/FeatherBoard/` 配置目录与默认记分板文件已生成。
5. 用普通玩家账号进服，确认默认板正常显示、占位符被替换为真实数据、无闪烁与错位。
6. 再逐项添加自定义板与条件分配，每加一块板就实测一次切换是否正确。

与 [TAB](#/plugin/tab) 等插件同装时要分工明确：Tab 列表、玩家头顶名牌、侧边栏记分板不要由两个插件同时接管同一区域；先决定侧边栏归 FeatherBoard 还是归 TAB，再关掉另一边的对应功能，避免互相覆盖与闪烁。

### 4. 核心配置

FeatherBoard 的配置分为主配置与记分板文件两层：主配置管分配方式、刷新与全局行为，每块记分板是一个独立的 YAML 文件（默认板通常为 `default`）。具体文件名与键名以你所装版本生成的文件为准。

配置时优先处理这几件事：

| 事项 | 说明 |
|------|------|
| 分配方式 | 默认按权限分配：`featherboard.group.<记分板名>`，默认板为 `featherboard.group.default`；也可按 Vault 权限组、世界、时间、占位符等条件分配 |
| 行数与内容 | 侧边栏标题 + 最多 15 行；先定信息优先级（余额/在线/位置等），不要把所有数据都塞进去 |
| 刷新间隔 | 每行可设独立间隔；变化慢的数据（余额）间隔放长，动画行才需要高频刷新，兼顾表现与开销 |
| 动画效果 | 标题与重点行可用滚动/渐变等预设效果；全板高频动画既费性能又晃眼，克制使用 |
| 占位符 | 只用已安装扩展的 PlaceholderAPI 占位符；先用 `/papi parse` 类方式验证占位符本身有值，再写进记分板 |

几个实用建议：

- **先静态后动画**：先做一块纯静态、占位符正确的板上线，再逐行加动画；出问题时能分清是数据问题还是动画问题。
- **权限分配先行**：多块板并存时，玩家最终看到哪块由分配规则决定；给 VIP 板、活动板配权限前，先想好与默认板的优先级，并用不同组账号实测。
- **颜色与长度实测**：长文本、十六进制颜色、特殊符号在不同客户端版本下表现可能不同，用主流客户端版本进服看一遍再定稿。
- **改配置先备份**：记分板 YAML 层级深、缩进敏感，改前复制一份；YAML 里混入 Tab 缩进会导致插件直接禁用，编辑器请设为空格缩进。

### 5. 常用命令

FeatherBoard 的命令为 `/featherboard`，别名 `/fb`。常用子命令如下（参数细节以官方文档与游戏内帮助为准）：

| 命令 | 说明 |
|------|------|
| `/fb help` | 查看命令列表 |
| `/fb reload` | 重载配置/记分板 |
| `/fb show <记分板>` | 显示指定记分板（可指定玩家，见官方说明） |
| `/fb on` / `/fb off` 类开关 | 玩家自行开关记分板显示（以游戏内帮助为准） |

权限方面最重要的是记分板分配权限 `featherboard.group.<记分板名>`：玩家拥有哪块板的权限，就可能被分配到哪块板；默认板权限通常默认给所有人。用 [LuckPerms](#/plugin/luckperms) 等权限插件按组授予 VIP 板、活动板权限时，注意与默认板权限的叠加结果，并实测切换。管理类子命令（reload、给他人 show 等）的权限节点以官方文档为准，只给管理员，不要下放给普通玩家。

### 6. 常见坑

- **版本不匹配**：MC、Java、ProtocolLib、PlaceholderAPI、FeatherBoard 任一对不上都可能导致插件禁用、记分板不显示或刷屏报错；按销售页版本说明整套对齐。
- **占位符原样显示**：多半是 PlaceholderAPI 扩展没装、占位符写错，或抄了旧版 `{变量}` 写法；先验证占位符本身，再查记分板文件。
- **与 TAB 等插件冲突**：两个插件同时接管侧边栏会互相覆盖、闪烁；明确分工并关掉重复功能。
- **YAML 缩进错误**：混入 Tab 或层级错位会让插件加载失败；用支持 YAML 校验的编辑器，改前备份。
- **全板高频动画**：每行都高频刷新+动画会增加数据包与客户端负担，也让信息难读；动画只给标题和重点行。
- **多块板分配混乱**：权限叠加后玩家看到的不是预期那块板；用不同权限组账号逐组实测，不要只用 OP 号测试（OP 权限全开，看不出分配问题）。
- **指望快速适配新 MC**：作者更新节奏偏慢，服务器升 MC 大版本前先确认 FeatherBoard 已明确支持，否则侧边栏可能成为升级阻塞项。

### 7. 与同类取舍

- **vs [TAB](#/plugin/tab)**：TAB 免费，处理 Tab 列表、头顶名牌与记分板，配置与中文资料较多；FeatherBoard 专注侧边栏，动画与条件切换更多，但付费且只管侧边栏。只需要 Tab 加简单记分板选 TAB；需要复杂动画与多板切换再考虑 FeatherBoard。两者也可分工共存（TAB 管列表、FeatherBoard 管侧边栏）。
- **vs [SimpleScore](#/plugin/simplescore)**：SimpleScore 免费，适合静态/简单动画信息板；FeatherBoard 的动画效果、多板条件分配、细节控制更多，代价是价格与学习成本。
- 先用免费方案定下显示内容和受众，确认确实需要更强的动画与切换能力，再付费迁移。记分板内容设计可以复用。

记分板与 Tab 的整体设计可参考本站指南 [记分板与 Tab 列表实战](#/guide/tab-scoreboard)。

### 8. 参考来源

- FeatherBoard 官方销售页（SpigotMC Premium）：<https://www.spigotmc.org/resources/featherboard.2691/>
- FeatherBoard 官方配置文档（SpigotMC Wiki）：<https://www.spigotmc.org/wiki/featherboard-configuration/>

说明：本文核对时未检索到 FeatherBoard 的 MineBBS 中文介绍/搬运帖，因此不引用 MineBBS 链接，只引用官方来源。价格与版本以官方销售页为准；本站不提供 jar 下载。
