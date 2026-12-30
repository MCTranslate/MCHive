---
id: deluxechat
name: DeluxeChat
description: 付费聊天格式插件：悬停提示、点击执行命令、按组分格式。
category: 聊天美化
pricing: paid
version: 版本未核实（官方配置文档写到 MC 1.13，现行销售与更新状态未核实）
tags: [聊天, 格式, 付费插件]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

> **付费声明**：本插件为**付费插件**，需通过下方官方渠道购买后才能使用；本站只提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**。购买前请确认价格、授权范围与版本支持。

## DeluxeChat 安装教程

### 用途

clip 的付费聊天插件：在配置里按组定义多套聊天格式，名字和前缀可带悬停提示、点击建议或执行命令，占位符走 PlaceholderAPI，支持 BungeeCord 跨服聊天。

### 安装

通过官方渠道购买后下载，装到子服；1.12 以上版本必须装 PlaceholderAPI。跨服功能按官方 wiki 的 BungeeCord 安装页配置。

### 常用命令或配置要点

- `/dchat` 看版本信息，`/dchat reload` 重载（权限 `deluxechat.admin`）。
- 所有格式都在 `config.yml` 的 `formats` 下，必须保留 `default` 模板，优先级数字越大越靠后。

### 注意事项

老牌付费插件，公开文档年代较久，现行价格、更新和版本支持未核实，购买前务必在官方页确认还卖不卖、支不支持你的服务端版本。不要下载来路不明的 jar。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/deluxechat.1277/>
- GitHub（配置文档）：<https://github.com/HelpChat/DeluxeChat-Configs>
