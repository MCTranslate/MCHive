---
id: easybackup
name: EasyBackup
description: 付费整服备份插件：定时压缩加密备份并自动上传 FTP/Dropbox，官方页已下架。
category: 运维工具
pricing: paid
version: 3.3.7（MC 版本未核实，官方资源页已下架）
tags: [备份, 付费插件]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

> **付费声明**：本插件为**付费插件**，需通过下方官方渠道购买后才能使用；本站只提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**。购买前请确认价格、授权范围与版本支持。

## EasyBackup 安装教程

### 用途

付费备份插件：把全部服务器文件（和 MySQL 数据库）定时打包成压缩加密的 zip，支持增量备份、cron 式计划，自动上传 FTP/FTPS/SFTP 或 Dropbox，Spigot 和 BungeeCord 都能装。默认装上就每天自动备份。

### 安装

购买后 jar 放 `plugins/` 重启，按 `settings.yml` 调备份计划、保留份数和上传目标。Java 16（1.17 一带）需要配套的 EasyBackupCore，一般会自动下载，离线服务器要手动装。

### 常用命令或配置要点

- `/easybackup create [名称]` 手动备份，`/easybackup cancel` 取消，`/easybackup upload` 把最新备份上传到所有已启用的目标。
- 通知权限是 `easybackup.notify`。

### 注意事项

官方 SpigotMC 资源页已被移除、不再提供下载，wiki 也早已停用，购买渠道和后续支持都不明确。新装不建议，老买家注意备份加密密钥和恢复流程别丢。

### 官方链接

- SpigotMC 讨论帖：<https://www.spigotmc.org/threads/70887/>
