---
id: antiaura
name: AntiAura
description: 付费反作弊，主打 KillAura 等战斗作弊检测，配置项很多。
category: 安全管理
pricing: paid
version: 版本未核实（以 SpigotMC 页面为准）
tags: [反作弊, 付费插件]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

> **付费声明**：本插件为**付费插件**，需通过下方官方渠道购买后才能使用；本站只提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**。购买前请确认价格、授权范围与版本支持。

## AntiAura 安装教程

### 用途

joehot200 的付费反作弊，重点在 KillAura 等战斗作弊的启发式检测，也带移动等其他检查。配置变量非常多，调得好效果不错，调不好容易误报。

### 安装

在 SpigotMC 购买后下载，jar 放子服 `plugins/`，完整重启服务端（不要用 /reload 热加载）。

### 常用命令或配置要点

- 默认配置先在测试服跑，逐项调战斗检查的阈值，再上正式服。
- 先只警告不处罚，确认误报率可接受后再开自动处罚。
- 作者另有免费的 AntiAura-ESP 做透视遮挡，需要时单独装并配 ProtocolLib。

### 注意事项

版本支持和价格以 SpigotMC 页面当前标注为准；老教程里的数值不要直接抄。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/antiaura-premium-anti-cheat-plugin.1368/>
