---
id: protectionstones
name: ProtectionStones
description: 放一块保护方块就生成 WorldGuard 领地的圈地插件。
category: 领地保护
pricing: free
version: 2.10.6（MC 版本要求以官方页面为准，页面提示 1.21.10+）
tags: [领地, WorldGuard, 圈地]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## ProtectionStones 安装教程

### 用途

玩家放下指定的保护方块，就在周围生成一个 WorldGuard 区域；可以加人、踢人、按配置设区域 flag。适合不想让玩家学选区命令的生存服。

### 安装

先装 WorldGuard 7+ 和 WorldEdit 7+，再把 jar 放 `plugins/` 重启；新增保护方块类型去 `plugins/ProtectionStones/blocks/` 复制默认 toml 改。Vault、PlaceholderAPI 可选。

### 常用命令或配置要点

- 保护半径、flag、价格等都在每个方块类型的 toml 里定义，先改默认方块再加新类型。
- 命令和权限以官方文档站为准。

### 注意事项

作者已声明进入维护模式，更新以兼容为主。官方页面和 GitHub 写的最低 MC 版本不一致，下载前以页面提示为准并先测试。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/protectionstones-updated-for-1-21.61797/>
- GitHub：<https://github.com/espidev/ProtectionStones>
- Hangar：<https://hangar.papermc.io/espidev/ProtectionStones>
