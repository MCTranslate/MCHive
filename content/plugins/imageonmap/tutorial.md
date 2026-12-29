---
id: imageonmap
name: ImageOnMap
description: 把网络图片渲染到游戏地图上，挂展示框里当画。
category: 美化
pricing: free
version: 4.2.2（最新版仅支持 MC 1.17+，测试至 1.18）
tags: [地图画, 图片, 装饰]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

## ImageOnMap 安装教程

### 1. 用途

给一个图片链接，插件生成一张带图片的地图，拼起来挂墙上就是海报或标志。支持 PNG、JPEG、GIF。

### 2. 安装

从 SpigotMC 官方页下载 jar 放入 `plugins/`，重启。版本对应关系官方写得很清楚：1.14-1.16 用 4.1，更旧用 3.1，最新版只支持 1.17+。

本站不提供 jar 下载，请从下方官方链接获取。

### 3. 常用命令或配置要点

官方页列出的命令：`/tomap <链接>` 生成地图（权限 `imageonmap.new`），`/maps` 打开自己的地图管理界面，`/maptool` 是管理命令组。权限默认给所有人，管理权限除外。

### 4. 注意事项

地图 ID 总量有限（32767），别让玩家无限制刷图。开放给玩家前想好审核问题，图片内容由链接决定。插件更新停滞在 1.18 一带，新版本先测试。

### 5. 官方链接

- [SpigotMC 官方页](https://www.spigotmc.org/resources/imageonmap.26585/)
