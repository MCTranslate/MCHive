---
id: worldborder
name: WorldBorder
description: 免费世界边界老插件，已停更，只支持到 MC 1.14。
category: 世界管理
pricing: free
version: 1.9.10 beta（MC 1.13 - 1.14，已停更）
tags: [世界边界, 停更]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## WorldBorder 安装教程

### 用途

Brettflan 的老牌边界插件，每个世界一个边界，可圆形或方形，能把边界内区块全部生成（fill），也能修剪边界外区块，可在 dynmap 上显示。作者已声明不再支持。

### 安装

jar 放 `plugins/` 重启，用命令完成全部设置。只适合 MC 1.13 - 1.14 的老服。

### 常用命令或配置要点

- `/wb set <半径>` 以自己为中心设边界，`/wb clear` 清除，`/wb shape` 切圆形/方形。
- `/wb fill` 生成边界内区块、`/wb trim` 修剪边界外区块，都要再输 confirm 确认，trim 会删数据，先备份。

### 注意事项

已停更，新版本服直接用原版 `/worldborder` 命令设边界，预生成用 Chunky，不要再装这个。

### 官方链接

- CurseForge：<https://www.curseforge.com/minecraft/bukkit-plugins/worldborder>
