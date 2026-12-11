---
id: economyshopgui
name: EconomyShopGUI
description: 免费的 GUI 系统商店插件，支持游戏内编辑商品、分类、多货币与按玩家语言显示，适合生存与空岛等经济服。
category: 经济交易
pricing: freemium
version: 7.4.0（支持至 MC 26.4，2026-12-11 核对）
tags: [商店, GUI, 经济, Vault, 售卖, 菜单, 含付费版]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

> **付费声明**：EconomyShopGUI 为**含付费版的插件**。免费版可正常使用；Premium 版付费，含动态定价、命令商品、NBT 自定义物品、多价格与 GUI 编辑器等功能。本站仅提供文档说明，不提供付费版 jar，也不链接非官方/盗版来源。

## EconomyShopGUI 安装教程

EconomyShopGUI（ESGUI）是服主定价的系统商店：玩家用 `/shop` 打开分类菜单买入或卖出物品。它不是玩家摆摊插件；若需要玩家自己开店，应另看 ChestShop、QuickShop-Hikari 一类插件。

> 本文按 2026-12-11 核对的免费版 7.4.0 编写。官方更新记录显示该版本新增 MC 26.4 支持与网页编辑器。v7 已停止支持 MC 1.8–1.15，旧版本服务器不要直接套用本文，应按官方页面选择旧版。

### 1. 依赖与下载

先准备一个经济来源。官方列出的必需依赖是下列之一：

- Vault + EssentialsX 等 Vault 经济插件；
- VaultUnlocked + 对应经济插件；
- PlayerPoints、CoinsEngine、GemsEconomy、UltraEconomy 等受支持的经济插件。

PlaceholderAPI、DiscordSRV、Citizens 等属于可选联动，不是开店必需品。

从官方渠道下载免费版：

- [SpigotMC 官方页面](https://www.spigotmc.org/resources/economyshopgui.69927/)
- [官方 Wiki](https://wiki.gpplugins.com/economyshopgui)

不要把免费版与 EconomyShopGUI Premium 混装。动态定价、命令商品、NBT 自定义物品、多价格等部分功能属于 Premium；免费版能完成常规系统商店。

### 2. 安装

1. 停服后把 EconomyShopGUI 的 jar 放入 `plugins/`，同时确认 Vault 与经济插件也在 `plugins/`。
2. 启动服务器，等待 `plugins/EconomyShopGUI/` 生成。
3. 进游戏执行 `/shop`，确认默认分类能打开、余额显示与扣款正常。
4. 先用小号完成一次买入、一次卖出，再开放给玩家。

默认商店只是示例价格。直接沿用默认收购价很容易被刷钱，尤其要检查农作物、刷怪塔产物、附魔书和可复制物品的卖价是否高于获取成本。

### 3. 配置入口

主要文件都在 `plugins/EconomyShopGUI/`：

| 入口 | 用途 |
|------|------|
| `config.yml` | 经济提供者、语言、点击动作、折扣、交易记录、基岩版表单等全局设置 |
| `sections.yml` 及分类相关文件 | 主菜单分类、图标、位置与子分类 |
| `shops/` 下的商店文件 | 各分类商品、材质、买价、卖价与槽位 |
| `lang-*.yml` | 插件消息与界面文案 |

不同大版本生成的文件布局可能变化。升级后先对照新生成的默认文件，不要把旧教程里的键名整段粘贴进新配置。

日常改价优先用游戏内命令或官方网页编辑器；批量改价再改 YAML。改完执行 `/sreload`，并重新打开商店确认。涉及经济提供者切换时建议停服修改并完整重启。

### 4. 常用命令

| 命令 | 说明 |
|------|------|
| `/shop` | 打开主商店 |
| `/shop <section>` | 直接打开指定分类 |
| `/sellgui` | 打开拖放售卖界面 |
| `/sellall hand` | 卖出手中物品 |
| `/sellall inventory` | 卖出背包内可售物品 |
| `/sellall <item>` | 卖出背包内指定材质 |
| `/sreload` | 重载插件 |
| `/eshop addhanditem <section> <buy price> <sell price>` | 把手持物品加入分类 |
| `/eshop additem <section> <material> <buy price> <sell price>` | 按材质添加商品 |
| `/eshop addsection <section> <material> <displayname> <place>` | 新增空分类 |
| `/eshop logs export` | 导出交易记录 |
| `/eshop editor` | 创建官方网页编辑器会话（7.4.0） |

默认玩家可访问全部商店。需要按权限组开放分类时，使用 `EconomyShopGUI.shop.<section>` 等节点，并在权限插件中明确否定或授予；只给主菜单权限并不能自动限制所有分类。

### 5. 汉化与多语言

官方提供预翻译语言文件，其中简体中文文件名为 `lang-zh_cn.yml`，繁体中文为 `lang-zh_tw.yml`。在 `config.yml` 中把语言文件设置为 `lang-zh_cn.yml` 后执行 `/sreload`。

新版还支持按玩家客户端语言显示菜单、交易消息与物品 lore；相关开关在 `config.yml` 的 per-player localization 区域，例如 `use-player-locale`。开启前要确认对应语言文件存在，缺失时会回退到默认语言或英文。分类名、商品名若是你在配置中手写的中文，不会因为切换语言文件自动翻译。

### 6. 上线前检查

- 买价必须高于卖价，且考虑折扣、出售倍率与季节价格叠加后的极端值。
- 对刷怪笼、附魔装备、药水、头颅等带数据物品，确认买到的物品与展示一致。
- 基岩版玩家经 Geyser/Floodgate 进入时，单独测试表单界面与点击购买。
- 开启交易记录，出现经济异常时用 `/eshop logs export` 追查。
- 升级前备份整个 `plugins/EconomyShopGUI/`，不要只备份 jar。
