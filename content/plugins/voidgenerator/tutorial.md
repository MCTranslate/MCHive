---
id: voidgenerator
name: VoidGenerator
description: 虚空世界生成器：生成全是虚空、只有一块基岩的世界，已停更多年。
category: 世界管理
pricing: free
version: 版本未核实（CurseForge 页 2011 年更新，已停更）
tags: [虚空世界, 生成器]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## VoidGenerator 安装教程

### 用途

最简单的虚空生成器：整个世界什么都不生成，只在出生点留一块基岩让你站着往外搭。适合大厅、建筑展示、把玩家圈在固定区域的玩法。

### 安装

jar 放 `plugins/` 重启。配合 Multiverse 建世界：`/mv create world NORMAL -g VoidGenerator`；做主世界则在 `bukkit.yml` 里给该世界指定 `generator: VoidGenerator`。

### 常用命令或配置要点

- 没有自己的命令，靠多世界插件或 bukkit.yml 指定生成器名 `VoidGenerator`。
- 建好后记得设出生点并在脚下先搭好平台，玩家掉进虚空会死。

### 注意事项

原版 2011 年后就没更新过，新版本服务端不保证能跑；同名和近名插件很多（VoidGen、Void Generator 等），下载时认准你选的那一个并先在测试服验证生成结果。

### 官方链接

- CurseForge：<https://www.curseforge.com/minecraft/bukkit-plugins/voidgenerator>
