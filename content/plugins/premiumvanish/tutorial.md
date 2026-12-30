---
id: premiumvanish
name: PremiumVanish
description: 付费隐身插件：数据包级隐藏管理员，支持 BungeeCord/Velocity 跨服。
category: 玩家管理
pricing: paid
version: 2.10.3（MC 版本以官方页面为准）
tags: [隐身, 管理, 付费插件]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

> **付费声明**：本插件为**付费插件**，需通过下方官方渠道购买后才能使用；本站只提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**。购买前请确认价格、授权范围与版本支持。

## PremiumVanish 安装教程

### 用途

付费的管理员隐身插件（SuperVanish 的付费版）：通过 ProtocolLib 在数据包层面拦截，隐身玩家在游戏内、Tab、在线人数、服务器列表里都像没上线一样，还能改其他插件命令的输出来圆这个谎。支持 BungeeCord/Velocity 跨服隐身。

### 安装

购买后 jar 放子服 `plugins/` 重启；ProtocolLib 是可选前置但官方推荐装（用最新开发版）。跨服要在代理端也放同一个 jar，并配 MySQL 数据库同步状态。

### 常用命令或配置要点

- 配置文件很大，隐身时能否破坏/放置方块、打实体、聊天、看坐标、动背包都可逐项设。
- 有 PlaceholderAPI 占位符如 `%premiumvanish_isvanished%`。
- 不能和 SuperVanish 同时装，它是替代关系。

### 注意事项

付费插件，只从官方 SpigotMC 页购买。隐身效果取决于其他插件是否配合，上线前用普通玩家账号实测 Tab、人数、命令输出有没有露馅。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/premiumvanish-stay-hidden-bungee-support.14404>
