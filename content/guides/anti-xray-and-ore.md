---
id: anti-xray-and-ore
title: 反透视与矿物配置
description: Paper 自带 anti-xray 的三种 engine-mode 怎么选、hidden-blocks 怎么配、性能与带宽代价，以及它和矿物生成率、误伤排查的关系。
icon: ⛏️
tags: [反作弊, anti-xray, 矿物, Paper, 配置]
order: 38
---

# 反透视与矿物配置

> 本教程更新于 2026 年 12 月，适用 Paper 26.x / 1.21.x。配置位置和默认值以 Paper 官方文档及你服务端实际生成的 `paper-world-defaults.yml` 为准。

透视（X-ray）是生存服最常见的作弊：改材质包或装模组，把石头变透明，直接看地下矿脉。Paper 自带服务端反透视（anti-xray），原理是**发给客户端的区块数据里，把矿石先替换成假方块**，玩家真正挖开时再发真实数据。作弊端看到的要么是石头，要么是满屏假矿。

它不是插件，不用装，改配置重启即可。但模式选错，要么防不住，要么把服务器和玩家客户端一起拖卡。本文讲清三种模式和配置思路。Paper 其他性能参数见[性能调优](#/guide/performance-tuning)，本文只讲 anti-xray。

---

## 一、配置在哪

```text
config/paper-world-defaults.yml   # 所有世界的默认
<世界文件夹>/paper-world.yml      # 单个世界覆盖（如下界单独配）
```

核心段长这样（默认值，`enabled: false` 表示默认关闭，需要手动开）：

```yaml
anticheat:
  anti-xray:
    enabled: false
    engine-mode: 1
    max-block-height: 64
    update-radius: 2
    lava-obscures: false
    use-permission: false
    hidden-blocks:
      - copper_ore
      - deepslate_copper_ore
      - raw_copper_block
      - gold_ore
      - deepslate_gold_ore
      - iron_ore
      - deepslate_iron_ore
      - raw_iron_block
      - coal_ore
      - deepslate_coal_ore
      - lapis_ore
      - deepslate_lapis_ore
      - mossy_cobblestone
      - obsidian
      - chest
      - diamond_ore
      - deepslate_diamond_ore
      - redstone_ore
      - deepslate_redstone_ore
      - clay
      - emerald_ore
      - deepslate_emerald_ore
      - ender_chest
    replacement-blocks:
      - stone
      - oak_planks
      - deepslate
```

改完**必须重启**，`/reload` 和 Paper 的配置重载对 anti-xray 不可靠。

---

## 二、三种 engine-mode 的区别

| | 模式 1 | 模式 2 | 模式 3 |
|---|---|---|---|
| 原理 | 把 `hidden-blocks` 替换成石头/深板岩（下界是地狱岩，末地是末地石） | 把 `hidden-blocks` 和 `replacement-blocks` 全部随机替换成假矿石 | 同模式 2，但按区块的每一层统一随机一种假方块 |
| 防护效果 | 只藏**完全被实心方块包住**的矿；洞穴、水边露出来的矿藏不住 | 满屏假矿，真矿混在里面看不出来；`hidden-blocks` 里加 `air` 还能藏露天矿 | 同模式 2 |
| 性能代价 | 最低，客户端也轻松 | 最高：区块数据膨胀，带宽和客户端渲染都吃紧 | 比模式 2 省约一半网络负载，压缩效果更好 |
| 适合 | 大多数生存服的默认选择 | 透视泛滥、经济以矿物为核心的服 | 想要模式 2 的效果但带宽吃紧的服 |

选型建议：

1. **先开模式 1**。它挡住绝大多数「直奔钻石」的透视，代价小，玩家正常挖矿几乎无感。
2. 发现仍有玩家精准挖矿（配合 [CoreProtect](#/plugin/coreprotect) 查挖矿轨迹确认），再升模式 2 或 3。
3. 模式 2/3 开之前先看带宽：玩家进服加载区块的流量会明显上升，小水管服务器慎开。模式 3 是模式 2 的省流版，优先试 3。

注意模式 1 的原理决定了它的盲区：洞穴壁上露出来的钻石，透视玩家照样能看到。所以模式 1 不是「完全防透视」，是「让透视收益大幅下降」。服规和巡查仍然需要。

---

## 三、hidden-blocks 怎么配

`hidden-blocks` 是要保护的方块清单。默认列表已经覆盖主世界全部矿石（普通+深板岩变体）、箱子、末影箱、黑曜石、黏土、苔石等，**大多数服不用改**。

需要动的情况：

- **下界**：在下界世界的 `paper-world.yml` 里单独配，重点是远古残骸：

```yaml
anticheat:
  anti-xray:
    enabled: true
    engine-mode: 1
    hidden-blocks:
      - ancient_debris
      - nether_gold_ore
      - nether_quartz_ore
```

- **末地**：一般直接关掉（`enabled: false`），末地没什么可藏的，开着纯浪费性能。
- **加了新矿的插件/数据包**：把新矿石 ID 加进列表，否则它不在保护范围内。
- **模式 2/3 的权重**：同一个方块在 `hidden-blocks` 里写多次，随机出现概率就更高。想让假钻石少一点、假煤矿多一点，就靠重复条目调权重。
- 模式 2/3 下，箱子、刷怪笼等方块实体不能放进 `hidden-blocks`（会被忽略），模式 1 可以。

`replacement-blocks` 只在模式 2/3 有意义：列出哪些普通方块会被随机替换成假矿，默认石头、橡木木板、深板岩。列表太窄，假矿只出现在石头里，作弊端仍能通过分布规律分辨；太宽则数据量爆炸。保持默认或小幅增减即可。

---

## 四、其他参数

| 配置项 | 默认 | 说明 |
|---|---|---|
| `max-block-height` | `64` | anti-xray 生效的最高 Y 坐标，只能填 16 的倍数。现在矿石分布上移（山地绿宝石、铜矿等），64 可能漏掉高处矿石；Paper 官方推荐配置里提到按需调高。调高 = 处理范围变大，性能代价上升 |
| `update-radius` | `2` | 玩家挖开方块后，周围多少格内的假方块刷新成真实数据。太小会出现「挖开还是假矿、走近才变」的出戏感；太大增加发包。2 是平衡值 |
| `lava-obscures` | `false` | 靠着岩浆的方块是否也混淆。开着更防「岩浆湖边找钻石」，代价略增 |
| `use-permission` | `false` | `true` 时，有 `paper.antixray.bypass` 权限的玩家不受混淆影响。给管理员巡查用，普通玩家不要给 |

---

## 五、和矿物生成率的关系

anti-xray 只管「看不看得见」，不管「矿有多少」。两者要分开想：

- 矿物生成率由原版生成规则决定，改它要靠数据包或世界生成插件，且只对新区块有效（见[世界生成与种子](#/guide/worldgen-and-seed)）。
- 把矿调多 + 不开 anti-xray：透视玩家富得更快，普通玩家相对更穷。
- 把矿调少 + 开 anti-xray：普通玩家挖矿体验变差，抱怨「根本挖不到钻石」。
- 健康组合是原版生成率 + 模式 1 anti-xray + 挖矿行为巡查。经济以矿物定价的服，先把 [worth 回收价](#/guide/essentials-config-practice) 和生成率一起算，再决定 anti-xray 强度。

另外，anti-xray 防的是「看矿」，防不了自动挖矿、杀戮光环等其他作弊。整体反作弊选型（[GrimAC](#/plugin/grimac)、[Vulcan](#/plugin/vulcan) 等）是另一层，不要指望 anti-xray 一项全包。安全体系的整体思路见[安全加固](#/guide/security-hardening)。

---

## 六、误伤与排查

anti-xray 是服务端混淆，正常玩家理论上无感，但配置不当会出现这些现象：

| 现象 | 原因与处理 |
|---|---|
| 挖开石头，矿石闪一下才出现/消失 | `update-radius` 太小，或模式 2/3 假矿刷新延迟。先调大 update-radius 到 2-3 再观察 |
| 玩家说矿洞里全是假钻石 | 模式 2/3 的正常表现，假矿只存在于客户端数据，挖开就是石头。提前在公告里说明，避免玩家以为服务器坏了 |
| 进服加载明显变慢、流量暴涨 | 模式 2 的带宽代价。降到模式 3 或模式 1 |
| 管理员巡查也看不到真矿 | 给管理员 `paper.antixray.bypass` 并把 `use-permission` 设为 `true` |
| 改了配置没效果 | 没重启；或改的是 paper-world-defaults，但单世界 `paper-world.yml` 里有覆盖段 |
| 高山上的绿宝石还是被透视 | `max-block-height: 64` 覆盖不到高处，按需调高（16 的倍数） |
| 箱子在模式 2 下藏不住 | 方块实体在模式 2/3 的 hidden-blocks 里无效，这是机制限制，靠领地保护和巡查补 |

排查顺序：确认重启生效 → 确认改的是对的世界文件 → 用无权限小号进服实测挖矿 → 再调参数。不要用管理员账号测，bypass 权限会让你以为没生效。

---

## 七、推荐起步配置

主世界（模式 1，默认列表，只改开关和高度）：

```yaml
anticheat:
  anti-xray:
    enabled: true
    engine-mode: 1
    max-block-height: 80
    update-radius: 2
    lava-obscures: false
    use-permission: true
```

下界单独开模式 1 藏远古残骸，末地关闭。运行一周看玩家反馈和服务器带宽，再决定要不要升模式。

## 相关阅读

- [性能调优从入门到精通](#/guide/performance-tuning) — Paper 其他参数
- [bukkit.yml 与 spigot.yml 配置详解](#/guide/spigot-bukkit-config) — 配置层级关系
- [安全加固](#/guide/security-hardening) — 反作弊之外的防线
- [CoreProtect](#/plugin/coreprotect) — 查挖矿轨迹，确认是否真透视
- [世界生成与种子](#/guide/worldgen-and-seed) — 矿物生成与新区块
