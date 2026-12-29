---
id: signedvelocity
name: SignedVelocity
description: 让 Velocity 代理端能取消或改写玩家消息和命令，不和聊天签名打架。
category: 开发前置
pricing: free
version: 版本未核实（Velocity 3.4.0+ / Paper 1.20+，Java 21+）
tags: [Velocity, 聊天, 代理, 前置]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## SignedVelocity 安装教程

### 用途

Velocity 群组服的配套件：聊天过滤、命令拦截这类插件装在代理端时，取消或改写消息容易和 1.19+ 的聊天签名链冲突，导致消息重复或被踢。SignedVelocity 把代理端的处理结果同步给子服，解决这个同步问题。本身不做过滤，是给其他插件用的前置。

### 安装

必须双端都装：Velocity 装 SignedVelocity-Proxy，每个子服装对应平台的后端版（Paper/Sponge/Fabric 等）。要求 Java 21+、Velocity 3.4.0+、Paper 1.20+。

### 常用命令或配置要点

没有玩家命令，装好后由依赖它的聊天/命令插件自动使用。装完用测试账号在代理层触发一次消息取消，确认不重复、不掉线。

### 注意事项

重要：Proxy 版 1.3.0 之前的版本有严重漏洞，可被用来篡改任意玩家输入甚至提权，必须升级到最新版；后端版不受影响。

### 官方链接

- Modrinth：<https://modrinth.com/mod/7IbzD4Zm>
- GitHub：<https://github.com/4drian3d/SignedVelocity>
