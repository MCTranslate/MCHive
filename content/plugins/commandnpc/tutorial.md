---
id: commandnpc
name: CommandNPC
description: 给 Citizens NPC 绑定点击命令的老插件，已停更。
category: 功能插件
pricing: free
version: 1.9.1（官方页写 1.12 时代，此后未见新版）
tags: [NPC, Citizens, 命令]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## CommandNPC 安装教程

### 用途

Citizens 2 的附属插件：右键点击 NPC 时执行绑定的命令，可设控制台/OP 执行、价格、冷却、延迟、点击类型和权限，支持 PlaceholderAPI 和 BungeeCord 跨服命令。

### 安装

先装 Citizens 2，再把 CommandNPC jar 放 `plugins/` 重启；选中 NPC 后用命令绑定。

### 常用命令或配置要点

- `/npc cmdadd [参数] <命令...>` 给选中的 NPC 加命令，`-c` 控制台执行，`-o` 以 OP 执行，`--v` 设价格，`--cd` 设冷却。
- `/npc cmdset` 改已有命令的参数，设置需要 `commandnpc.admin` 权限。

### 注意事项

官方版多年未更新，新版本 Citizens 和服务端上先在测试服验证。用 OP/控制台执行命令的 NPC 要仔细核对命令内容，别给玩家留提权口子。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/commandnpc.40295/>
- GitHub：<https://github.com/messageofdeath/CommandNPC>
