---
id: axplayerwarps
name: AxPlayerWarps
description: 玩家自建传送点插件：分类、评分、收藏，可收费传送。
category: 功能插件
pricing: free
version: 1.21.0（MC 1.20.2 - 26.4.1）
tags: [传送点, 玩家商店]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## AxPlayerWarps 安装教程

### 用途

玩家自己创建公开传送点（常用于玩家商店、刷怪塔），别人从菜单里搜索、评分、收藏，传送可收费，收入进传送点银行。支持多货币和 Folia。

### 安装

从官方页面下载 jar 放进 `plugins/` 后重启。Artillex 系列最新版一般要求 Java 21、MC 1.20.2 起，旧版本区间以官方支持表为准；升级服务端前先等对应版本发布。

### 常用命令或配置要点

权限 `axplayerwarps.warps.<数量>` 控制每人可建数量。配置里定创建费用、传送收费上限和分类；数据库支持 H2、MySQL、PostgreSQL（官方说明暂不支持多服同步）。

### 注意事项

免费插件。玩家传送点可能指向危险或已拆除的位置，收费传送有确认提示，但仍建议配举报/管理员下架流程。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/axplayerwarps-the-all-in-one-solution-for-free.120321/>
