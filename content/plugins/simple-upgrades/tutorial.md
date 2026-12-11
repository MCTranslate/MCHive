---
id: simple-upgrades
name: Simple-Upgrades
description: Nova 官方附属 — 给 Nova 机器提供速度、效率、能量、范围、流体五类升级件，是 Machines 与 Logistics 的共同前置。必须先装 Nova。
category: 功能插件
pricing: free
version: 1.12.0-alpha.3（MC 26.3）
tags: [Nova, 附属, 升级, 机器, 自动化]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

## ⚠️ 先说清楚：这是 Nova 机器的升级系统，不是玩家成长系统

**Simple-Upgrades 是 xenondevs 为 [Nova](#/plugin/nova) 开发的官方附属（addon）**，作用是给 Nova 的机器方块提供**可插入的升级件**：往机器的升级槽里塞升级物品，机器跑得更快、更省电、容量更大。

它和职业、等级、玩家属性**没有任何关系**——升级的是机器，不是人。

| 情况 | 结果 |
|------|------|
| 装了 Nova + Simple-Upgrades | ✅ 机器可插入升级件 |
| **只装 Simple-Upgrades，没装 Nova** | ❌ **完全无效**，它本身不提供任何机器 |
| 装了 Nova + Machines/Logistics，但没装 Simple-Upgrades | ❌ Machines 与 Logistics 都依赖它，会加载失败 |

**安装顺序：**

1. 先装 [Nova](#/plugin/nova)，重启一次生成配置
2. 再装 **Simple-Upgrades**
3. 最后装 [Machines](#/plugin/machines)、[Logistics](#/plugin/logistics) 等用它的附属
4. 重启后用 `/nova addons` 确认各附属都被识别

版本要对齐：Nova 生态是配套发布的 alpha，升级时 Nova 与各附属一起升。

## 1. 五类升级件

Simple-Upgrades 定义了五种标准升级类型，每台机器只接受与自己相关的那几类：

| 升级类型 | 效果 | 典型适用 |
|----------|------|----------|
| **速度（Speed）** | 加工/运转速度倍增，单次操作耗时缩短 | 加工机器、发电机、世界交互机器 |
| **效率（Efficiency）** | 降低能量消耗 | 所有耗电机器 |
| **能量（Energy）** | 扩大机器自身的储能容量 | 带储能的机器与储能单元 |
| **范围（Range）** | 扩大机器的工作范围/区域 | 挖矿机等区域型机器 |
| **流体（Fluid）** | 扩大流体存储容量 | 流体罐、流体加工机器 |

注意速度与效率要搭配看：**只堆速度不堆效率，机器快是快了，耗电也跟着涨**，电网供不上反而停机。产线调参的本质就是在这两者之间找平衡。

## 2. 怎么用

1. 打开机器的 GUI，找到**升级槽**（不同机器可插的升级类型和数量不同）
2. 把对应类型的升级件放进去，效果立即生效，不需要重启
3. 升级件本身是 Nova 物品，配方用 `/nvrecipe` 查看，物品列表用 `/nova items` 找

升级数值（每级提升多少、最多叠几级）由配置决定，默认在 Nova 配置目录下各附属的 `upgrade_values` 相关配置里。服主想调平衡——比如限制速度上限防止产线过强——改这里，不要去改机器本身的配置。

## 3. 常用命令

| 命令 | 说明 |
|------|------|
| `/nova items` | 列出全部 Nova 物品，包括五类升级件 |
| `/nova addons` | 确认 Simple-Upgrades 是否被 Nova 识别为已加载 |
| `/nvrecipe` | 查看手上升级件的配方 |
| `/nvusage` | 查看手上升级件能用在哪些机器上 |

## 4. 常见坑

**装了 Simple-Upgrades，游戏里什么都没多出来**

正常。它只提供升级系统和升级件，**不提供机器**。没有 [Machines](#/plugin/machines) / [Logistics](#/plugin/logistics)，升级件无处可插。它的定位是前置库，不是内容插件。

**Machines / Logistics 加载失败**

多半是漏装 Simple-Upgrades，或者版本没对齐。先 `/nova addons` 看列表，再核对 Nova 与各附属是不是同一批发布。

**升级件塞不进某台机器**

那台机器不支持这类升级。每台机器接受的升级类型是固定的，比如纯加工机器通常没有范围升级。换对类型再试。

**堆满速度升级后机器反而停了**

耗电涨过了电网供给。补效率升级、扩储能（能量升级或 [Logistics](#/plugin/logistics) 的储能单元），或者把速度降一档。

**改了升级数值没效果**

确认改的是当前附属目录下的配置、格式没写错，并重启或按 Nova 的方式重载后再测；alpha 阶段配置结构可能随版本变化，升级后先对照新版默认配置。

## 下一步

- 机器本体 → [Machines](#/plugin/machines)
- 线缆与存储网络 → [Logistics](#/plugin/logistics)
- Nova 框架与资源包 → [Nova](#/plugin/nova)
