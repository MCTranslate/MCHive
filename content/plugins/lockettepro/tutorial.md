---
id: lockettepro
name: LockettePro
description: Lockette 的重写版告示牌锁，性能好、可定制。官方版停在 1.19。
category: 领地保护
pricing: free
version: 2.11.1（MC 1.14 - 1.19.4；另有 fork 的 1.21 构建未充分测试）
tags: [锁箱子, 告示牌, 保护]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## LockettePro 安装教程

### 用途

和 BlockLocker 同类：手持告示牌右键箱子等可锁方块上锁，信息记在牌子上，不用数据库。它是原版 Lockette 的深度重写，行为和原版一致，性能和可定制性更好。

### 安装

jar 放 `plugins/`，建议同时装 ProtocolLib（UUID 支持需要它）。重启生成配置后改 config.yml，用 `/lock reload` 生效。官方版支持到 1.19.4；1.21 服务端有 NyaaCat fork 的构建，官方标注未充分测试，先在测试服验证。

### 常用命令或配置要点

- 主命令 `/lock`，别名 `/lockit`、`/lockette`、`/lockettepro`。
- `/lock <行号> <玩家>` 编辑牌子，`/lock reload` 重载配置（权限 `lockettepro.reload`）。
- 管理员强拆锁权限 `lockettepro.admin.break`。

### 注意事项

官方提醒：不熟悉的功能不要先开再看 wiki，尤其锁过期功能不建议启用。Towny 服在野外上锁还需要额外权限节点。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/lockettepro-for-1-14-to-1-19.74354/>
- GitHub（fork）：<https://github.com/NyaaCat/LockettePro>
