---
id: bungeetablistplus
name: BungeeTabListPlus
description: BungeeCord 跨服 Tab 列表插件：全网玩家列表、按服务器分组、自定义槽位。
category: 美化
pricing: free
version: 3.6.7（BungeeCord 插件，MC 版本以官方页面为准）
tags: [Tab列表, 跨服, BungeeCord]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## BungeeTabListPlus 安装教程

### 用途

装在 BungeeCord 代理端的 Tab 列表插件：把全网玩家显示在一个 Tab 里，可按服务器分组、管理组单独显示，槽位文字/图标/延迟都可自定义，还能和 vanish 插件联动隐藏隐身玩家。

### 安装

主插件放 BungeeCord 的 `plugins/`；推荐把下载包里的 BungeeTabListPlus_BukkitBridge 一并装到每个子服，子服数据才能完整显示。注意它只支持 BungeeCord/Waterfall，不支持 Velocity。

### 常用命令或配置要点

- Tab 布局在 `tabLists/` 下的 yml 文件里配，可建多份布局用 `showTo` 和 `priority` 决定谁看哪份。
- 占位变量（如 `{server}`、`{fillplayers}`）见 GitHub wiki 的 Placeholders 页。

### 注意事项

新版要求较新的 BungeeCord 构建（3.6.7 需 build #1990 以上），升级前核对。配置比较复杂，先用默认布局跑通再改。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/bungeetablistplus.313/>
