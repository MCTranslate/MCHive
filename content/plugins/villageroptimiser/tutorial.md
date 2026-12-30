---
id: villageroptimiser
name: VillagerOptimiser
description: 免费降村民寻路开销的老插件，只支持 MC 1.14.2 - 1.16.5。
category: 性能优化
pricing: free
version: MC 1.14.2 - 1.16.5（已过时）
tags: [村民, 优化, 停更]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## VillagerOptimiser 安装教程

### 用途

1.14 村民会频繁寻路找床、工作站和集合点，很吃 CPU。这个插件让村民默认每 30 秒才做一次这类搜索，降低村民 tick 开销，村民其他行为照常。

### 安装

jar 放 `plugins/` 重启，生成 VillagerOptimiser 配置文件夹。要求 MC 1.14.2 或更高（且是 2019 年 6 月 19 日补丁之后的构建）。

### 常用命令或配置要点

- 配置里只调搜索间隔一个核心项，间隔越长越省性能，村民找工作站也越慢。

### 注意事项

1.14.4 之后原版已大体修了这个问题，插件收益明显变小；且只支持到 1.16.5，新版本服不要用，村民性能改用服务端自身的激活范围等设置。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/villager-optimiser-1-14-2-1-16-5.68517/>
