---
id: nuvotifier
name: NuVotifier
description: 接收投票站发来的投票信号，是投票奖励系统的监听层。
category: 社区互动
pricing: free
version: 以官方页面为准（具体版本号与 MC 区间未核实）
tags: [投票, Votifier]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

## NuVotifier 安装教程

### 1. 用途

投票站在玩家投票后向服务器发一个通知，NuVotifier 负责接收并转给 VotingPlugin 这类奖励插件。它不发奖励，只管收信号，是老 Votifier 的维护后继。

### 2. 安装

从 SpigotMC 官方页下载 jar 放入 `plugins/`，重启后生成配置。需要一个能对外开放的监听端口，在面板或防火墙里放行配置里写的端口。

本站不提供 jar 下载，请从下方官方链接获取。

### 3. 常用命令或配置要点

配置要点是监听地址、端口和 token：把 token 填到投票站后台，两边对上才能收到投票。代理服（BungeeCord/Velocity）场景下装在代理端转发，细节看官方说明。

### 4. 注意事项

token 不要公开，泄露了别人能伪造投票。只装 NuVotifier 不会有任何奖励效果，必须再配奖励插件。

### 5. 官方链接

- [SpigotMC 官方页](https://www.spigotmc.org/resources/nuvotifier.13449/)
