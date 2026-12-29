---
id: xconomy
name: XConomy
description: 基础经济插件，支持 MySQL 存储和多子服余额同步。
category: 经济交易
pricing: free
version: 2.26.3（MC 1.8 - 1.20）
tags: [经济, 跨服同步]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

## XConomy 安装教程

### 1. 用途

国产经济插件，以 Vault 为前置给商店等插件提供余额接口。特点是群组服场景：MySQL 存数据，BungeeCord/Velocity 或 Redis 同步各子服余额。

### 2. 安装

需要 Vault。从 SpigotMC 或 GitHub 官方渠道下载 jar 放入 `plugins/`，重启后改配置；跨服同步要配 MySQL 和同步通道。

本站不提供 jar 下载，请从下方官方链接获取。

### 3. 常用命令或配置要点

余额、转账、排行榜等命令和权限在官方页，本文不抄录。配置里可改货币名、初始余额、排行榜大小和交易记录等。

### 4. 注意事项

官方版 MC 上限标注到 1.20，新版本服务端先验证。市面上有同名 fork（如 XConomy_Reload），不是原作者的，下载时认准 YiC 的官方页。

### 5. 官方链接

- [SpigotMC 官方页](https://www.spigotmc.org/resources/xconomy.75669/)
- [源码 GitHub](https://github.com/YiC200333/XConomy)
