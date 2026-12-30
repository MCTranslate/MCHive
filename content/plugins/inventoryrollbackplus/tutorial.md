---
id: inventoryrollbackplus
name: InventoryRollbackPlus
description: 背包备份回滚插件：死亡/进出服自动存档，管理员可恢复玩家背包。
category: 运维工具
pricing: free
version: 1.8.6（MC 1.8 - 26.4）
tags: [背包, 回滚, 备份]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## InventoryRollbackPlus 安装教程

### 用途

自动备份玩家背包：死亡、加入、离开、切换世界时各存一份（默认死亡存 50 份、其余各 10 份），包含背包、末影箱、位置、血量、饥饿和经验。玩家因卡服、 griefing 丢了东西，管理员开菜单就能恢复。

### 安装

jar 放 `plugins/` 重启即开始记录，无必需前置。存储可用 YAML 或 MySQL，配置里切换。

### 常用命令或配置要点

- `/irp restore [玩家]` 打开备份菜单查看和恢复。
- `/irp forcebackup <all/玩家>` 手动备份，`/irp version` 看版本。
- 恢复权限默认只有 OP（`inventoryrollbackplus.restore`），只看不恢复是 `inventoryrollbackplus.viewbackups`。

### 注意事项

恢复会覆盖玩家当前背包，操作前先和玩家确认，并留意刷物品风险（一键恢复整包功能默认要在配置里手动开启）。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/inventory-rollback-plus-1-8-26-4.85811/>
- Modrinth 更新日志：<https://modrinth.com/plugin/inventoryrollbackplus/changelog>
