---
id: votingplugin
name: VotingPlugin
description: 处理投票奖励：玩家在投票站投票后发奖、记次数、做排行榜和投票派对。
category: 社区互动
pricing: free
version: 7.1.1（Spigot/Paper MC 1.19+，以官方 wiki 为准）
tags: [投票, 奖励]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

## VotingPlugin 安装教程

### 1. 用途

它本身不接收投票信号，而是接在 NuVotifier 等投票监听插件后面，负责奖励发放、投票次数统计、提醒和排行榜。想用投票换曝光的服务器基本都要这一层。

### 2. 安装

先装好 NuVotifier 或同类投票监听，再把 VotingPlugin jar 放入 `plugins/` 重启。群组服可配合 BungeeCord/Velocity 代理端用法，见官方 wiki。

本站不提供 jar 下载，请从下方官方链接获取。

### 3. 常用命令或配置要点

官方 wiki 列出的 `/vote` 显示投票站点和个人统计。奖励、站点、提醒都在配置文件里定义，先按 wiki 的快速开始配一个站点跑通，再加其余站点。

### 4. 注意事项

投票站填的服务名（ServiceSite）必须和投票站实际发来的名字一致，写错就收不到奖励，这是最常见的问题。发货币奖励还要有经济插件配合。

### 5. 官方链接

- [官方 wiki](https://wiki.bencodez.com/VotingPlugin)
- [SpigotMC 作者页](https://www.spigotmc.org/resources/authors/bencodez.40593/)
