---
id: advancedban
name: AdvancedBan
description: 警告、禁言、封禁、踢人一体的处罚插件，单服和 BungeeCord 都能装。
category: 玩家管理
pricing: free
version: 2.3.0（MC 1.7 - 1.21，原版更新较慢）
tags: [封禁, 警告, 处罚]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## AdvancedBan 安装教程

### 用途

一套处罚系统：警告、临时警告、禁言、临时禁言、封禁、临时封禁、IP 封禁、踢人都有，还能按理由模板自动递增处罚时长。支持 MySQL 和本地存储，同一个 jar 可装子服也可装 BungeeCord。

### 安装

jar 放子服或 BungeeCord 的 `plugins/`，重启后用 `/advancedban` 确认加载成功，再改配置。

### 常用命令或配置要点

- `/ban`、`/mute`、`/warn`、`/kick`、`/tempban` 等，支持 `-s` 静默处罚和 `@模板` 理由。
- 权限格式大致是 `ab.<处罚>.<类型>`，如 `ab.kick.use`。
- 配置里 `UseMySQL` 决定是否用 MySQL，消息文件可整体翻译。

### 注意事项

原版更新慢，新版本服务端先测试。市面上有它的 fork，下载时认准官方 SpigotMC 页和 GitHub，别混装。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/advancedban.8695/>
- GitHub：<https://github.com/DevLeoko/AdvancedBan>
