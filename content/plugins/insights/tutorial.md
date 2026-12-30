---
id: insights
name: Insights
description: 免费方块限额与异步扫描插件，按区块或区域限制方块数量。
category: 性能优化
pricing: free
version: 6.13.0（MC 1.19.2，Spigot 页；新版以官方为准）
tags: [方块限额, 扫描]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## Insights 安装教程

### 用途

按区块或区域限制方块和静态实体（展示框、盔甲架等）数量，限额可按组、按权限细化；扫描是异步的，不卡主线程。区域限额靠 addon 接入 GriefPrevention 领地、BentoBox 岛屿、PlotSquared 地皮等。它不管会移动的生物。

### 安装

jar 放 `plugins/` 重启；要用区域限额再装对应 addon，同样放 `plugins/`。

### 常用命令或配置要点

- `/insights` 看插件信息，`/insights reload` 重载。
- `/check` 看当前区块实体和方块实体数量，`/scan`、`/scanradius`、`/scanworld` 分别扫区块、半径和整个世界。
- 限额规则写在 limits 配置里，绕过权限也在那里定义。

### 注意事项

作者只支持最新 MC 版本，Spigot 页停在 1.19.2，新版本先去 Modrinth/GitHub 确认对应构建再装。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/insights-super-configurable-region-limits-asynchronous-scans-1-19-2.56489/>
- Modrinth：<https://modrinth.com/mod/insights>
