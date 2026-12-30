---
id: superbvote
name: SuperbVote
description: 投票奖励监听插件，配合 Votifier/NuVotifier 发放投票奖励，已多年未更新。
category: 社区互动
pricing: free
version: 0.5.5（MC 1.13+，官方称 1.16 可用；已过时）
tags: [投票, 奖励]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## SuperbVote 安装教程

### 用途

Votifier 的监听插件：玩家在服务器列表站投了票，SuperbVote 按配置里的匹配规则执行奖励命令（给钱、给物品、升组等），投票数据存 JSON 或 MySQL。本身不收投票，必须配合 Votifier 或 NuVotifier。

### 安装

先装 Votifier/NuVotifier 并配好投票站回调，再把 SuperbVote 放 `plugins/` 重启，按 wiki 改配置里的奖励规则。

### 常用命令或配置要点

- 奖励规则用 matcher 条件匹配（如按权限、按投票站），细节见 GitHub wiki 的 Configuration 页。
- 存储在配置里选 json 或 mysql。

### 注意事项

最后版本 0.5.5 是 2020 年前后的，官方只确认到 MC 1.16。新版本服务端先测试，不行就换 VotingPlugin 这类还在维护的。投票回调需要服务器有可直连的公网端口，NAT/面板服先确认端口能通。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/superbvote.11626/>
