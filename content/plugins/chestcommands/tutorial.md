---
id: chestcommands
name: ChestCommands
description: 用 YAML 配置箱子式 GUI 菜单的老牌菜单插件，作者已转入仅维护模式。
category: 菜单界面
pricing: free
version: 4.0.4（MC 1.8 - 1.19）
tags: [菜单, GUI]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## ChestCommands 安装教程

### 用途

在 `menu/` 文件夹里用 YAML 定义菜单：标题、行数、打开命令、图标和点击动作，适合做主菜单、传送菜单这类简单界面。

### 安装

jar 放 `plugins/` 重启，菜单文件放在 `plugins/ChestCommands/menu/`，复制示例文件改名再编辑。

### 常用命令或配置要点

- `/cc reload` 重载配置和菜单，`/cc list` 看已加载菜单，`/cc open <file>` 管理员打开指定菜单。
- 打开菜单的权限是 `chestcommands.open.<文件名>.yml`，给玩家权限时别漏。
- 菜单里 `menu-settings` 写标题、行数和打开命令，图标是同文件里的顶层节点。

### 注意事项

作者已声明仅做兼容维护、不再加新功能也不提供使用支持，官方文件只标到 MC 1.19。新版本服务端先在测试服验证，长期用建议考虑仍在更新的菜单插件。

### 官方链接

- BukkitDev：<https://dev.bukkit.org/projects/chest-commands/files/4503817>
- 官方文档：<https://filoghost.me/docs/chest-commands/commands>
- GitHub：<https://github.com/filoghost/chestcommands>
