---
id: gopaint
name: goPaint
description: 给地形和建筑表面刷材质的笔刷工具，已多年未更新。
category: 建筑工具
pricing: free
version: 3.1.0（MC 1.8 - 1.17，2021 年后未更新）
tags: [笔刷, 建筑, 上色]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## goPaint 安装教程

### 用途

Arcaniax 的上色工具：用多种笔刷给地形、建筑表面替换材质，Surface Mode 只刷看得见的方块，支持遮罩和 PlotSquared。需要 FastAsyncWorldEdit。

### 安装

先装 FastAsyncWorldEdit，再把 goPaint jar 放 `plugins/` 重启。只适用于旧版本服务端。

### 常用命令或配置要点

- 手持羽毛左键开 GUI，右键使用笔刷。
- `/gp toggle` 开关，`/gp size [数值]` 改大小，`/gp undo` 撤销，`/gp reload` 重载（`gopaint.admin`）。
- 基础权限 `gopaint.use`，禁用世界绕过权限 `gopaint.world.bypass`。

### 注意事项

原版多年未更新，官方只标到 MC 1.17。市面上有维护中的 fork，选 fork 时认准其官方页面，别和原版配置混用。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/gopaint.27717/>
- GitHub：<https://github.com/Arcaniax-Development/goPaint_1.14>
