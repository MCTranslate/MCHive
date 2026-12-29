---
id: supervanish
name: SuperVanish
description: 让管理员完全隐身：玩家看不到人，也看不到进服和 Tab 列表。
category: 玩家管理
pricing: free
version: 6.2.18（MC 区间未核实，api-version 1.13）
tags: [隐身, 管理员, 巡查]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## SuperVanish 安装教程

### 用途

管理员隐身插件：隐身后普通玩家看不到你，也不会在 Tab 列表和进服消息里露馅，适合暗中观察可疑玩家。可选联动 ProtocolLib、LibsDisguises、dynmap 等。

### 安装

从 SpigotMC 下载 jar 放 `plugins/` 重启。维护者说明时间有限，更新和测试节奏不快，新版本服务端先小范围试。

### 常用命令或配置要点

- 主命令 `/sv`，别名 `/supervanish`、`/vanish`、`/v`。
- 权限：`sv.use` 自己隐身，`sv.see` 看见其他隐身的管理员，`sv.*` 是全部权限，只给最高管理。

### 注意事项

隐身不是万能的：聊天、指令回显、其他插件的玩家列表都可能暴露。正式巡查前用小号验证一遍玩家视角。

### 官方链接

- GitHub：<https://github.com/LeonMangler/SuperVanish>
- SpigotMC：<https://www.spigotmc.org/resources/supervanish-be-invisible.1331/>
