---
id: shopkeepers
name: Shopkeepers
description: 自定义村民商店 — 管理员无限库存商店与玩家箱子商店，卖什么、收什么、什么价全由你定，还能改原版村民交易。
category: 经济交易
pricing: free
version: 2.28.1（MC 1.21.5 - 26.3）
tags: [商店, 村民, NPC, 交易, 经济]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

## Shopkeepers 安装教程

### 1. 它是什么 / 适合谁

Shopkeepers 是最经典的**村民商店**插件：把一个村民（或其它生物、告示牌、Citizens NPC）变成商店，交易内容完全自定义——卖什么、收什么、什么价格，都在游戏内图形界面里点选设置，不用写配置。

| 商店类型 | 库存 | 适合 |
|----------|------|------|
| 管理员商店（Admin shop） | 无限 | 服务器商城、奖励兑换、基础物资回收 |
| 玩家出售商店 | 来自绑定的箱子 | 玩家摆摊卖货 |
| 玩家收购商店 | 收进绑定的箱子 | 玩家收购材料 |
| 玩家以物易物 / 卖书商店 | 来自绑定的箱子 | 特殊交易玩法 |

另外它还有一个常被忽略的功能：**原版村民/流浪商人交易编辑器**，用图形界面改普通村民的交易表，不用敲复杂的原版命令；也可以选择禁止玩家与非商店村民交易，防止原版交易刷物资破坏经济。

**适合**：想要「有实体店面感」的交易系统、主城商业街、玩家集市的生存/RPG 服；交易以**物品为货币**（如绿宝石）时不需要任何经济插件。

**不适合**：

- 想要菜单式 GUI 商城：看 [EconomyShopGUI](#/plugin/economyshopgui) / [ShopGUIPlus](#/plugin/shopguiplus)。
- 想要箱子+招牌的轻量玩家商店：看 [ChestShop](#/plugin/chestshop) / [QuickShop-Hikari](#/plugin/quickshop-hikari)。
- 非 Bukkit 系服务端：官方明确 Tekkit/Forge/Cauldron 等不支持；Paper 等 Spigot 衍生核心一般可用，但官方只保证最新 Spigot，Folia 支持不要假设，先在测试服验证。

### 2. 安装与前置

官方分发（免费开源，源码在 GitHub）：

- SpigotMC：<https://www.spigotmc.org/resources/shopkeepers.80756/>
- 官方 Wiki（安装/配置/权限/命令）：<https://github.com/Shopkeepers/Shopkeepers-Wiki/wiki/Commands>

前置情况：

| 依赖 | 是否必须 | 说明 |
|------|----------|------|
| Spigot/Paper 等 Bukkit 系核心 | 必须 | 当前版支持 MC 1.21.5 - 26.3，老版本服要用对应的旧版插件 |
| [Vault](#/plugin/vault) + 经济插件 | 可选 | 只有想用虚拟货币结算时才需要；物品货币不需要 |
| [Citizens](#/plugin/citizens) | 可选 | 想用 Citizens NPC 当店员外观时 |
| [WorldGuard](#/plugin/worldguard) 等保护插件 | 可选 | 官方有对应兼容选项，见配置说明 |

安装步骤：

1. 从 SpigotMC 下载与你 MC 版本匹配的 jar，放进 `plugins/`。
2. 重启服务器，确认控制台无报错，生成 `plugins/Shopkeepers/` 配置目录。
3. 管理员进游戏，先建一个管理员商店测试（见下节），再开放玩家商店。

> 升级时直接替换 jar 后重启，插件会自动迁移配置；但跨大版本前仍建议先备份 `plugins/Shopkeepers/`（商店数据也在里面），参考 [备份与回滚](#/guide/backup-and-rollback)。

### 3. 核心配置

**建管理员商店**：准星对准一个方块执行 `/shopkeeper`（可带生物类型/告示牌等参数），店员生成后潜行+右键打开编辑界面，上排放入要卖的物品、下排放入收取的货币，关掉界面即生效。

**建玩家商店**：玩家需要一个「商店创建物品」（默认是名为 Shopkeeper 的村民刷怪蛋样式物品）。管理员用 `/shopkeeper give` 发放；更推荐在主城放一个管理员商店出售这个物品，而不是把 `give` 命令权限发给玩家。玩家手持该物品右键可切换商店类型（出售/收购/以物易物/卖书），潜行右键切换店员外观类型，然后对着自己的箱子放置即可绑定库存。

`config.yml` 里先关注这几项（键名以你版本实际生成文件为准）：

| 配置思路 | 说明 |
|----------|------|
| 每位玩家商店上限 | 默认可能不限量，集市服务必设上限防刷屏 |
| 是否禁用原版村民交易 | 经济服常开启，防止原版交易绕过商店体系 |
| 货币物品 | 玩家商店用什么物品当钱（如绿宝石） |
| 语言 | 消息可翻译，语言文件机制见官方 Wiki 的 Translations 页 |
| `enable-metrics` | bStats 匿名统计开关，不想要可关 |
| 税率 / 不活跃 商店清理等 | 官方配置面很全，逐项看 Wiki 的 Configuration 页再改 |

权限思路（节点以官方 Permissions 页为准）：

- `shopkeeper.admin`：创建/修改管理员商店，默认 OP。
- 玩家商店相关节点：默认普通玩家即可交易与创建基础玩家商店，具体子节点按商店类型细分，用 [LuckPerms](#/plugin/luckperms) 按组授予。
- `shopkeeper.reload`、`shopkeeper.give` 等管理命令默认 OP，不要下放。

### 4. 常用命令

| 命令 | 说明 |
|------|------|
| `/shopkeeper help` | 查看自己有权限用的命令 |
| `/shopkeeper [类型] [外观]` | 在准星方块处创建管理员商店 |
| `/shopkeeper give [玩家]` | 发放商店创建物品（管理员） |
| `/shopkeeper list [玩家/admin/all]` | 列出商店 |
| `/shopkeeper remove [商店]` | 移除指定商店（需对该商店有编辑权） |
| `/shopkeeper reload` | 保存并重载配置（管理员） |
| `/shopkeeper history [...]` | 查询交易记录（权限受限） |
| `/shopkeeper notify trades` | 开关交易通知 |

> 多数日常操作不需要命令，潜行+右键店员就是编辑入口。命令参数细节随版本有增减，以官方 Wiki 的 Commands 页为准。

### 5. 常见坑

**店员刚放下就消失**

常见于保护区域拦截生成。检查 [WorldGuard](#/plugin/worldguard) 等保护插件的区域设置与 Shopkeepers 的生成拦截相关配置，参考 [区域保护](#/guide/region-protection)；先在无保护区域测试排除问题。

**玩家打不开/建不了商店**

先查权限：玩家商店类型、店员外观类型都有对应节点。再确认玩家手里是正确的商店创建物品，且绑定的箱子没有被其它保护插件锁住。

**买不了自己商店的东西**

这是默认防刷设置（禁止与自己的商店交易），不是 bug；确需放开再改对应配置，并想清楚刷物品风险。

**玩家商店没货/收不到钱**

库存与收入都走绑定的箱子：箱子满了收购会停、货卖完出售会停。让店主定期补货清箱，并考虑设商店上限与 inactive 清理。

**原版村民交易破坏经济**

开服前就决定是否禁用非商店村民交易、是否改流浪商人交易表；中途再禁会引发玩家囤货争议，规则先行。

**版本对不上**

当前版已不再支持 1.21.5 以下的 MC。老版本服从官方文件列表选对应旧版，不要把新版 jar 硬塞进旧核心，见 [版本兼容](#/guide/version-compat)。另注意 2.28.0 有玩家商店复制物品问题、已在 2.28.1 修复，用 2.28.x 的服请升到 2.28.1 或更新。

### 6. 与同类取舍

| | Shopkeepers | [ChestShop](#/plugin/chestshop) | [QuickShop-Hikari](#/plugin/quickshop-hikari) | [EconomyShopGUI](#/plugin/economyshopgui) |
|--|-------------|----------------------------------|------------------------------------------------|--------------------------------------------|
| 形态 | 村民/NPC/告示牌店员 | 箱子+招牌 | 箱子商店 | GUI 菜单 |
| 货币 | 物品为主，可接 Vault | 虚拟货币 | 虚拟货币 | 虚拟货币 |
| 管理员商店 | 无限库存，原生支持 | 需特殊设置 | 有限 | 原生支持 |
| 玩家开店 | 支持，四种类型 | 支持 | 支持 | 不适合 |
| 氛围 | 最强，有实体店面 | 经典集市 | 现代易用 | 最方便、无实体 |

一句话：**要实体店面与 NPC 氛围选 Shopkeepers，要纯玩家箱子集市选 QuickShop/ChestShop，要菜单商城选 EconomyShopGUI。** 经济体系整体怎么搭见 [经济系统搭建](#/guide/economy-setup)，商店被盗查记录可配合 [CoreProtect](#/plugin/coreprotect)。

### 7. 参考来源

- 官方 SpigotMC 资源页（免费下载、功能说明）：<https://www.spigotmc.org/resources/shopkeepers.80756/>
- 官方 Wiki 命令页：<https://github.com/Shopkeepers/Shopkeepers-Wiki/wiki/Commands>
- 官方更新日志：<https://github.com/Shopkeepers/Shopkeepers/blob/master/CHANGELOG.md>

> 本次核查未在 MineBBS 找到该插件的中文介绍/搬运帖，故只引用官方来源；如后续社区有帖再补。
