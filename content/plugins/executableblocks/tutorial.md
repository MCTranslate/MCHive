---
id: executableblocks
name: ExecutableBlocks
description: 让普通方块带行为：陷阱、发生器、传送台、自定义作物，配置或编辑器里做。
category: 功能插件
pricing: freemium
version: 5.26.12.26（MC 1.14 - 26.4，免费版限 15 个方块配置）
tags: [自定义方块, 触发器, 机关]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

> **付费声明**：本插件有免费版，也有付费的 Premium/Plus 版，免费版功能受限（见正文）。付费版请通过下方官方链接购买；本站只提供文档说明，**不提供 jar 下载**。

## ExecutableBlocks 安装教程

### 用途

它不加新贴图，而是让已有方块「做事」：踩上去触发、点击触发、红石触发、定时循环等，官方称共 32 种触发器。做陷阱、刷怪发生器、传送台、自定义作物这类机关不用写代码，YAML 配置或游戏内编辑器都能做。需要免费前置库 SCore。

### 安装

先装 SCore，再装 ExecutableBlocks，jar 放 `plugins/` 重启。支持 Spigot、Paper、Folia；展示方块功能需要 MC 1.19.4+。

### 常用命令或配置要点

- `/eb editor` 打开游戏内编辑器配方块。
- 免费版限制：15 个方块配置、每块 1 个激活器、32 种触发器只开放 16 种；付费版无这些限制。先用免费版验证玩法，再决定买不买。

### 注意事项

触发器开太多、循环定时太密会吃性能。机关密集的地图先小范围测试 TPS 再铺开。

### 官方链接

- 官网：<https://splugins.net/plugins/executableblocks>
- 文档：<https://splugins.net/docs/executableblocks>
- SpigotMC（免费版）：<https://www.spigotmc.org/resources/custom-blocks-plugin-executable-blocks.93406/>
