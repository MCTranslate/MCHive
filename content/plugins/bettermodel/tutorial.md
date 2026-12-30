---
id: bettermodel
name: BetterModel
description: 免费开源的 Blockbench 模型引擎：服务端渲染自定义实体模型和动画。
category: 功能插件
pricing: free
version: 3.9.0（MC 1.21.4 - 26.3，Paper）
tags: [自定义模型, Blockbench, 动画, 开源]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## BetterModel 安装教程

### 用途

MIT 开源的模型引擎：把 Blockbench 模型在服务端实时渲染成实体，支持骨骼动画、Molang 表达式、IK、玩家皮肤模型和自定义盔甲。定位类似 ModelEngine，支持 MythicMobs 联动，也提供 API 给其他插件调用。

### 安装

从 Hangar 或 Modrinth 下载 jar 放进 Paper 服务端的 `plugins/` 重启。模型文件按官方 wiki 放到指定目录，资源包生成和下发方式也在 wiki 里。

### 常用命令或配置要点

玩家动画、玩家盔甲等模块在 `config.yml` 里用 `module.player-animation`、`module.player-armor` 开关。模型、动画的调用方式看官方 wiki 和 API 文档。

### 注意事项

版本更新很快，大版本之间有破坏性变更，升级前看更新日志。snapshot 构建是测试版，正式服建议用正式版。

### 官方链接

- Hangar：<https://hangar.papermc.io/toxicity188/BetterModel/versions/3.9.0>
- Modrinth：<https://modrinth.com/plugin/bettermodel/version/1.1>
- GitHub：<https://github.com/toxicity188/BetterModel>
