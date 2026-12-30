---
id: lpx
name: LPX
description: 付费数据包层防崩服插件，拦 Netty 崩服包和数据包刷屏。
category: 安全管理
pricing: paid
version: 3.9.5（MC 1.8 起至 26.1，以 BuiltByBit 页面为准）
tags: [防崩服, 数据包, 付费插件]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

> **付费声明**：本插件为**付费插件**，需通过下方官方渠道购买后才能使用；本站只提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**。购买前请确认价格、授权范围与版本支持。

## LPX 安装教程

### 用途

LPX AntiPacketExploit 在数据包层做防护，主打拦 Netty 崩服包、数据包刷屏，带数据包日志和误报排查工具，兼容 Printer/Schematica 打印模式。无前置依赖，需要 Java 17+。它不管红石卡服机、复制和 DDoS。

### 安装

在 BuiltByBit 购买，jar 放子服 `plugins/`；授权要去作者 Discord 申请，官方说可能要等最多 24 小时，授权只对一个网络有效。别等被攻击了才买。

### 常用命令或配置要点

- `/lpx alerts` 开关警报，`/lpx reload` 重载配置，`/lpx gui` 打开界面。
- `/lpx clear` 清旧数据包日志，`/lpx kick <玩家> <消息>` 断开玩家连接。
- 每项检查可单独开关和改阈值，出现误踢先看数据包日志再调。

### 注意事项

与 ProtocolLib 5.0.0 以下版本、Arclight 不兼容。价格以 BuiltByBit 页面为准。

### 官方链接

- BuiltByBit：<https://builtbybit.com/resources/lpx-antipacketexploit.15709/>
