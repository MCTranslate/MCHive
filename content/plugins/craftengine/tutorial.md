---
id: craftengine
name: CraftEngine
description: 自定义内容框架 — 用 YAML 添加自定义物品、真实新方块、家具与配方，免费社区版与付费 Premium 版并存，面向 Paper 系服务器。
category: 美化
pricing: freemium
version: 26.11（MC 1.20+，JDK 21+；2026-12-11 核对）
tags: [自定义物品, 自定义方块, 资源包, 家具, 配方, Folia, 含付费版]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

> **付费声明**：CraftEngine 为**含付费版的插件**——Community Edition 免费，Premium Edition 为**付费版**，需通过官方渠道购买后才能使用付费功能。本站仅提供文档说明，**不提供付费版 jar 下载，也不链接非官方/盗版来源**；购买前请确认价格、授权范围与版本支持。

## CraftEngine 安装教程

### 1. 它是什么 / 适合谁

CraftEngine 是作者 XiaoMoMi 的服务端自定义内容框架：用 YAML 定义自定义物品、方块、家具和配方，它负责注册方块、生成模型、打包贴图并把资源包发给玩家，玩家不需要装客户端模组。

它最大的特点是**注册真实的新方块**（带自己的状态、模型、硬度与掉落），而不是像音符盒类插件那样借用原版方块状态。由此带来几个实际好处：不占用原版状态槽位、自定义原木不会让相邻树叶异常腐烂、方块可以进数据包与世界生成流程。官方还提供 30+ 内置方块行为（作物、可去皮原木、座位等）和 Java API，可像模组一样注册自定义方块行为。

适合：

- Paper 系（含 Folia 分支）服务器想低成本做专属物品/方块/家具；
- 预算有限、希望先用免费版验证内容管线的团队；
- 需要自定义配方（工作台、熔炉、切石机、酿造、锻造等）与内容一体的玩法服；
- 愿意读英文文档、能接受较新生态的服主。

### 2. 版本与获取

截至 **2026-12-11** 核对，SpigotMC 社区版更新页列出的最新版本为 **26.11**。官方安装文档要求：**Paper 系服务器、JDK 21+、Minecraft 1.20+**；验证支持的核心包括 Paper、Purpur、Pufferfish、Leaf 等 Paper 分支与 Folia、Canvas、Luminol 等 Folia 分支。纯 Spigot 不在官方支持列表内（个别版本更新日志提到 CraftBukkit 支持，以你所用版本说明为准）。

版本分两档，必须分清：

- **Community Edition**：免费，可从官方文档指向的 Modrinth / SpigotMC 社区版页面获取；
- **Premium Edition**：付费，官方文档列出的渠道为 VoxelShop、BuiltByBit、NMCrate。BuiltByBit 官方页标价 **19.98 USD**（2026-12-11 核对，价格以商店当前页面为准）。

付费版增加专属支持与部分独占功能（如资源包混淆保护、客户端组件动态渲染、配方视觉结果/条件/函数等，文档中标 Premium Exclusive 的即属此类）。本站只提供文档说明，不提供付费版 jar。

- 官方文档：[ce.gtemc.cn](https://ce.gtemc.cn/)
- 安装与托管：[Installation & Hosting](https://ce.gtemc.cn/getting_start/installation)
- 社区版更新页：[SpigotMC · CraftEngine [Community Edition]](https://www.spigotmc.org/resources/craftengine-community-edition.136830/updates)
- 付费版官方商店页：[BuiltByBit · CraftEngine](https://builtbybit.com/resources/craftengine.82674/)

> **升级警告**：官方在 26.9 更新中明确提示升级后**不要回滚**，且该版本引入资源包 workflow 设计、需要更新托管配置。跨版本升级前备份整个 `plugins/CraftEngine/` 与世界，先在测试服验证。

### 3. 安装与前置

CraftEngine 无硬性前置插件；PlaceholderAPI、WorldGuard、MythicMobs、Geyser、ModelEngine、BetterModel 等为可选联动。流程：

1. 确认核心是 Paper 系、MC ≥ 1.20、JDK ≥ 21。
2. 从官方渠道取得对应版本 jar（社区版或付费版，二选一，不要混装），放入 `plugins/` 启动。
3. 首次启动生成 `plugins/CraftEngine/` 下的 `config.yml`、`commands.yml`、`resources/`、`generated/`、`translations/` 等。
4. 游戏内执行 `/ce`，能打开物品浏览器说明插件已正常加载。
5. 资源包默认用内置 HTTP 服务器（`self` 模式）托管；执行 `/ce reload all` 后用测试账号进服，确认资源包下载成功且无紫黑贴图。

自托管发不出去时（面板服、端口未放行、反向代理），按官方 Hosting 文档换外部托管；改 `resource-pack.packs` 或 `resource-pack.self-host` 后用 `/ce reload host` 更新托管设置。托管服务若需要 API Key，按官方建议用环境变量传入，不要把密钥写进 `config.yml` 更不要外发该文件。

### 4. 核心配置

内容按「资源包（pack）」组织：`resources/<包名>/configuration/` 下放 YAML，贴图模型放对应资源目录。官方入门教程的最小物品示例：

```yaml
items:
  tutorial:diamond:
    material: diamond
    data:
      item_name: "<blue>Shiny Diamond"
      lore:
        - "<!i><gray>一颗闪亮的钻石"
```

要点：

- 物品 ID 用 `命名空间:名称` 形式，如 `tutorial:diamond`；命名空间一旦上线不要随意改，已发放物品与已放置方块都依赖它。
- 保存后 `/ce reload` 应用，再用 `/ce item get tutorial:diamond` 取物测试。
- lore 默认紫色斜体，`<!i>` 用于去掉斜体，这是官方教程明确说明的写法。
- 方块、家具、配方各有独立配置段；配方支持 shaped / shapeless / smelting / blasting / smoking / campfire_cooking / stonecutting / smithing 等类型，材料可用 `#命名空间:标签` 引用标签。
- 标有 Premium Exclusive 的字段（如 `client_bound_data`、配方 `visual_result`/`conditions`/`functions`）在社区版不可用，抄配置前先确认自己是哪一版。
- 命令的启用状态、权限节点与路径都记录在 `commands.yml`，可自行改，但改动需要重启服务器。

### 5. 常用命令

主命令为 `/craftengine`，别名 `/ce`；多数命令支持 `--silent`（`-s`）静默执行。确切权限节点以 `commands.yml` 为准：

| 命令 | 说明 |
|------|------|
| `/ce` | 打开物品浏览器（玩家自用快捷方式） |
| `/ce reload (config/recipe/host/pack/all)` | 重载对应部分，`all` 为全部 |
| `/ce workflow [名称]` | 执行资源包 workflow（如默认的生成+打包+上传+下发） |
| `/ce item get [物品ID] (数量)` | 取得指定物品（1–9999） |
| `/ce item give [玩家] [物品ID] (数量)` | 给予玩家物品 |
| `/ce item browser [玩家]` | 为指定玩家打开物品浏览器（管理） |
| `/search-recipe [物品ID]` / `/search-usage [物品ID]` | 查询配方 / 用途 |
| `/pack [enable/disable/reset] [包ID]` | 玩家侧资源包开关 |

物品浏览器与 `item get/give` 属于管理能力，生存服不要给普通玩家开放；用本站已收录的 `luckperms` 按 `commands.yml` 中的节点分配。

### 6. 常见坑

- **核心不对**：纯 Spigot / CraftBukkit 不在官方支持列表，装不上先换 Paper 系，不要硬凑。
- **Java 版本低**：JDK 低于 21 直接加载失败，先升级运行环境。
- **升级后回滚**：官方明确警告某些版本升级后不要回滚；没有备份就升级等于裸奔。
- **资源包紫黑**：先查托管模式与端口、客户端是否接受资源包、`/ce reload all` 是否成功，再查贴图路径。
- **抄了付费字段**：社区版用 Premium Exclusive 配置不会生效，排查前先分清版本档位。
- **改命令不重启**：`commands.yml` 的改动需要重启，只 reload 不会应用。
- **命名空间乱改**：改名等于删旧内容，世界里已放置的方块/家具会失去定义；上线后只增不改。

### 7. 与同类取舍

- 对比本站 `itemsadder`、`oraxen`、`nexo`：三者均为付费插件、靠借用原版状态实现自定义方块；CraftEngine 社区版免费且注册真实方块，但文档与生态较新、只支持 Paper 系。
- 预算为零或想先验证内容管线：先上 CraftEngine 社区版，需要资源包保护、专属支持或独占功能再买 Premium。
- 已有大量 ItemsAdder / Nexo 内容包且运行稳定：迁移成本通常高于收益，不必为「真实方块」重做全部内容。
- 与菜单类插件配合时，CraftEngine 负责物品与贴图，菜单交给本站 `deluxemenus`、`trmenu`、`commandpanels` 等；同一服务器只让一个插件主导资源包生成与下发。

### 8. 参考来源

- 官方文档首页：[ce.gtemc.cn](https://ce.gtemc.cn/)
- 官方安装文档（Paper 系、JDK 21+、MC 1.20+、社区版/付费版渠道）：[Installation & Hosting](https://ce.gtemc.cn/getting_start/installation)
- 官方命令文档：[Commands](https://ce.gtemc.cn/reference/commands)
- 社区版更新页（最新版本 26.11）：[SpigotMC · CraftEngine [Community Edition]](https://www.spigotmc.org/resources/craftengine-community-edition.136830/updates)
- 付费版官方商店页（19.98 USD）：[BuiltByBit · CraftEngine](https://builtbybit.com/resources/craftengine.82674/)

> MineBBS 说明：2026-12-11 以 `site:minebbs.com CraftEngine` 检索，未找到 CraftEngine 本体的中文介绍帖（有 [craftengine 标签页](https://www.minebbs.com/tags/craftengine/) 汇总其附属/衍生资源，但那不是本体介绍帖），故本文只引用官方来源，不把标签页冒充介绍帖。
