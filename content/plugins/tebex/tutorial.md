---
id: tebex
name: Tebex
description: 服务器网店平台（原 Buycraft）：免费开店抽成收费，插件负责游戏内发货。
category: 经济交易
pricing: freemium
version: 版本未核实（以官方 GitHub Releases 为准）
tags: [网店, 充值, 付费服务]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
---

> **付费声明**：本插件为**免费版 + 付费版**（freemium），付费部分需通过下方官方渠道购买；本站只提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**。购买前请确认价格、授权范围与版本支持。

## Tebex 安装教程

### 用途

给服务器开网店的平台（原 Buycraft）：玩家在网页买礼包/会员，Tebex 收款并处理税务、拒付，服务器上的 Tebex 插件自动执行你设好的发货命令。开店免费，但每笔销售抽成，另有付费 Plus 计划（自定义域名等），具体费率以官网定价页为准。

### 安装

先在 tebex.io 注册建店，再从官方 GitHub Releases 下载对应平台的插件 jar 放 `plugins/` 重启，用管理员身份运行 `tebex.secret <密钥>`（密钥在 creator.tebex.io 的 Game Servers 里）把服务器和店铺绑定。

### 常用命令或配置要点

- `tebex.help` 看本平台可用命令（代理端命令集较少）。
- 商品、价格、发货命令都在 Tebex 网页后台配，插件只负责约每两分钟拉取订单发货。
- 密钥不要外泄，别发截图里。

### 注意事项

这是收费服务：免费计划也有销售抽成和支付渠道费，开店前把费率算清楚。卖的东西要符合 Mojang 商业使用规则，别卖影响公平的游戏优势。

### 官方链接

- 官网：<https://tebex.io>
- GitHub：<https://github.com/tebexio/tebex-minecraft/blob/HEAD/README.md>
