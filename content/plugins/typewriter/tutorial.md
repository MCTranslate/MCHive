---
id: typewriter
name: Typewriter
description: 任务与剧情编辑插件：NPC 对话、分支剧情、过场动画，网页面板编辑。
category: 任务系统
pricing: free
version: 以官方页面为准（具体版本号与 MC 区间未核实）
tags: [任务, NPC对话, 剧情]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

## Typewriter 安装教程

### 1. 用途

在 Paper 服上做沉浸式任务：NPC 对话、分支故事线、镜头过场、NPC 行为，用自带网页面板可视化编辑，不用手写配置文件。适合 RPG 和剧情服。

### 2. 安装

只支持 Paper，不支持 Spigot/Bukkit。需要 PacketEvents 前置，还要把 BasicExtension 放进 `plugins/Typewriter/extensions`。按官方安装指南顺序装。

本站不提供 jar 下载，请从下方官方链接获取。

### 3. 常用命令或配置要点

网页面板需要两个端口（默认 8080 和 9092，可在 config.yml 改），在游戏内用 `/typewriter connect` 连接面板。部分托管商环境不支持网页面板，官方指南有说明。

### 4. 注意事项

更新时插件和扩展要一起更新到对应版本。官方提醒与 InteractiveChat、旧版 CustomNamePlates 可能冲突，装之前先查指南。

### 5. 官方链接

- [SpigotMC 官方页](https://www.spigotmc.org/resources/typewriter-next-generation-questing.107748/)
- [官方安装指南](https://docs.typewritermc.com/docs/getting-started/installation)
- [源码 GitHub](https://github.com/gabber235/Typewriter)
