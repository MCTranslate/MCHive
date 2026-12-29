---
id: mycommand
name: MyCommand
description: 用 YAML 自己造命令：别名、菜单、延迟执行、点物品触发，不用写 Java。
category: 基础工具
pricing: free
version: 5.7.4（SpigotMC 版；支持 MC 区间未核实，Bukkit 页有 5.7.5）
tags: [自定义命令, 菜单, 别名]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## MyCommand 安装教程

### 用途

老牌自定义命令插件：把一串命令打包成一条新命令，或给长命令做短别名，也能做图标菜单、标题、BossBar、点告示牌/物品触发命令等。适合不想为每个小功能单独装插件的服。

### 安装

从 SpigotMC 或 Bukkit 页下载 jar 放 `plugins/` 重启。Vault、PlaceholderAPI 是可选联动；官方提示插件加载不了时先更新或移除 ProtocolLib 再排查。

### 常用命令或配置要点

- 自定义命令写在 `plugins/MyCommand/` 的 YAML 文件里，支持多文件。
- `/mycmd-reload` 重载配置，权限 `mycommand.reload`。
- 命令类型很多（文本、别名、菜单等），写法看官方文档的配置示例，不要照抄网上旧教程的格式。

### 注意事项

更新节奏慢，SpigotMC 版停在 5.7.4（2023 年）。新版本服务端先在测试服验证能加载、命令能注册，再上正式服。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/mycommand.22272/>
- Bukkit：<https://dev.bukkit.org/projects/mycommand>
