---
id: worldguardextraflags
name: WorldGuardExtraFlagsPlus
description: 给 WorldGuard 区域加 45+ 个额外 flag：进出传送、执行命令、限速、禁物品等。
category: 领地保护
pricing: free
version: 4.4.7（MC 1.21 - 26.4+，需 WorldGuard 7.0.15+）
tags: [WorldGuard, 区域, flag]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## WorldGuardExtraFlagsPlus 安装教程

### 用途

WorldGuard 自带 flag 不够用时装它。原版 WorldGuardExtraFlags 的维护续作是这个 Plus 版，新增进出区域传送、进出执行命令、行走/飞行速度、保留背包、禁用末影珍珠/图腾等物品一类 flag，支持 Folia。

### 安装

先装 WorldGuard，再装本插件，jar 放 `plugins/` 重启。如果之前装过原版 WorldGuardExtraFlags，必须先删掉旧 jar，两个不能共存。

### 常用命令或配置要点

- flag 还是用 WorldGuard 的区域 flag 命令设置，如给区域加 `teleport-on-entry`、`command-on-entry`、`walk-speed`。
- 完整 flag 列表和取值看官方页的 Flag Usage Guide。
- 官方明确警告：不要用进出区域执行命令的方式给玩家发权限。

### 注意事项

flag 写错不会报错，只会不生效。每个新 flag 先在测试区域验证，再用到主城和活动区。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/worldguard-extraflags-plus.129946/>
- GitHub：<https://github.com/tinsware/WorldGuardExtraFlagsPlus>
