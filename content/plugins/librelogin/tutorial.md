---
id: librelogin
name: LibreLogin
description: 代理端混合登录 — Velocity/BungeeCord 上正版玩家可自动登录、离线玩家密码注册登录，带 TOTP 二步验证、会话与 Floodgate 基岩支持。
category: 安全管理
pricing: free
version: 0.24.0（MC 1.13 - 1.21.4，Java 21+）
tags: [登录, 认证, Velocity, BungeeCord, 正版自动登录, 离线模式, 2FA]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

## LibreLogin 安装教程

### 1. 它是什么 / 适合谁

LibreLogin（前身 LibrePremium，作者 kyngs）是装在**代理端**的认证插件，核心卖点是「正版 + 离线混合」：正版玩家通过 Mojang/Microsoft 账号验证后可免密自动登录，离线玩家则在 limbo（登录等待服）里用 `/register`、`/login` 密码认证，认证通过才被送进大厅/后端服。它还带 TOTP 二步验证（Google Authenticator、Authy 等）、会话保持、用户名校验、改名数据迁移、邮箱找回（需配置邮件）与多数据库后端。

| 能力 | 说明 |
|------|------|
| 正版自动登录 | 玩家自愿开启，也可配置注册时默认开启；开启后不能再用离线客户端进服 |
| 离线密码登录 | 未认证玩家先停留在 limbo，不能进后端、不能执行大部分命令 |
| TOTP 2FA | 代理端登录插件里少见的二步验证，登录时额外输入动态码 |
| 会话系统 | 同 IP 在配置时长内重连可跳过输密码 |
| Floodgate 支持 | 基岩玩家经 [Floodgate](#/plugin/floodgate) 进入，官方称可豁免认证并支持账号链接 |
| 数据迁移 | 官方称支持从多种旧登录系统转换，含 AuthMe 系数据库（以 wiki 清单为准） |
| 多代理 | 官方称支持 RedisBungee 多代理部署（含 Velocity 版 RedisBungee） |

**适合**：Velocity/BungeeCord 群组服、同时接正版与离线玩家、想把认证收敛到代理端一处维护的服主；也适合想给管理员/高价值账号加 2FA 的服。

**不适合**：

- 纯正版单服：后端 `online-mode=true` 且无代理时，Mojang 验证已经够了，不需要再叠一层密码登录。
- 只想在单个 Paper 服上快速装个登录：LibreLogin 虽有 Paper 平台支持，但它的设计重心在代理 + limbo，单服场景 [AuthMeReReloaded](#/plugin/authmerereloaded) 的资料与经验更多。
- 追新版本服要先核实：本文核实到的最新正式版为 0.24.0（2025-01-27，标注 MC 1.13–1.21.4）。你的 MC/代理版本超出标注区间时，先去官方页确认有没有更新版本或兼容说明，**不要假设新版本协议一定能用**，见 [版本兼容](#/guide/version-compat)。

### 2. 安装与前置

官方分发（只认这几个渠道）：

- Modrinth：<https://modrinth.com/plugin/tL0SCXYq>
- GitHub（源码、Release 与 wiki）：<https://github.com/kyngs/LibreLogin/wiki>

本体免费开源（官方 Modrinth 页称「完全开源」，许可证以仓库为准），没有付费版；本站不提供 jar 下载。

前置与部署要点：

| 项目 | 要求 | 说明 |
|------|------|------|
| Java | 21 或更新 | 官方页明确标注，旧 Java 直接起不来 |
| 平台 | Velocity / BungeeCord（另有 Paper） | 按平台选对应构建，不要把代理版塞进后端服 |
| limbo 服 | 必须（代理部署） | 未认证玩家停留处；官方推荐轻量 limbo 方案，具体选型看 wiki |
| 数据库 | SQLite / MySQL 系 / PostgreSQL 等 | 以生成配置为准；多代理/长期运营建议独立数据库，见 [数据库搭建](#/guide/database-setup) |
| Floodgate | 可选 | 接基岩玩家时装在代理端，配合 [Geyser](#/plugin/geyser) 使用 |

安装步骤（代理部署，细节以官方 Installation Guide 为准）：

1. 停代理，把对应平台的 jar 放进 Velocity/BungeeCord 的 `plugins/`，启动一次生成配置（HOCON 格式的 `config.conf` 等），然后停服改配置。
2. 按 wiki 配置 limbo 与 lobby 服务器列表：未认证进 limbo，认证后按负载送往大厅。
3. 配置数据库：单代理可先用默认本地库验证流程；正式服建议切 MySQL/PostgreSQL 并做好备份，账号库丢了等于全服玩家要重新注册。
4. 按 wiki 核对代理的正版验证与转发设置（Velocity 现代转发/BungeeCord 转发、后端 `online-mode` 等）。**这一步不要凭经验乱改**：转发密钥、后端是否只接受代理连接，决定了别人能不能绕过代理直连后端冒充任意玩家，原理见 [Velocity 群组网络](#/guide/velocity-network) 与 [安全加固](#/guide/security-hardening)。
5. 用三个测试号分别验证：正版号自动登录、离线号注册/登录、错误密码与未登录时执行命令/切服是否被拦。

> 安全红线：后端服端口必须用防火墙只允许代理连接（或只监听内网/localhost），limbo 同样要保护好。登录插件再强，后端能被直连就等于没有登录。账号安全整体思路见 [账号安全](#/guide/account-security)。

### 3. 核心配置

配置面较大，新手只动这几类（键名以你版本实际生成的 `config.conf` 注释为准）：

| 位置 | 管什么 | 新手建议 |
|------|--------|----------|
| limbo / lobby 服务器段 | 未认证停留与认证后去向 | 先单 limbo + 单大厅跑通，再谈负载均衡 |
| `database` 段 | 数据库类型与连接 | 正式服独立账号、最小权限，不要用 root |
| 自动登录相关开关 | 正版玩家注册时是否默认免密 | 先让玩家自愿 `/premium` 开启，减少误开求助 |
| `auto-register` 类开关 | 是否自动注册正版名 | 开启后离线玩家将无法注册正版同名，确认这是你要的策略再开 |
| 会话时长 | 同 IP 免密重连窗口 | 太长方便但共用 IP 风险大，公共网络环境慎设 |
| 密码哈希算法 | 密码存储强度 | 用官方推荐的现代算法（如 BCrypt/Argon2 类），不要为兼容旧库降级 |
| 登录尝试限制 | 错密踢出/限流 | 务必开启，防撞库与爆破 |
| TOTP / 邮件段 | 2FA 与邮箱找回 | 先给管理员开 2FA；邮件找回要配好发信再宣传 |

几个原则：

- **正版名保护想清楚再开**：混合服最常见的纠纷是离线玩家抢注正版名、或正版玩家误开自动登录后离线端进不来。规则先写进服规，再开对应开关。
- **未认证白名单命令从严**：只放行 login/register 等认证必需命令，不要把传送、聊天、切服类命令放进未认证可用列表。
- **改配置先备份数据库**：迁移、换哈希、换 UUID 策略都可能影响存量账号，操作前完整备份并在测试服演练，见 [备份与回滚](#/guide/backup-and-rollback)。

### 4. 常用命令

| 命令 | 说明 |
|------|------|
| `/register <密码> <确认密码>` | 离线玩家注册 |
| `/login <密码>`（开了 2FA 时再加动态码） | 离线玩家登录 |
| `/premium <密码>` | 为正版账号开启自动登录 |
| `/cracked` | 关闭自己的自动登录（误开后可能需管理员处理） |
| `/changepassword <旧密码> <新密码>` | 修改密码 |
| `/2fa` | 设置 TOTP 二步验证（在 limbo 扫二维码） |
| `/librelogin user info <玩家>` | 管理员查看账号信息 |
| `/librelogin user unregister <玩家>` | 管理员注销账号（保留玩家数据） |
| `/librelogin reload configuration` | 重载配置（管理员） |

> 命令与权限节点（多为 `librepremium.*` 前缀的历史命名）随版本增删，以官方 wiki 的 Commands 页为准；`user delete`、`user premium/cracked`、`pass-change` 这类能接管账号的命令只给最高管理员，并配合 [LuckPerms](#/plugin/luckperms) 做最小授权。玩家在聊天/命令里输密码有被日志与窥屏记录的风险，提醒玩家不要用常用密码、不要在直播时登录。

### 5. 常见坑

**正版玩家还是要输密码 / 自动登录没生效**

确认玩家已用 `/premium` 开启（或配置了默认开启）、代理正版验证链路正常、账号名与正版名一致。自动登录依赖 Mojang 验证结果，代理转发或在线模式配错时先查网络层，不要先怀疑插件。

**误开自动登录，离线端进不来了**

这是官方明确警告的行为：开启后不能用离线客户端加入。让管理员用 `user cracked` 类命令关闭；服内公告里提前写清。

**玩家能绕过登录直连后端**

后端端口暴露在公网、或转发密钥泄露/未启用。立刻用防火墙限制后端只接受代理连接，轮换转发密钥，并检查是否已有冒充登录记录。这是最严重的一类事故，处理思路见 [安全加固](#/guide/security-hardening)。

**limbo 满了/认证后进不了大厅**

查 limbo 与 lobby 列表配置、后端是否在线、人数上限与负载均衡策略；官方称会周期性 ping 后端判断在线状态，后端假死时先修后端。

**2FA 二维码扫不了**

官方 wiki 提示 limbo 里玩家需要能低头看地图二维码；limbo 视角/移动受限时先调整 limbo。管理员给玩家关 2FA 前必须核实身份，关 2FA 等于降级账号安全。

**从 AuthMe 迁移后密码全错**

迁移工具对旧哈希算法的支持有限，先在副本库上演练、核对 wiki 的迁移清单，确认无误再切正式库；不要在正式库上直接试。

**基岩玩家被拦或命令用不了**

确认 [Floodgate](#/plugin/floodgate) 装在代理端且账号链接策略符合预期；官方称 Floodgate 玩家豁免认证但多数命令不可执行，这是预期行为，见 [基岩版接入](#/guide/geyser-bedrock)。

### 6. 与同类取舍

| | LibreLogin | [AuthMeReReloaded](#/plugin/authmerereloaded) + [AuthMeVelocity](#/plugin/authmevelocity) |
|--|------------|----------------------------------------|
| 认证位置 | 代理端一处 | 后端 AuthMe 为主，代理组件辅助 |
| 正版自动登录 | 内置 | 需另配自动登录类插件（以各插件文档为准） |
| 2FA | 内置 TOTP | 非其核心卖点 |
| 部署复杂度 | 要 limbo + 代理配置，一次到位 | 单服简单，群组服要多组件配合 |
| 资料生态 | 英文 wiki 为主，版本更新节奏需自查 | 中文经验帖多，老服主熟悉 |

一句话：**新建 Velocity/Bungee 混合群组服、想要正版免密 + 2FA，选 LibreLogin；单服离线或已有 AuthMe 存量账号且不想迁移，继续 AuthMe 系。** 两套认证不要同时管同一批玩家，账号库与 UUID 策略冲突会很难收拾。封禁类需求另看 [LibertyBans](#/plugin/libertybans) / [LiteBans](#/plugin/litebans)，登录插件不管封禁。

### 7. 参考来源

- 官方 Modrinth 页（功能、Java 21 要求、平台）：<https://modrinth.com/plugin/tL0SCXYq>
- 官方 GitHub wiki（安装、命令、2FA、迁移）：<https://github.com/kyngs/LibreLogin/wiki>
- MineBBS 中文社区介绍：未找到 LibreLogin 的 MineBBS 中文介绍帖（已检索 minebbs.com，未发现真实帖子），故只引用官方来源，不编造社区链接。

> 版本与支持区间变化较快，下载与升级一律以官方 Modrinth/GitHub 为准；不要从第三方站点下载所谓「汉化版/破解版」登录插件，认证插件被植入后门等于全服账号沦陷。
