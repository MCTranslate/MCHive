---
id: antipopup
name: AntiPopup
description: 去掉 1.19+ 的聊天举报系统和进服弹窗警告。
category: 聊天美化
pricing: freemium
version: 13.3（MC 1.17 - 26.3，另有付费 Pro 版）
tags: [聊天举报, 弹窗, 签名]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

> **付费声明**：本插件有免费版，也有付费的 Premium/Plus 版，免费版功能受限（见正文）。付费版请通过下方官方链接购买；本站只提供文档说明，**不提供 jar 下载**。

## AntiPopup 安装教程

### 用途

MC 1.19 引入聊天举报后，玩家进服会看到安全档案相关的弹窗警告。AntiPopup 用数据包把聊天举报系统和这个弹窗一起去掉，服务器不强制安全档案时也能挡住弹窗。支持 Paper/Spigot/Folia 以及 Velocity、BungeeCord。

### 安装

jar 放 `plugins/` 重启即可，基本不用配。官方建议在控制台跑一次 `antipopup setup`，它会关掉 server.properties 里的 `enforce-secure-profile`。BungeeCord 上用 ViaVersion 的话还要装它的 ViaVersion 附属。

### 常用命令或配置要点

- `antipopup setup`：控制台执行，关掉 enforce-secure-profile。
- `antipopup reload`：重载配置。

### 注意事项

它改的是聊天签名和举报行为，装之前想清楚服务器的聊天管理靠什么：自己的过滤和处罚体系要能接住。个别插件可能和它冲突，出现问题先看官方 FAQ。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/%E2%9C%A8-antipopup-no-chat-reports-and-popup-%E2%9C%A8.103782/>
- GitHub：<https://github.com/KaspianDev/AntiPopup>
