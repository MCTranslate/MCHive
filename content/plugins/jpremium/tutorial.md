---
id: jpremium
name: JPremium
description: 曾经的付费代理端登录插件，Spigot 页已 inactive，不再新售。
category: 安全管理
pricing: paid
version: 版本未核实（Spigot 页已 inactive，旧版称 MC 1.8 - 1.19）
tags: [登录, 付费插件, 停更]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

> **付费声明**：本插件为**付费插件**，原为付费插件，现已停售；本站只提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**。购买前请确认价格、授权范围与版本支持。

## JPremium 安装教程

### 用途

Jakubson 的代理端登录插件：正版玩家自动登录，离线玩家走注册/登录，未登录玩家被送到 limbo 登录服，带会话、密码找回和防机器人。SpigotMC 页面已转为 inactive，不再接受新购买。

### 安装

老买家按官方 wiki 装：代理端（BungeeCord/Velocity）加至少一个 limbo 子服，配数据库（SQLite/MySQL/MariaDB），需要 Java 17+。新服不要再选它。

### 常用命令或配置要点

- 玩家用 `/register`、`/login`，也可用 `/premium`、`/cracked` 切换账号类型（视 UUID 模式）。
- UUID 模式（real/offline 等）影响玩家数据，装之前想清楚，中途改会丢数据对应关系。

### 注意事项

已停售停更，登录系统是服务器命门，不要把新服建在没人维护的登录插件上；网上流传的 jar 本站不提供也不链接。

### 官方链接

- 官方 SpigotMC 页面已 inactive、原 GitHub Wiki 已下线，本站不链接第三方转载。
