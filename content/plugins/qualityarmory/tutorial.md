---
id: qualityarmory
name: QualityArmory
description: 枪械插件：80 多种武器加自带资源包，不替换原版物品。
category: 功能插件
pricing: free
version: 以官方页面为准（Hangar / SpigotMC）
tags: [枪械, 武器, 资源包]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## QualityArmory 安装教程

### 用途

和 CrackShot 类似的枪械插件，区别是自带资源包并自动发给玩家，枪械有模型外观且不替换原版物品。内置 80 多种武器、7 种弹药、商店和合成台，也能把 CrackShot 的武器配置转换过来。

### 安装

从 Hangar 或 SpigotMC 下载 jar 放进 `plugins/` 重启。资源包默认在玩家用 `/qa` 命令或拿起自定义物品时发送，可在配置里改成进服发送。

### 常用命令或配置要点

- `/qa give <枪/弹药>` 发放物品，`/qa craft` 打开合成，`/qa shop` 打开商店，`/qa reload` 重载配置。
- 权限以 `qualityarmory.*` 为主。
- 自定义枪械在插件文件夹里加 yml 文件，配合资源包模型，官方 wiki 有教程。

### 注意事项

和 EssentialsX 有个已知冲突：传送后无敌时间会让玩家打不中，官方建议把 EssentialsX 配置里的 `teleport_vulnerability` 改为 0。资源包发送方式先想好再开服。

### 官方链接

- Hangar：<https://hangar.papermc.io/Lorenzo0111/QualityArmory>
- 配置 wiki：<https://www.spigotmc.org/wiki/qualityarmory-config-options-and-settings/>
