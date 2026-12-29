---
id: farmcontrol
name: FarmControl
description: 管刷怪农场：限制规模、关掉农场里生物的 AI 和碰撞，省性能。
category: 性能优化
pricing: free
version: 1.3.0（MC 1.16 - 1.21）
tags: [农场, 实体, 性能]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## FarmControl 安装教程

### 用途

刷怪塔、村民繁殖机这类农场是很多生存服的卡顿来源。FarmControl 按配置的规则（profile）限制农场规模，并能关掉农场内生物的感知/AI、减少碰撞计算，农场照常产出，服务器少算很多东西。

### 安装

jar 放 `plugins/` 重启，需要 Java 17。装完认真看 `config.yml` 和 `profiles.yml` 两个文件，规则都在里面。

### 常用命令或配置要点

- 命令形态是 `/farmcontrol <子命令>`，权限 `farmcontrol.command.<子命令>`。
- profile 怎么写看官方 wiki 的 Profiles 页，先用默认规则跑几天，观察农场产出和 TPS 再调。

### 注意事项

规则太严会让玩家觉得农场被砍，太松又没效果。调整前和玩家说清楚，并留出观察期，不要一天改几次。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/farmcontrol.86923/>
- Hangar：<https://hangar.papermc.io/froobynooby/FarmControl>
- GitHub：<https://github.com/froobynooby/FarmControl>
