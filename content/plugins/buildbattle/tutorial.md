---
id: buildbattle
name: Build Battle
description: 建筑比赛小游戏：限时按主题建造，互相打分，含组队和你画我猜模式。
category: 功能插件
pricing: free
version: 以官方页面为准（SpigotMC 标注 MC 1.8.8 - 26.4）
tags: [小游戏, 建筑, 比赛]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## Build Battle 安装教程

### 用途

Plugily Projects 的建筑比赛插件：玩家在各自地块上按主题限时建造，结束后轮流参观打分。支持单人、组队和 Guess The Build（你画我猜）模式，多竞技场、BungeeCord、MySQL/YAML 存储和投票界面。

### 安装

从 SpigotMC 官方页下载 jar 放进 `plugins/`，重启后用游戏内设置菜单建竞技场和地块。建议把服务端出生保护关掉。

### 常用命令或配置要点

- `/buildbattle join <竞技场ID> solo` 加入单人模式，`team` 是组队，`gtb` 是你画我猜。
- `/buildbattleadmin setup create <竞技场名>` 创建竞技场，再按菜单设地块。
- 主题、时长、存储方式在配置文件里改。

### 注意事项

同名插件不少，认准 Plugily Projects 的页面（资源 44703）。地块清理会动方块，竞技场别建在重要建筑旁边。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/build-battle-guessthebuild-1-8-8-26-4.44703/>
- GitHub：<https://github.com/Plugily-Projects/BuildBattle>
