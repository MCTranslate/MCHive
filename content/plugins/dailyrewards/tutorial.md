---
id: dailyrewards
name: DailyRewards
description: 每日签到奖励插件：7/14 天周期、连续签到、奖励池和倍率。
category: 社区互动
pricing: free
version: 2.12.0（MC 1.19.4 - 26.3）
tags: [签到, 每日奖励]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## DailyRewards 安装教程

### 用途

每日登录奖励：7 天或 14 天一轮的奖励日历，支持按冷却时间或按自然日重置，连续签到 streak、权重奖励池、按权限的奖励倍率，GUI 或命令领取。不需要经济插件或数据库，奖励靠执行控制台命令发放，所以能接任何插件的命令。

### 安装

jar 放 `plugins/` 重启，改 `plugins/DailyRewards/config.yml` 里的奖励，再 `/rewards reload` 生效。Java 17+，PlaceholderAPI 可选。

### 常用命令或配置要点

- `/rewards reload` 重载配置，`/rewards verify` 检查配置。
- `settings.cycle-length` 选 7 或 14 天周期；`timing.claim-mode` 选 COOLDOWN（冷却小时数）或 CALENDAR_DAY（自然日）。
- 升级时别删 `config.yml`、`messages.yml`、`data.yml`，先备份整个插件文件夹。

### 注意事项

同名插件很多，下载认准官方 SpigotMC 页，别和别的 DailyRewards 混。奖励命令是控制台执行，写命令时注意占位符和权限。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/daily-rewards-streaks-bonus-claims-multipliers-reward-pools-1-19-4-26-3.131324/>
