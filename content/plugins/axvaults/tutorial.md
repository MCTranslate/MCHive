---
id: axvaults
name: AxVaults
description: 按权限开放的虚拟仓库，任意物品都能存，含带 NBT 的自定义物品。
category: 功能插件
pricing: free
version: 2.18.0（MC 1.20.2 - 26.4.1）
tags: [仓库, 存储]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## AxVaults 安装教程

### 用途

给玩家额外的虚拟仓库格子，数量由权限控制，物品以二进制存储，自定义物品的 NBT 不会丢。数据存 H2 或 SQLite。

### 安装

从官方页面下载 jar 放进 `plugins/` 后重启。Artillex 系列最新版一般要求 Java 21、MC 1.20.2 起，旧版本区间以官方支持表为准；升级服务端前先等对应版本发布。

### 常用命令或配置要点

- `/axvault` 打开仓库选择菜单，`/axvault [编号]` 直接打开某个仓库。
- 权限 `axvaults.vault.<编号>` 开放对应编号仓库（只给 10 不等于给 2-9），默认开放 1 号。
- 管理员用 `/axvaultsadmin view <玩家> <编号>` 查看他人仓库，离线玩家也可以。

### 注意事项

仓库数据在本地数据库文件里，备份服务器时别漏掉插件目录。给权限时注意编号是一一对应的。

### 官方链接

- Modrinth：<https://modrinth.com/plugin/axvaults>
- SpigotMC：<https://www.spigotmc.org/resources/axvaults-the-ultimate-vaults-plugin.114764/update?update=623375>
