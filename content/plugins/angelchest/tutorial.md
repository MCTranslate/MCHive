---
id: angelchest
name: AngelChest
description: 死亡后物品进一个受保护的箱子，不会被别人捡走。免费版和付费 Plus 版。
category: 功能插件
pricing: freemium
version: 14.0.0-RC5 免费版（测试 MC 1.21 / 26.1 - 26.3，Plus 为付费版）
tags: [死亡箱子, 墓碑, 保护]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

> **付费声明**：本插件有免费版，也有付费的 Premium/Plus 版，免费版功能受限（见正文）。付费版请通过下方官方链接购买；本站只提供文档说明，**不提供 jar 下载**。

## AngelChest 安装教程

### 用途

玩家死亡时背包物品不掉一地，而是进一个 AngelChest 箱子，锁定一段时间，超时才掉出内容。能配传送到箱子、把箱子取回身边，配合 Vault 还能收费。免费版只修 bug，新功能在付费的 Plus 版。

### 安装

从 SpigotMC 下载免费版 jar 放 `plugins/` 重启，配置自动生成并随版本更新。Plus 版在 SpigotMC 单独购买。

### 常用命令或配置要点

- 权限 `angelchest.use`：死亡时生成 AngelChest。
- 权限 `angelchest.protect`：箱子受保护，别人开不了。注意这两个权限的默认授予范围，装完用小号验证别人能不能开你的箱子。
- 锁定时间、收费等在 config.yml 里配；部分选项标注为 Plus 专属。

### 注意事项

死亡惩罚变轻会影响玩法平衡，锁定时间和取回费用先想清楚。免费版和 Plus 版功能差异看官方页对比，不要照 Plus 的教程配免费版。

### 官方链接

- SpigotMC（免费版）：<https://www.spigotmc.org/resources/angelchest-free.60383/>
- SpigotMC（Plus 付费版）：<https://www.spigotmc.org/resources/angelchestplus.88214/>
