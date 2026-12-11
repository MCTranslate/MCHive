---
id: deluxemenus
name: DeluxeMenus
description: YAML 驱动的箱子 GUI 菜单 — 用配置做主菜单、商店入口、传送面板和权限按钮，并深度联动 PlaceholderAPI。
category: 菜单界面
pricing: free
version: 1.14.1-Release（MC 1.16.5 - 26.3；2026-12-11 核对）
tags: [GUI, 菜单, YAML, PlaceholderAPI, 商店, 传送, 按钮]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

## DeluxeMenus 安装教程

### 1. 这个插件解决什么问题

DeluxeMenus 把服务器常用入口做成箱子 GUI：玩家输入 `/menu`，就能看到主菜单、商店、传送、任务、个人信息等按钮。它不要求玩家装模组或资源包，菜单标题、图标、lore、点击动作、打开条件都写在 YAML 里。

它特别适合：

- 生存服主菜单：出生点、领地、商店、任务、活动入口；
- 大厅/子服选择：点击按钮执行跨服或传送命令；
- 权限/等级面板：根据玩家权限和占位符显示不同图标；
- 把复杂命令包装成按钮，减少玩家记命令的成本。

DeluxeMenus 本身不是商店、经济或任务系统；它负责“界面和点击动作”，具体发钱、扣物品、传送、打开其他插件 GUI，仍由被调用的命令或插件完成。

### 2. 版本与官方来源

截至 **2026-12-11** 核对，DeluxeMenus 最新正式版为 **1.14.1-Release**。Modrinth 版本页列出的平台为 **Bukkit / Paper / Spigot**，Minecraft 兼容列表包含 **1.16.x 到 26.3**；发布说明同时明确移除了 1.13.2–1.16.4 支持，正式支持从 **1.16.5** 起。

官方入口：

- Modrinth：[DeluxeMenus](https://modrinth.com/plugin/deluxemenus)
- 正式版页面：[1.14.1-Release](https://modrinth.com/plugin/deluxemenus/version/1.14.1-Release)
- 官方 Wiki：[wiki.helpch.at · DeluxeMenus](https://wiki.helpch.at/clips-plugins/deluxemenus/)
- 源码：[GitHub · HelpChat/DeluxeMenus](https://github.com/HelpChat/DeluxeMenus)

> **26.4 与开发版**：截至本文核对日，正式版兼容列表未列到 26.4；社区讨论中已提到 1.14.2 开发构建。生产服不要因为“能打开菜单”就默认 26.4 全功能可用，先在测试服验证打开、点击动作、占位符、物品图标和控制台报错。

> **NBT 限制**：1.14.1 发布说明写明，NBT 相关物品选项在 **1.21.4+** 不受支持。旧菜单如果用了 `nbt_string`、`nbt_int` 等字段，升级后要改用现代组件/物品插件方案，不要指望它静默继续工作。

### 3. 安装与依赖

**PlaceholderAPI 是必需依赖**，没有它 DeluxeMenus 不能正确工作。安装顺序：

1. 把 PlaceholderAPI 和 DeluxeMenus 的 jar 都放入 `plugins/`。
2. 完整重启服务器。
3. 确认生成 `plugins/DeluxeMenus/config.yml` 和 `plugins/DeluxeMenus/gui_menus/`。
4. 按菜单里用到的占位符，另行安装对应 PlaceholderAPI expansion。

最后一点最容易漏：菜单里写 `%player_name%`、`%vault_eco_balance%`、`%luckperms_prefix%` 这类占位符时，PlaceholderAPI 本体只提供框架，具体变量要靠对应 expansion 或插件提供。占位符原样显示时，先查 expansion 是否安装并重载，而不是改菜单标题。

可选联动包括 Vault、HeadDatabase、ItemsAdder、Oraxen 等。Vault 与金钱/权限类动作有关；HeadDatabase、ItemsAdder、Oraxen 可提供自定义头颅或自定义物品图标。没有这些插件时，普通原版材质菜单仍可正常使用。

Folia 支持未在正式版平台列表中明确列出，不要默认可用。Folia 服先在测试环境验证菜单打开、点击动作和延迟动作，再决定是否上线。

### 4. 配置入口：菜单文件必须注册

DeluxeMenus 的菜单不是“把 yml 丢进文件夹就自动生效”。每个菜单都要在主配置里注册：

```yaml
# plugins/DeluxeMenus/config.yml
gui_menus:
  main:
    file: main.yml
```

对应文件放在：

```text
plugins/DeluxeMenus/gui_menus/main.yml
```

注册后执行 `/dm reload`。如果菜单设置了 `register_command: true` 并希望玩家能直接输入自定义命令，新增命令通常需要完整重启服务器后才会被注册；重启前可以先用 `/dm open main` 测试菜单本身。

### 5. 做第一个主菜单

在 `plugins/DeluxeMenus/gui_menus/main.yml` 写入：

```yaml
menu_title: '&8主菜单'
open_command: menu
register_command: true
size: 27

items:
  spawn:
    material: COMPASS
    slot: 11
    display_name: '&a回到出生点'
    lore:
      - '&7点击传送到出生点'
    left_click_commands:
      - '[player] spawn'
      - '[close]'

  profile:
    material: PLAYER_HEAD
    slot: 13
    display_name: '&e%player_name%'
    lore:
      - '&7点击查看个人信息'
    left_click_commands:
      - '[message] &a你好，%player_name%！'
      - '[close]'

  shop:
    material: EMERALD
    slot: 15
    display_name: '&6商店'
    lore:
      - '&7点击打开商店菜单'
    left_click_commands:
      - '[openguimenu] shop'
```

再在 `config.yml` 注册 `main`，执行 `/dm reload`，用 `/dm open main` 打开测试。示例里的 `[openguimenu] shop` 要求你另外创建并注册名为 `shop` 的菜单；暂时没有商店菜单时，把这一行改成 `[message] &c商店菜单尚未配置`，避免玩家点到不存在的菜单。

常用字段含义：

| 字段 | 说明 |
|------|------|
| `menu_title` | 菜单标题，可用颜色代码和占位符 |
| `open_command` | 打开菜单的命令名，只写命令本身，不带 `/` |
| `register_command` | 是否把 `open_command` 注册为服务器命令 |
| `size` | 菜单格子数，常用 9、18、27、36、45、54 |
| `items` | 按钮集合，每个按钮有自己的 id |
| `material` | 图标材质，或联动插件提供的自定义物品写法 |
| `slot` / `slots` | 图标位置，槽位从 0 开始 |
| `display_name` / `lore` | 图标名称和说明文字 |
| `left_click_commands` / `right_click_commands` / `click_commands` | 点击动作列表 |

### 6. 点击动作与常用命令

动作必须带方括号标签，标签用小写。没有识别标签的行可能被静默跳过，这是“点了没反应”的常见原因。

| 动作 | 示例 | 说明 |
|------|------|------|
| `[player]` | `[player] spawn` | 以玩家身份执行命令 |
| `[console]` | `[console] give %player_name% diamond 1` | 以控制台身份执行命令 |
| `[message]` | `[message] &a操作成功` | 给玩家发消息 |
| `[openguimenu]` | `[openguimenu] shop` | 打开另一个 DeluxeMenus 菜单 |
| `[close]` | `[close]` | 关闭菜单 |
| `[refresh]` | `[refresh]` | 刷新当前菜单 |

动作还可以带延迟和概率标签，例如 `<delay=20>` 表示延迟 20 tick，`<chance=50>` 表示 50% 概率执行。具体可用动作以官方 Wiki 为准，不要把其他菜单插件的动作语法混进来。

管理命令：

| 命令 | 说明 |
|------|------|
| `/dm open <菜单>` | 为自己打开菜单 |
| `/dm open <菜单> <玩家>` | 为指定玩家打开菜单 |
| `/dm open <菜单> -p:<目标玩家>` | 以目标玩家上下文打开菜单 |
| `/dm list` | 列出菜单 |
| `/dm list all` | 列出全部菜单 |
| `/dm reload` | 重载全部菜单 |
| `/dm reload <菜单>` | 重载指定菜单 |
| `/dm dump <菜单>` | 导出菜单诊断信息 |
| `/dm dump config` | 导出配置诊断信息 |
| `/dm execute <玩家> <动作>` | 对玩家执行一个 DeluxeMenus 动作 |

别名包括 `/deluxemenus`、`/deluxemenu`、`/dmenu`。权限节点常见有 `deluxemenus.open`、`deluxemenus.open.others`、`deluxemenus.list`、`deluxemenus.reload`、`deluxemenus.admin` 等；给普通玩家开放菜单前，先确认打开权限和菜单自身的打开条件。

### 7. 汉化 / 语言机制

截至 2026-12-11 核对的官方资料中，没有发现 DeluxeMenus 需要单独替换的中文语言文件机制。菜单标题、按钮名、lore、提示消息本来就是服主在 YAML 里写的内容，直接写中文即可。

不要自创 `messages.yml` 或 `lang.yml` 放进 `plugins/DeluxeMenus/` 期望生效。若某个提示仍是英文，先定位它来自 DeluxeMenus、PlaceholderAPI expansion，还是被点击命令调用的其他插件，再到对应插件里处理。

### 8. 安全与维护注意事项

> **`[console]` 是高权限入口**：任何能打开并点击菜单的人，都能触发你写好的控制台命令。发物品、发钱、改权限、执行管理命令前，必须配合菜单打开条件、按钮显示条件、冷却或专门的经济/商店插件校验。

> **参数占位符要小心**：1.14.1 调整了占位符与参数的解析顺序以提高安全性。不要为了兼容旧菜单随意开启放宽解析的选项；带玩家输入参数的菜单尤其要做白名单和长度限制。

> **先小菜单验证，再扩全服**：新菜单先只放一个无害按钮，确认注册、打开、点击、占位符都正常，再加商店、传送和奖励动作。YAML 缩进错误、槽位冲突、材质名写错，都会让菜单表现得很“玄学”。

> **备份菜单目录**：`plugins/DeluxeMenus/config.yml` 和 `gui_menus/` 就是你的全部菜单资产。改大菜单前先复制一份，改坏时能快速回滚。
