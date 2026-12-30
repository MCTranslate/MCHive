---
id: trademe
name: TradeMe
description: 付费玩家交易插件：物品、金钱、经验等放进交易窗口当面确认交换。
category: 经济交易
pricing: paid
version: 版本未核实（官方标题标 MC 1.7.10 - 26.2）
tags: [交易, 付费插件]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

> **付费声明**：本插件为**付费插件**，需通过下方官方渠道购买后才能使用；本站只提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**。购买前请确认价格、授权范围与版本支持。

## TradeMe 安装教程

### 用途

Zrips 的付费交易插件：两个玩家开一个交易窗口，物品、金钱、经验、mcMMO/Jobs 数据、PlayerPoints、TokenManager 代币、宠物、领地等都能放进去，双方确认后才成交，防当面交易被骗。有 API 可让其他插件加自定义交易类型。

### 安装

购买后连同必需前置 CMILib 一起放 `plugins/` 重启，CMILib 版本要和 TradeMe 版本对应。

### 常用命令或配置要点

- `/trade <玩家>` 发起交易，对方用 accept/deny 回应，还有 block（拉黑请求）和 toggle（开关接收）。
- 每种交易类型有独立权限，如 `trademe.moneytrade`（金钱）、`trademe.exptrade`（经验），不想开放的类型把权限收掉即可。
- 数据库可用 SQLite 或 MySQL，配置里切换。

### 注意事项

付费插件，只从官方 SpigotMC 页购买。交易涉及经济数据，升级前备份数据库并在测试服试一轮交易。

### 官方链接

- SpigotMC 讨论帖（官方资源帖）：<https://www.spigotmc.org/threads/trademe-with-api-to-create-custom-trades-1-7-10-26-2-paid.68675/page-9>
