---
id: crash-report-reading
title: 崩溃报告与日志阅读：服务器挂了先看哪里
description: 服务器崩溃或插件报错时，不要靠猜。讲清 latest.log 的结构、crash-reports 怎么定位、OOM 与 watchdog 等常见异常的对照表，以及用二分法排查是哪个插件在搞事。
icon: 🧯
tags: [崩溃, 日志, 排错, crash]
order: 30
---

# 崩溃报告与日志阅读：服务器挂了先看哪里

> 与相邻教程的分工：[避坑与排错速查](#/guide/faq) 按症状查解法，[卡顿时怎么查](#/guide/lag-diagnosis) 查「慢」，本篇查「挂」——教你自己读懂日志和崩溃报告，而不是把整段日志甩给别人。

服务器出问题时，控制台里那一堆英文其实写得很清楚：什么时候、哪个线程、什么异常、涉及哪个插件。学会读它，80% 的问题不用求人。

## 两个文件，先分清

| 文件 | 位置 | 内容 |
|------|------|------|
| `latest.log` | `logs/latest.log` | 本次运行的完整日志：启动、插件加载、玩家进出、报错 |
| 崩溃报告 | `crash-reports/crash-日期-时间-server.txt` | 服务器进程崩溃时生成的快照：异常、堆栈、系统信息、已加载插件 |
| 历史日志 | `logs/日期-序号.log.gz` | 每次启动归档的旧日志，压缩存储 |

经验法则：**服务器进程还在、只是某个插件报错** → 看 `latest.log`；**进程直接没了** → 先看最新的 crash-report，再回日志里找崩溃前最后几十行。

## latest.log 怎么读

日志每行格式大致是 `[时间] [线程/级别]: 内容`。级别从轻到重：

| 级别 | 含义 | 处理 |
|------|------|------|
| `INFO` | 正常信息 | 不用管 |
| `WARN` | 警告，功能可能受限 | 记下来，有空处理 |
| `ERROR` | 出错，某功能已失效 | 必须处理 |
| `SEVERE` / 堆栈刷屏 | 严重错误 | 立即处理 |

排查时不要从头读，用搜索定位：

```bash
# 看最后 100 行（崩溃前发生了什么）
tail -n 100 logs/latest.log

# 只看错误与异常
grep -nE 'ERROR|SEVERE|Exception|Caused by' logs/latest.log | tail -n 50

# 查某个插件的全部日志
grep -n '插件名' logs/latest.log | tail -n 50
```

Windows 没有 grep 时，用记事本/VS Code 打开后 Ctrl+F 搜 `ERROR` 和 `Exception` 效果一样。

### 堆栈怎么读

一段异常堆栈长这样（示意）：

```text
[12:03:45] [Server thread/ERROR]: Could not pass event PlayerJoinEvent to ExamplePlugin v1.0
java.lang.NullPointerException: Cannot invoke "getName()" because "player" is null
        at com.example.ExamplePlugin.onJoin(ExamplePlugin.java:42)
        at org.bukkit.plugin.RegisteredListener.callEvent(...)
Caused by: ...
```

读法三步：

1. **第一行**：什么事件、哪个插件——`Could not pass event ... to ExamplePlugin` 直接点名。
2. **异常类型行**：`NullPointerException` 是空指针，`OutOfMemoryError` 是内存爆了，类型决定大方向。
3. **`Caused by:` 行**：真正的根源往往在最底下的 Caused by，堆栈中间的框架代码可以跳过，看带插件包名的那几行。

## crash-reports 怎么读

打开最新的 crash 文件，按这个顺序看：

1. **Description 行**：一句话说明崩溃场景，如 `Exception in server tick loop`（主线程 tick 中崩溃）、`Watching server`（watchdog 判定卡死）。
2. **异常与堆栈**：同上，找异常类型和插件包名。
3. **System Details**：Java 版本、内存分配、已加载插件列表及版本——求助时这部分最有价值。
4. **Level/Chunk 信息**：如果涉及某个世界或区块坐标，说明可能是世界数据损坏。

## 常见异常对照表

| 症状/异常 | 常见原因 | 处理方向 |
|-----------|----------|----------|
| `OutOfMemoryError: Java heap space` | 堆内存不足或内存泄漏 | 先查是不是插件泄漏（内存只涨不降），再考虑加内存；参数见 [启动脚本](#/guide/startup-script) |
| `OutOfMemoryError: Metaspace` | 类加载过多、热重载插件 | 减少用 PlugMan 类工具热重载，重启代替 |
| watchdog 触发、`The server has stopped responding` | 主线程卡死超过阈值（默认 60 秒量级，以核心配置为准） | 看堆栈里主线程卡在哪个插件/哪段逻辑；临时调大 watchdog 阈值只是掩盖问题 |
| `Could not pass event ... to 插件` | 插件处理事件时抛异常 | 升级该插件；无更新则反馈作者并附堆栈 |
| `Chunk ... is in the wrong location` / 世界加载报错 | 区块/世界数据损坏 | 用备份恢复该世界或相关区域，见 [备份与回档实战](#/guide/backup-and-rollback) |
| `Failed to bind to port` | 端口被占用（旧进程没退干净） | 查占用进程并结束，或换端口 |
| `UnsupportedClassVersionError` | 插件/核心需要的 Java 版本高于当前 | 升级 Java，见 [Java 与 GC 选型](#/guide/java-runtime-choice) |
| `NoClassDefFoundError` / `NoSuchMethodError` | 插件与核心/前置版本不匹配 | 对照插件要求的核心与前置版本，见 [版本兼容](#/guide/version-compat) |
| 启动时 `Ambiguous plugin name` | 两个同名插件 jar | 删掉旧版，只留一个 |

## 二分法排查插件

「不知道是哪个插件」时，用二分法，比逐个试快一个数量级：

1. **先备份**整个服务器目录（至少 `plugins` 和世界），排查过程随时能回滚。
2. 停服，把 `plugins` 里一半插件的 jar 移到临时文件夹（注意前置依赖关系：移走前置会让依赖它的插件也报错，这类报错要忽略或把依赖链一起移动）。
3. 启动，看问题还在不在：
   - 还在 → 问题在剩下的一半里，继续对半分。
   - 没了 → 问题在移走的那一半里，换回来再对半分。
4. 重复到锁定单个插件。10 个插件约 4 轮，100 个插件约 7 轮。

注意事项：

- 每轮启动前清掉旧日志或记好时间点，避免看错轮次的报错。
- 有些问题只在玩家在线、特定操作时触发，二分时要复现同样的操作。
- 锁定插件后先看它的配置文件是不是写错了（YAML 缩进、引号），再考虑版本问题。
- 不要用热卸载工具代替停服移动 jar，类加载残留会污染排查结果。

## 求助时怎么贴日志

去社区或插件作者那里求助，贴对了才有人帮：

- 贴**完整堆栈**，不要只贴最后一行；用代码块或粘贴板，不要截图（截图没法搜索）。
- 附上：核心类型与版本、Java 版本、出问题插件版本、问题发生前你改了什么。
- 日志里可能有玩家 IP、路径等隐私，公开前打码。
- 说明你已经试过什么，避免别人重复建议。

## 预防：让下次崩溃更好查

- [ ] 日志定期归档清理，别让 `logs` 撑爆磁盘——磁盘满本身就会导致崩溃
- [ ] 每次改配置/加插件前备份，改完观察一个高峰期
- [ ] 插件只从官方渠道下载，版本与核心匹配
- [ ] 开启自动重启脚本时保留崩溃现场（不要让重启把日志冲掉）

## Watchdog 崩溃报告怎么读

watchdog 触发的报告和普通崩溃不同：服务器没抛异常，而是主线程长时间没响应，被看门狗强行终止。报告里会有一段线程转储，重点看：

1. 找到 `Server thread` 的堆栈，它卡在哪一行就是元凶所在。
2. 堆栈里出现插件包名 → 该插件在主线程做了重活（同步查数据库、同步读写大文件、死循环）。
3. 堆栈停在世界生成/区块加载 → 可能是玩家触发了大面积新区块生成，或世界数据损坏。
4. 堆栈停在保存世界 → 磁盘 IO 太慢或磁盘满了。

临时把 watchdog 阈值调大（核心配置里，键名以核心文档为准）只能争取排查时间，不能当修复。根治要找到卡住的那段逻辑：升级插件、改配置或换实现。

## 内存问题：先分清泄漏还是不够

同样是 OOM，处理方向完全相反：

| 现象 | 判断 | 处理 |
|------|------|------|
| 内存随在线时长单调上涨，重启后恢复 | 疑似泄漏（插件缓存不释放等） | 二分法定位插件，反馈作者 |
| 高峰期冲顶、平时正常 | 容量不足或视距/实体太多 | 先优化配置，再加内存 |
| 启动阶段就 OOM | `-Xmx` 超过机器可用内存或插件加载期需求大 | 检查启动参数与机器实际内存 |

观察方法：用 [spark](#/plugin/spark) 的健康报告看内存曲线，或简单记录重启后每小时的占用。不要一 OOM 就无脑加内存——泄漏的服加多少吃多少。

## 日志轮转与磁盘

`logs` 目录会随运行时间膨胀，历史日志是 `.log.gz` 压缩包。定期清理三个月前的日志与崩溃报告，但保留最近一个月的用于追溯。磁盘空间告警要提前设：磁盘写满时世界保存失败，轻则回档重则损坏，这是完全可以预防的事故。

## 几个高频报错的速判

- **`Can't keep up! Is the server overloaded?`**：tick 落后警告，偶发正常，频繁出现说明性能有问题，转 [卡顿时怎么查](#/guide/lag-diagnosis)。
- **`Player ... lost connection: Timed out`**：玩家网络或服务器瞬时卡顿，单人出现多半是玩家网络，全员同时出现是服务器卡死前兆。
- **`Skipping Entity with id ...`**：实体数据损坏被跳过，少量可忽略，大量出现要查世界数据与备份。
- **插件加载时 `Unknown dependency`**：缺前置插件，装上对应前置或移除该插件。
- **`Address already in use`**：同 `Failed to bind to port`，旧进程未退或端口冲突。

速判之后仍要回到堆栈确认，不要只看最后一行就下结论。

## 建立自己的故障档案

每次重大故障后，花五分钟记一行：

| 日期 | 现象 | 根因 | 处理 | 耗时 |
|------|------|------|------|------|
|  |  |  |  |  |

积累半年，你会发现故障就那几类：某个插件版本、磁盘、内存、玩家触发的特定操作。档案能帮你决定升级时先测什么、备份保留多久、哪类问题该写进玩家公告模板。运维的成熟度，就是把「第一次见」变成「老朋友」的速度。

## 相关阅读

- [避坑与排错速查](#/guide/faq)：按症状查常见问题
- [卡顿时怎么查](#/guide/lag-diagnosis)：没崩但卡的时候查什么
- [备份与回档实战](#/guide/backup-and-rollback)：世界损坏时怎么恢复
- [版本兼容](#/guide/version-compat)：插件与核心版本对不上的处理
- [spark 插件资料](#/plugin/spark)：性能采样与健康报告
