---
id: dropper
name: Dropper
description: 高空坠落小游戏：从高处跳下躲开障碍，落进底部水里过关。
category: 功能插件
pricing: free
version: 以官方页面为准（标注 MC 1.13 - 26.2）
tags: [小游戏, 坠落, 跑酷]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## Dropper 安装教程

### 用途

这里介绍的是 DropperReloaded：玩家从高处往下跳，躲开沿途障碍落进底部，逐关推进。支持地图投票、玩家数据统计、自动匹配，装了 Citizens 还能用 NPC 加入游戏。

### 安装

从 SpigotMC 下载 jar 放进 `plugins/` 重启。默认至少需要 2 张简单、2 张中等、1 张困难地图才能开局。

### 常用命令或配置要点

- `/dropper play` 加入游戏，`/dropper leave` 离开，`/dropper stats` 看数据（别名 `/drop`）。
- 管理命令 `/dropperadmin`（别名 `/dropadm`）：`map create [名字]` 建地图，`map setdifficulty` 设难度，`map addspawn` 加出生点，`map enable` 启用地图。
- 等待大厅人数用 `waitlobby setmaxplayer`、`waitlobby setminplayer` 设置。

### 注意事项

关卡之间靠下界传送门衔接，建图时别漏。所有玩家在同一个世界游玩、互相不可见，别把竞技场建在主城世界里。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/dropperreloaded.123547/>
