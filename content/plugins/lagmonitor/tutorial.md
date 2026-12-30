---
id: lagmonitor
name: LagMonitor
description: 免费开源性能监控插件，在游戏内看 TPS、延迟和 CPU 采样。
category: 运维工具
pricing: free
version: 1.17（Spigot 1.8.8+，以开发构建为主）
tags: [监控, 性能]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## LagMonitor 安装教程

### 用途

TuxCoding 的免费开源（MIT）监控插件，把 VisualVM/Java Mission Control 那类功能搬进游戏：看 TPS 历史、玩家延迟、线程堆栈、CPU 采样、内存和硬件信息，还能把监控数据存进 MySQL。

### 安装

jar 放 `plugins/` 重启。作者已不做固定发版，主要用 CI 开发构建，下载时认准官方 CI 和 GitHub。

### 常用命令或配置要点

- `/ping [玩家]` 看延迟，`/monitor [start|stop|paste]` 做 CPU 采样并分享结果。
- 权限以 `lagmonitor.*`、`lagmonitor.commands.*` 为主，别给普通玩家。

### 注意事项

正式版很老（1.17），新版本服务端先在测试服验证开发构建；现在多数服看性能用 spark，这个更适合想在游戏内看细节的场景。

### 官方链接

- GitHub：<https://github.com/TuxCoding/LagMonitor>
- SpigotMC：<https://spigotmc.org/resources/lagmonitor.21348>
