---
id: shopguiplus
name: ShopGUI+
description: 付费的 GUI 系统商店插件，可售卖物品、附魔、权限与命令，适合需要成熟分类商店与价格修饰的经济服。
category: 经济交易
pricing: paid
version: 1.114.0（MC 1.8 - 26.3，2026-12-11 核对）
tags: [商店, GUI, 付费插件, Vault, 经济, 菜单]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

> **付费声明**：ShopGUI+ 为**付费插件**，需通过官方渠道购买后才能使用。本站仅提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**；购买前请确认价格、授权范围与版本支持。

## ShopGUI+ 安装教程

ShopGUI+（ShopGUIPlus）是付费的系统商店插件。玩家通过 `/shop` 打开分类菜单，购买或出售物品；服主还可以把附魔、权限、命令和刷怪笼做成商品。它不提供玩家自营摊位。

> 本文按 2026-12-11 核对的 1.114.0 编写，官方资源标题标注支持 MC 1.8–26.3。购买与下载只能通过作者的官方销售页面完成；本站不提供 jar 下载，也不要使用来历不明的所谓“免费版”。

### 1. 购买、依赖与平台

官方入口：

- [SpigotMC 付费资源页](https://www.spigotmc.org/resources/shopgui.6515/)
- [官方文档](https://docs.brcdev.net/)

运行要求与依赖：

- Java 17 或更高版本；
- Spigot/Paper 系服务端，具体 MC 版本以购买页当前标注为准；
- Vault 1.4.1 或更高版本；
- 一个 Vault 经济插件，例如 EssentialsX；
- 若要售卖权限，还需要 LuckPerms 5.0+ 等受支持的权限插件，官方推荐 LuckPerms；
- PlaceholderAPI、刷怪笼插件等为可选联动，刷怪笼支持可能需要对应 bridge。

ShopGUI+ 与 StackableItems 不兼容。装有堆叠类插件时先在测试服验证，不要直接上生产服。

### 2. 安装

1. 先安装 Vault 与经济插件，启动一次确认余额命令可用。
2. 停服，把购买得到的 ShopGUI+ jar 放入 `plugins/`。
3. 启动服务器，等待 `plugins/ShopGUIPlus/` 生成默认配置与商店。
4. 用管理员账号执行 `/shop` 检查主菜单，再用普通玩家小号测试权限、买入与卖出。
5. 修改价格前备份整个 `plugins/ShopGUIPlus/`。

不要用 `/reload` 代替完整重启来首次加载经济插件。Vault 经济提供者注册顺序异常时，商店可能能打开但无法交易。

### 3. 配置入口

| 入口 | 用途 |
|------|------|
| `plugins/ShopGUIPlus/config.yml` | 主菜单、经济类型、点击动作、数量选择、价格修饰与全局行为 |
| `plugins/ShopGUIPlus/shops/*.yml` | 每个商店分类的商品、材质、数量、买价、卖价与槽位 |
| `plugins/ShopGUIPlus/lang.yml` | 命令、错误与交易消息 |
| 官方文档的 Shops & Items Setup | 商品类型、附魔、权限、命令商品等字段说明 |

新分类文件放进 `shops/` 后，还要在 `config.yml` 的主菜单项目中把分类挂到菜单上；只新增 YAML 文件不等于玩家能在主菜单看到它。商店 ID 要与权限节点中的 ID 一致。

改完配置执行 `/shop reload`。若修改了经济类型、数据库或大量商店结构，建议停服修改后完整启动，并保留修改前备份。

### 4. 常用命令与权限

| 命令 | 说明 | 权限 |
|------|------|------|
| `/shop` | 打开主商店 | `shopguiplus.shop` |
| `/shop <shop name>` | 直接打开指定商店 | `shopguiplus.shop` |
| `/sell hand` | 卖出手持物品 | `shopguiplus.sell.hand` |
| `/sell all` | 卖出背包内可售物品 | `shopguiplus.sell.all` |
| `/shop check` | 查看手持物品信息 | `shopguiplus.check` |
| `/shop reload` | 重载配置 | `shopguiplus.reload` |

除主权限外，玩家还需要每个商店的访问权限：`shopguiplus.shops.<SHOP_ID>`，例如 `shopguiplus.shops.food`。通配符 `shopguiplus.shops.*` 是否生效取决于权限插件对通配符的支持；使用 LuckPerms 时应实测，不要只看节点是否已写入。

价格修饰命令包括 `/shop addmodifier`、`/shop resetmodifier` 与 `/shop checkmodifiers`。它们会改变单个玩家、单个商店或全局价格，适合活动折扣，但也最容易造成账目不一致；生产服应限制管理员权限并记录活动结束后的重置。

### 5. 汉化方式

ShopGUI+ 的玩家消息集中在 `plugins/ShopGUIPlus/lang.yml`，可直接翻译其中的消息文本。商店标题、分类名、商品名与 lore 则写在 `config.yml` 和 `shops/*.yml` 中，需要一并汉化；只改 `lang.yml` 不会翻译你自己配置的商品名称。

本站未核实到官方内置简体中文语言包，因此不要照抄其他插件的 `zh_cn.yml` 放法。翻译时保留占位符、颜色代码与引号结构，改完用 `/shop reload` 后逐项测试买入、卖出、余额不足、无权限和背包已满等提示。

### 6. 定价与安全注意事项

- 所有商品都要检查“买价 > 卖价”，并把权限折扣、价格修饰与批量出售一起计算。
- 售卖命令时确认命令以玩家还是控制台身份执行，避免把管理员命令做成可购买商品。
- 售卖权限时确认权限插件已正确联动，并测试到期、叠加与跨服同步行为。
- 默认商店价格只适合演示。开放前删除不需要的分类，尤其检查高价值矿物、附魔书、刷怪笼与可复制物品。
- 升级付费插件时从官方页面重新下载，并同时备份配置与数据目录；不要覆盖后才发现商店文件格式已变化。
