---
id: oneblock
name: OneBlock
description: BentoBox 的 OneBlock 玩法（官方名 AOneBlock），站在一个方块上挖出整个岛。
category: 世界管理
pricing: free
version: 以官方页面为准（BentoBox 附属，版本需与 BentoBox 对齐）
tags: [空岛, OneBlock, BentoBox]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## OneBlock 安装教程

### 用途

BentoBox 的游戏模式附属，官方名 AOneBlock：玩家出生在一块浮空方块上，挖掉后不断刷新新方块，按阶段推进解锁不同地貌、箱子和挑战，带团队和岛屿保护。

### 安装

先装 BentoBox 并启动一次，再把 AOneBlock jar 放进 `plugins/BentoBox/addons/`（不是 `plugins/`）重启。也可以用官方打包好的 zip，里面含 BentoBox 和附属。

### 常用命令或配置要点

- 玩家命令 `/ob`，管理员命令 `/oba`。
- 阶段内容、掉落和挑战在附属的配置文件里改，改之前备份 BentoBox 数据。

### 注意事项

它是附属不是独立插件，放错文件夹不会加载。升级时 BentoBox 和附属版本要一起对齐，旧世界数据先备份。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/aoneblock.96861/>
- GitHub：<https://github.com/BentoBoxWorld/AOneBlock>
