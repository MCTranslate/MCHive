---
id: serverrestorer
name: ServerRestorer
description: 整服备份插件：定时压缩备份整个服务器目录，可 FTP 上传，已停更。
category: 运维工具
pricing: free
version: 1.0.39（MC 1.7 - 1.16，2020 年停更）
tags: [备份, 恢复]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## ServerRestorer 安装教程

### 用途

把整个服务器目录（世界、插件、配置文件）定时打包压缩备份，带文件过滤（跳过无用文件），可通过 FTP 把备份传到自己电脑或另一台机器。

### 安装

jar 放 `plugins/` 重启，在配置里设定时备份间隔、备份目录、保留数量；要异地备份再配 FTP/FTPS/SFTP（三选一）。

### 常用命令或配置要点

- `/sr save` 立即备份，`/sr restore <备份>` 恢复，`/sr enableAutoSaver [延迟]` 和 `/sr disableAutoSaver` 开关自动备份。
- 命令权限是 `serverrestorer.command`，别给普通玩家。

### 注意事项

最后更新是 2020 年（1.0.39，标到 MC 1.16），已停更，新版本服务端先测试。恢复功能当年就标注未完成，稳妥做法是停服后手动把备份 zip 解压覆盖。备份含插件配置里的数据库密码等敏感信息，FTP 传输和存放都要注意。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/serverrestorer.48853/updates>
