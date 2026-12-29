---
id: regionerator
name: Regionerator
description: 慢慢删掉长期没人去的地形区块，回收磁盘空间。删了不能恢复。
category: 世界管理
pricing: free
version: 2.5.0（MC 至 1.20.1，2023 年更新）
tags: [区块清理, 磁盘, 世界]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## Regionerator 安装教程

### 用途

世界跑久了，边远地区生成过又没人去的区块占着磁盘。Regionerator 定期检查，把长期无人访问、且不受保护插件保护的区块删掉，下次有人去时重新生成。适合地图大、磁盘紧的老生存服。

### 安装

jar 放 `plugins/` 重启后先配要清理的世界列表，没配好之前它不会开始收集数据。装之前先做完整世界备份。

### 常用命令或配置要点

- 管理员可用它的命令查区块状态、永久保护某个区块，具体命令看官方 wiki。
- 它会和 WorldGuard 等保护插件联动，被保护的区块不删；联动是否生效要自己验证。

### 注意事项

官方原话：它直接修改和删除 region 文件，删了不能撤销。没有定期备份的服不要装；新版本服务端（1.21+）没有官方支持声明，先在副本世界测试。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/regionerator.12219/>
