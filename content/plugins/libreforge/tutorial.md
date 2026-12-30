---
id: libreforge
name: libreforge
description: Eco 系列的效果系统库：用 YAML 写效果、触发器与条件。
category: 开发前置
pricing: free
version: 版本未核实（以 GitHub 官方仓库为准）
tags: [前置, 效果系统, 开发]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## libreforge 安装教程

### 用途

libreforge 是 Eco 系列插件共用的效果引擎：效果（effect）、触发器（trigger）、条件（condition）都写在 YAML 配置里，EcoArmor、EcoSkills、Reforges 等插件的自定义效果都靠它。它主要是给插件开发者和写配置的人用的库，普通服主一般不需要单独安装——Eco 系列插件已内置，装 eco 前置即可。

### 安装

开发者通过 JitPack/Maven 引入依赖（坐标见官方仓库 README）；服主不要单独往 `plugins/` 里塞 libreforge，除非某个插件的官方文档明确要求。

### 常用命令或配置要点

写 Eco 系列插件配置时，效果块的基本结构是 `id`（效果类型）加 `triggers`、`conditions`、`filters` 等字段，具体写法以 EcoHub 的 libreforge 文档为准，不要凭空猜字段名。

### 注意事项

版本与 eco 及各 Eco 插件强绑定，混装不同代际的版本容易报 NoSuchMethod 等错误，升级时整套一起升。

### 官方链接

- GitHub：<https://github.com/Auxilor/libreforge>
- 官方文档：<https://hub.auxilor.io/wiki/libreforge/configuring-a-condition>
