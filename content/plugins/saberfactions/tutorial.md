---
id: saberfactions
name: SaberFactions
description: 免费的 Factions 派系插件：圈地、力量值、掠夺、结盟宣战。
category: 社区互动
pricing: free
version: 版本未核实（GitHub 1.6.x 分支，MC 区间以官方发布为准）
tags: [派系, 圈地, 掠夺, PvP]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## SaberFactions 安装教程

### 用途

派系玩法服的核心插件：玩家建派系、圈地、攒力量值，和其他派系结盟或敌对，力量不够时领地会被掠夺。它是 FactionsUUID 的免费 fork，加了宽限期（开服初期禁掠夺）、小号系统、派系升级等掠夺服常用功能。

### 安装

从 GitHub 发布页下载对应服务端版本的 jar 放 `plugins/` 重启。经济和权限通常配合 Vault、LuckPerms。下载前确认构建对应的 MC 版本，派系插件对版本很敏感。

### 常用命令或配置要点

玩法参数（力量值、圈地成本、宽限期、升级）都在配置文件里，开服前先定好规则再调数值。命令体系沿用 Factions 的 `/f` 系列，具体以官方仓库说明为准。

### 注意事项

派系服规则一旦开服很难改，力量值和掠夺规则先在测试服跑一轮。注意它和付费的 FactionsUUID 不是同一个插件，教程和配置不能混用。

### 官方链接

- GitHub：<https://github.com/SaberLLC/Saber-Factions>
