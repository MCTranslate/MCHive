---
id: simpleclaimsystem
name: Simple Claim System
description: 免费区块领地插件：菜单管理成员与访客权限。
category: 领地保护
pricing: free
version: 以官方页面为准（MC 1.18+）
tags: [领地, 区块保护]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## Simple Claim System 安装教程

### 用途

玩家按区块认领土地保护建筑，在菜单里加成员、设访客能做什么（建造、开门、红石、爆炸、PvP 等 30 多项）。支持 Spigot、Paper、Purpur、Folia，可联动 Vault、PlaceholderAPI、Dynmap/BlueMap 等。本体免费；另有付费的 SimpleClaimSystem2 是独立插件，不要混淆。

### 安装

从 Modrinth 或 GitHub 下载 jar 放进 `plugins/` 重启，再改 `plugins/SimpleClaimSystem/config.yml`（认领上限、价格、可用世界等）。

### 常用命令或配置要点

- `/claim` 认领或管理当前区块领地，`/claims` 打开领地列表，`/unclaim` 删除领地。
- 管理员命令 `/scs`，服务器保护区用 `/protectedarea`。

### 注意事项

免费版与付费版 SimpleClaimSystem2 功能和命令不完全相同，查教程时认准版本；从其他领地插件迁移前先备份数据。

### 官方链接

- Modrinth：<https://modrinth.com/plugin/simpleclaimsystem>
- GitHub：<https://github.com/Xyness/SimpleClaimSystem>
