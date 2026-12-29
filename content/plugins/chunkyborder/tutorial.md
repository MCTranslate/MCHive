---
id: chunkyborder
name: ChunkyBorder
description: 给 Chunky 预生成范围加一圈真正的世界边界，挡住玩家往外跑。
category: 世界管理
pricing: free
version: 1.2.75（MC 26.1.x - 26.3，Modrinth 核对）
tags: [世界边界, Chunky, 预生成]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## ChunkyBorder 安装教程

### 用途

Chunky 负责提前生成区块，ChunkyBorder 是它的附属插件：用 Chunky 选好的范围生成世界边界，玩家走不出去，也不能在边界外放方块。适合已经预生成完、想把活动范围固定下来的生存服。

### 安装

先装 Chunky，再把 ChunkyBorder 的 jar 一起放进 `plugins/` 重启。两个插件要选互相兼容的版本，下载页会标需要的 Chunky。

### 常用命令或配置要点

- 先用 Chunky 的命令选范围（如设中心和半径），再执行 `/chunky border add` 按当前选区建边界。
- 权限：`chunky.command.border` 管边界命令；`chunkyborder.bypass.move`、`chunkyborder.bypass.place` 分别放行移动和放方块检查，只给管理员。

### 注意事项

边界建好后先用小号走一圈确认拦截位置对不对，再对玩家开放。改范围前想清楚，边界缩小会把外面的建筑挡在外面。

### 官方链接

- Modrinth：<https://modrinth.com/plugin/chunkyborder/version/1.2.75>
- SpigotMC：<https://www.spigotmc.org/resources/chunkyborder.84278/>
