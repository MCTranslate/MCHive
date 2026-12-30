---
id: acidisland
name: AcidIsland
description: BentoBox 的酸岛玩法：小岛四周是会掉血的酸海。
category: 世界管理
pricing: free
version: 以官方页面为准（BentoBox 附属，版本需与 BentoBox 对齐）
tags: [空岛, AcidIsland, BentoBox]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## AcidIsland 安装教程

### 用途

BentoBox 的游戏模式附属：像空岛一样在小岛上生存，但四周不是虚空而是酸海，掉进去持续掉血，可以划船去别的岛。带团队、岛屿保护 flag 和蓝图。

### 安装

先装 BentoBox 并启动一次，再把 AcidIsland jar 放进 `plugins/BentoBox/addons/` 重启；它会生成世界和 `config.yml`，改完配置后如影响世界生成要删掉已生成的世界再重启。

### 常用命令或配置要点

- `/ai` 玩家主命令，`/ai team` 团队管理，`/acid` 管理员命令。
- 酸海伤害、药水效果、延迟在 `config.yml` 里调。

### 注意事项

它是附属不是独立插件，放错文件夹不会加载。老版独立 AcidIsland 已停更，不要和 BentoBox 版混装。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/acidisland.111257/>
- GitHub：<https://github.com/BentoBoxWorld/AcidIsland>
- 官方文档：<https://docs.bentobox.world/en/latest/gamemodes/AcidIsland/>
