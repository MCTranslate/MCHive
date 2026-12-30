---
id: crazyauctions
name: Crazy Auctions
description: 拍卖行插件：上架物品、竞价购买，可收上架费和交易税。
category: 经济交易
pricing: free
version: 版本未核实（以官方 Modrinth/Hangar 页面为准）
tags: [拍卖行, 交易]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## Crazy Auctions 安装教程

### 用途

CrazyCrew 的拍卖行插件：玩家上架物品卖给全服，其他人竞价或直接买。能收上架费、成交抽税，黑名单物品禁上架，通过 Vault 支持多种经济。开源（MIT）。

### 安装

从 Modrinth 或 Hangar 下对应你 MC 版本的构建，放 `plugins/` 重启；需要先有 Vault 和一个经济插件。老 Spigot 构建已停在 1.19.4 一带，新版本用 Paper/Purpur/Folia 构建。

### 常用命令或配置要点

- `/crazyauctions version` 看版本，报 bug 时官方要求附上这个输出。
- 上架费、税率、黑名单（材质或带特定标签的物品）在配置里设。
- 命令与权限见官方文档站。

### 注意事项

官方说明非最新 MC 版本的构建不受支持，升级服务端前先确认有对应构建。

### 官方链接

- GitHub：<https://github.com/Crazy-Crew/CrazyAuctions>
- 官方文档：<https://docs.crazycrew.us/mods/crazyauctions/>
