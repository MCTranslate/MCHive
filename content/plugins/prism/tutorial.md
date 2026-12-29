---
id: prism
name: Prism
description: 方块/容器/实体变更记录与回滚，CoreProtect 的老对手，4 代重写版。
category: 安全管理
pricing: free
version: 4.5（Paper 1.21.4 - 26.3，需 NBT-API）
tags: [记录, 回滚, 防熊, 查询]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## Prism 安装教程

### 用途

记录服务器里发生的变更：方块破坏放置、容器存取、实体死亡等 45+ 种事件，能按玩家、时间、范围查询，并回滚或恢复，还支持先预览再执行。Prism 4 是完全重写版，面向 Paper 系服务端。

### 安装

需要先装 NBT-API。jar 放 `plugins/` 重启，默认用 SQLite 可直接使用；数据量大再换 MySQL/MariaDB/PostgreSQL 等数据库。注意 Prism 3 不能升级到 4，要全新开始。

### 常用命令或配置要点

查询和回滚的参数体系比较丰富，命令写法以官方文档为准，本文不抄参数表。回滚前先用预览模式确认范围，再正式执行。

### 注意事项

记录类插件吃磁盘，定期清理旧数据。回滚是高危操作，权限只给可信管理员，并先在小范围练熟。

### 官方链接

- Modrinth：<https://modrinth.com/plugin/prism>
- 官方文档：<https://docs.prism-mc.org/>
