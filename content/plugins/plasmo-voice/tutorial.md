---
id: plasmo-voice
name: Plasmo Voice
description: 带距离衰减与立体声定位的近距离语音聊天。服务端装插件，玩家端装客户端模组，支持 Paper、Folia、Fabric 与 NeoForge。
category: 社区互动
pricing: free
version: 2.1.17 稳定版 / 2.2.0-beta.3（2026-12-11 核对）
tags: [语音, 社交, UDP, 客户端模组, Paper, Folia]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

## Plasmo Voice 安装教程

Plasmo Voice 为服务器加入近距离语音：玩家离得越远声音越小，并带方向定位。服务端装插件或模组，玩家端还必须安装 Fabric 或 NeoForge 客户端模组；没装模组的玩家不能参与语音。

> 本文于 2026-12-11 核对。Modrinth 上稳定版为 2.1.17；Paper/Folia 的 2.2.0-beta.3 已支持 MC 1.21.x、26.1.x、26.2 与 26.3，但仍是 beta。生产服优先选与服务端版本匹配的稳定版，追新版本前先在测试服验证。

### 1. 下载与平台选择

官方入口：

- [官方安装文档](https://plasmovoice.com/docs/server/installing/)
- [官方命令与权限](https://plasmovoice.com/docs/server/commands/)
- [Modrinth 稳定版 2.1.17](https://modrinth.com/plugin/plasmo-voice/version/spigot-2.1.17)

选择文件时注意：

| 服务端 | 服务端文件位置 | 玩家端 |
|--------|----------------|--------|
| Paper / Folia | `plugins/` | Fabric 或 NeoForge 模组 |
| Fabric / NeoForge | `mods/` | Fabric 或 NeoForge 模组 |
| Velocity / BungeeCord 群组 | 可装代理端插件，或每个子服分别装 | Fabric 或 NeoForge 模组 |

2.2.x 的 Paper 版不再支持 Spigot，要求 Paper/Folia 1.21+。旧版 Spigot 服不要直接换 beta jar，应继续使用与服务端匹配的旧稳定版或先升级服务端。

Plasmo Voice 本身不需要 Vault 等经济前置。LuckPerms、PlaceholderAPI、隐身插件等属于可选联动；群组语音、广播、幽匿感应等功能由官方 add-on 提供，不是主插件默认全部内置。

### 2. 安装步骤

1. 从 Modrinth 或 CurseForge 下载与服务端平台、MC 版本匹配的文件。
2. Paper/Folia 把 jar 放进 `plugins/`；Fabric/NeoForge 服务端放进 `mods/`。
3. 重启服务器，确认控制台没有 Plasmo Voice 加载错误。
4. 玩家安装对应加载器的客户端模组后进服，按 `V` 打开语音菜单。
5. 在菜单中选择麦克风，测试按键说话或语音激活，并让另一名玩家确认距离衰减与方向感。

客户端模组版本不必与服务端逐位相同，但应保持在官方声明的协议兼容范围内。跨大版本升级时，公告中写清服务端版本、客户端下载平台与最低版本，避免玩家拿旧模组反复试错。

### 3. UDP 端口是关键

语音走 UDP，Minecraft 本体走 TCP，两者是不同协议。默认配置中：

```toml
[host]
ip = "0.0.0.0"
port = 0
```

`port = 0` 表示语音使用与 Minecraft 服务器相同的端口号，但协议为 UDP。例如游戏是 `25565/TCP`，语音就是 `25565/UDP`。云服务器安全组、系统防火墙和路由器映射都必须单独放行 UDP。

Paper 配置文件为 `plugins/PlasmoVoice/config.toml`；Fabric/NeoForge 服务端为 `config/plasmovoice/server/config.toml`。若默认 UDP 端口已被 Geyser、查询端口或其他服务占用，把 `[host]` 下的 `port` 改成一个已放行的 UDP 端口后重启。

使用 TCPShield、NeoProtect 等 DDoS 防护或代理时，默认直连方式可能失效，应按官方文档做代理配置。Velocity/BungeeCord 群组可把插件装在代理端，只开放一个公共 UDP 端口，并让支持的 add-on 跨服工作；代理端生成的 `forwarding-secret` 需要按官方说明同步到各子服，不能公开分享。

### 4. 常用命令与权限

| 命令 | 说明 | 权限 |
|------|------|------|
| `/vlist` | 查看已安装语音模组的玩家 | `pv.list` |
| `/vreconnect` | 让客户端重新连接语音 | `pv.reconnect` |
| `/vmute <player> [duration] [reason]` | 服务端禁言玩家语音 | `pv.mute` |
| `/vunmute <player>` | 解除语音禁言 | `pv.unmute` |
| `/vreload` | 重载插件 | `pv.reload` |

近距离说话权限为 `pv.activation.proximity`。把 `pv.activation.*` 设为 false 可以阻止玩家说话，适合活动控场或处罚；修改权限后要用普通玩家账号实测。

### 5. 汉化与语言机制

客户端界面跟随 Minecraft 客户端语言，官方模组资源中已有简体中文与繁体中文翻译；玩家把游戏语言设为简体中文即可，不需要服主另外发语言文件。

服务端与 add-on 的文本采用 TOML 语言资源，官方 API 文档说明语言文件按 Minecraft locale 命名，并区分 `[server]` 与 `[client]` 区块。这属于 add-on 开发与资源注册机制，不是随便往插件目录丢一个 `zh_cn.yml` 就能汉化。没有对应 add-on 语言资源时，不要编造文件名；先确认该 add-on 是否提供中文，或按其官方文档修改生成配置中的文本。

### 6. 故障排查

| 现象 | 优先检查 |
|------|----------|
| 按 V 显示未安装 | 玩家没装客户端模组，或服务端插件未成功加载 |
| 一直连接中 / 无法连接 | UDP 端口、安全组、路由器映射、代理是否转发 UDP |
| `Address already in use` | UDP 端口被占用，修改 `[host].port` |
| `Cannot assign requested address` | `[host].ip` 绑定地址不可用，恢复 `0.0.0.0` 后再排查 |
| 能进菜单但没声音 | 麦克风选择、系统权限、按键说话绑定、玩家是否被 `/vmute` |
| 群组服只有一个子服能用 | 代理模式、`forwarding-secret` 与各子服配置是否一致 |

语音没有文字日志。开放前应在服务器规则中写明语音行为规范、举报方式与禁言规则，并确认管理员会用 `/vmute`，不要等骚扰发生后才临时找命令。
