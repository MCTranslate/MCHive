---
id: znpcsplus
name: ZNPCsPlus
description: 发包式假实体 NPC 插件，点击可执行命令或跨服传送。
category: 功能插件
pricing: free
version: 以官方页面为准（GitHub README 写 MC 1.8 - 26.2）
tags: [NPC, 发包]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## ZNPCsPlus 安装教程

### 用途

已停更的 ZNPCs 的重制版：NPC 是发包的假实体，不占真实实体，点击可执行命令、切换子服等，支持多种存储方式。

### 安装

从 SpigotMC 或 Modrinth 下载 jar 放 `plugins/` 重启；需要 PacketEvents 2.0，按官方说明对准版本。

### 常用命令或配置要点

- NPC 的创建、动作、存储后端按官方 wiki 配置，先建一个测试 NPC 验证点击动作和跨服传送。
- PlaceholderAPI 是可选依赖，用到占位符时再装。

### 注意事项

SpigotMC 页面更新较慢，最新构建看 GitHub/Jenkins，下载时确认文件对应你的服务端版本。假实体 NPC 和真实实体 NPC 的行为不同，插件联动前先测试。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/znpcsplus.109380/>
- GitHub：<https://github.com/Pyrbu/ZNPCsPlus>
