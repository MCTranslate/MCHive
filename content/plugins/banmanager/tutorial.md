---
id: banmanager
name: BanManager
description: 封禁/禁言/警告一套处罚系统，支持跨服共享和网页后台。
category: 玩家管理
pricing: free
version: 版本未核实（MC 1.7.2+，Bukkit/Spigot/Paper/BungeeCord/Sponge）
tags: [封禁, 禁言, 处罚, 跨服]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## BanManager 安装教程

### 用途

老牌处罚管理插件：永久/临时封禁、禁言、IP 封禁、警告、举报和申诉都有，数据可存 MySQL 在多个子服间共享，还有配套的 WebUI 网页后台查处罚记录。群组服想统一处罚时常用它。

### 安装

从官网下载对应平台的 jar：子服放 `plugins/`，代理端按官方网络安装文档部署。单服可用本地存储，跨服共享再配 MySQL/MariaDB。

### 常用命令或配置要点

- `/ban <玩家> <理由>` 永久封禁，权限 `bm.command.ban`。
- `/tempban <玩家> <时长> <理由>`，权限 `bm.command.tempban`。
- `/mute`、`/unban`、`/banip` 同理，完整命令和权限表在官方文档。
- 从原版或其他处罚插件迁移用 `/bmimport`，先看官方迁移指南。

### 注意事项

处罚权限别乱给：能封 IP 段的节点影响面很大。迁移数据前备份，迁完抽查几条历史记录对不对。

### 官方链接

- GitHub：<https://github.com/BanManagement/BanManager>
- 官方文档：<https://banmanagement.com/docs/banmanager/commands>
- SpigotMC：<https://www.spigotmc.org/resources/banmanager.21927/>
