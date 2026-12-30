---
id: infernalmobs
name: Infernal Mobs
description: 精英怪插件：怪物随机变成带技能的小 Boss，掉随机附魔战利品。
category: 功能插件
pricing: free
version: 6.9.3（MC 1.21+ 用 6.9 线；1.13 - 1.20 用 6.7.6；1.12.2 及以下用 5.4）
tags: [精英怪, Boss, 战利品]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## Infernal Mobs 安装教程

### 用途

怪物生成时有概率变成 Infernal 精英怪：带随机数量的随机技能（中毒、致盲、凋零、装甲等）、名牌和血条，死后掉随机附魔装备。还有探知棒可以指向附近的精英怪。大部分参数可配置。

### 安装

从 SpigotMC 下载和服务端版本对应的 jar 放进 `plugins/` 重启。版本对应关系见上方 version 一栏，别下错线。

### 常用命令或配置要点

- `/im reload` 重载配置，`/im abilities` 看技能列表，`/im spawn <生物> <技能...>` 手动生成。
- `/im getloot <序号>`、`/im setloot <序号>` 管理战利品表。
- 命令需要 `infernal_mobs.commands` 权限。生成概率、启用世界和生物种类在配置里改。

### 注意事项

会改怪物名字或刷怪机制的插件可能和它冲突，官方点名了旧版 MobArena 等。记分板功能和其他记分板插件同开可能卡顿。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/infernal-mobs.2156/>
