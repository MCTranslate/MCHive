---
id: themis
name: Themis
description: 免费反作弊，主查移动类作弊，支持基岩版玩家检查。
category: 安全管理
pricing: free
version: 0.14.0（配置口径；MC 1.17 - 1.21.10）
tags: [反作弊, 移动检查, 基岩版]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## Themis 安装教程

### 用途

免费反作弊，重点查移动类作弊：飞行、加速、NoFall、水上行走、Timer 等。配置里可以给每种检查配任意多条处罚命令。装了 Floodgate 的话，基岩版玩家也会被正常检查，而不是直接放行。

### 安装

只支持 MC 1.17.0 - 1.21.10 的 Spigot/Paper，jar 放 `plugins/` 重启。允许基岩版玩家的服，要在子服装 Bukkit/Spigot 版 Floodgate。

### 常用命令或配置要点

- 查看检查信息需要 `themis.command.info` 权限，默认所有人都有，可能被权限插件关掉。
- 处罚动作在配置里按检查逐项配，先只警告和记录，观察误报再上踢人/封禁。

### 注意事项

反作弊误报最伤玩家。先跑一周只记录不处罚，重点看基岩版和网络差的玩家有没有被误判，再逐步加处罚。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/themis-anti-cheat-1-17-1-21-bedrock-support-paper-compatibility-free-optimized.90766/>
- Modrinth：<https://modrinth.com/mod/themis-anti-cheat>
