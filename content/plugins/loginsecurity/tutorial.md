---
id: loginsecurity
name: LoginSecurity
description: 免费轻量登录插件，注册、登录、改密等基本功能齐全。
category: 安全管理
pricing: free
version: 3.3.1（MC 1.8 - 1.21）
tags: [登录]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## LoginSecurity 安装教程

### 用途

lenis0012 的老牌登录插件，2012 年就有，主打简单轻量：密码加密存储、未登录时隐藏位置和背包、短时间掉线免重输密码（会话登录），带新玩家验证码和多语言。

### 安装

jar 放 `plugins/` 重启即可。想隐藏未登录玩家背包需要另装 ProtocolLib（可选）。

### 常用命令或配置要点

- 玩家用 `/register <密码>` 注册、`/login <密码>` 登录、`/changepass <旧> <新>` 改密、`/logout` 登出。
- 管理用 `/lac`（含删密码、改密、重载），权限 `ls.admin`。
- 会话登录时长和验证码在配置里调，公网服别把会话开太长。

### 注意事项

更新较慢，SpigotMC 评论区有人报告安全问题，公网大服选用前先评估；功能比 AuthMe 少，没有邮箱找回等。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/loginsecurity.19362/>
- GitHub：<https://github.com/lenis0012/LoginSecurity>
