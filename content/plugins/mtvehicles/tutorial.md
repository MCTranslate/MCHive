---
id: mtvehicles
name: MTVehicles
description: 免费开源载具插件：汽车、直升机、坦克都能开，可在游戏内改参数。
category: 功能插件
pricing: free
version: 2.5.9（支持至 MC 1.21.11 / 26.1.x / 26.2）
tags: [载具, 汽车, 开源]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## MTVehicles 安装教程

### 用途

免费开源的载具插件：汽车、直升机、坦克等载具可驾驶，支持自定义载具、游戏内调整参数、汽油系统，坦克还能配置成发射 TNT。和 WorldGuard、Vault 有联动。

### 安装

从 SpigotMC 或 Modrinth 下载 jar 放进 `plugins/` 重启。载具外观需要配套资源包，按官方 wiki 安装或发给玩家。

### 常用命令或配置要点

主命令是 `/vehicle`，买车和买凭证（`buycar`、`buyvoucher`）需要 Vault 加经济插件。拥有数量上限用 `mtvehicles.limit.X` 权限控制，`mtvehicles.nolimit` 表示不限。汽油、坦克开火等开关在 `config.yml` 里。

### 注意事项

没装资源包时载具模型会不对，先确认资源包再排查插件问题。经济相关功能没装 Vault 会用不了，属正常现象。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/mtvehicles-vehicle-plugin-free-downloadable.80910/>
- Modrinth：<https://modrinth.com/plugin/mtvehicles/versions>
