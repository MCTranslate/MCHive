---
id: treasury
name: Treasury
description: 经济 API 库插件，给商店和经济插件之间做标准化接口。
category: 开发前置
pricing: free
version: 2.0.1（MC 1.7 - 1.20）
tags: [API, 经济接口, 前置]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

## Treasury 安装教程

### 1. 用途

它不存钱、不发钱，是 Vault 的同类竞品：经济插件把服务注册到 Treasury，商店等插件通过 Treasury 调用，双方不用互相适配。普通服主一般不用主动装，除非某个插件要求它做前置。

### 2. 安装

有插件明确要求时，从 Hangar 或 SpigotMC 官方页下载 jar 放入 `plugins/` 重启即可。

本站不提供 jar 下载，请从下方官方链接获取。

### 3. 常用命令或配置要点

官方 wiki 提到 `/treasury economy info` 查看当前经济提供方、`/treasury economy migrate` 在经济插件之间迁移数据。开发者接入看官方 wiki 和 Javadoc。

### 4. 注意事项

装了 Treasury 不等于有了经济系统，还需要一个真正提供余额的经济插件。生态规模小于 Vault，选插件时先确认对方支持哪套 API。

### 5. 官方链接

- [Hangar 官方页](https://hangar.papermc.io/ArcanePlugins/Treasury)
- [SpigotMC 官方页](https://www.spigotmc.org/resources/treasury.99531/)
