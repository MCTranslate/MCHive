---
id: tokenmanager
name: TokenManager
description: 代币（Token）经济插件，带代币商店、出售手持物品和余额排行。
category: 经济交易
pricing: free
version: 3.2.8（2023 年更新，MC 版本以官方页面为准）
tags: [代币, 经济, 商店]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## TokenManager 安装教程

### 用途

给服务器加一种代币货币：玩家查余额、进代币商店买东西、把手持物品或整个背包卖成代币，还能看代币排行。支持 MySQL 跨服同步，也能通过 Vault 当服务器的主经济用。常见于监狱服、空岛服这类需要第二货币的玩法。

### 安装

jar 放 `plugins/` 重启即可，不强制依赖 Vault。跨服同步要在配置里开 MySQL 并让各子服连同一个库。

### 常用命令或配置要点

- `/token shop` 打开代币商店，`/token sell [all]` 出售手持物品或全部，`/token worth [all]` 估价，`/token top` 看排行。
- 商店商品在 `shops.yml` 里配，物品价值在 `worth.yml` 里配，消息在 `lang.yml`。
- 有开发者 API，其他插件可以读写玩家代币。

### 注意事项

官方 SpigotMC 页最后更新在 2023 年，新版本服务端先在测试服验证，别直接上正式服。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/tokenmanager.8610/>
