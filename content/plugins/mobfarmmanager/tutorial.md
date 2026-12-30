---
id: mobfarmmanager
name: MobFarmManager
description: 付费实体与方块限额插件，按区块限制生物、漏斗等数量。
category: 性能优化
pricing: paid
version: 以官方页面为准（称支持 MC 1.7.10 - 1.21）
tags: [实体限额, 付费插件]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

> **付费声明**：本插件为**付费插件**，需通过下方官方渠道购买后才能使用；本站只提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**。购买前请确认价格、授权范围与版本支持。

## MobFarmManager 安装教程

### 用途

Zrips 的付费插件，按区块给生物和方块设上限，比如一个区块最多多少只猪、多少个漏斗/刷怪笼/活塞，防止刷怪塔和动物农场把服务器拖垮；还能控制漏斗传输速率、分组相邻区块一起计数。

### 安装

购买后先装必需前置 CMILib，再装本插件，重启后改配置。

### 常用命令或配置要点

- 限额在配置里按生物和方块类型逐项设，改完重载生效；设太低会直接清掉玩家已有的生物，先公告再收紧。
- AutoClean 定期检查玩家周围过密的农场，间隔和忽略世界都在配置里。
- 绕过限额的权限形如 `mfm.bypasslimit.<类型>`，别随手给玩家。

### 注意事项

清理逻辑本身也有开销，生物生成频繁的服先测性能影响。价格以 SpigotMC 页面为准。

### 官方链接

- SpigotMC 讨论页：<https://www.spigotmc.org/threads/mob-farm-manager-supports-1-7-10-up-to-1-21-hopper-support-paid.106779/page-13>
- CMILib：<https://github.com/Zrips/CMILib>
