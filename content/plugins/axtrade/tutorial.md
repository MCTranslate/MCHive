---
id: axtrade
name: AxTrade
description: 玩家面对面交易插件：交易窗口、多货币、Shift 右键发起。
category: 经济交易
pricing: free
version: 1.30.0（MC 1.20.2 - 26.4.1）
tags: [交易, 经济]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## AxTrade 安装教程

### 用途

两个玩家在交易窗口里放物品和货币，双方确认后才成交，减少直接丢物品被抢、被骗的情况。支持多种货币插件，也可用 PlaceholderAPI 定义自定义货币。

### 安装

从官方页面下载 jar 放进 `plugins/` 后重启。Artillex 系列最新版一般要求 Java 21、MC 1.20.2 起，旧版本区间以官方支持表为准；升级服务端前先等对应版本发布。

### 常用命令或配置要点

玩家 Shift 右键对方发起交易，命令以官方文档为准。配置里确认允许交易的货币、距离限制和黑名单物品；数据存 H2 或 SQLite。

### 注意事项

基岩版玩家经 Geyser 接入时交易界面可能有兼容问题，官方说明在处理中，基岩玩家多的服先实测。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/axtrade-the-ultimate-trade-plugin.116826/>
- 官方文档：<https://docs.artillex-studios.com/supported-versions.html>
