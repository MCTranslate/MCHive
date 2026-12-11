---
id: rosestacker
name: RoseStacker
description: 把生物、掉落物、刷怪笼与方块堆叠成一组显示的堆叠插件，用来压低实体数量，适合刷怪塔与生存服的性能优化。
category: 性能优化
pricing: free
version: 1.5.42（Paper/Spigot，MC 1.16.5 起，以官方页对应构建为准，2026-12-11 核对）
tags: [堆叠, 实体优化, 刷怪笼, 掉落物, 性能]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

## RoseStacker 安装教程

### 1. 它是什么 / 适合谁

RoseStacker 是 Rosewood Development 出品的堆叠插件，官方定位是把**生物（实体）、掉落物、刷怪笼、方块**四类对象堆叠起来：同类对象合并成一个带数量显示的堆（stack），服务器只需处理一个实体，而不是几百个。

它解决的典型问题：

- 刷怪塔、刷怪笼房间里生物太多，实体 tick 拖低 TPS / MSPT；
- 掉落物满地（挖矿、刷怪、爆炸后），物品实体数量爆炸；
- 玩家想把多个同类刷怪笼叠在一起，提高单点产出又不占地；
- 贵重方块（如钻石块）想以堆叠形式存放/展示。

适合谁：

- 有刷怪塔、空岛刷怪、生存服刷怪笼玩法的服务器；
- 实体数量是主要性能瓶颈、已经做过基础优化仍卡的服；
- 想给玩家提供「刷怪笼可采集、可堆叠」玩法的服主。

不适合谁：

- 追求纯原版机制的生电服——堆叠会改变生物行为、击杀与掉落的细节，红石/刷怪装置的时序与产出都可能变；
- 实体本来就不多的小型服——堆叠带来的机制变化可能比性能收益更明显。

> 本文于 2026-12-11 核对：官方 SpigotMC 页面当前版本为 1.5.42，免费分发。版本号与支持的 MC 区间以官方页对应构建为准，不要拿旧教程里的版本号套新核心。

### 2. 安装与前置

官方入口：

- [SpigotMC 官方页面](https://www.spigotmc.org/resources/rosestacker.82729/)
- [官方 Wiki](https://wiki.rosewooddev.io/RoseStacker/introduction/)
- [官方命令与权限页](https://wiki.rosewooddev.io/RoseStacker/commands-%26-permissions/)

安装步骤：

1. 从官方页面下载与你的 MC 版本对应的 jar，不要从来路不明的整合包或转载站拿 jar。
2. 停服，把 jar 放进 `plugins/`。
3. 启动服务器，确认控制台无报错，并生成 `plugins/RoseStacker/` 配置目录。
4. 进服执行 `/rs`，能显示插件版本与作者，说明加载成功。

前置依赖：官方 Wiki 明确写了 **RoseStacker 不需要任何前置依赖**，装上即可工作。权限分配建议配合 [LuckPerms](#/plugin/luckperms) 使用，但那是管理习惯，不是硬依赖。

平台注意：

- 面向 Paper / Spigot 系；新版本对 MC 与 Java 版本有下限要求（近年构建面向 MC 1.16.5 起的环境），下载前先核对官方页标注，不要把新构建硬塞进老核心。
- 如果你用的是 Folia 等区域化核心，先查官方页是否声明支持，再上生产服，不要默认兼容。

### 3. 核心配置

配置文件在 `plugins/RoseStacker/` 下，主配置为 `config.yml`，各类堆叠对象还有各自的设置文件（如实体设置）。改之前先备份，改完用 `/rs reload` 重载或重启验证。

先理解几个全局概念，再逐项调：

| 配置方向 | 作用 | 调整思路 |
|----------|------|----------|
| `disabled-worlds` | 在哪些世界禁用堆叠 | 资源世界、活动世界可单独关 |
| `stack-frequency` | 多久检查一次附近实体并尝试堆叠（tick） | 卡顿时调大，减小检查开销 |
| `item-stack-frequency` | 掉落物堆叠检查频率（tick） | 掉落物多的服可适当调大 |
| 名称牌/全息更新频率 | 堆数量显示的刷新间隔 | 显示不要求实时就调大，省性能 |

实体堆叠（`global-entity-settings` 一类全局设置，单物种设置可覆盖全局）：

- `stacking-enabled`：是否启用实体堆叠，可按物种单独开关——先只对刷怪塔常见怪开启，观察一周再扩大。
- `max-stack-size`：单个堆的最大数量。上限太高会让一堆怪的击杀收益与经验瞬间爆炸，太低则堆叠收益有限；结合你的刷怪玩法定。
- `merge-radius`：多近的同类生物会合并。半径越大合并越积极，但也更容易把玩家宠物、命名生物卷进来，注意排除条件。
- 击杀方式：整堆击杀、逐个击杀还是部分击杀，直接影响刷怪塔产出与经验农场平衡，务必和玩家规则一起定。
- 是否禁用堆叠生物 AI：关 AI 省性能，但会改变生物行为，刷怪装置设计要相应调整。

刷怪笼堆叠：

- 是否允许精准采集（silk touch）挖下刷怪笼、掉落概率多少，属于玩法决策，不要默认全开；
- 堆叠刷怪笼的刷怪数量倍率、刷怪条件（光照、距离、玩家在场等）可调；
- 自带刷怪笼 GUI 可查看其工作状态，排查「为什么不刷怪」时先看它。

掉落物与方块堆叠：

- 掉落物合并半径与频率决定地面物品数量；注意别把玩家刚丢出的贵重物品和杂物混堆造成误拾。
- 方块堆叠建议只对少数贵重方块开启，并配合自带 GUI 管理，避免全服方块都被堆叠化。

语言：插件支持通过命令切换语言/翻译堆叠名称（见下文 `/rs translate`），中文服可先看官方 Wiki 的语言说明再动手，不要直接改 jar 内文件。

### 4. 常用命令

以下命令与权限节点来自官方 Wiki 的命令与权限页；不同版本子命令可能增减，以游戏内 `/rs help` 为准。

| 命令 | 说明 | 权限节点 |
|------|------|----------|
| `/rs` | 显示插件版本与作者 | `rosestacker.basecommand` |
| `/rs help` | 显示命令列表 | — |
| `/rs reload` | 重载全部配置文件 | `rosestacker.reload` |
| `/rs give <block\|spawner\|entity> <player> <type> <stackSize> [amount]` | 给玩家一个指定类型的堆叠对象 | `rosestacker.give` |
| `/rs clearall <entity\|item\|all>` | 清除世界中的堆叠实体/物品 | `rosestacker.clearall` |
| `/rs stats` | 显示插件统计信息 | `rosestacker.stats` |
| `/rs translate <language> <spawnerNameOrder>` | 切换堆叠名称的语言 | `rosestacker.translate` |
| `/rs stacktool [player]` | 给自己或他人堆叠工具 | `rosestacker.stacktool.give` |

其他常用权限（同样以官方 Wiki 为准）：

- `rosestacker.stacktool`：允许使用堆叠工具；
- `rosestacker.silktouch.<entityType>` / `rosestacker.nosilk.<entityType>`：精准采集相关权限，需先在配置里开启高级权限开关；
- `rosestacker.spawnerplace.<entityType>`：放置指定类型刷怪笼的权限；
- `rosestacker.spawnerconvert`：用刷怪蛋转换堆叠刷怪笼类型；
- `rosestacker.killentirestack`：一击击杀整堆（需配置开启对应选项）。

> 权限只给管理员组和必要的玩家组。`give`、`clearall` 这类命令一旦给错组，等于给玩家刷物品/清图权限。权限设计可参考 [权限设计指南](#/guide/permissions-design)。

### 5. 常见坑

- **装上就全开**：默认配置未必适合你的玩法。实体、刷怪笼、方块三类堆叠最好分批开启，每开一类观察刷怪产出与 TPS 变化。
- **刷怪塔产出异常**：整堆击杀、掉落与经验计算方式和原版不同，旧刷怪塔可能产出翻倍或骤减；上线前在测试服复刻一座塔验证。
- **命名生物/宠物被堆**：合并半径与排除条件没配好时，玩家命名的生物可能被卷进堆里。先确认排除规则，再向玩家开放。
- **和其他清实体插件打架**：定时清理掉落物/实体的插件可能把堆当成单个实体清掉，或与堆叠逻辑互相干扰；二选一或明确分工，参考 [性能优化指南](#/guide/performance-tuning) 与 [卡顿诊断指南](#/guide/lag-diagnosis)。
- **卸载不干净**：已经堆叠的实体/刷怪笼数据由插件管理，直接删 jar 可能留下异常实体或数量丢失。卸载前先查官方 Wiki 的移除说明，并备份世界。
- **版本错配**：MC 大版本更新后不要沿用旧 jar 硬开服；等官方对应构建，再在测试服验证堆叠数据是否完好迁移。
- **把堆叠当万能优化**：堆叠只压实体数量，区块加载、红石、漏斗等问题它解决不了。先用 [spark](#/plugin/spark) 定位瓶颈，再决定装不装。

### 6. 与同类取舍

- **对比不装堆叠、只调核心参数**：Paper 自带的实体/刷怪限制更贴近原版，适合生电与原版向服务器；RoseStacker 的收益在刷怪玩法服更明显，代价是机制变化。
- **对比其他堆叠插件（含付费的）**：选型时看四点——是否同时覆盖实体/物品/刷怪笼/方块、掉落与经验计算是否准确、是否持续跟进新 MC 版本、卸载与数据迁移是否干净。RoseStacker 的优势是免费、覆盖面全、官方 Wiki 完整；若你只需要掉落物合并，轻量方案可能更合适。
- **对比清道夫类插件**：清道夫是「删」，堆叠是「合并保留」。刷怪玩法服优先堆叠，纯防卡服可先试核心参数与清理策略。

### 7. 参考来源

- [SpigotMC 官方页面（免费分发，当前版本核对）](https://www.spigotmc.org/resources/rosestacker.82729/)
- [官方 Wiki：介绍与安装](https://wiki.rosewooddev.io/RoseStacker/introduction/)
- [官方 Wiki：命令与权限](https://wiki.rosewooddev.io/RoseStacker/commands-%26-permissions/)

> 说明：本站核对时未在 MineBBS 找到 RoseStacker 的中文介绍/搬运帖，故此处只引用官方来源；如后续社区出现可靠帖子，可再补充引用。
