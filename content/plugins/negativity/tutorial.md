---
id: negativity
name: Negativity
description: 免费版已停更、付费 V2 继续维护的反作弊，支持代理端联动。
category: 安全管理
pricing: freemium
version: 免费版 MC 1.8 - 1.20（已不支持）；付费 V2 以官方为准
tags: [反作弊, 付费插件]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

> **付费声明**：本插件有免费版，完整功能为**付费**；本站只提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**。购买前请确认价格、授权范围与版本支持。

## Negativity 安装教程

### 用途

Elikill58 的反作弊，检测移动、战斗、数据包类作弊，可装在 Spigot 子服，也能配 BungeeCord/Velocity 代理。免费版（V1）已明确不再支持，继续维护的是付费 V2，GitHub 页标注约 8 欧元。

### 安装

免费版从 SpigotMC 下载，jar 放子服 `plugins/` 重启；装代理端时子服也要装。付费 V2 按 GitHub 页的官方链接购买。

### 常用命令或配置要点

- `/negativity <玩家>` 看玩家信息，`/negativity verif <玩家>` 做检测核查。
- `/nreport`、`/nban`、`/nkick`、`/nmod` 分别是举报、封禁、踢人和管理模式。
- 默认玩家延迟超过 200ms 或服务器 TPS 低于 19 时不发警报，这两个阈值在配置里可改。

### 注意事项

免费版停留在 MC 1.20 以内，新版本服不要用免费版；要用的话买 V2 并先确认版本支持。

### 官方链接

- SpigotMC（免费版）：<https://www.spigotmc.org/resources/48399>
- GitHub：<https://github.com/Elikill58/Negativity>
