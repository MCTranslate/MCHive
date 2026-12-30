---
id: fastlogin
name: FastLogin
description: 免费开源的正版自动登录插件，离线服里让正版玩家免输密码。
category: 安全管理
pricing: free
version: 以官方页面为准（Spigot 1.8.8+，Java 17+）
tags: [登录, 正版验证]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## FastLogin 安装教程

### 用途

给离线模式服用的：检测玩家是不是正版账号，是的话走 Mojang 验证自动登录，跳过登录插件的密码步骤；离线玩家照常输密码。支持 BungeeCord/Waterfall/Velocity 代理和多种登录插件，也能自动注册新正版玩家。

### 安装

单服：先装 ProtocolLib，再装 FastLogin，服务端保持离线模式，并已装好一个登录插件。代理服：代理和子服都要装，按 GitHub 说明开代理支持、填 allowed-proxies，并确保子服只能经代理访问（防火墙）。

### 常用命令或配置要点

- `/premium [玩家]` 把账号标记为正版，`/cracked [玩家]` 标记为离线账号。
- 数据库配置在代理端检查，BungeeCord 默认不支持 SQLite，一般改 MySQL/MariaDB。

### 注意事项

它只是登录插件的补充，不能单独当登录系统用；子服端口没做防火墙时，自动登录反而是安全隐患。

### 官方链接

- GitHub：<https://github.com/TuxCoding/FastLogin>
