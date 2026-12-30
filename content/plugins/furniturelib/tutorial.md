---
id: furniturelib
name: FurnitureLib
description: 盔甲架家具模型的前置库，本身不提供家具，需配合 DiceFurniture 等插件。
category: 开发前置
pricing: free
version: 3.3.3（MC 版本以官方页面为准）
tags: [前置, 家具, 盔甲架]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## FurnitureLib 安装教程

### 用途

Ste3et 的前置库：用发包方式管理盔甲架拼成的 3D 模型，避免真实实体带来的负担。它本身不给玩家家具，要配合 DiceFurniture、FurnitureMaker 等上层插件使用。

### 安装

先装 ProtocolLib，再把 FurnitureLib jar 放 `plugins/` 重启；上层家具插件按各自说明安装。

### 常用命令或配置要点

- 普通服主基本不用直接配它，重点是版本要和 ProtocolLib、上层家具插件对齐。
- 开发者可通过 Maven/Gradle 依赖接入，坐标见官方 README。

### 注意事项

只装 FurnitureLib 看不到任何家具，这是正常现象。升级前先确认上层插件支持新版，模型数据做好备份。

### 官方链接

- Modrinth：<https://modrinth.com/mod/furniturelib>
- GitHub：<https://github.com/Ste3et/FurnitureLib>
