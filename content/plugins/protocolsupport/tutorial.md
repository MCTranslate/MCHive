---
id: protocolsupport
name: ProtocolSupport
description: 让 1.4.7 到 1.18 的老客户端进 1.18.1 服务端。已停更，只适合老服。
category: 跨版本
pricing: free
version: 1.18.1-1（服务端 Spigot 1.18.1，客户端 1.4.7 - 1.18）
tags: [跨版本, 老客户端, 协议]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## ProtocolSupport 安装教程

### 用途

跨版本插件的另一条路线：不像 ViaVersion 那样让新客户端进老服，它是让一大批老客户端（低至 1.4.7）进 1.18.1 的服务端。最后版本停在 2021 年，新版本服务端用不了。

### 安装

只适用于 1.18.1 服务端：jar 放 `plugins/` 后完整重启。官方明确说不能动态加载/卸载，`/reload` 会被它拦下。

### 常用命令或配置要点

装上基本不用配命令，玩家用老客户端直接连即可。老客户端看新方块、新物品会有显示差异，这是协议转换的固有限制。

### 注意事项

新服不要选它：维护已停，服务端版本被钉死在 1.18.1。现代跨版本需求看本站的 ViaVersion / ViaBackwards 条目。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/protocolsupport.7201>
- GitHub：<https://github.com/ProtocolSupport/ProtocolSupport>
