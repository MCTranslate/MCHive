---
id: nametagedit
name: NameTagEdit
description: 给玩家名牌和 Tab 列表加前后缀的老牌插件，官方说明只写到 MC 1.20.x。
category: 美化
pricing: free
version: 4.5.23（官方 README 写 MC 1.7.x - 1.20.x，更高版本未核实）
tags: [名牌, 前缀, Tab]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## NameTagEdit 安装教程

### 用途

用计分板队伍包给玩家名字加前缀、后缀，也能改 Tab 列表显示；可以按玩家单独设，也可以按权限组设，支持 LuckPerms 等权限插件。

### 安装

jar 放 `plugins/` 重启，在配置里写组和前后缀；数据可存本地文件或 MySQL。

### 常用命令或配置要点

- `/nte` 看可用命令，`/nte reload` 重载。
- 权限节点以 `nametagedit.` 开头，如 `nametagedit.use`。
- 1.16 - 1.20 支持十六进制颜色，旧版本前后缀有 16 字符限制。

### 注意事项

更新慢，官方说明只到 1.20.x，新版本服务端先测试。它用假计分板队伍实现，和同名 NPC、其他队伍类侧边栏插件可能冲突。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/nametagedit.3836/>
- GitHub：<https://github.com/sgtcaze/nametagedit>
