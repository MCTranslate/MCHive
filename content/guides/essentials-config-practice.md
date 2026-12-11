---
id: essentials-config-practice
title: EssentialsX 配置实战
description: config.yml 关键段逐个过 — 传送、家、礼包、经济、聊天格式，kits.yml 与 worth.yml 写法，消息汉化与模块取舍。
icon: 🧰
tags: [配置, EssentialsX, 礼包, 经济, 聊天]
order: 36
---

# EssentialsX 配置实战

> 本教程更新于 2026 年 12 月，适用 EssentialsX 2.21.x、Paper 26.x / 1.21.x。配置键以你服务端实际生成的 `plugins/Essentials/config.yml` 为准，不同版本略有增减。

[EssentialsX](#/plugin/essentialsx) 是大多数生存服的地基插件：家、传送、礼包、经济、聊天、封禁全在它手里。它的 `config.yml` 有上千行，但真正需要你动的就几十行。本文按功能段过一遍关键项，改完用 `/ess reload` 重载（多数项可热重载，涉及模块启停的要重启）。

前提：权限节点配合 [LuckPerms 配置实战](#/guide/luckperms-config-practice) 一起看，本文只讲配置本身。

---

## 一、传送与家

```yaml
teleport-cooldown: 5
teleport-delay: 3
teleport-invulnerability: 4
teleport-to-center: true
heal-cooldown: 60
```

| 配置项 | 说明 |
|---|---|
| `teleport-cooldown` | 两次传送之间的冷却（秒）。防玩家用传送逃跑/刷图，生存服 3-10 秒常见 |
| `teleport-delay` | 输入命令后延迟几秒才传送，期间移动会取消。防战斗中逃跑，配 `teleport-cancel-on-move` 等相关项 |
| `teleport-invulnerability` | 传送后无敌秒数，防止传到怪堆里秒死 |
| `heal-cooldown` | `/heal` 冷却，管理员组可用权限绕过 |

家的数量按组给，靠权限后缀区分：

```yaml
sethome-multiple:
  default: 3
  vip: 10
  svip: 20
```

然后给对应组 `essentials.sethome.multiple.vip` 权限，数量就取这里的 `vip: 10`。只给 `essentials.sethome` 不给 multiple 的玩家用 `default` 的数量。名字对不上是常见错误：配置里写 `vip`，权限就必须是 `essentials.sethome.multiple.vip`。

其他常用开关：

```yaml
respawn-at-home: false
spawn-on-join: false
newbies:
  announce-format: '&dWelcome {DISPLAYNAME}&d to the server!'
  spawnpoint: newbies
  kit: tools
```

- `respawn-at-home`：死亡后在家里重生还是出生点。硬核生存一般关。
- `newbies.kit`：新玩家首次进服自动发的礼包名，对应 kits.yml 里的礼包。
- `newbies.spawnpoint`：新玩家出生点，用 `/setspawn newbies` 设置。

---

## 二、礼包 kits.yml

礼包单独一个文件 `plugins/Essentials/kits.yml`：

```yaml
kits:
  tools:
    delay: 86400
    items:
      - stone_sword 1
      - stone_pickaxe 1
      - stone_axe 1
      - bread 16
      - torch 32
  vip:
    delay: 604800
    items:
      - diamond_sword 1 name:&6VIP之剑 lore:&7感谢支持|&7每周领取
      - golden_apple 4
      - experience_bottle 16
```

要点：

- `delay` 单位是**秒**：86400 = 一天，604800 = 一周。写成天数是新手最常见的错误，礼包会变成几乎无冷却。
- 物品格式：`物品ID 数量`，后面可跟 `name:`、`lore:`（多行用 `|` 分隔）、附魔如 `sharpness:3` 等。物品 ID 用原版英文 ID，老数字 ID 不要再用了。
- 领取权限：`essentials.kits.<礼包名>`，另外需要 `essentials.kit` 基础权限。VIP 礼包只给 VIP 组对应节点。
- `/kit` 列出可用礼包，`/kit vip` 领取。改完 kits.yml 用 `/ess reload` 生效，已领取的冷却记录不会重置。
- 套装类礼包可以把盔甲也写进 items，玩家领取后自己穿；想自动穿戴要靠其他插件或命令方块，Essentials 本身不做。

---

## 三、经济

Essentials 自带经济系统，需要 [Vault](#/plugin/vault) 作为接口给其他插件调用：

```yaml
starting-balance: 1000
min-money: 0
max-money: 10000000000000
currency-symbol: '$'
currency-symbol-suffix: false
economy-log-enabled: false
```

| 配置项 | 说明 |
|---|---|
| `starting-balance` | 新玩家初始资金。经济体系设计见[经济系统搭建](#/guide/economy-setup)，别拍脑袋给大数 |
| `min-money` | 余额下限，`0` 表示不能欠债。允许透支的服才设负数 |
| `currency-symbol` | 货币符号，聊天和商店里显示。可以改成 `金币` 这类文字，配合后缀开关调整位置 |
| `economy-log-enabled` | 记录每笔经济变动到日志。排查刷钱时有用，日志量大，大服慎开 |

物品回收价在 `worth.yml`：

```yaml
worth:
  diamond: 100.0
  iron_ingot: 10.0
  gold_ingot: 25.0
  cobblestone: 0.1
```

`/sell hand`、`/sell all` 按这里的价格回收。只写你想回收的物品，没写的卖不掉——这是好事，防止玩家把刷怪塔产物全变现冲垮经济。价格体系怎么定见经济那篇，本文只管格式。

---

## 四、聊天格式（EssentialsChat）

装了 EssentialsChat 模块后，config.yml 里这段才生效：

```yaml
chat:
  format: '{DISPLAYNAME} &7»&r {MESSAGE}'
  group-formats:
    vip: '&6[VIP] {DISPLAYNAME} &7»&r {MESSAGE}'
    admin: '&4[Admin] {DISPLAYNAME} &7»&r {MESSAGE}'
  radius: 0
```

- `{DISPLAYNAME}` 包含昵称和 LuckPerms 前缀（前提是 `change-displayname: true` 且前缀已正确设置）。如果用了 group-formats 又在 LuckPerms 里设了前缀，会出现双前缀，二选一：要么格式里写死组名，要么只用 DISPLAYNAME 带前缀。
- `radius` 是聊天半径（格），`0` 为全服可见。角色扮演服才设局部聊天，设了之后记得给管理组监听权限。
- 昵称相关：`nickname-prefix: '~'`、`max-nick-length: 15`、`change-displayname: true`。关掉 `change-displayname` 后，昵称和前缀都不进显示名，聊天格式会「没效果」，先查这里。

聊天系统的整体选型（要不要换专门的聊天插件）见[聊天系统](#/guide/chat-system)。

---

## 五、玩家管理常用项

```yaml
ops-name-color: '4'
sort-list-by-groups: false
socialspy-commands:
  - msg
  - mail
mute-commands:
  - shout
  - me
```

- `ops-name-color`：OP 在玩家列表里的名字颜色代码，不想要就留空。
- `socialspy-commands`：`/socialspy` 监听哪些私聊命令。管理需要，但要在服规里明示，避免隐私争议。
- `mute-commands`：被禁言玩家不能用的命令列表，把喊话类命令都加进来。

封禁、踢人、禁言的命令本身不用配置，权限给对就行：`essentials.ban`、`essentials.kick`、`essentials.mute` 只给管理组。

---

## 六、消息与语言

EssentialsX 自带多语言，在 config.yml 里指定：

```yaml
locale: zh_CN
```

不填则跟随服务端语言环境。想改个别提示语，不要改 jar 包里的文件，把对应语言文件复制到 `plugins/Essentials/` 下改名 `messages_zh_CN.properties` 再编辑，插件会优先读外部文件，升级插件也不会被覆盖。

改消息时注意占位符 `{0}`、`{1}` 不要删，颜色代码用 `§` 或文件原有写法，保持和原文一致。

插件汉化的通用思路见[插件汉化与本地化](#/guide/plugin-localization)。

---

## 七、模块取舍

EssentialsX 是分模块的，jar 放进 plugins 才启用对应功能：

| 模块 | 作用 | 建议 |
|---|---|---|
| EssentialsX（本体） | 家、传送、礼包、经济、封禁等 | 必装 |
| EssentialsXChat | 聊天格式 | 用它的格式就装；有专门聊天插件则不装，避免双格式 |
| EssentialsXSpawn | 出生点、首次进服 | 几乎必装，`/setspawn` 靠它 |
| EssentialsXProtect | 方块/实体保护、爆炸控制 | 有领地插件时多半不需要，功能重叠 |
| EssentialsXGeoIP | 进服显示玩家地区 | 隐私敏感，一般不装 |
| EssentialsXDiscord | Discord 互通 | 用官方 Discord 方案时装，或用 DiscordSRV 二选一 |
| EssentialsXAntiBuild | 建造权限控制 | 有领地/权限体系时不需要 |

原则：**用多少装多少**。模块装多了，命令冲突、格式重复、权限节点翻倍，排查成本直线上升。

---

## 八、改配置的流程

1. 改前备份 `config.yml`、`kits.yml`、`worth.yml`。
2. YAML 缩进只用空格；字符串带 `&`、`#`、`:` 时加引号，如 `'&6[VIP] '`。
3. `/ess reload` 后进服实测：传送冷却、礼包领取、聊天格式、余额显示。
4. 报错先看控制台第一条 YAML 错误，通常是缩进或冒号后没空格。

## 相关阅读

- [EssentialsX 插件页](#/plugin/essentialsx) — 安装与模块下载
- [LuckPerms 配置实战](#/guide/luckperms-config-practice) — 把权限节点给对组
- [经济系统搭建](#/guide/economy-setup) — 初始资金与物价怎么定
- [聊天系统](#/guide/chat-system) — 聊天格式选型
- [Vault](#/plugin/vault) — 经济接口
