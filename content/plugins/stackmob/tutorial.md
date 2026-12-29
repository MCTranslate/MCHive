---
id: stackmob
name: StackMob
description: 把同类生物合并成一堆显示，减少实体数量带来的卡顿。
category: 性能优化
pricing: free
version: 5.9.2（Paper MC 1.16.5+ / Spigot 1.18+，页面测试至 1.20.6）
tags: [实体合并, 性能]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

## StackMob 安装教程

### 1. 用途

刷怪塔和农场实体一多就卡。StackMob 把附近同类生物叠成一个带数量标签的实体，击杀时按规则逐个或批量结算，尽量不破坏刷怪塔收益。

### 2. 安装

从 SpigotMC 官方页下载 jar 放入 `plugins/`，重启。5.8.8 起需要 ProtocolLib 前置。

本站不提供 jar 下载，请从下方官方链接获取。

### 3. 常用命令或配置要点

堆叠上限、黑名单（生物类型、世界、生成原因）、死亡结算方式都在配置文件里。管理命令和权限以官方页为准。

### 4. 注意事项

合并实体必然改变一部分原版行为，装之前在测试服验证你的刷怪塔、村民和宠物是否受影响。页面测试上限到 1.20.6，新版本先验证再上。

### 5. 官方链接

- [SpigotMC 官方页](https://www.spigotmc.org/resources/stackmob-enhance-your-servers-performance.29999/)
