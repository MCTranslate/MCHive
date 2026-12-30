---
id: ipwhitelist
name: IPWhitelist
description: 免费老插件，只允许代理 IP 连子服，防止绕过 BungeeCord 直连。
category: 安全管理
pricing: free
version: 版本未核实（老插件，Spigot 1.7.5+ 时代）
tags: [代理安全, 停更]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## IPWhitelist 安装教程

### 用途

装在每个 Spigot 子服上（不装代理），只接受白名单 IP 的连接，一般就是 BungeeCord 代理的 IP，防止玩家绕过代理直连离线子服冒充他人。

### 安装

每个子服都装，重启后经代理进一次服让它自动把代理 IP 加白，或手动加。确认无误后把配置里的 setup 关掉。

### 常用命令或配置要点

- `/ipwl addip <IP>` 加白，`/ipwl remip <IP>` 移除，`/ipwl list` 查看，`/ipwl reload` 重载。
- `/ipwl setup` 开设置模式，`/ipwl debug` 看连接来源 IP；权限 `ipwhitelist.setup`。

### 注意事项

插件很老，现在更推荐用防火墙只放行代理 IP，或用 BungeeGuard 这类仍在维护的方案；插件只是没法用防火墙时的替代。

### 官方链接

- SpigotMC：<http://www.spigotmc.org/resources/ipwhitelist.61/>
- GitHub：<https://github.com/CraftMinecraft/IPWhitelist>
