---
id: bungeeguard
name: BungeeGuard
description: 给代理和子服之间加一层令牌验证，防玩家绕过代理直连子服冒充身份。
category: 安全管理
pricing: free
version: 1.4.0（MC 区间未核实；1.20.2+ 必须用 1.4.0 并轮换令牌）
tags: [群组服, 安全, 代理, 防直连]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## BungeeGuard 安装教程

### 用途

群组服的经典安全件：代理转发玩家时带一个秘密令牌，子服只接受带对令牌的连接。玩家就算知道子服 IP 直连进来，也冒充不了别人。作者是 LuckPerms 的作者 Luck。

### 安装

同一个 jar 分别装到代理和每个子服的 `plugins/`。代理端生成令牌后，把令牌填进各子服 `plugins/BungeeGuard/config.yml` 的 `allowed-tokens`。Velocity 本身也支持这套令牌机制，按官方文档选装法。

### 常用命令或配置要点

- 子服配置只填 `allowed-tokens` 这一项，里面只能有你的令牌，别混入其他内容。
- 1.4.0 修复了 BungeeCord 1.20.2+ 令牌可能泄露的问题，升级后务必轮换令牌。

### 注意事项

官方警告：某个 bungeeguard 点 com 站点提供的构建不是官方发布，可能带恶意软件，只从 GitHub 或 SpigotMC 下载。令牌等同密码，不要发到公开渠道。能做防火墙隔离子服端口时，防火墙和它一起上。

### 官方链接

- GitHub：<https://github.com/lucko/BungeeGuard/releases>
- SpigotMC：<https://www.spigotmc.org/resources/bungeeguard.79601/updates>
