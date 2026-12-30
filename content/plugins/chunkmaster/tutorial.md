---
id: chunkmaster
name: ChunkMaster
description: 免费区块预生成插件，2020 年后未见更新，新服建议用 Chunky。
category: 世界管理
pricing: free
version: MC 1.14+（2020 年后未见更新）
tags: [预生成, 区块, 停更]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## ChunkMaster 安装教程

### 用途

围绕世界中心预生成区块，只生成还没生成的；有玩家进服时自动暂停、没人时继续，重启后自动恢复，TPS 太低也会暂停。Paper 上因为异步加载明显更快，可联动 dynmap 渲染。

### 安装

jar 放 `plugins/` 重启，先确认中心点和半径再开生成，预生成前留够磁盘空间。

### 常用命令或配置要点

- `/chm generate [世界] [半径] [square|circle]` 开始生成，半径单位是方块。
- `/chm list` 看任务，`/chm pause`、`/chm resume` 暂停恢复，`/chm cancel <任务|世界>` 取消。
- `/chm setCenter`、`/chm getCenter` 管理中心区块；配置里可调暂停条件和同时加载区块上限。

### 注意事项

2020 年后未见更新，新版本服务端兼容性未核实；现在预生成一般用仍在维护的 Chunky。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/chunkmaster.71351/>
- CurseForge：<https://www.curseforge.com/minecraft/bukkit-plugins/chunkmaster>
