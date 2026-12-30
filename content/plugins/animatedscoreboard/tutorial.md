---
id: animatedscoreboard
name: AnimatedScoreboard
description: 可动画、无闪烁的侧边栏计分板插件，靠 PlaceholderAPI 显示动态数值。
category: 美化
pricing: free
version: 0.3.9（MC 1.8 - 26.1）
tags: [计分板, 侧边栏]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## AnimatedScoreboard 安装教程

### 用途

给玩家显示侧边栏：标题和每一行都能轮换动画，支持 PlaceholderAPI 占位符、按权限切换不同计分板。

### 安装

jar 放 `plugins/` 重启；要用余额、在线人数这类动态数值，先装 PlaceholderAPI 并下载对应占位符包。

### 常用命令或配置要点

- `/asb toggle` 玩家开关自己的计分板，`/asb reload` 重载配置（权限 `animatedscoreboard.admin`）。
- 计分板定义在插件的 scoreboards 配置里，有展开式和紧凑列表两种写法，简单需求用列表写法即可。
- 占位符不显示时，先查 PlaceholderAPI 的占位符包有没有装。

### 注意事项

免费插件，作者称会一直免费。和其他计分板/名牌插件共存时注意侧边栏被谁接管，冲突时先只留一个测试。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/animatedscoreboard.20848/>
