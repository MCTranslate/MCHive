---
id: epicworldgenerator
name: EpicWorldGenerator
description: 付费地形生成插件：自定义生物群系和地貌，价格高且多年维护不佳。
category: 世界管理
pricing: paid
version: 版本未核实（官方标题曾标 MC 1.8.8 - 1.13.2）
tags: [地形生成, 付费插件]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

> **付费声明**：本插件为**付费插件**，需通过下方官方渠道购买后才能使用；本站只提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**。购买前请确认价格、授权范围与版本支持。

## EpicWorldGenerator 安装教程

### 用途

付费的世界生成器：用自定义生物群系、地貌和结构生成和原版完全不同的地形，每个生物群系有独立配置文件。早年以画面出名，价格也是插件里最贵的一档。

### 安装

购买后 jar 放 `plugins/`，按官方安装说明把生成器绑到目标世界（主世界或用多世界插件建新世界时指定），生成前先调好 `settings.json` 和各生物群系配置，并预生成区块。插件需要联网连作者服务器验证。

### 常用命令或配置要点

- 世界设置在插件文件夹的 settings.json 和世界目录的 settings 里，改地形参数后只影响新生成区块。
- `/ewg createworld` 可创建使用该生成器的世界（以官方 wiki 为准）。

### 注意事项

维护状况长期被诟病：更新慢、bug 多，SpigotMC 曾一度移除其购买入口，支持的 MC 版本也停留在较老区间。买之前务必确认当前是否还能购买、是否支持你的服务端版本，并先在测试服完整生成一遍世界。免费替代有 Terra、Iris 等。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/epicworldgenerator.8067/>
