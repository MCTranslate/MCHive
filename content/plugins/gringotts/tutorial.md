---
id: gringotts
name: Gringotts
description: 实物货币经济插件：钱就是绿宝石等真实物品，存在箱子金库里。
category: 经济交易
pricing: free
version: 版本未核实（Hangar 固定版标 MC 1.18.2 - 1.20.1，以官方页面为准）
tags: [经济, 实物货币]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## Gringotts 安装教程

### 用途

和普通数字余额经济不同：货币是真实物品（默认绿宝石，可配多种面额自动换算，如绿宝石和绿宝石块）。钱存在玩家背包、末影箱或自己建的金库箱子里，通过 Vault 和其他经济插件对接。适合想要实体货币玩法的生存服。

### 安装

必须先装 Vault，再把 Gringotts 放 `plugins/` 重启。存钱要建金库：一个箱子（或发射器/熔炉）加一块声明为金库的告示牌。

### 常用命令或配置要点

- 配置里定货币物品和面额、哪些容器能存钱（背包/末影箱/金库）。
- 3.0.0 改了数据存储格式，从旧版升级要按官方 README 手动迁移数据库，升级前务必备份 `Gringotts` 文件夹。

### 注意事项

实物货币意味着钱能被偷、能掉，玩法上要想清楚。Towny 支持已拆成单独的附属插件，需要的话另装。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/gringotts.42071/>
- Hangar：<https://hangar.papermc.io/nikosgram/Gringotts>
- GitHub：<https://github.com/nikosgram/gringotts>
