---
id: playerauctions
name: PlayerAuctions
description: 玩家拍卖行：定价卖或竞拍，自动分类，支持多种货币和跨服。
category: 经济交易
pricing: free
version: 1.35.0（MC 1.7 - 26.4.1）
tags: [拍卖行, 经济, 交易]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## PlayerAuctions 安装教程

### 用途

给玩家用的拍卖行：上架物品定价出售或让别人竞拍，物品按材质、名称、 lore 自动分类。支持 Vault 等多种货币，有上架费、抽成、数量上限、黑名单和禁用世界等控制项，群组服可配合 MySQL 跨服同步。

### 安装

需要 Vault 和一个经济插件。jar 放 `plugins/` 重启；首次启动需要服务器能联网下载依赖。

### 常用命令或配置要点

- `/pa sell <价格> [货币] [数量]` 上架，权限 `pa.sell`。
- `/pa bid <价格>` 竞拍，权限 `pa.bid`。
- 上架数量上限用权限 `pa.limit.<数量>` 控制，如 `pa.limit.5`。
- `/pa editor` 可在浏览器里改配置和菜单。

### 注意事项

先定好抽成和上架上限再开放，不然拍卖行容易被垃圾物品刷满。跨服模式涉及数据库，改之前备份。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/%E2%AD%90-player-auctions-%E2%9E%A2-let-your-players-sell-items-1-7-26-4-1.83073/>
