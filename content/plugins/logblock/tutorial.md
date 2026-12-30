---
id: logblock
name: LogBlock
description: 方块日志插件：记录方块改动到 MySQL，可查询是谁干的并回滚。
category: 安全管理
pricing: free
version: 版本未核实（SpigotMC 页版本较旧，开发构建见官方 Jenkins）
tags: [日志, 回滚, 防熊]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## LogBlock 安装教程

### 用途

老牌防熊日志工具：把方块放置、破坏、修改、燃烧和实体击杀等记录进 MySQL，可以按玩家/区域/时间查询是谁改的，也能把某个玩家的改动整体回滚。

### 安装

需要一个 MySQL 数据库。jar 放 `plugins/` 重启后在配置里填 MySQL 连接；推荐同时装 WorldEdit，可以按选区查日志。正式版较旧，官方建议用 Jenkins 上的开发构建。

### 常用命令或配置要点

- 查询和回滚命令较多，按官方 wiki 的 Installation/Permissions/Configuration 页配置权限后再开放给管理员。
- 先想好日志保留时长，方块日志量很大，MySQL 磁盘要留够。

### 注意事项

SpigotMC 页多年未更新，版本支持以 GitHub 和 Jenkins 构建为准，上正式服前在测试服验证查询和回滚都正常。回滚是破坏性操作，先小范围试。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/logblock.67333/>
- GitHub：<https://github.com/LogBlock/LogBlock/releases>
