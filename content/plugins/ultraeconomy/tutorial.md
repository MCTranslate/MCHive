---
id: ultraeconomy
name: UltraEconomy
description: 付费经济插件（TechsCode 的 Ultra Economy）：多货币、银行、玩家交易，GUI 配置。
category: 经济交易
pricing: paid
version: 2.10.9（MC 版本以官方页面为准）
tags: [经济, 多货币, 银行, 付费插件]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

> **付费声明**：本插件为**付费插件**，需通过下方官方渠道购买后才能使用；本站只提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**。购买前请确认价格、授权范围与版本支持。

## UltraEconomy 安装教程

### 用途

TechsCode 的付费经济插件（商店页名 Ultra Economy）：一个插件里建多种货币、银行系统、玩家间交易，配置主要靠游戏内 GUI，不用手改一堆 yml。货币会注册进 Vault，其他商店/任务插件能直接扣款。

### 安装

购买后把 jar 放 `plugins/` 重启，按官方 wiki 用 GUI 建第一种货币，并确认 Vault 里注册的是你想要的主货币。跨服同步按官方说明配 MySQL。

### 常用命令或配置要点

- `/uecon` 打开管理 GUI，货币、银行、MySQL 都在里面配。
- `/balance [玩家]` 查余额，`/pay` 转账，`/trade <玩家>` 发起交易。
- 每种货币可单独设名称、符号、起始余额和上限。

### 注意事项

注意同名混淆：SpigotMC/Hangar 上还有一个 2026 年新出的免费同名 UltraEconomy（作者不同），和这个付费版不是同一个插件，下载和教程别混。TechsCode 插件更新节奏近年不稳定，买之前确认对你服务端版本的支持。

### 官方链接

- Voxel Shop（官方商店页）：<https://voxel.shop/product/1206/ultra-economy/updates>
