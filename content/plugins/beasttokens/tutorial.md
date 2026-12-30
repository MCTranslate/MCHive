---
id: beasttokens
name: BeastTokens
description: 付费多货币经济插件，可建多种代币货币、商店和掉落奖励，需 BeastLib。
category: 经济交易
pricing: paid
version: 4.3.18（MC 版本以官方页面为准）
tags: [代币, 多货币, 商店, 付费插件]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

> **付费声明**：本插件为**付费插件**，需通过下方官方渠道购买后才能使用；本站只提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**。购买前请确认价格、授权范围与版本支持。

## BeastTokens 安装教程

### 用途

付费的自定义货币插件：可以同时建 Tokens、Gems、碎片、活动点数等多种货币，配商店、限量库存、轮换商店，挖矿/种田/打怪掉代币，还有跨服同步（另装代理端配套）。适合想把货币做成养成线的一部分的服。

### 安装

先装必需前置 BeastLib，再把 BeastTokens 放 `plugins/` 重启。跨服同步要在 BungeeCord/Velocity 上另装 BeastTokensProxy，子服都装本体和 BeastLib。

### 常用命令或配置要点

- `/token shop` 打开主商店；各货币的商店、掉落和权限在配置里分开设置。
- 支持 MySQL 存储和 PlaceholderAPI 占位符（如 `%beasttokens_tokens%`）。
- 商店可设权限，做 VIP 专属商店。

### 注意事项

付费插件，授权通常限自己网络内使用，别转卖或分发 jar。升级前先备份配置和数据库，货币数据丢了很难补。

### 官方链接

- BuiltByBit：<https://builtbybit.com/resources/beasttokens.28772/?ref=discover>
