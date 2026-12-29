---
id: liftreloaded
name: LiftReloaded
description: 电梯插件：按方块结构识别楼层，按钮或牌子触发上下。
category: 建筑工具
pricing: free
version: 2.6.x（以官方页面为准）
tags: [电梯, 建筑]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

## LiftReloaded 安装教程

### 1. 用途

老 Lift 插件的维护后继。电梯由方块摆法决定，不用数据库：底座方块、楼层方块、按钮和牌子摆对，玩家站上去就能多楼层上下，还能带实体一起。

### 2. 安装

从 SpigotMC 或 Modrinth 官方页下载对应服务端（Paper/Spigot）的 jar 放入 `plugins/`，重启。想用电梯音乐功能需要 NoteBlockAPI。

本站不提供 jar 下载，请从下方官方链接获取。

### 3. 常用命令或配置要点

基本不用命令，靠摆方块。官方页列出的权限：`lift.reload` 用于 `/lift reload` 重载配置，`lift.change` 用于改电梯牌子的目的地。底座、楼层等方块类型在 config.yml 里改。

### 4. 注意事项

从旧 Lift 迁移时电梯结构基本兼容，但要换成新插件的 config.yml 对照检查一遍。低版本世界注意配置里的最低高度。

### 5. 官方链接

- [SpigotMC 官方页](https://www.spigotmc.org/resources/liftreloaded.97551/)
- [Modrinth 官方页](https://modrinth.com/plugin/liftreloaded)
