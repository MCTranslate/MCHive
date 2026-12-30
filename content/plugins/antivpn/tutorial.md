---
id: antivpn
name: AntiVPN
description: 免费拦 VPN 进服的老插件，靠 getipintel 数据库判断 IP。
category: 安全管理
pricing: free
version: 版本未核实（老插件，以 SpigotMC 页面为准）
tags: [反VPN, 停更]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## AntiVPN 安装教程

### 用途

brooky1010 的免费插件，玩家进服时查 IP 是否为 VPN，是的话按配置踢出或只记录。数据来自 getipintel，插件本身免费。

### 安装

jar 放 `plugins/` 重启。配置里必须填一个有效的邮箱用于访问 IP 数据库，不改默认值可能被数据库封。

### 常用命令或配置要点

- `/avpn check <玩家>` 手动查某个玩家是否在用 VPN。
- 配置可调判定概率阈值、白名单 IP、是否踢出、查询缓存和限额保护。

### 注意事项

插件很老，数据库也不是百分百准，会误伤正常玩家；新服更建议用仍在维护的反 VPN 方案，且先只记录观察再开踢人。同名插件很多，下载认准作者和页面。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/antivpn-free.39488/>
