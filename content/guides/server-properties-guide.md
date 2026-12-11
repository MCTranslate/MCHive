---
id: server-properties-guide
title: server.properties 逐项详解
description: 服务器根目录最基础的配置文件按组拆开讲 — 每项的默认值、推荐值、改了会怎样，哪些必须重启、哪些千万别乱动。
icon: 🗂️
tags: [配置, server.properties, 开服, 基础]
order: 33
---

# server.properties 逐项详解

> 本教程更新于 2026 年 12 月，适用 Paper 26.x / 1.21.x。不同版本字段略有增减，本文没提到的新字段以你服务端实际生成的文件为准。

`server.properties` 是服务端第一次启动时在根目录生成的原版配置文件。它管的是最底层的东西：端口、游戏模式、视距、白名单、正版验证。插件和 Paper 的配置都建立在它之上。

先说三条规矩：

1. **改之前先停服**，或者至少改完重启。绝大多数项只在启动时读取，运行中改文件不会生效，下次重启还可能被服务端写回覆盖。
2. **格式是 `键=值`**，没有空格、没有引号。`true/false` 全小写。写错一行，服务端可能整行忽略并用默认值，你还以为改好了。
3. **不要删行**。删掉的项会按默认值重新生成，你以为「没写就是关」，其实是默认开。

下面按组讲。推荐值以「中小型生存服、Paper 核心」为假设，你的服类型不同就按说明调整。

---

## 一、基础与玩法

| 配置项 | 默认值 | 推荐 | 说明 |
|---|---|---|---|
| `motd` | `A Minecraft Server` | 自定义 | 服务器列表里显示的介绍。支持 `\u00A7` 颜色代码或部分核心的渐变写法，改完重启生效 |
| `gamemode` | `survival` | 按服类型 | 新玩家首次进服的游戏模式：`survival` / `creative` / `adventure` / `spectator`。只影响新玩家，老玩家保持自己存档里的模式 |
| `force-gamemode` | `false` | `false` | `true` 时玩家每次进服都被强制切回 `gamemode`。创造服、活动服才开，生存服开了会把管理员也切回去，很烦 |
| `difficulty` | `easy` | `normal` 或 `hard` | 难度：`peaceful` / `easy` / `normal` / `hard`。影响怪物伤害、饥饿、村民转化等。注意每个世界还可以单独用 `/difficulty` 改，配置文件是初始值 |
| `pvp` | `true` | 按服类型 | 是否允许玩家互相伤害。关掉后领地、竞技场插件的 PvP 区域也打不起来，插件一般有自己的开关，但原版这一层是总闸 |
| `hardcore` | `false` | `false` | 极限模式，死了封号（单人是删档，服务器是切旁观并禁止重生）。开了之后 `difficulty` 强制最高，慎开 |
| `allow-flight` | `false` | 看插件 | 原版反飞行检测。`false` 时玩家在空中停留过久会被踢（`Flying is not enabled`）。装了飞行插件或允许鞘翅高频使用的服建议 `true`，把反作弊交给专门插件 |
| `allow-nether` | `true` | `true` | 是否允许下界。关掉后下界传送门失效；多世界插件管理下界时通常保持 `true`，由插件控制 |
| `spawn-protection` | `16` | `0` 或小值 | 出生点保护半径（格），非 OP 玩家在范围内不能破坏/放置。装了领地或出生点保护插件就设 `0`，避免两套保护打架、玩家在主城什么都点不了 |
| `op-permission-level` | `4` | `4` | OP 的权限等级 1-4。4 最高。用 LuckPerms 管权限的服，OP 只留给服主本人即可 |
| `function-permission-level` | `2` | `2` | 数据包函数（function）能执行的命令权限等级。一般不用动 |
| `enable-command-block` | `false` | `false` | 是否启用命令方块。地图/小游戏服才开；生存服开着是安全隐患，普通玩家拿不到，但被入侵时是后门 |
| `player-idle-timeout` | `0` | `0` 或 30+ | 玩家挂机多少分钟后踢出，`0` 为不踢。挂机池、刷怪塔服慎设，会把挂机玩家全踢了 |
| `max-players` | `20` | 按性能 | 最大在线人数。这只是上限不是性能保证，人数上去了先看 TPS 再加 |
| `hide-online-players` | `false` | `false` | 服务器列表里是否隐藏在线玩家名单。隐私向小服可开 |

> 一个常见误会：`gamemode` 和 `difficulty` 在游戏里用命令改过之后，再改配置文件重启，**命令改的值可能优先**。因为世界存档里也存了难度。想统一以配置文件为准，先在游戏里确认一遍。

---

## 二、世界生成

| 配置项 | 默认值 | 推荐 | 说明 |
|---|---|---|---|
| `level-name` | `world` | 不动 | 主世界存档文件夹名。改名等于换一个新世界，老存档还在原文件夹里但不会被加载。想换存档先备份再改 |
| `level-seed` | 空（随机） | 开服前定好 | 世界种子。只对**新生成**的区块有效，已生成的区块不会因为改种子而变化。详见[世界生成与种子](#/guide/worldgen-and-seed) |
| `level-type` | `minecraft:normal` | 不动 | 世界类型：`minecraft:normal` 普通、`minecraft:flat` 超平坦、`minecraft:large_biomes` 巨型生物群系、`minecraft:amplified` 放大化。只在建世界时有效 |
| `generator-settings` | 空 | 不动 | 超平坦层数、单生物群系等自定义生成的 JSON。写错会导致建世界失败，普通服留空 |
| `generate-structures` | `true` | `true` | 是否生成村庄、要塞等结构。关掉后新区块没有结构，要塞没了末地门就只能靠插件 |
| `spawn-monsters` | `true` | `true` | 是否自然刷敌对生物。和平服、建筑服可关；注意刷怪笼、袭击等不完全受它控制 |
| `max-world-size` | `29999984` | 按需 | 世界边界最大半径。想限制探索范围更推荐用 `/worldborder` 命令或预生成+边界组合，见种子那篇 |
| `sync-chunk-writes` | `true` | `true` | 区块同步写入磁盘。关掉能省一点性能，但崩服时更容易丢档/损坏区块。Paper 上一般保持 `true` |

种子和世界类型的坑比较多，单独写了一篇：[世界生成与种子：开服前先想清楚](#/guide/worldgen-and-seed)。

---

## 三、视距与性能相关

这组最容易被乱调。记住一句话：**视距是性能大头，但它不是越大越好，也不是越小越流畅那么简单。**

| 配置项 | 默认值 | 推荐 | 说明 |
|---|---|---|---|
| `view-distance` | `10` | `6-8` | 服务器发给客户端的区块半径。数值每 +1，区块数近似按平方涨。10 是原版默认，对多人服偏高 |
| `simulation-distance` | `10` | `4-6` | 实体、红石、作物实际运算的半径。可以比视距小：看得远，但远处不算。调小是性价比最高的优化之一 |
| `entity-broadcast-range-percentage` | `100` | `80-100` | 实体同步距离百分比。调小能省带宽，但玩家会看到实体「突然出现」 |
| `max-tick-time` | `60000` | `-1` 或不动 | 单 tick 超过多少毫秒判定服务器卡死并自动关服（看门狗）。Paper 服常设 `-1` 关闭，避免大地图加载时误杀；关了要自己盯日志 |
| `network-compression-threshold` | `256` | `256` | 数据包压缩阈值（字节）。`-1` 关闭压缩。局域网服可关，公网服保持默认 |
| `rate-limit` | `0` | `0` | 玩家每秒数据包上限，`0` 不限。反作弊插件一般接管这个，别乱设小，会误踢正常玩家 |
| `max-chained-neighbor-updates` | `1000000` | 不动 | 红石连锁更新上限，防更新抑制类卡服。技术服按需求调，普通服不动 |
| `pause-when-empty-seconds` | 版本相关 | 不动 | 无人在线时暂停 tick 的秒数（新版本字段）。挂机服、需要离线跑红石的服注意它 |

注意覆盖关系：`spigot.yml` 和 Paper 的世界配置里也有 `view-distance` / `simulation-distance`，**优先级比这里高**。在这里改了没效果，先去那两个文件看是不是被覆盖了，详见 [bukkit.yml 与 spigot.yml 配置详解](#/guide/spigot-bukkit-config)。Paper 侧的性能参数在[性能调优](#/guide/performance-tuning)里讲，本文不重复。

---

## 四、网络与连接

| 配置项 | 默认值 | 推荐 | 说明 |
|---|---|---|---|
| `server-port` | `25565` | 按面板/映射 | 服务器端口。改了要同步改端口映射和玩家连接地址。面板服以面板分配为准，别自己改 |
| `server-ip` | 空 | 留空 | 绑定网卡 IP。绝大多数情况留空（监听全部），填错直接启动失败或连不上。只有多网卡机器才需要填 |
| `online-mode` | `true` | `true` | 正版验证。`true` 只允许正版账号；`false` 是离线模式，任何人能用任意名字进服，**必须**配合登录插件和 UUID 方案，否则管理员账号会被冒用。群组服子服通常 `false`，由 Velocity/BungeeCord 在入口验证 |
| `prevent-proxy-connections` | `false` | `false` | 阻止使用代理/VPN 的连接（走 Mojang 验证）。容易误伤正常玩家，一般不开 |
| `use-native-transport` | `true` | `true` | Linux 下使用原生网络传输，性能更好。启动报错时才考虑关 |
| `enable-query` | `false` | 按需 | GameSpy 查询协议，给服务器列表站、监控工具用的。开了要配 `query.port`，不用就关 |
| `enable-rcon` | `false` | `false` | 远程控制台。开了必须设强密码 `rcon.password` 并限制来源 IP；面板服一般不用它。**弱密码 RCON 是经典入侵入口** |
| `broadcast-rcon-to-ops` | `true` | `true` | RCON 执行的命令是否广播给 OP。审计用，保持开 |
| `log-ips` | `true` | 按隐私需求 | 日志里记录玩家 IP。排查攻击有用，介意隐私可关 |
| `accepts-transfers` | `false` | `false` | 是否接受其他服务器 transfer 过来的玩家（新版本功能）。不懂就保持关 |

`online-mode` 是这份文件里最重要的一项。开服前想清楚：正版服 `true` 一了百了；离线服从第一天就要装登录插件、想好 UUID 继承问题，中途切换模式会导致玩家数据（背包、领地、权限）对不上号。安全相关的整体思路见[安全加固](#/guide/security-hardening)。

---

## 五、白名单与安全

| 配置项 | 默认值 | 推荐 | 说明 |
|---|---|---|---|
| `white-list` | `false` | 私人服开 | 是否启用白名单。不在名单里的玩家进不来。用 `/whitelist add 名字` 管理，名单存 `whitelist.json` |
| `enforce-whitelist` | `false` | 开白名单时 `true` | `true` 时，白名单变动后会把已在线但不在名单里的玩家踢出去；`false` 只在进服时检查 |
| `enforce-secure-profile` | `true` | `true` | 强制聊天签名（安全档案）。关掉后玩家能用未签名的聊天，举报系统失效；部分插件/离线环境需要关，正版服保持开 |
| `resource-pack` | 空 | 按需 | 服务器资源包下载地址（直链）。配 `resource-pack-sha1` 校验，`require-resource-pack=true` 时拒绝下载会被踢。地址必须是玩家能直连的，网盘分享页不行 |
| `resource-pack-prompt` | 空 | 按需 | 资源包下载提示文字 |

白名单和 OP 名单是两个 JSON 文件（`whitelist.json`、`ops.json`），不要手改里面的 UUID 格式，用命令管理最稳。

---

## 六、改完怎么确认生效

1. 停服 → 改文件 → 启动，看启动日志有没有 `Failed to load properties` 之类报错。
2. 进服验证关键项：游戏模式、难度、白名单、视距（F3 看区块数）。
3. 如果改了没效果，按顺序排查：是不是没重启 → 是不是被 `spigot.yml` / Paper 世界配置覆盖 → 是不是世界存档里的值优先（如难度）。
4. 每次大改前把旧文件复制一份带日期的备份。`server.properties` 就几十行，备份成本为零，出事回滚成本也为零。

---

## 七、新手推荐模板（生存服）

```properties
gamemode=survival
difficulty=normal
pvp=true
spawn-protection=0
view-distance=7
simulation-distance=5
online-mode=true
white-list=false
enforce-secure-profile=true
allow-flight=false
max-players=50
```

这只是起点。人数、机器配置、玩法不同，视距和模拟距离要跟着 [spark](#/plugin/spark) 的性能数据慢慢调，不要一次改十项然后不知道是哪项的功劳。

---

## 八、数据包与资源包相关

新版本把「世界创建时启用哪些数据包」也放进了这份文件：

| 配置项 | 默认值 | 说明 |
|---|---|---|
| `initial-enabled-packs` | `vanilla` | 新世界默认启用的数据包列表，逗号分隔。实验性玩法（如某些版本的新特性包）靠它开启，只对新建世界有效 |
| `initial-disabled-packs` | 空 | 新世界默认禁用的数据包 |
| `resource-pack-id` | 空 | 资源包的 UUID 标识，新版本用于区分多个服务器资源包。一般由插件管理，手填容易写错格式 |
| `text-filtering-config` | 空 | 聊天文本过滤服务的配置，普通服留空 |

这组项的共同点是：**只在建世界或玩家进服时读取**，中途改了对已有世界基本没影响。想给现有世界加数据包，用游戏内 `/datapack` 命令或把包放进世界 `datapacks` 文件夹后重启，不要指望改这里。

服务器资源包再多说一句，因为翻车率很高：

1. `resource-pack` 必须是**直链**，在浏览器里打开应该直接下载 zip，而不是跳到网盘预览页。
2. `resource-pack-sha1` 填包的 SHA-1 校验值，包更新了校验值没更新，玩家会下载失败或反复下载。
3. `require-resource-pack=true` 时，拒绝下载的玩家会被踢出。先小范围测试再强制，否则开服当天全员被踢。
4. 包体积控制在合理范围，几百 MB 的包会让新玩家进服等到超时。

---

## 九、常见问题对照表

| 现象 | 先查哪一项 |
|---|---|
| 玩家一飞就被踢 | `allow-flight` 是不是 `false`，飞行插件有没有给豁免 |
| 主城里什么都破坏不了 | `spawn-protection` 半径太大，或领地插件也在保护 |
| 改了视距没变化 | `spigot.yml` / Paper 世界配置覆盖了，见覆盖关系那篇 |
| 难度改了又变回去 | 世界存档里的难度优先，游戏里 `/difficulty` 确认 |
| 离线玩家名字能冒用管理员 | `online-mode=false` 且没装登录插件，立刻处理 |
| 服务器列表显示不对 | `motd` 改完没重启，或颜色代码写法不对 |
| 新玩家进来是创造模式 | `gamemode` 写成了 `creative`，或 `force-gamemode` 开着 |
| 白天也刷怪/完全不刷怪 | `difficulty=peaceful` 或 `spawn-monsters=false` |
| RCON 连不上/被扫 | `enable-rcon`、`rcon.password`、防火墙三件套一起查 |
| 资源包反复下载 | `resource-pack-sha1` 与实际包不一致 |

最后一句：这份文件是地基，不是调优的全部。地基稳了之后，刷怪、实体、合并这些去 [bukkit.yml 与 spigot.yml](#/guide/spigot-bukkit-config) 调，Paper 的参数去[性能调优](#/guide/performance-tuning)调，一层一层来，别三层同时改。

## 相关阅读

- [bukkit.yml 与 spigot.yml 配置详解](#/guide/spigot-bukkit-config) — 这份文件之上的第二层配置
- [性能调优从入门到精通](#/guide/performance-tuning) — Paper 参数与 JVM
- [世界生成与种子](#/guide/worldgen-and-seed) — `level-seed` / `level-type` 的坑
- [安全加固](#/guide/security-hardening) — `online-mode`、RCON、白名单的整体防线
- [从零开服](#/guide/quick-start) — 还没开起来的先看这篇
