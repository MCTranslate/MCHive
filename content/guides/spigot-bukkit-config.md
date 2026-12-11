---
id: spigot-bukkit-config
title: bukkit.yml 与 spigot.yml 配置详解
description: 原版配置之上的第二层 — 刷怪上限、实体激活/追踪范围、掉落物合并与消失、视距覆盖关系，以及它们和 Paper 配置谁说了算。
icon: ⚙️
tags: [配置, bukkit.yml, spigot.yml, 实体, 刷怪]
order: 34
---

# bukkit.yml 与 spigot.yml 配置详解

> 本教程更新于 2026 年 12 月，适用 Paper 26.x / 1.21.x。Paper 继承了 Spigot 的这两份文件，但很多项已被 Paper 自己的配置接管，文中会标注。

服务端根目录里有三层配置文件，优先级从低到高：

```text
server.properties（原版）
  └─ bukkit.yml（Bukkit 层：刷怪上限、别名、关服消息）
      └─ spigot.yml（Spigot 层：实体激活/追踪、合并、消失）
          └─ config/paper-global.yml + paper-world-defaults.yml（Paper 层，最高）
```

**核心原则：在哪一层改，就去哪一层找。** 在 `server.properties` 里改视距没效果，多半是 `spigot.yml` 或 Paper 世界配置里写了别的值。Paper 的性能参数在[性能调优](#/guide/performance-tuning)里已经讲过，本文只讲 bukkit/spigot 这两层，以及它们和 Paper 的覆盖关系。

改这两份文件同样要**重启生效**，`/reload` 不可靠，别用。

---

## 一、bukkit.yml

### 1. spawn-limits：刷怪上限

```yaml
spawn-limits:
  monsters: 70
  animals: 10
  water-animals: 5
  water-ambient: 20
  water-underground-creature: 5
  axolotls: 5
  ambient: 15
```

这是**每个玩家周围**能存在的生物上限（按类别），不是全服总数。数值是原版默认，生存服一般不用动；刷怪塔、生物农场类玩法觉得刷怪太慢时，先查是不是撞了这个上限，再考虑调高——调高直接增加实体 tick 成本。

注意：Paper 的世界配置里有更细的刷怪控制（`spawn` 相关段），如果那边改过，以 Paper 为准。

### 2. ticks-per：刷怪与存档节奏

```yaml
ticks-per:
  animal-spawns: 400
  monster-spawns: 1
  water-spawns: 1
  water-ambient-spawns: 1
  water-underground-creature-spawns: 1
  axolotl-spawns: 1
  ambient-spawns: 1
  autosave: 6000
```

- `*-spawns`：每多少 tick 尝试刷一次该类生物。`animal-spawns: 400` 就是动物每 20 秒刷一轮，所以动物恢复慢是正常的，别把这个改成 1，会刷爆。
- `autosave: 6000`：每 6000 tick（5 分钟）自动存档。Paper 世界配置的 `chunks.auto-save-interval` 会覆盖它。

### 3. chunk-gc 与 aliases

```yaml
chunk-gc:
  period-in-ticks: 600
  load-threshold: 0
aliases: now-in-commands.yml
```

- `chunk-gc` 是老式区块垃圾回收，现代 Paper 基本不用管，保持默认。
- `aliases` 现在指向 `commands.yml`，命令别名去那边改，不在 bukkit.yml 里写了。

### 4. settings 段

```yaml
settings:
  allow-end: true
  warn-on-overload: true
  permissions-file: permissions.yml
  update-folder: update
  plugin-profiling: false
  connection-throttle: 4000
  query-plugins: true
  deprecated-verbose: default
  shutdown-message: Server closed
```

| 配置项 | 说明 |
|---|---|
| `allow-end` | 是否允许末地。和 `server.properties` 的 `allow-nether` 是一对 |
| `warn-on-overload` | 服务器过载时在日志刷 `Can't keep up!` 警告。关掉只是不刷屏，不解决卡顿，建议留着看 |
| `connection-throttle` | 同一 IP 两次连接的最小间隔（毫秒），防连接洪水。面板/代理后面所有玩家同 IP 时可能误伤，群组服子服常设 `-1` 关闭 |
| `query-plugins` | query 协议是否暴露插件列表。不开 query 就无所谓 |
| `shutdown-message` | 关服时踢玩家的提示语 |
| `plugin-profiling` | 老式插件性能分析，已被 spark 取代，保持 `false` |

---

## 二、spigot.yml

结构分三块：`settings`（全局）、`messages`（提示语）、`world-settings.default`（每个世界的默认，可按世界名再单独写一段覆盖）。

### 1. settings 与 messages

```yaml
settings:
  bungeecord: false
  save-user-cache-on-stop-only: false
  sample-count: 12
  player-shuffle: 0
  user-cache-size: 1000
  moved-wrongly-threshold: 0.0625
  moved-too-quickly-multiplier: 10.0
  timeout-time: 60
  restart-on-crash: true
  restart-script: ./start.sh
  netty-threads: 4
messages:
  whitelist: You are not whitelisted on this server!
  unknown-command: Unknown command. Type "/help" for help.
  server-full: The server is full!
  outdated-client: Outdated client! Please use {0}
  outdated-server: Outdated server! I'm still on {0}
  restart: Server is restarting
```

- `bungeecord: true` 是群组服子服的开关，配合 Velocity/BungeeCord 转发玩家信息。单服保持 `false`，开错了玩家 UUID 会乱。群组服搭建见 [Velocity 群组服](#/guide/velocity-network)。
- `messages` 段可以改成中文提示，比如白名单、服务器已满。这是最便宜的汉化，先改这里。
- `restart-on-crash` + `restart-script`：崩溃自动重启，脚本路径要真实存在。面板服一般由面板接管，别重复开。
- `timeout-time`：主线程无响应多少秒判定卡死。太小会误杀加载大地图的服。

### 2. entity-activation-range：实体激活范围

```yaml
world-settings:
  default:
    entity-activation-range:
      animals: 32
      monsters: 32
      raiders: 48
      misc: 16
      water: 16
      villagers: 32
      flying-monsters: 32
      wake-up-inactive:
        animals-max-per-tick: 4
        animals-every: 1200
        animals-for: 100
        monsters-max-per-tick: 8
        monsters-every: 400
        monsters-for: 100
        villagers-max-per-tick: 4
        villagers-every: 600
        villagers-for: 100
        flying-monsters-max-per-tick: 8
        flying-monsters-every: 200
        flying-monsters-for: 100
```

离玩家超过这个距离的实体进入「休眠」：不寻路、不运算，只偶尔被唤醒一下。这是 Spigot 时代最重要的性能手段，数值单位是格。

- 调小（比如怪物 24）：省性能，但怪物在玩家接近前像木头，刷怪塔、村民交易所可能受影响。
- `villagers: 32` 对村民打折、繁殖、铁傀儡农场影响明显，技术服常调大或关掉休眠。
- Paper 有自己的实体行为优化，但这段在 Paper 上**仍然生效**，是少数没被完全接管的 Spigot 项。

### 3. entity-tracking-range：实体追踪范围

```yaml
    entity-tracking-range:
      players: 48
      animals: 48
      monsters: 48
      misc: 32
      other: 64
```

实体在多远内会被同步给客户端。调小省带宽，但玩家会看到生物/掉落物「凭空出现」。`misc` 管掉落物、经验球等杂项，建筑服、红石服别调太小，物品消失又出现很出戏。

它和 `server.properties` 的 `entity-broadcast-range-percentage` 是乘数关系：最终距离 = 追踪范围 × 百分比。

### 4. 合并与消失：merge-radius / despawn-rate

```yaml
    merge-radius:
      item: 2.5
      exp: 3.0
    item-despawn-rate: 6000
    arrow-despawn-rate: 1200
    trident-despawn-rate: 1200
```

| 配置项 | 默认 | 说明 |
|---|---|---|
| `merge-radius.item` | `2.5` | 掉落物在多少格内合并成一堆。调大能大幅减少掉落物实体数，刷怪塔服常用 3.5-4；太大会隔墙吸物品 |
| `merge-radius.exp` | `3.0` | 经验球合并半径，同上 |
| `item-despawn-rate` | `6000` tick（5 分钟） | 掉落物多久消失。调小防堆积，但玩家死亡掉落也更快没，生存服慎改 |
| `arrow-despawn-rate` | `1200` tick（1 分钟） | 箭矢插在地上多久消失 |
| `trident-despawn-rate` | `1200` | 三叉戟同上 |

### 5. 其他 world-settings 常用项

```yaml
    mob-spawn-range: 6
    view-distance: default
    simulation-distance: default
    max-tick-time:
      tile: 50
      entity: 50
    ticks-per:
      hopper-transfer: 8
      hopper-check: 1
    hopper-amount: 1
    max-entity-collisions: 8
    nerf-spawner-mobs: false
    zombie-aggressive-towards-villager: true
    enable-zombie-pigmen-portal-spawns: true
    growth:
      cactus-modifier: 100
      cane-modifier: 100
      melon-modifier: 100
      mushroom-modifier: 100
      pumpkin-modifier: 100
      sapling-modifier: 100
      beetroot-modifier: 100
      carrot-modifier: 100
      potato-modifier: 100
      wheat-modifier: 100
      netherwart-modifier: 100
      vine-modifier: 100
      cocoa-modifier: 100
      bamboo-modifier: 100
      sweetberry-modifier: 100
      kelp-modifier: 100
```

- `mob-spawn-range`：刷怪的区块半径（以玩家为中心），默认 6。调小刷怪更集中、性能更好，但刷怪塔效率和野外刷怪密度都会变。
- `view-distance: default` 表示用 `server.properties` 的值；在这里写数字就覆盖它。**排查视距问题先看这里是不是写了数字。**
- `ticks-per.hopper-transfer: 8`：漏斗每 8 tick 传输一次。改大省性能但漏斗变慢，红石服敏感；Paper 另有漏斗优化选项。
- `growth.*-modifier`：作物生长速度百分比，100 是原版。休闲服可以调高甘蔗、竹子等。
- `nerf-spawner-mobs: true`：刷怪笼刷出的怪没有 AI，纯刷怪塔服省性能，但玩家会发现笼子怪站着不动。

按世界覆盖的写法是在 `world-settings` 下加世界名一段，只写要改的项，其余继承 `default`：

```yaml
world-settings:
  default:
    merge-radius:
      item: 2.5
  world_nether:
    merge-radius:
      item: 4.0
```

---

## 三、和 Paper 配置的优先级

Paper 把配置拆成 `config/paper-global.yml`（全局）和 `config/paper-world-defaults.yml`（世界默认）+ 每个世界文件夹里的 `paper-world.yml`（单世界覆盖）。覆盖顺序：

```text
paper-world.yml（单世界） > paper-world-defaults.yml > spigot.yml world-settings
  > bukkit.yml > server.properties
```

实际影响：

1. **视距/模拟距离**：Paper 世界配置里能按世界设，优先级最高。其次 spigot.yml 的 `view-distance`，最后才是 server.properties。三处只在一处改，推荐只改 Paper 层或 server.properties 层，中间层保持 `default`。
2. **刷怪**：Paper 的 `spawn` 段（刷怪距离、 despawn 距离等）比 bukkit 的 `spawn-limits` 更细，两边都改容易互相打架。先动 Paper 层。
3. **实体激活/追踪、合并半径、消失时间**：这几项 Paper 没有完全对应的替代，spigot.yml 里改仍然有效，是本文的重点。
4. **反透视**：老 Spigot 的 `anti-xray` 段在 Paper 已移到 Paper 世界配置的 `anticheat.anti-xray`，见[反透视与矿物配置](#/guide/anti-xray-and-ore)。

拿不准某项归谁管时，用 Paper 的配置文档对照你实际生成的文件，**以你服务端生成的文件为准**，不要照抄网上的老教程——很多 Spigot 时代的配置项在 Paper 里已经改名或删除，抄进去只会被忽略。

---

## 四、改配置的安全流程

1. 停服，备份 `bukkit.yml`、`spigot.yml`。
2. 一次只改一组相关项（比如只动合并半径），重启观察 TPS 和玩家反馈。
3. YAML 缩进用空格不用 Tab，冒号后加空格。启动日志报 YAML 解析错误时，先查最近改的那几行缩进。
4. 数值别照抄「优化包」：别人的实体范围是按他的玩法调的，你的村民交易所可能直接停摆。

## 相关阅读

- [server.properties 逐项详解](#/guide/server-properties-guide) — 最底层那一层
- [性能调优从入门到精通](#/guide/performance-tuning) — Paper 层参数与 JVM
- [反透视与矿物配置](#/guide/anti-xray-and-ore) — Paper 的 anti-xray
- [spark](#/plugin/spark) — 改之前先测出瓶颈在哪
