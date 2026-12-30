---
id: wildstacker
name: WildStacker
description: 堆叠插件：把生物、掉落物、刷怪笼、方块合并成堆叠体减负，有免费版和付费版。
category: 性能优化
pricing: freemium
version: 版本未核实（以官方页面为准）
tags: [堆叠, 性能]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

> **付费声明**：本插件为**免费版 + 付费版**（freemium），付费部分需通过下方官方渠道购买；本站只提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**。购买前请确认价格、授权范围与版本支持。

## WildStacker 安装教程

### 用途

BG-Software 的堆叠插件：同类生物合并成一个带数量的实体，掉落物突破原版 64 上限合并，刷怪笼和方块也能堆叠（空岛服常用），减少实体数量带来的卡顿。掉落按堆叠数倍增计算，尽量不改变玩法。SpigotMC 上有免费版，官网另有付费版。

### 安装

jar 放 `plugins/` 重启，按 `config.yml` 里 entities/items/spawners/blocks 各段开关和调参数。无必需前置。

### 常用命令或配置要点

- 每类堆叠都有 merge-radius（合并半径）、custom-name（显示名）、blacklist（黑名单）等选项。
- 村民等行为复杂的生物建议加黑名单不堆叠。
- 漏斗能识别堆叠掉落物的真实数量；自定义掉落表是 JSON 文件，改之前先看官方 wiki。

### 注意事项

堆叠会改变刷怪塔、掉落和经验的实际产出，上线前在测试服跑一遍你的农场机器。先用免费版确认够用，再考虑付费版。

### 官方链接

- GitHub：<https://github.com/BG-Software-LLC/WildStacker>
- SpigotMC wiki：<https://www.spigotmc.org/wiki/wildstacker-drops-stacker/>
