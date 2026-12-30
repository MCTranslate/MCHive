---
id: movecraft
name: Movecraft
description: 方块载具插件：用方块造船和飞艇，整艘开动、转向和战斗。
category: 功能插件
pricing: free
version: 8.0.0 beta 6（Paper，MC 1.21.4 / 1.20.6）
tags: [载具, 船, 飞艇]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## Movecraft 安装教程

### 用途

玩家用普通方块造船、飞艇、潜艇等载具，整艘能开动、转向，还能装炮互打。载具类型（方块比例、速度、燃料等）在配置里定义，无硬依赖。

### 安装

从 GitHub Releases 或 Hangar 下载 jar 放进 `plugins/` 重启。注意 8.0 beta 4 起只支持 Paper，不再支持 Spigot；官方也提醒第一次启动可能加载不完整，重启一次再看。

### 常用命令或配置要点

载具类型文件决定每种载具的方块要求和性能，先按官方 wiki 的快速上手造一艘小船验证。权限格式为 `movecraft.<载具类型>`。

### 注意事项

这是 beta 版本，升级 MC 时注意数据包格式变化（1.21 起官方要求删掉旧数据包让插件重新生成）。大载具移动对性能压力明显，先限制尺寸。

### 官方链接

- GitHub：<https://github.com/APDevTeam/Movecraft/releases>
- SpigotMC：<https://www.spigotmc.org/resources/movecraft.31321/>
