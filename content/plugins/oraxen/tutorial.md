---
id: oraxen
name: Oraxen
description: 付费自定义内容插件 — 用 YAML 与资源包创建自定义物品、方块、家具、字形、画作和唱片，支持 Paper 与 Folia。
category: 美化
pricing: paid
version: 1.222.1（MC 1.20.1 - 26.4；2026-12-11 核对）
tags: [自定义物品, 资源包, 家具, 方块, 字形, Folia, 付费]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

> **付费声明**：Oraxen 为**付费插件**，需通过官方渠道购买后才能使用。本站仅提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**；购买前请确认价格、授权范围与版本支持。

## Oraxen 安装教程

### 1. 这个插件解决什么问题

Oraxen 让服主用 YAML 配置和资源包素材创建自定义内容：物品、方块、家具、字形/表情、画作、音乐唱片、盔甲和配方等。它负责生成资源包、上传或自托管，并把资源包分发给玩家；玩家不需要安装模组。

它适合：

- Paper / Folia 服务器做专属物品、家具和装饰方块；
- 用字形做菜单图标、称号、表情和界面装饰；
- 需要 ViaVersion 跨版本客户端时，统一处理不同版本的资源包差异；
- 已经有模型/贴图资源，希望用配置把内容组织起来。

和所有资源包内容插件一样，Oraxen 的难点不在命令，而在素材路径、配置字段、资源包托管和客户端加载。先把一个最小物品跑通，再批量导入内容包。

### 2. 版本、平台与获取方式

截至 **2026-12-11** 核对，Oraxen 最新发布为 **v1.222.1**，该版本加入了 **Minecraft 26.4** 支持。官方 README 写明支持 **Paper（含分支）和 Folia**，Minecraft 版本范围为 **1.20.1–26.4**；内置 ViaVersion 支持覆盖 1.21.4–26.4，更旧客户端可通过 MultiVersionPacks 获得进阶支持。

Oraxen 是付费插件。官方 README 明确要求从 SpigotMC 或 BuiltByBit 购买授权；本站只提供使用文档，不提供 jar 下载，也不链接非官方来源。公开源码和 fork 不等于可以再分发编译产物或源码，使用时以其许可证为准。

官方入口：

- 官方文档：[docs.oraxen.com](https://docs.oraxen.com/)
- 命令文档：[Commands](https://docs.oraxen.com/usage/commands)
- 设置文档：[Settings](https://docs.oraxen.com/usage/settings)
- 资源包托管：[Hosting](https://docs.oraxen.com/usage/hosting)
- 语言文档：[Languages](https://docs.oraxen.com/configuration/languages/)
- 源码与发布说明：[GitHub · oraxen/oraxen](https://github.com/oraxen/oraxen)
- 发布列表：[Releases](https://github.com/oraxen/oraxen/releases)

> **Java 与依赖**：不同 MC 版本对 Java 的要求不同，先满足 Paper/Folia 本身的要求。Oraxen 的依赖情况随版本变化，旧教程里提到的 ProtocolLib、CommandAPI 等不要无条件照装；以当前官方文档、商店页和你购买构建的启动日志为准，缺什么再补什么。

### 3. 安装与目录结构

安装步骤：

1. 停服，备份现有 `plugins/Oraxen/` 和世界（升级时）。
2. 把购买取得的 Oraxen jar 放入 `plugins/`。
3. 完整启动服务器，等待首次生成配置和默认资源。
4. 检查控制台是否有资源包生成、上传或配置错误。
5. 用测试账号进服，确认资源包被接受并成功加载，再开始加内容。

首次启动后常见目录：

| 路径 | 用途 |
|------|------|
| `plugins/Oraxen/settings.yml` | 主设置，含资源包生成、上传、分发等选项 |
| `plugins/Oraxen/items/` | 物品、方块、家具等 YAML 配置 |
| `plugins/Oraxen/pack/` | 资源包源素材，如贴图、模型、语言文件 |
| `plugins/Oraxen/glyphs/` | 字形/表情配置 |
| `plugins/Oraxen/recipes/` | 配方配置 |
| `plugins/Oraxen/pack/lang/` | 资源包语言覆盖文件 |

### 4. 资源包生成、托管与分发

Oraxen 的资源包设置集中在 `plugins/Oraxen/settings.yml` 的 `pack` 段。几个关键入口：

| 设置 | 说明 |
|------|------|
| `pack.generation.generate` | 是否生成资源包 |
| `pack.generation.multi-version-packs` | 是否为不同客户端版本生成多版本资源包 |
| `pack.generation.model-definitions` | 是否使用现代 item model definitions 方式 |
| `pack.upload.enabled` | 是否上传生成的资源包 |
| `pack.upload.type` | 上传方式，如 `polymath`、`lobfile`、`s3`、`self-host`、`external` |
| `pack.dispatch.send` | 是否向玩家发送资源包 |
| `pack.dispatch.mandatory` | 是否强制玩家接受资源包 |
| `pack.dispatch.prompt` | 资源包提示文本 |

默认 Polymath 托管示例形态如下：

```yaml
pack:
  upload:
    enabled: true
    type: polymath
    polymath:
      server: atlas.oraxen.com
      secret: oraxen
```

自托管则需要配置 `host`、`port`、`domain` 等字段，并确保玩家客户端能访问对应地址和端口。官方设置文档提醒：启用 multi-version packs 时，应使用 self-host 以外的上传方式。跨版本服改这项前，先在测试服验证旧客户端和新客户端分别收到的资源包。

改完物品、贴图、字形或语言文件后，通常执行：

```text
/oraxen reload all
```

只改某一类内容时，也可以用 `/oraxen reload items`、`/oraxen reload pack`、`/oraxen reload recipes`、`/oraxen reload messages` 等子命令缩小重载范围。资源包生成失败时，Oraxen 会保留上一份可用的 ZIP 和下载地址并跳过上传；这能避免把坏包发给玩家，但也意味着你看到的仍是旧内容，必须回头看控制台错误。

### 5. 第一个自定义物品

假设要做一个红宝石物品，先把贴图放到：

```text
plugins/Oraxen/pack/textures/default/ruby.png
```

再创建 `plugins/Oraxen/items/myitems.yml`：

```yaml
ruby:
  name: "<red>红宝石"
  material: PAPER
  pack:
    generate_model: true
    parent_model: item/generated
    textures:
      - default/ruby
```

保存后执行：

```text
/oraxen reload all
/oraxen give @s ruby
```

如果物品到手但贴图没变，先确认客户端加载的是新资源包；必要时重新进服，或用 `/oraxen pack send` 重新发送资源包。贴图路径在配置里通常不写 `.png` 后缀，文件实际位置要与 `pack/textures/` 下的相对路径对应。

方块、家具、盔甲、画作等内容的字段比普通物品多，且随 MC 版本演进。新增这类内容时，直接照当前官方文档对应教程写，不要把旧版本内容包的字段原样搬到新版本后只靠重载碰运气。

### 6. 常用命令与权限

| 命令 | 说明 |
|------|------|
| `/oraxen inventory` / `/oraxen inv` | 打开物品浏览器 |
| `/oraxen give <目标> <物品> [数量]` | 给予指定 Oraxen 物品 |
| `/oraxen take <目标> <物品> [数量]` | 移除指定 Oraxen 物品 |
| `/oraxen reload all` | 重载全部配置并重新生成资源包 |
| `/oraxen reload <items\|pack\|hud\|recipes\|configs\|messages\|paintings\|discs\|all>` | 按类别重载 |
| `/oraxen version` | 查看版本 |
| `/oraxen pack send [目标]` | 向玩家发送资源包 |
| `/oraxen recipes show <all\|配方名>` | 查看配方 |
| `/oraxen emojis` | 查看表情/字形 |
| `/oraxen hud toggle <hud_id>` | 切换 HUD |
| `/oraxen info item <物品id\|all>` | 查看物品信息 |
| `/oraxen info glyph <字形id\|all>` | 查看字形信息 |
| `/oraxen report` | 生成报告 |
| `/oraxen debug` | 调试信息 |

别名包括 `/o` 和 `/oxn`。权限根节点为 `oraxen.command`，细分节点如 `oraxen.command.give`、`oraxen.command.reload`、`oraxen.command.inventory.view`、`oraxen.command.pack.send`。

> **物品浏览器权限要慎给**：官方文档提醒，能打开 `/oraxen inventory` 的人可以从浏览器里拿物品，没有另一层权限阻止这件事。生存服不要把物品浏览器权限给普通玩家组。

### 7. 汉化 / 语言机制

Oraxen 的文本分两层处理：

第一层是你自己写的内容。物品名、lore、字形文本、GUI 文本等主要写在 YAML 配置里，直接写中文即可。

第二层是资源包语言覆盖，位于 `plugins/Oraxen/pack/lang/`：

| 文件 | 作用 |
|------|------|
| `global.json` | 对所有 Minecraft 语言生效的覆盖 |
| `en_us.json` | 只对英文客户端生效，并可覆盖 `global.json` 的同名键 |
| `de_de.json`、`fr_fr.json` 等 | 只对对应 locale 客户端生效 |

中文客户端的 locale 文件名应遵循 Minecraft 命名，如 `zh_cn.json`；但不要假设你的安装里已经自带完整中文文件，先看 `pack/lang/` 实际生成了什么。需要中文覆盖时，在该目录创建或编辑对应 locale 文件，并注意：如果 `en_us.json` 等文件里留有同名旧键，它可能覆盖你刚改的 `global.json`。

改完语言文件后执行 `/o reload all` 并重新生成/发送资源包。`global.json` 被删除后会被重新提取，所以要改内容就编辑它，不要靠删除来“重置语言”。

另外，`/oraxen reload messages` 说明 Oraxen 有消息重载入口；具体消息文件以你的安装目录实际生成文件和当前官方文档为准。本站不编造未经核实的消息文件名。

### 8. 注意事项

> **升级前备份整个 Oraxen 目录**：`settings.yml`、`items/`、`pack/`、`glyphs/`、`recipes/` 共同决定内容。只备份 jar 或只备份世界，都不足以恢复自定义内容。

> **`/oraxen remove-defaults` 不要随手用**：它会移除自带默认素材/配置。已经在默认内容上改过东西时，先备份并确认哪些文件是你的，再考虑清理。

> **资源包问题先查分发**：贴图不显示时，顺序查生成是否成功、上传方式是否可用、玩家是否拒绝资源包、客户端版本是否收到正确多版本包。不要先批量改物品配置。

> **跨版本不是免维护**：ViaVersion 和 MultiVersionPacks 能降低跨版本成本，但模型、字形、着色器和语言覆盖在不同客户端上仍可能表现不同。重要内容至少用最低和最高目标客户端各测一次。

> **授权边界**：不要把购买的 jar、编译产物或源码转发给其他服务器；第三方内容包也要遵守各自授权。
