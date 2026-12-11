---
id: spark
name: spark
description: 性能剖析与健康检查工具 — 用采样报告定位卡顿、掉 TPS 和内存压力到底来自哪个插件、实体或线程。
category: 性能优化
pricing: free
version: 1.10.201（MC 26.4 构建已发布；2026-12-11 核对）
tags: [性能, 卡顿, TPS, MSPT, profiler, 诊断, Paper]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

## spark 安装教程

### 1. 这个插件解决什么问题

服务器卡顿时，最忌讳的是凭感觉删插件、改视距或加内存。spark 会在一段时间内采样 CPU 调用栈，并把结果做成可交互的网页报告，让你能回答三个问题：

- 主线程时间主要耗在哪个插件、哪类实体或哪段原版逻辑上？
- 卡顿是持续过载，还是偶发的一次长 tick？
- 问题更像 CPU、内存分配/GC、磁盘还是网络？

它不是“优化插件”，不会自动让服务器变快；它的价值是把优化对象从猜测变成证据。排查 Paper、Spigot、Fabric、Forge、NeoForge、Velocity、BungeeCord 等平台时都常用它。

### 2. 版本与官方来源

截至 **2026-12-11** 核对，spark 官方更新日志最新为 **v1.10.201**，前一版 v1.10.200 已更新到 **Minecraft 26.4**；官方文件页也能看到 1.10.201 的 Fabric / NeoForge 26.4 构建。不同平台的构建节奏和文件名不同，安装时应以官方下载页当前给出的对应平台构建为准，不要把模组版 jar 塞进插件服，也不要把 Bukkit 版塞进 `mods/`。

- 官方下载：[spark.lucko.me/download](https://spark.lucko.me/download)
- 安装文档：[Installation](https://spark.lucko.me/docs/Installation)
- 命令文档：[Command Usage](https://spark.lucko.me/docs/Command-Usage)
- 配置文档：[Configuration](https://spark.lucko.me/docs/Configuration)
- 更新日志：[Changelog](https://spark.lucko.me/changelog)

> **Paper 特别说明**：Paper **1.21 及更新版本**已经内置 spark，通常不需要再装插件 jar。先在控制台执行 `spark tps`，能正常返回就直接用内置版。只有确实需要用插件版覆盖内置版时，才按官方文档把插件 jar 放入 `plugins/`，并在启动参数中加入 `-Dpaper.preferSparkPlugin=true`。

### 3. 安装

spark 没有必需的插件依赖。按平台选择构建：

| 平台 | 放置位置 | 常用命令前缀 |
|------|----------|--------------|
| Bukkit / Spigot / Paper（非内置时） | `plugins/` | `/spark` |
| Fabric / Forge / NeoForge 服务端 | `mods/` | `/spark` |
| BungeeCord | 代理端 `plugins/` | `/sparkb` |
| Velocity | 代理端 `plugins/` | `/sparkv` |
| 模组客户端 | 客户端 `mods/` | `/sparkc` |

步骤很简单：停服或在维护窗口放入对应 jar，完整重启服务器，然后执行 `/spark tps` 验证。不要用 `/reload` 代替重启；性能工具和类加载问题叠在一起时，报告会很难解释。

Folia 不要直接假设普通 Bukkit 构建可用。先看官方下载页是否提供与你的核心和 MC 版本匹配的构建；没有明确对应构建时，先在测试服验证加载和命令，再考虑生产环境。

### 4. 第一次排查：先看健康状态

先用低成本命令确认问题类型：

| 命令 | 用途 |
|------|------|
| `/spark tps` | 查看 TPS、tick 时长和 CPU 使用情况 |
| `/spark health` | 生成健康报告，包含 TPS、CPU、内存和磁盘等信息 |
| `/spark health show` | 在游戏/控制台里显示健康信息 |
| `/spark health show --memory` | 重点查看内存信息 |
| `/spark health show --network` | 重点查看网络信息 |
| `/spark ping` | 查看玩家延迟概况 |
| `/spark ping --player <玩家名>` | 查看指定玩家延迟 |
| `/spark tickmonitor` | 监控 tick 时长，适合抓偶发长 tick |
| `/spark gc` | 查看 GC 统计 |
| `/spark gcmonitor` | 监控 GC 活动 |
| `/spark heapsummary` | 查看堆内存摘要 |
| `/spark activity` | 查看近期活动记录 |

判断顺序可以这样走：TPS 低但 CPU 不高时，先看 tick 时长和 GC；单个玩家卡而 TPS 正常时，先看 ping；只有某个区域卡时，记录世界、坐标、在线人数和触发动作，再做 profiler 采样。

### 5. 核心工作流：抓一份能说明问题的报告

spark 默认开启后台 profiler，所以很多时候不必从零开始：

```text
# 查看后台正在采样的报告，不停止采样
/spark profiler open

# 停止并上传当前报告
/spark profiler stop

# 取消当前采样，不上传结果
/spark profiler cancel

# 查看 profiler 状态
/spark profiler info
```

如果要做一次受控采样，推荐在问题能复现时执行：

```text
# 开始采样，60 秒后自动停止
/spark profiler start --timeout 60

# 只记录超过 50ms 的 tick，适合抓偶发卡顿
/spark profiler start --only-ticks-over 50

# 采样所有线程，适合怀疑异步任务/IO 线程时使用
/spark profiler start --thread *

# 改为分析内存分配，适合怀疑频繁 GC 时使用
/spark profiler start --alloc

# 停止但保存到本地文件，不上传到 viewer
/spark profiler stop --save-to-file
```

一份好报告通常要覆盖“正常时段 + 卡顿时段”的对比。只在服务器空载时采样，报告再漂亮也说明不了高峰问题；只采 5 秒又可能把偶然尖峰当成常态。实际排查时，先记录采样时间、在线人数、世界/区域、玩家正在做什么，再把报告链接和这些上下文一起发给协助者。

看报告时优先看主线程中占比高、且能对应到具体插件或游戏系统的分支；不要只盯着最顶层的原版方法名。某个插件在报告里出现，不等于它一定有 bug，也可能是它承载了大量实体、红石或区块加载。先确认负载来源，再决定是改配置、限流、拆分区域，还是向插件作者提交可复现的报告。

### 6. 权限

普通服务器上，OP 或拥有 `spark` 权限的玩家可以使用 spark。也可以按功能细分授权，例如：

- `spark.profiler`
- `spark.health`
- `spark.tps`
- `spark.ping`
- `spark.tickmonitor`
- `spark.gc`
- `spark.gcmonitor`
- `spark.heapsummary`
- `spark.heapdump`
- `spark.activity`

`heapdump` 可能生成较大的堆转储文件，且内容可能包含敏感运行时信息，不应随便给普通玩家或公开分享。报告链接也可能暴露插件列表、版本、世界和性能细节；发到公开论坛前先确认自己能接受这些信息被看见。需要避免上传时，使用 `/spark profiler stop --save-to-file` 保存到配置目录，再按内部流程处理。

### 7. 配置入口

大多数服务器不需要改 spark 配置。官方文档明确说明：`config.json` **不会自动生成**；确需覆盖默认值时，才在 spark 的插件/模组配置目录手动创建它，也可以用环境变量或 Java 系统属性设置。

常见项包括：

| 配置项 | 默认值 | 说明 |
|--------|--------|------|
| `backgroundProfiler` | `true` | 启动后自动后台采样 |
| `backgroundProfilerInterval` | `10` | 后台采样间隔，单位毫秒 |
| `overrideTpsCommand` | `true` | Bukkit 平台是否用 spark 的 `/tps` 覆盖默认命令 |
| `disableResponseBroadcast` | 见官方文档 | 控制命令响应广播行为 |
| `viewerUrl` / `bytebinUrl` / `bytesocksHost` | 见官方文档 | 自建 viewer/上传服务时才需要改 |
| `continuousProfilingHistorySize` | `60` | 连续采样历史保留量 |
| `maxStackDepth` | 见官方文档 | 调用栈深度上限 |
| `useOsTmpDir` | 见官方文档 | 是否使用系统临时目录 |

例如只想关闭后台采样，可创建：

```json
{
  "backgroundProfiler": false
}
```

但一般不建议为了“省性能”先关掉它。后台采样正是事后追查突发卡顿的关键；先用报告证明它造成问题，再改配置。

spark 在支持的平台上会自动使用 async-profiler 引擎，精度通常更好。官方文档说明其原生引擎支持 Linux/macOS 的 x86_64 或 aarch64；容器环境可能缺少 `libstdc++`，做原生代码采样时还可能需要 perf-event 相关权限。出现引擎回退或加载警告时，先看控制台完整日志，不要直接判定 spark 不能用。

### 8. 汉化 / 语言机制

截至 2026-12-11 核对的官方安装、命令和配置文档中，没有发现可供服主单独替换的中文语言文件机制。本站不提供未经核实的 `lang.yml`、`messages.yml` 之类文件；命令输出以英文为主，排查时对照官方命令文档即可。不要把其他插件的语言文件格式套到 spark 上。

### 9. 注意事项

> **先采样，再重启**：突发卡顿时如果立刻重启，现场证据就没了。能执行命令时，先 `/spark profiler open` 或 `/spark profiler stop` 保存报告，再处理恢复。

> **报告要带上下文**：同一份报告在 5 人在线和 100 人在线时含义完全不同。记录时间、人数、区域和触发动作，比单独甩一个链接有用得多。

> **不要把采样当压测**：`--thread *`、`--alloc`、堆转储都有额外成本。生产服高峰期使用前先想清楚目的，必要时在测试服复现。

> **版本要对平台**：MC 大版本更新后，先确认 spark 已发布对应平台构建。Paper 内置版随 Paper 更新，插件版则要自己跟进，两者不要混装出两套命令来源。
