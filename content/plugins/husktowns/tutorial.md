---
id: husktowns
name: HuskTowns
description: 付费城镇领地插件：建镇、区块认领，支持跨服。
category: 领地保护
pricing: paid
version: 3.1.4（MC 1.17.1 - 1.21.7，更新较慢）
tags: [城镇, 领地, 付费插件]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

> **付费声明**：本插件为**付费插件**，需通过下方官方渠道购买后才能使用；本站只提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**。购买前请确认价格、授权范围与版本支持。

## HuskTowns 安装教程

### 用途

Towny 式城镇系统：玩家建镇、按区块认领土地、设城镇出生点，支持代理跨服，带聊天界面菜单和管理员工具，可联动 Dynmap、BlueMap、LuckPerms 等。源码 Apache-2.0 开源，但官方二进制与支持为付费模式。

### 安装

购买后把 jar 放进每个子服的 `plugins/`，要求 Java 17+、MC 1.17.1+ 的 Spigot 系服务端；跨服使用需要 MySQL 8.0+（可选 Redis）。逐台改 `plugins/HuskTowns/config.yml` 并保持一致。

### 常用命令或配置要点

- `/town create` 建镇，`/town claim` 认领当前区块。
- 先定认领上限、城镇维护费等经济参数，再开放建镇。

### 注意事项

付费插件（源码可自行编译，但官方支持只给购买者）。最新版只跟到 1.21.7 附近，新版本服务端先确认官方更新再用，不要默认兼容。

### 官方链接

- 官网：<https://william278.net/project/husktowns>
- BuiltByBit：<https://builtbybit.com/resources/husktowns-cross-server-towny-claiming.34959/>
- GitHub：<https://github.com/WiIIiam278/HuskTowns/>
