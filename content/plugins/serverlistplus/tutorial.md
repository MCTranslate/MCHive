---
id: serverlistplus
name: ServerListPlus
description: 自定义服务器列表里看到的 MOTD、图标、人数悬停信息。维护模式中。
category: 美化
pricing: free
version: 3.5.0（MC 区间未核实，官方称只修 bug 和兼容）
tags: [MOTD, 服务器列表, 图标]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## ServerListPlus 安装教程

### 用途

玩家在多人游戏列表里看到的那一行，描述文字、图标、鼠标悬停人数时显示的内容，都可以用它改，支持 RGB 颜色和渐变、多条随机 MOTD。支持 Bukkit/Spigot/Paper/Folia、BungeeCord、Velocity 等多个平台。

### 安装

jar 放 `plugins/` 重启，配置文件是插件目录下的 `ServerListPlus.yml`。在 Spigot 上多数功能需要 ProtocolLib；在 Paper 上不需要。改完执行 `/serverlistplus enable` 启用。

### 常用命令或配置要点

- `/slp` 看插件信息和命令列表，`/slp enable` 开始改列表显示。
- MOTD、图标、悬停信息都在 `ServerListPlus.yml` 里配，写法看官方 wiki。

### 注意事项

官方说明它不再加新功能，只修 bug 和兼容问题。想要更活跃的同类方案，可以对比本站已有的 AdvancedServerList、MiniMOTD。

### 官方链接

- GitHub：<https://github.com/Minecrell/ServerListPlus>
- SpigotMC：<https://www.spigotmc.org/resources/serverlistplus.241/>
