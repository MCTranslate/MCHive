---
id: blockparty
name: BlockParty
description: 音乐方块小游戏：限时跑到指定颜色的方块上，站错就出局。
category: 功能插件
pricing: free
version: 3.x（MC 1.20.6+ / 1.21.x，需 Java 21；1.8 - 1.19 用 2.x 线）
tags: [小游戏, 音乐, 反应]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## BlockParty 安装教程

### 用途

舞池地板每轮随机变色，每人拿到一个目标颜色，倒计时结束时没站在对应颜色方块上的人出局，最后剩下的人赢。支持多竞技场、多世界和自定义地板图案，装 NoteBlockAPI 可以放音符盒音乐。

### 安装

从 GitHub 下载 jar 放进 `plugins/`，重启后生成 `BlockParty` 配置文件夹。3.x 线面向 Paper 和 Java 21，旧版本服务端用 2.x 线。

### 常用命令或配置要点

- `/bp create <竞技场名>` 创建竞技场，`/bp setspawn <竞技场名> lobby` 设大厅出生点。
- `/bp pos <1|2>` 选舞池范围，`/bp enable <竞技场名>` 启用后才能玩。
- `/bp save <图案名>` 保存地板图案；加入牌子第一行写 `[Blockparty]`。
- 语言文件在 `plugins/BlockParty/Locale/`，竞技场配置在 `Arenas/` 文件夹。

### 注意事项

同名 BlockParty 插件很多，本页说的是 lmk02 的开源版。下载时分清 3.x 和 2.x 线，别拿错版本。

### 官方链接

- GitHub：<https://github.com/lmk02/BlockParty>
- SpigotMC：<https://www.spigotmc.org/resources/blockparty.7264/>
