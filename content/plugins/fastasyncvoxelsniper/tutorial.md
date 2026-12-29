---
id: fastasyncvoxelsniper
name: FastAsyncVoxelSniper
description: VoxelSniper 的维护版，远程笔刷刷地形，配合 FAWE 异步执行不卡服。
category: 建筑工具
pricing: free
version: 3.2.5（Paper 1.21.1+，需 FastAsyncWorldEdit）
tags: [地形, 笔刷, 建筑, FAWE]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## FastAsyncVoxelSniper 安装教程

### 用途

给建筑和地形师用的远程笔刷工具：站在远处就能刷山、平地、改地形。原版 VoxelSniper 已停更，这个是 IntellectualSites 维护的 fork，操作异步执行，还能把操作限制在区域内。

### 安装

要求 Paper 1.21.1 或更新，且必须先装 FastAsyncWorldEdit。把 jar 放进 `plugins/` 重启，配置在 `plugins/FastAsyncVoxelSniper/config.yml`。

### 常用命令或配置要点

笔刷种类和参数很多，本文不逐条抄。先看官方 wiki 的笔刷说明，再在测试世界练手；权限按官方文档逐项给，不要直接给建筑组全权限。

### 注意事项

笔刷一刷就是一大片，误操作恢复成本高。正式服上给之前，先确认回滚手段（备份或 CoreProtect 类记录）能用。

### 官方链接

- GitHub：<https://github.com/IntellectualSites/fastasyncvoxelsniper>
- 官方下载页：<https://intellectualsites.github.io/download/favs.html>
