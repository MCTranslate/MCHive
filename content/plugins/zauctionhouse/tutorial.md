---
id: zauctionhouse
name: zAuctionHouse
description: 拍卖行插件，有免费试用版，完整版付费；支持 MySQL 和多经济插件。
category: 经济交易
pricing: freemium
version: 4.0.1.7（MC 1.20 - 1.21+，以官方页面为准）
tags: [拍卖行, 交易, 付费插件]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

> **付费声明**：本插件为**免费版 + 付费版**（freemium），付费部分需通过下方官方渠道购买；本站只提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**。购买前请确认价格、授权范围与版本支持。

## zAuctionHouse 安装教程

### 用途

GroupeZ 的拍卖行插件，用的人很多：分类浏览、过期物品找回、排序、潜影盒预览，支持 Vault、PlayerPoints、TokenManager 等多种经济，存储可切 MySQL。Modrinth 上有免费试用版，完整版在 SpigotMC/GroupeZ/BuiltByBit 付费销售，支持服务包含在付费版里。

### 安装

先装前置 zMenu、PlaceholderAPI、Vault，再把 zAuctionHouse 放 `plugins/` 启动，改 `plugins/zAuctionHouse/` 里的配置，正式服建议把存储从 JSON 切到 MySQL 后重启。跨服同步需要 Redis 和官方付费附属。

### 常用命令或配置要点

- 菜单界面通过 zMenu 配置，分类、过期、已购、排序按钮都在菜单文件里。
- 命令与权限见官方文档站。

### 注意事项

先用免费试用版确认和你的经济插件、菜单配置合得来，再决定买不买完整版；跨服同步的附属是另外收费的。

### 官方链接

- 官方文档：<https://docs.groupez.dev/zauctionhouse/installation>
