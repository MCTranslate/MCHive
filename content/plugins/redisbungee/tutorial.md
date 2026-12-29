---
id: redisbungee
name: RedisBungee
description: 多代理群组服同步玩家数据：跨代理也能查在线、发消息。原版停更，用 fork。
category: 运维工具
pricing: free
version: 0.12.6（fork 版，MC 1.21.4 口径；原版已停更）
tags: [群组服, Redis, 代理, 同步]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## RedisBungee 安装教程

### 用途

一个群组服挂多个 BungeeCord/Velocity 代理时，各代理默认不知道其他代理上的玩家。RedisBungee 用 Redis 在代理之间同步玩家数据，让跨代理查在线、发消息、显示人数成为可能。原版已停更，现在维护的是 ProxioDev 的 fork（ValioBungee）。

### 安装

这是代理端插件，装在每个 BungeeCord/Velocity 代理上，并需要一个 Redis 服务。单代理的服不需要它。部署细节看 fork 的 wiki。

### 常用命令或配置要点

配置要点是 Redis 连接和各代理的标识，多个代理必须连同一个 Redis。改配置前先在测试网络验证玩家跨代理显示是否正常。

### 注意事项

Redis 不要不加防护暴露在公网，设密码并限制访问来源。fork 与原版的配置不完全一致，不要照原版旧教程抄。

### 官方链接

- GitHub（fork）：<https://github.com/ProxioDev/RedisBungee>
- Wiki：<https://github.com/ProxioDev/RedisBungee/wiki>
