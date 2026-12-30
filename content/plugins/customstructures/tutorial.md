---
id: customstructures
name: CustomStructures
description: 自定义结构生成插件：把 schematic 建筑按概率生成到新区块里。
category: 世界管理
pricing: free
version: 1.9.1（MC 1.13.2 - 1.21.x，需 WorldEdit 7.0.0+ 和 Java 16+）
tags: [结构生成, schematic, 世界]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## CustomStructures 安装教程

### 用途

把自己建的建筑存成 schematic，插件会在新生成区块时按设定的概率、生物群系和高度把建筑放进世界，类似原版村庄和神庙的生成方式。支持随机旋转，箱子、酿造台、熔炉可以配战利品表。

### 安装

先装 WorldEdit 7.0.0 以上，再把本插件 jar 放进 `plugins/` 重启。结构文件放 `plugins/CustomStructures/schematics/`，每个结构一个 yml 配置放在 `structures/` 文件夹。

### 常用命令或配置要点

- `/cstructure` 看插件信息，`/cstructure reload` 重载，`/cstructure list` 列出已加载的 schematic。
- `/cstructure test <schematic名>` 在当前位置试粘贴，检查效果。
- 生成概率、生物群系限制、战利品在每个结构的 yml 里配。

### 注意事项

结构只在新区块生成，已探索区域不会补。生成概率调太高会到处是建筑且拖慢跑图，先在测试世界调好参数。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/custom-structures.38249/>
- GitHub：<https://github.com/ryandw11/CustomStructures/releases>
