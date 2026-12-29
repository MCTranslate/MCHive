---
id: serverselectorx
name: ServerSelectorX
description: 给群组服做选服菜单，菜单里显示各子服在线人数和状态。
category: 菜单界面
pricing: freemium
version: 免费版 3.7.2（MC 至 1.19）；Premium 版标注 MC 1.7.10 - 1.21.1
tags: [选服, 群组服, 菜单]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

> **付费声明**：ServerSelectorX 为**含付费版（freemium）**插件，免费版可从官方渠道获取，Premium 版或付费附加组件需通过官方渠道购买。本站仅提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**；购买前请确认价格、授权范围与版本支持。

## ServerSelectorX 安装教程

### 1. 用途

玩家在大厅右键物品或输命令打开菜单，点图标传送到对应子服。支持多层菜单、PlaceholderAPI、子服离线时换图标显示。

### 2. 安装

免费版从 SpigotMC 官方页下载，放入大厅服 `plugins/` 重启。需要子服状态数据时还要装它的 Connector 配套，见官方 wiki。

本站不提供 jar 下载，请从下方官方链接获取。

### 3. 常用命令或配置要点

菜单、物品、点击动作都在配置里定义：动作可以是传送子服、执行命令、发消息或传送到某个世界。写法看官方 wiki 的 Actions 页。

### 4. 注意事项

免费版更新较旧，MC 上限只到 1.19；新版本大厅要么用 Premium 版，要么先在测试服验证免费版能否加载，不要直接上生产大厅。

### 5. 官方链接

- [SpigotMC 免费版官方页](https://www.spigotmc.org/resources/serverselectorx-free.32853/)
- [官方 wiki](https://github.com/ServerSelectorX/ServerSelectorX/wiki)
