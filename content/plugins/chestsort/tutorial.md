---
id: chestsort
name: ChestSort
description: 一键整理箱子、潜影盒和玩家背包，适合仓库和生存服。
category: 基础工具
pricing: free
version: 14.2.0（SpigotMC 页面测试至 MC 1.21，更高版本未核实）
tags: [整理, 箱子, 背包]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

## ChestSort 安装教程

### 1. 用途

打开箱子后按设定方式触发整理，物品会合并堆叠并按类型排好；也能整理自己的背包。注意 Modrinth 上有同名但不同作者的插件，本文说的是 mfnalex 的 ChestSort (+ API)。

### 2. 安装

从 SpigotMC 官方页下载 jar 放入 `plugins/`，重启。无必需前置。

本站不提供 jar 下载，请从下方官方链接获取。

### 3. 常用命令或配置要点

官方页列出的命令：`/sort`（或 `/chestsort`）开关箱子自动整理，`/invsort` 整理自己背包。也可以用双击、Shift 点击等快捷方式触发，具体开关在配置文件里改。

### 4. 注意事项

整理只作用于玩家有权打开的容器。装了 GUI 类插件时先在测试服试一下，避免把菜单物品也排了。

### 5. 官方链接

- [SpigotMC 官方页](https://www.spigotmc.org/resources/chestsort-api.59773/)
- [源码 GitHub](https://github.com/JEFF-Media-GbR/Spigot-ChestSort)
