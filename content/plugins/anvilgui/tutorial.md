---
id: anvilgui
name: AnvilGUI
description: 铁砧输入开发库：用铁砧界面让玩家输入文字。
category: 开发前置
pricing: free
version: 以官方仓库为准（具体版本号与 MC 区间未核实）
tags: [API, GUI, 前置]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

## AnvilGUI 安装教程

### 1. 用途

给插件开发者用的库：弹出铁砧界面收集玩家输入的文字，比如改名、搜索、输入数量。服主通常不用单独装，它一般被打包进使用它的插件里。

### 2. 安装

它不是放进 plugins/ 就能用的插件，而是开发者通过 Maven 引入并 shade 进自己插件的库。服主看到某插件提到 AnvilGUI，一般无需额外操作。

本站不提供 jar 下载，请从下方官方链接获取。

### 3. 常用命令或配置要点

开发者用法看 GitHub README：引入依赖、shade 并 relocate 包名，用 Builder 构建界面。注意它基于 Spigot mappings，Paper 插件有额外要求，README 有说明。

### 4. 注意事项

如果某个插件报错提到 AnvilGUI 版本问题，那是该插件打包的库版本与服务端不匹配，要等该插件更新，单独下载 AnvilGUI 放进 plugins/ 解决不了。

### 5. 官方链接

- [源码 GitHub](https://github.com/WesJD/AnvilGUI)
