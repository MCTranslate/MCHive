---
id: evenmorefish
name: EvenMoreFish
description: 钓鱼玩法扩展：70+ 自定义鱼、稀有度、鱼饵、钓鱼比赛和鱼店。
category: 功能插件
pricing: free
version: 2.0.0（Paper 1.20.1+；Spigot 线为 1.7.x）
tags: [钓鱼, 比赛, 经济]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## EvenMoreFish 安装教程

### 用途

把钓鱼做成一套玩法：开箱 70 多种自定义鱼分稀有度，有鱼饵提升概率、定时钓鱼比赛、卖鱼的商店，还能限制在哪里钓、比赛时才能钓。2.x 是新主线，发布在 Modrinth；Spigot 页只维护 1.7.x 修复版。

### 安装

2.x 需要 Paper 1.20.1+（已放弃 Spigot 和更低版本），jar 放 `plugins/` 完整重启。卖鱼和占位符功能通常配合 Vault、PlaceholderAPI。

### 常用命令或配置要点

- `/emf admin baits` 管理鱼饵，鱼饵定义在 baits.yml。
- 鱼的种类、稀有度、比赛规则分别在对应 YAML 文件里配，格式看官方 wiki。
- 管理命令权限以 `emf.admin` 为主，具体节点查官方文档。

### 注意事项

1.x 升 2.x 有配置和格式变化（改用 MiniMessage），升级前备份整个插件目录并看迁移说明，不要直接覆盖 jar 就开服。

### 官方链接

- Modrinth：<https://modrinth.com/plugin/evenmorefish/version/2.0.0>
- SpigotMC（1.7.x 线）：<https://www.spigotmc.org/resources/evenmorefish-%E2%96%AA-extensive-fishing-plugin-%E2%96%AA.91310/>
- Wiki：<https://github.com/FireML/EvenMoreFish/wiki/>
