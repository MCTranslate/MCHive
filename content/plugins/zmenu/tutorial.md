---
id: zmenu
name: zMenu
description: 免费的 YAML 菜单插件，另有付费扩展 zMenu+，新版只支持 Paper 系服务端。
category: 菜单界面
pricing: freemium
version: 以官方页面为准（文档已写到 1.2.0.0，需 Paper 1.21.4+；旧版支持更低版本）
tags: [菜单, GUI, 付费扩展]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

> **付费声明**：本插件本体**免费**，但官方另售付费扩展 **zMenu+**，部分功能需要购买扩展；本站只提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**。购买前请确认价格、授权范围与版本支持。

## zMenu 安装教程

### 用途

用 YAML 做无限个 GUI 菜单和自定义命令，支持多页、按钮动作、PlaceholderAPI 和基岩版表单（经 Geyser/Floodgate）。本体免费，zMenu+ 是付费扩展，部分功能在扩展里。

### 安装

从 Modrinth 或 SpigotMC 下载 jar 放 `plugins/` 重启，菜单文件在 `plugins/zMenu/inventories/`。新版是 Paper 插件，Spigot 上装了也不能用；老版本服务端要找对应的旧版。

### 常用命令或配置要点

- `/zm inventories`、`/zm save` 等是官方页面提到的命令，完整命令以官方文档为准。
- 从 DeluxeMenus 迁移可按官方文档用转换命令，先备份原配置。
- PlaceholderAPI 建议装，菜单里的动态数值靠它。

### 注意事项

本体免费但扩展付费，买 zMenu+ 前先确认你要的功能是不是本体就有。版本线变化大（新版砍掉 Spigot 支持），下载时对准自己的服务端版本。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/zmenu-ultra-complete-menu-plugin.110402/>
- 官方文档：<https://docs.groupez.dev/zmenu/installation>
- GitHub：<https://github.com/Maxlego08/zMenu>
