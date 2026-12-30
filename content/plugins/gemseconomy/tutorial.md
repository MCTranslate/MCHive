---
id: gemseconomy
name: GemsEconomy
description: 多货币经济插件，支持 Vault、BungeeCord 和 MySQL，已停更。
category: 经济交易
pricing: free
version: 4.9.2（MC 1.9 - 1.16，已停更）
tags: [经济, 多货币]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## GemsEconomy 安装教程

### 用途

老牌多货币经济插件：单货币或多货币都能跑，支持 Vault、BungeeCord 跨服和 MySQL，消息可全改，还有 PlaceholderAPI 扩展。2019 年底起开源。

### 安装

jar 放 `plugins/` 重启，再用 `/gcurr` 创建货币。跨服要在各子服配同一个 MySQL。

### 常用命令或配置要点

- `/gcurr` 管理货币，`/gbalance [玩家]` 查余额（权限 `gemseconomy.command.balance`）。
- 有 API，其他插件可对接它的货币。

### 注意事项

官方页已标注 DISCONTINUED（停更），最后版本 4.9.2 是 2021 年的，只标到 MC 1.16。新服不建议新装；老服还在用的，迁移货币数据前先备份。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/gemseconomy.19655/>
