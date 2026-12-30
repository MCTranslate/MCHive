---
id: chatreaction
name: ChatReaction
description: 定时在聊天栏出词、比谁打得快的老插件，已多年未更新。
category: 社区互动
pricing: free
version: 1.8.0（2019 年更新到 MC 1.14，此后未见新版）
tags: [聊天游戏, 打字]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## ChatReaction 安装教程

### 用途

clip 的老插件：按间隔在聊天栏放出一个随机词或打乱的词，第一个正确打出来的玩家获奖，奖励是配置里写的控制台命令，可选 MySQL 记录胜场和排行榜。

### 安装

jar 放 `plugins/` 重启，改 `config.yml` 里的间隔、时限和奖励；自定义词表放在插件文件夹的 `words.txt`。

### 常用命令或配置要点

- `/reaction wins` 看自己的胜场，`/reaction wins <player>` 看别人，排行榜命令权限是 `chatreaction.top`，管理命令权限 `chatreaction.admin`。
- 默认奖励命令很夸张，上线前必须改成你自己的小额奖励。

### 注意事项

2019 年后未见更新，新版本服务端可能能跑但无保证，先测试。聊天被其他插件改写时它可能读不到答案，这类组合要实测。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/chatreaction.3748/>
