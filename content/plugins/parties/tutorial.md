---
id: parties
name: Parties
description: 组队/公会管理：队伍聊天、经验、等级、标签，支持跨服同步。
category: 社区互动
pricing: free
version: 3.2.18（MC 1.8 - 26.1）
tags: [组队, 公会, 队伍聊天, 跨服]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## Parties 安装教程

### 用途

功能很全的组队插件：创建队伍或公会，有队伍聊天、经验和等级系统、自定义角色权限、标签和颜色，还能跟随队长换世界/换服。支持 Bukkit/Spigot、BungeeCord、Velocity，数据可存 YAML 或多种数据库，群组服可跨服同步。

### 安装

jar 放 `plugins/` 重启，需要 Java 11+。要支持离线玩家数据需另装 LastLoginAPI。首次启动会联网下载所需库，服务器要能出网。

### 常用命令或配置要点

- 主命令 `/party` 和 `/p`，可在 config.yml 里改。
- 功能模块化，不用的在配置里关掉。
- 权限列表和安装步骤看官方文档站。

### 注意事项

功能多意味着配置面大，先只开队伍聊天和组队，其余按需逐个打开。跨服同步涉及数据库，改之前备份队伍数据。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/parties-an-advanced-parties-manager.3709/>
- 官网：<https://alessiodp.com/parties>
- GitHub：<https://github.com/AlessioDP/Parties>
