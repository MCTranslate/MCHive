---
id: hyperconomy
name: HyperConomy
description: 老牌全能经济商店插件，招牌是随供需浮动的动态价格，已基本停更。
category: 经济交易
pricing: free
version: v0.975.5（MC 1.11 及更早，已过时）
tags: [经济, 商店, 动态价格]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## HyperConomy 安装教程

### 用途

早年的全能经济+商店插件：箱子商店、告示牌商店、区域商店、玩家间交易都有，招牌功能是按双曲曲线随库存供需浮动的动态价格，还能建多套互相竞争的经济（城镇/王国各一套）。自带经济，也能通过 Vault 接已有经济插件。

### 安装

jar 放 `plugins/` 重启。想接现有经济就同时装 Vault 和你的经济插件；价格等设置可以用 jar 自带的 GUI 编辑器改（双击 jar 打开）。

### 常用命令或配置要点

- 价格下限/上限、静态价、初始价、销售税/购买税、无限库存都可配。
- 支持 MySQL 和 SQLite；用不上的功能模块可以关掉。
- 命令和权限较多，按官方 wiki 的 Commands/Permissions 页查。

### 注意事项

原版最后版本停在 MC 1.11 时代，基本停更，新版本服务端不要指望能跑。有个适配 1.16 的 HyperConomyX 分支，但同样多年没更新。只建议老版本服或研究用途。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/hyperconomy.4602/>
- GitHub：<https://github.com/patrick-layden/HyperConomy>
