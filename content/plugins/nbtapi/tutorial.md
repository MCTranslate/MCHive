---
id: nbtapi
name: NBTAPI
description: NBT 开发库：不用 NMS 就能读写物品、方块和实体的 NBT 标签。
category: 开发前置
pricing: free
version: 2.16.2（支持 MC 26.4.x，低版本区间以官方页面为准）
tags: [API, NBT, 前置]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

## NBTAPI 安装教程

### 1. 用途

tr7zw 的开发库，很多插件靠它给物品存自定义数据。服主只在某个插件要求它做前置时才需要装，装上后本身没有玩法功能。

### 2. 安装

有插件要求时，从 Modrinth 或 GitHub 官方渠道下载 jar 放入 `plugins/`，重启。

本站不提供 jar 下载，请从下方官方链接获取。

### 3. 常用命令或配置要点

服主层面没有要配的东西。开发者用法（Maven 依赖、plugin.yml 声明）看 GitHub wiki。

### 4. 注意事项

有些插件把 NBTAPI 打包在自己 jar 里，那就不用单独装；以要求你的那个插件的说明为准，避免重复装不同版本。

### 5. 官方链接

- [Modrinth 官方页](https://modrinth.com:443/mod/nbtapi)
- [GitHub 发布页](https://github.com/tr7zw/Item-NBT-API/releases)
- [Hangar 官方页](https://hangar.papermc.io/tr7zw/NBTAPI)
