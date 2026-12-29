---
id: conditionalevents
name: ConditionalEvents
description: 用 YAML 写条件事件：满足条件时执行自定义动作。
category: 功能插件
pricing: free
version: 4.81.1（MC 1.8 - 26.4.1）
tags: [条件事件, 自动化]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

## ConditionalEvents 安装教程

### 1. 用途

不用写代码的事件自动化：选一个事件（进服、点击、击杀等），写条件，条件成立就执行动作（发消息、执行命令、给物品等）。适合做新手引导、区域提示、活动触发。

### 2. 安装

从 SpigotMC 官方页下载 jar 放入 `plugins/`，重启。无必需前置；条件里用占位符时需要 PlaceholderAPI。

本站不提供 jar 下载，请从下方官方链接获取。

### 3. 常用命令或配置要点

事件、条件、动作的写法在官方 wiki 里，照着示例改。先写一个最简单的进服事件验证生效，再往上叠条件。

### 4. 注意事项

条件写错可能刷屏或反复执行命令，改配置后先用小号测试。定时重复事件注意频率，别给服务器添无谓负担。

### 5. 官方链接

- [SpigotMC 官方页](https://www.spigotmc.org/resources/conditionalevents-custom-actions-for-specific-events-1-8-26-4-1.82271/updates)
- [官方 wiki](https://ajneb97.gitbook.io/conditionalevents/)
