---
id: bankplus
name: BankPlus
description: 银行插件：存款、在线/离线利息、贷款，基于 Vault 经济。
category: 经济交易
pricing: free
version: 6.4（SpigotMC 标测试 MC 1.21）
tags: [银行, 利息, 经济]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

## BankPlus 安装教程

### 用途

给玩家一个和钱包分开的银行账户：存钱、取钱、吃利息（在线和离线利息可分开设）、贷款，支持多个银行和 MySQL 存储。基于 Vault，需要已有经济插件。

### 安装

先装 Vault 和经济插件（如 EssentialsX），再把 BankPlus 放 `plugins/` 重启。较新版本面向 MC 1.21+ / Java 21，老服务端先核对版本要求。

### 常用命令或配置要点

- 主命令 `/bankplus`（别名 `bank`、`bp` 等），银行界面和利息规则在配置里设。
- 利息开关、利率、贷款条件、账户容量上限都可按权限组区分。

### 注意事项

利息是凭空生钱，利率设高了会通胀，先算好再开。讨论区有人反馈过 MySQL 存数据的问题，用 MySQL 前先备份并在测试服验证。

### 官方链接

- SpigotMC：<https://www.spigotmc.org/resources/%E2%9C%A8-bankplus-%E2%9C%A8.93130/reviews>
