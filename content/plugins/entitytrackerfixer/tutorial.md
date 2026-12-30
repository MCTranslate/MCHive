---
id: entitytrackerfixer
name: EntityTrackerFixer
description: 免费实体追踪优化老插件，停留在 MC 1.16.2 时代。
category: 性能优化
pricing: free
version: 1.3.3（MC 1.14.4/1.16.2 时代，已停更）
tags: [实体, 优化, 停更]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## EntityTrackerFixer 安装教程

### 用途

周期性检查实体，只让玩家附近的实体保持追踪，远处实体取消追踪以降低 entityTick 开销，可选实验性的停 tick 功能。

### 安装

jar 放 `plugins/` 重启，按配置调追踪范围和检查周期。

### 常用命令或配置要点

- `/etf reload` 重载配置（权限 `entititrackerfixer.reload`，注意作者拼写就是这样）。
- 实验性的 disable-tick-for-untracked-entities 默认关，开之前先在测试服验证实体 AI 是否异常。

### 注意事项

原版已停更，只适合 1.16.2 及以下老服。SpigotMC 上有多个同名新插件（Entity Tracker Fixer 2 等），不是同一个，下载认准页面。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/entitytrackerfixer-fix-1-14-4-1-16-2-entitytick-lag.70902/history>
