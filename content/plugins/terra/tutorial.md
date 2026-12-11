---
id: terra
name: Terra
description: 数据驱动的世界生成平台，用配置包定义地形、生物群系、结构与矿石，适合想做定制地貌的 Paper 系服务器。
category: 世界管理
pricing: free
version: 6.6.6-BETA（Paper/Folia/Purpur，MC 1.21.8，2026-12-11 核对）
tags: [世界生成, 地形, 生物群系, 配置包, Paper, Folia]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

## Terra 安装教程

Terra 不是装上就自动换地形的普通插件，而是一个世界生成平台：地形、生物群系、结构、矿石等规则写在配置包（config pack）里，服务器创建新世界时指定使用哪个包。默认包 ID 是 `OVERWORLD`。

> 本文于 2026-12-11 核对。Modrinth 当前 Bukkit 系构建为 6.6.6-BETA，面向 Paper/Folia/Purpur 与 MC 1.21.8。Terra 仍带 BETA 标记，生产服应固定 Terra、MC 与配置包三者版本，不要在正式世界无测试升级。

### 1. 平台与下载

官方入口：

- [官方文档](https://terra.polydev.org/)
- [Bukkit 安装说明](https://terra.polydev.org/install/bukkit.html)
- [SpigotMC 页面](https://www.spigotmc.org/resources/terra.85151/)

官方文档明确：Bukkit 版主要支持 Paper 及 Purpur、Pufferfish 等 Paper 分支；在 CraftBukkit/Spigot 上功能不完整。做新服优先选 Paper 系，不要因为 jar 能加载就认为生成结果可靠。

Terra 主要通过 Modrinth 分发。下载时按平台与 MC 版本选文件：Paper/Folia/Purpur 用 bukkit 构建，Fabric/Quilt 用对应模组构建。不要把 Fabric 模组 jar 放进 Paper 的 `plugins/`。

Terra 本体不依赖 Vault、WorldEdit 等常规插件。Multiverse-Core 是可选的世界管理工具；社区配置包可能额外要求特定 Terra 版本、add-on 或数据包，必须看该包自己的说明。

### 2. 安装本体

1. 停服后把 Terra jar 放入 `plugins/`。
2. 启动服务器，确认控制台出现 Terra 加载信息且没有配置包错误。
3. 检查生成目录 `plugins/Terra/`，其中 `packs/` 放配置包，`addons/` 放 add-on。
4. 先用默认 `OVERWORLD` 包创建测试世界，确认生成速度与地貌符合预期，再考虑社区包。

只安装 jar 不会改变现有世界，也不会自动给新世界启用 Terra。必须在创建世界时指定生成器。

### 3. 创建 Terra 世界

#### 方法一：bukkit.yml 指定主世界

停服并备份后，在服务端根目录 `bukkit.yml` 末尾加入：

```yaml
worlds:
  world:
    generator: Terra:OVERWORLD
```

`world` 要换成 `server.properties` 中 `level-name` 的实际值，`OVERWORLD` 可换成已安装配置包的 ID。若要重新生成主世界，还需要移走或删除旧世界目录；这一步会让旧地图不再被加载，务必先完整备份并确认路径。

`bukkit.yml` 里列出不存在的世界不会自动创建它。非主世界的新世界应使用世界管理插件创建。

#### 方法二：Multiverse-Core 创建

使用 Multiverse-Core 时，在创建命令末尾加生成器参数：

```text
/mv create example_world NORMAL -g Terra:OVERWORLD
```

官方文档建议即使通过世界管理器创建，也再在 `bukkit.yml` 中为该世界写明生成器，作为管理器失效时的兜底，避免重启后用原版生成器继续生成新区块、形成断层。

### 4. 配置包与核心命令

配置包放在 `plugins/Terra/packs/`，可以是 zip，也可以是包含 `pack.yml` 的文件夹。安装社区包时要找到直接包含 `pack.yml` 的那一层，不要多套一层目录。

`pack.yml` 至少定义包 ID 与版本，复杂包还会声明 add-on、MC 版本等要求。世界生成器写的是包 ID，不是 zip 文件名；改包前先打开 `pack.yml` 确认 `id`。

| 命令 / 入口 | 说明 |
|-------------|------|
| `/packs reload` | 重载配置包；只影响之后生成的新区块 |
| `plugins/Terra/packs/` | 配置包目录 |
| `plugins/Terra/addons/` | add-on 目录 |
| `bukkit.yml` 的 `worlds.<世界>.generator` | 指定世界使用的 Terra 包 |
| Multiverse 的 `-g Terra:<PACK_ID>` | 创建世界时指定 Terra 包 |

修改配置包后执行 `/packs reload`，再传送到未生成区域看新区块。已生成区块不会因为 reload 自动重塑；想看完整效果应新建测试世界或删除测试区块。

### 5. 汉化与文本来源

本站未核实到 Terra 本体有可直接替换的简体中文语言文件。Terra 面向玩家的主要文本来自配置包、数据包与生物群系定义：包作者写什么名称，玩家就看到什么名称。

要汉化一个社区包，应修改该包中生物群系、结构或展示文本的配置，并保留所有 ID、引用路径与 TerraScript 表达式不变。不要批量替换 ID 中的英文词，否则引用会断裂。命令与控制台日志仍以英文为主，排错时保留原始报错更容易查官方文档。

### 6. 注意事项

- **先备份再换生成器。** 生成器写错或包加载失败时继续开服，可能在旧世界边缘生成原版区块。
- **固定版本组合。** Terra、MC、配置包、add-on 要一起记录版本；只更新其中一个都可能改变地貌或导致包无法加载。
- **预生成要限速。** 定制地形通常比原版更吃 CPU，正式开放前在测试服评估 Chunky 等预生成速度与内存占用。
- **检查结构与资源分布。** 村庄、要塞、矿石、树木与生物生成是否符合玩法，不能只看出生点风景。
- **跨版本升级先克隆世界测试。** 重点看新区块接缝、生物群系 ID、结构生成与控制台报错。
- **社区包看维护状态。** 包页面标注的 Terra 版本与 MC 版本不一致时，不要直接用于长期世界。
