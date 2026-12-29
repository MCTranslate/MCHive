---
id: blocklocker
name: BlockLocker
description: 贴块告示牌锁箱子、门、熔炉，支持 UUID，简单直接。
category: 领地保护
pricing: free
version: 1.15（MC 1.20 - 26.3）
tags: [锁箱子, 告示牌, 保护]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## BlockLocker 安装教程

### 用途

经典的告示牌锁：往箱子、门、熔炉、漏斗等方块上贴一块告示牌就锁上了，牌子上写谁能开。不用数据库，锁的信息就在牌子上。适合不想上领地系统、只想锁箱子的生存服。

### 安装

jar 放 `plugins/` 重启。1.15 版支持 MC 1.20 - 26.3，老版本服务端选对应的旧构建。

### 常用命令或配置要点

- 容器：把告示牌贴到方块上，插件自动写 [Private] 和你的名字；第三、四行写朋友名字可共享。
- 管理权限节点是 `blocklocker.admin`（旧名 blocklocker.edit 已改名）。
- 哪些方块可锁、门自动关等都在 config.yml 里配。

### 注意事项

锁箱子和领地保护解决的问题不同：它只锁单个方块，建筑本身还是能被拆。需要整片保护时配合领地/区域插件。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/blocklocker.3268/updates>
- GitHub：<https://github.com/rutgerkok/BlockLocker/releases>
