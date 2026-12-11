---
id: logistics
name: Logistics
description: Nova 官方附属 — 线缆网络在机器之间传输能量、物品与流体，附带储能单元、流体罐、物品存储与过滤工具。必须先装 Nova 与 Simple-Upgrades。
category: 基础工具
pricing: free
version: 0.9.0-alpha.4（MC 26.3，需 Nova 0.25.0-alpha.9+）
tags: [Nova, 附属, 线缆, 物流, 能量, 流体, 存储]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

## ⚠️ 前置：Logistics 是 Nova 的附属，不能单独装

**Logistics 是 xenondevs 为 [Nova](#/plugin/nova) 开发的官方附属（addon）**，运行在 Paper 服务端上，玩家不需要装客户端模组。它不是同名的 Fabric/NeoForge 模组，找下载时认准 Hangar 上的 xenondevs 发布页。

依赖关系有两层，缺一不可：

| 依赖 | 作用 |
|------|------|
| [Nova](#/plugin/nova) | 主框架，负责自定义物品/方块、能量系统与资源包下发 |
| [Simple-Upgrades](#/plugin/simple-upgrades) | 机器升级系统，Logistics 的存储单元等方块靠它提供升级槽 |

**安装顺序不能反：**

1. 先装 **Nova**，重启一次，让它生成配置并确认资源包能正常下发
2. 再装 **Simple-Upgrades**
3. 最后装 **Logistics**，重启后用 `/nova addons` 确认它已被识别

版本要对齐：Logistics 与 Nova 是配套发布的 alpha 版本，升级时一起升，不要只升一边。Nova 本身怎么装（尤其是资源包部分），先看 [Nova 安装教程](#/plugin/nova)。

## 1. 它提供什么

Logistics 解决的是 Nova 机器之间的**连接与存储**问题。没有它，[Machines](#/plugin/machines) 的机器只能各自为战；有了它，才能把发电、加工、存储连成一条自动化产线。

| 类别 | 内容 | 作用 |
|------|------|------|
| **线缆** | 多协议线缆 | 同一根线缆同时传输能量、物品与流体，把机器连成网络 |
| **储能** | Power Cell（储能单元） | 存电，削峰填谷，晚上没太阳能时靠它撑 |
| **流体存储** | Fluid Tank（流体罐）等 | 存水、岩浆等流体，供流体机器取用 |
| **物品存储** | Storage Unit（物品存储单元） | 大容量存物品，可接入线缆网络自动进出 |
| **工具** | 扳手（Wrench）、物品过滤器 | 配置线缆连接面、限定某个接口只进/只出哪类物品 |

核心概念是**网络**：线缆连起来的所有方块构成一个网络，能量、物品、流体在网络内按各接口的配置流动。

```
发电机 ──线缆── 储能单元 ──线缆── 粉碎机
                  │
               物品存储单元（自动收产物）
```

## 2. 通用上手流程

**Step 1 — 先有电**

Logistics 本身不发电。电源来自 [Machines](#/plugin/machines) 的发电机/太阳能等设备，先把发电端搭好。

**Step 2 — 用线缆连成网络**

把线缆从电源铺到机器和存储单元。线缆的连接面可以用扳手调整：某个面是输入、输出还是不连接，配错了资源就不流动。

**Step 3 — 配接口与过滤**

物品进出存储单元、机器时，用物品过滤器限定种类，避免杂物堵住产线。接口方向（只进/只出/双向/关闭）在方块的 GUI 里配置。

**Step 4 — 升级扩容**

储能单元、流体罐、存储单元都可以塞 [Simple-Upgrades](#/plugin/simple-upgrades) 的升级件，扩大能量/流体容量等。容量不够先升级，再考虑多放几个单元。

## 3. 常用命令

Logistics 的物品通过 Nova 的命令访问：

| 命令 | 说明 |
|------|------|
| `/nova items` | 列出 Nova 和所有附属的全部物品，找线缆和存储单元用这个 |
| `/nova addons` | 确认 Logistics 是否被 Nova 识别为已加载 |
| `/nvrecipe` | 查看手上物品的配方 |
| `/nvusage` | 查看手上物品的用途 |

> **`/nova addons` 是排错第一步。** 列表里没有 Logistics，就是没被加载，先查依赖和版本对齐。

## 4. 调试顺序：资源不流动

| 步骤 | 检查什么 |
|------|---------|
| 1 | `/nova addons` 里有 Logistics 吗？**没有 = 没被识别**，查 Nova / Simple-Upgrades 是否齐全、版本是否对齐 |
| 2 | 玩家下载资源包了吗？**没下载 = 紫黑块**，线缆和单元都看不出对错 |
| 3 | 线缆真的连通了吗？中间有没有断点，连接面有没有被扳手关掉 |
| 4 | 接口方向对吗？输出端要设为输出、接收端要设为输入，方向反了就不流动 |
| 5 | 过滤器是不是把要传的物品挡在外面了 |
| 6 | 目标存储满了没？储能/流体罐/存储单元满了，上游自然停 |
| 7 | 相关区块是否加载，离太远不 tick 的区块里网络不会工作 |

## 5. 常见坑

**装了 Logistics 但 `/nova items` 里找不到线缆**

Nova 或 Simple-Upgrades 没装，或者版本不匹配。回到文头的安装顺序，三个一起核对版本。

**线缆连上了，机器还是没电**

先分清是「没电」还是「电送不过来」：看储能单元里有没有电。有电但机器不动，多半是连接面/接口方向配错；没电则是发电端的问题，去查 [Machines](#/plugin/machines) 那一页。

**物品在网络里乱窜、堵产线**

没配过滤器。给每个存储单元和机器接口限定物品种类，让每种产物有固定去处。

**升级 Nova 后 Logistics 报错**

两者是配套 alpha，版本必须对齐。升级时 Nova、Simple-Upgrades、Logistics、Machines 一起升到同一批发布，不要混搭旧版附属。

**和同名模组搞混**

叫 Logistics 的 Minecraft 项目不止一个。**本页说的是 Nova 官方附属**，在 Paper 上运行、玩家免装模组；如果你下载到的是 Fabric/NeoForge 的 jar，那是另一个项目，装进 Paper 只会报错。

## 下一步

- 机器本体怎么选 → [Machines](#/plugin/machines)
- 升级件怎么用 → [Simple-Upgrades](#/plugin/simple-upgrades)
- Nova 框架与资源包 → [Nova](#/plugin/nova)
- 喷气背包等其他官方附属 → [Jetpacks](#/plugin/jetpacks)
