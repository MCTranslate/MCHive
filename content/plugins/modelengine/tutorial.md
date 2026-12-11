---
id: modelengine
name: ModelEngine
description: 含付费版的自定义实体模型引擎 — 把 Blockbench 模型与骨骼动画带进原版客户端，常与 MythicMobs 搭配做 Boss、宠物与 NPC。
category: 美化
pricing: freemium
version: R4.1.1（MC 1.19.4 - 26.2；2026-12-11 核对）
tags: [自定义模型, Blockbench, 动画, Boss, NPC, 资源包, 含付费版]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

> **付费声明**：ModelEngine 为**含付费版的插件**。官方提供免费版可先行体验，Premium 版与开发构建需通过官方渠道购买，免费版在可用模型数量等能力上有限制（具体差异以官方页面为准）。本站仅提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**；购买前请确认价格、授权范围与版本支持。

## ModelEngine 安装教程

### 1. 它是什么 / 适合谁

ModelEngine（常简称 MEG）是 MythicCraft 生态的实体模型引擎：你在 Blockbench 里做好带骨骼与动画的 `.bbmodel` 模型，它负责在服务器端把模型拆成资源包物品模型并逐骨骼驱动，让原版客户端（无需装模组）也能看到会动的大型 Boss、宠物、坐骑或 NPC。

它适合这些场景：

- RPG / 冒险服：给 [MythicMobs](#/plugin/mythicmobs) 的怪物和 Boss 套上专属模型与攻击动画；
- 大厅 / 活动服：模型 NPC、展示生物、节日装饰实体；
- 宠物、坐骑类玩法：模型本身加骑乘骨骼，再由其他插件或脚本驱动行为。

先说清边界：ModelEngine 只管「长相和动画」，不管怪物 AI、技能和掉落。行为逻辑通常交给 MythicMobs 的技能系统，或你自己的插件调用它的 API。没有模型来源（自己建模或购买模型包）时，装上它也变不出内容。

### 2. 版本与获取

截至 **2026-12-11** 核对，MythicCraft 官方下载页列出的最新稳定版为 **R4.1.1**，页面标题标注支持 **MC 1.19.4 - 26.2**；免费版与 Premium 版同为 R4.1.1，另有 R4.2.0 开发构建。官方明确写明：Premium 与开发构建需要购买 ModelEngine Premium。

版本线要注意：

- **R4** 是当前主线，依赖 1.19.4 引入的展示实体（Display Entity），只支持 1.19.4 及以上；
- **R3** 是旧线，面向更早的 MC 版本，模型与配置写法与 R4 不完全互通；
- 买来的模型包通常标注适用 R3 还是 R4，买之前先对版本，别混装。

获取渠道只认官方：MythicCraft 官方站的 ModelEngine 资源页（免费版也在该页下载）。本站不提供 jar，也不链接任何非官方来源。

> **版本边界**：官方页标注的最高 MC 版本为 26.2。服务器升到更高版本前，先等官方发布对应支持，或在测试服验证模型导入、资源包生成与动画播放，不要直接上生产服。

### 3. 安装与前置

ModelEngine 本体可独立运行，没有硬性前置插件；但实战中几乎都与 MythicMobs 一起用。安装步骤：

1. 停服，确认 MC 版本在 1.19.4 - 26.2 范围内；
2. 把从官方取得的 ModelEngine jar 放入 `plugins/`；
3. 启动服务器，等待它生成 `plugins/ModelEngine/` 目录；
4. 把 `.bbmodel` 模型文件放进 `plugins/ModelEngine/blueprints/`（可建子文件夹分类）；
5. 执行 `/meg reload models` 重新导入模型，插件会自动生成资源包；
6. **把生成的资源包发给玩家**：官方文档明确说明 ModelEngine 只生成资源包、不会替你发送。生成物在插件目录下（`resource pack.zip`），你需要用服务器资源包、外部托管或其他资源包插件把它分发到客户端。

第 6 步是最常见的翻车点：模型导入成功但玩家没加载资源包，看到的就是一堆原版物品拼成的怪东西。资源包分发方式可参考 [数据包与资源包指南](#/guide/datapack-resourcepack)。

如果同时装了 [ItemsAdder](#/plugin/itemsadder) 或 [Oraxen](#/plugin/oraxen) 这类也管资源包的插件，要规划好谁负责合并与发送，避免玩家进服被反复要求下载多个包、或后发的包覆盖先发的。合并方案以各插件官方文档的兼容说明为准，先在测试服验证。

### 4. 核心配置

日常打交道的主要是三个位置：

| 路径 | 用途 |
|------|------|
| `plugins/ModelEngine/blueprints/` | 模型文件（`.bbmodel`），文件名通常即模型 id |
| `plugins/ModelEngine/config.yml` | 主配置：默认动画名、引擎线程、资源包生成选项等 |
| `plugins/ModelEngine/resource pack.zip` | 生成的资源包，需自行分发给玩家 |

配置要点（字段名以你手上版本的 `config.yml` 与官方 Wiki 的 Configuration 页为准）：

- **默认动画名**：`idle`、`walk`、`jump`、`death` 等状态动画按名字自动触发，Blockbench 里动画命名要与配置约定一致，否则模型只会僵着不动；
- **资源包生成**：namespace、贴图路径、是否打包 zip、是否生成 atlas/shader 等都在生成器段落里；改了 namespace 等于换了一套资源包，玩家端要重新下载；
- **引擎线程**：模型多、骨骼多时动画计算吃 CPU，线程数按服务器核心数保守调整，改完用 `/meg health` 看耗时再决定；
- **网络优化**：视距、LOD 等选项影响发包量，玩家多时优先调这里而不是盲目加内存。

给 MythicMobs 怪物套模型时，在怪物配置的技能里写（示例来自官方 Wiki）：

```yaml
ExampleMob:
  Type: ZOMBIE
  Skills:
  - model{mid=examplemob} @self ~onSpawn
  Options:
    Silent: true
    PreventOtherDrops: true
```

其中 `mid` 是模型 id；攻击动画用 `state` 机制在 `~onAttack` 等触发器里播放。模型自带名牌骨骼时才能显示名字，建模阶段就要预留。

### 5. 常用命令

以下来自官方 Wiki 的 Commands and Permissions 页（R4）：

| 命令 | 说明 | 权限 |
|------|------|------|
| `/meg reload <config\|models\|mappings>` | 重载配置 / 重新导入模型 / 重载皮肤映射，不带参数则全重载 | `modelengine.command.reload` |
| `/meg summon [模型id] <实体类型> <选项...>` | 在自己位置召唤带模型的实体，实体类型默认是猪 | `modelengine.command.summon` |
| `/meg disguise [模型id] <选项...>` | 把自己伪装成模型 | `modelengine.command.disguise` |
| `/meg undisguise` | 解除伪装 | `modelengine.command.undisguise` |
| `/meg menu` | 打开游戏内模型配置菜单（R4.0.4 起） | `modelengine.command.menu` |
| `/meg health` | 查看模型更新耗时等性能信息 | `modelengine.command.health` |
| `/meg debug [开关] <true\|false>` | 开关调试选项 | `modelengine.command.debug` |
| `/meg toggle-lod <true\|false>` | 开关全局动画 LOD | `modelengine.command.toggle-lod` |

`modelengine.admin` 拥有全部命令权限，只给管理员。`summon`/`disguise` 支持 `scale`（缩放）、`hitboxScale`（碰撞箱缩放）、`viewRadius`（可见半径）、`showHitbox` 等键值选项，调模型大小和碰撞时很常用。权限分配建议配合 [LuckPerms](#/plugin/luckperms) 管理。

### 6. 常见坑

- **模型是一堆原版物品**：玩家没加载生成的资源包，或资源包是旧的。先确认分发链路，再让玩家重进服触发下载。
- **模型部位错位/贴图串台**：多半是资源包没更新到最新生成版。每次加模型、改模型后都要重新生成并重新分发资源包。
- **动画不播**：检查 Blockbench 里动画名与默认动画约定、MythicMobs 里 `state` 机制写的动画名是否一致，大小写也要对。
- **免费版模型超限**：免费版对可用模型数量有限制，模型加到一定数量后新模型不生效，先确认是不是撞了免费版上限，再决定是否购买 Premium。
- **骨骼越多越卡**：每个带几何的骨骼都要占一个展示实体。高骨骼模型成群出现时，先降数量和视距，用 `/meg health` 与 [spark](#/plugin/spark) 定位，再谈硬件。排查思路见 [卡顿诊断](#/guide/lag-diagnosis)。
- **R3 模型包塞进 R4**：旧模型包未必兼容 R4 的导入与动画系统，购买/下载前看清标注，导入报错先查版本线。
- **与资源包插件打架**：和 ItemsAdder/Oraxen 同时发包时顺序与合并方式没规划好，玩家会反复下载或看到紫黑块。只保留一条分发链路。
- **碰撞箱与模型对不上**：模型缩放后要同步调 `hitboxScale`，Boss 打不中或隔空挨打通常出在这里。

### 7. 与同类取舍

- **ModelEngine vs ItemsAdder / Oraxen**：后两者主攻自定义物品、方块、家具与 HUD，模型实体不是强项；ModelEngine 专攻带骨骼动画的实体模型。做 Boss 和宠物选它，做物品家具选后者，很多 RPG 服是两者并用、统一资源包分发。
- **ModelEngine vs 原版展示实体手搓**：少量静态装饰用原版展示实体加数据包就够，不必引入整套引擎；需要骨骼动画、骑乘、伪装时再上 ModelEngine。
- **免费版 vs Premium**：先用免费版验证建模/导入/发包全流程和性能，再按模型规模决定是否购买；不要一上来就买齐模型包和 Premium 才发现资源包分发跑不通。

### 8. 参考来源

- MythicCraft 官方下载页（免费/Premium/开发构建与版本标注）：[mythiccraft.io](https://mythiccraft.io/index.php?resources/1213/product-download)
- 官方 Wiki · 导入模型：[Importing A Model](https://wiki.mythiccraft.io/modelengine/Modeling/Importing-a-Model)
- 官方 Wiki · 命令与权限：[Commands And Permissions](https://wiki.mythiccraft.io/modelengine/Commands-and-Permissions)
- 官方 Wiki · 配置：[Configuration](https://wiki.mythiccraft.io/modelengine/Configuration)
- 官方 Wiki · 与 MythicMobs 配合：[Model Engine](https://wiki.mythiccraft.io/mythicmobs/Model-Engine)

本文未找到 ModelEngine 本体在 MineBBS 的中文介绍帖（检索到的只有求助帖与提及它的附属插件帖），故只引用官方来源。价格、免费版限制与授权范围以官方页面为准。
