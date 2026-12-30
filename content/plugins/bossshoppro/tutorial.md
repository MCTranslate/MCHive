---
id: bossshoppro
name: BossShopPro
description: 付费 GUI 商店/菜单插件：用箱子界面做商店、礼包、传送菜单，原作者已停更。
category: 菜单界面
pricing: paid
version: v2.0.9（MC 1.16+，2020 年更新，已停更）
tags: [GUI商店, 菜单, 付费插件]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

> **付费声明**：本插件为**付费插件**，需通过下方官方渠道购买后才能使用；本站只提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**。购买前请确认价格、授权范围与版本支持。

## BossShopPro 安装教程

### 用途

付费的箱子 GUI 商店/菜单插件：每个商店是一个箱子界面，物品的外观、奖励、价格、购买条件都可配，能做商店、礼包、传送菜单、主菜单，VIP 折扣、点数/金钱/物品等多种价格类型，有大量附属插件。涉及金钱需要 Vault。

### 安装

购买后 jar 放 `plugins/` 重启，商店文件放在 `plugins/BossShopPro/shops/`，一个文件就是一个 GUI；改完用 `/bs reload` 重载。注意版本对应：1.16+ 用最新版，1.13 一带用 2.0.8，更老用 1.9.8。

### 常用命令或配置要点

- 商店文件里每格物品写 RewardType、PriceType、Price、Reward 等字段，格式见官方 wiki 的 Configuration 页。
- 免费版叫 BossShop，功能少一些，可以先试手感再决定买不买 Pro。

### 注意事项

原作者已公开说明不再积极更新和提供支持（源码公开，有 fork 和接手的维护版）。新服慎买，先确认你的 MC 版本有人维护的构建可用。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/bossshoppro-the-most-powerful-chest-gui-shop-menu-plugin.25699/>
- 官方 wiki：<https://www.spigotmc.org/wiki/bossshoppro/>
