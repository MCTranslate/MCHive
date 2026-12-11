---
id: citizens
name: Citizens
description: 经典 NPC 插件与 API — 创建可换皮肤、对话、巡逻、执行点击命令的 NPC，是商店、任务和大厅引导的常用底座。
category: 功能插件
pricing: freemium
version: 2.0.44（MC 26.1 - 26.3；2026-12-11 核对）
tags: [NPC, 皮肤, 对话, 点击命令, 巡逻, API, 商店, 含付费版]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

> **付费声明**：Citizens 为**含付费版的插件**。SpigotMC 上为付费资源，但作者在官方 Jenkins 免费发布相同构建，付费本质是支持开发；请只走官方渠道，不要用非官方来源。本站仅提供文档说明，不提供付费版 jar，也不链接非官方/盗版来源。

## Citizens 安装教程

### 1. 这个插件解决什么问题

Citizens 用来在 Bukkit 系服务器里创建真正的服务端 NPC：可以是玩家外形的向导、商人、守卫，也可以是村民、僵尸等其他实体类型。它不只是“摆个假人”，还提供选中编辑、皮肤、注视玩家、对话文本、路径点、装备、点击命令和开发者 API。

适合这些场景：

- 大厅放一个“开始游戏”NPC，点击后执行传送或打开菜单命令；
- 主城做商人、任务发布者、职业导师等固定角色；
- RPG 服把 NPC 当作任务、商店、脚本系统的入口；
- 需要其他插件通过 Citizens API 创建和管理 NPC。

如果只需要一个静态装饰假人，轻量 NPC 插件可能更简单；如果 NPC 要长期承担交互入口，Citizens 的生态和 API 仍然很有价值。

### 2. 版本、平台与获取方式

截至 **2026-12-11** 核对，Citizens 的 SpigotMC 正式发布为 **2.0.44（26.3 BUILD #2）**，页面列出的 Minecraft 版本包括 **26.3、26.2、26.1**。Citizens 在 SpigotMC 上是付费资源，但作者在官方 Jenkins 免费发布相同构建，付费本质是支持开发。本站只提供使用文档，不提供 jar 下载；获取时请走 SpigotMC 官方页或官方 Jenkins，不要用非官方来源。

官方入口：

- 官方页面：[SpigotMC · Citizens](https://www.spigotmc.org/resources/citizens.13811)
- 官方 Wiki：[wiki.citizensnpcs.co](https://wiki.citizensnpcs.co/)
- 版本说明：[Versions](https://wiki.citizensnpcs.co/Versions)
- 命令文档：[Commands](https://wiki.citizensnpcs.co/Commands)
- 点击命令：[NPC Commands](https://wiki.citizensnpcs.co/NPC_Commands)
- 源码：[GitHub · CitizensDev/Citizens2](https://github.com/CitizensDev/Citizens2)

Citizens 官方 Wiki 强调：它支持多个 Minecraft 版本，但不是每个小版本都支持；同一大版本线通常只支持最新补丁版。升级服务器前，先确认 Citizens 已发布对应 MC 版本的正式构建，不要拿旧 jar 硬套新核心。

> **26.4 状态**：2026-12-09 官方 CI 已出现 “Initial 26.4 update”，开发线进入 2.0.45-SNAPSHOT / b4282 阶段。这说明适配已经开始，但截至本文核对日，不应把开发构建当作 26.4 正式版宣传。生产服等正式发布或先在测试服完整验证 NPC 创建、皮肤、路径、点击命令和存档迁移。

Citizens 面向 Bukkit API，常见平台是 Bukkit / Spigot / Paper。当前主分支描述符和调度适配器显示其已处理 Folia 场景，但 Folia 上 NPC、路径和第三方 trait 的行为仍应以你实际使用的构建为准，先在测试服验证再上生产。

### 3. 安装与依赖

Citizens 本体没有必需的第三方插件依赖。安装步骤：

1. 停服，备份世界和现有 `plugins/Citizens/`（如果是升级）。
2. 从官方页面取得与服务器 MC 版本匹配的 jar，放入 `plugins/`。
3. 完整启动服务器，不要用 `/reload` 代替重启。
4. 确认控制台没有 Citizens 加载错误，再进入游戏执行 `/npc help`。

首次启动会生成 `plugins/Citizens/`，其中最重要的是：

| 路径 | 用途 |
|------|------|
| `plugins/Citizens/config.yml` | 全局配置，如语言、选择工具、聊天/对话等设置 |
| `plugins/Citizens/saves.yml` | NPC 数据存档，备份和迁移时必须一起带走 |
| `plugins/Citizens/lang/` | 语言文件目录，文件名形如 `messages_en.properties` |

可选集成包括 Vault、PlaceholderAPI、WorldGuard、Denizen 等：Vault 与经济相关功能有关，PlaceholderAPI 可让点击命令等文本使用占位符，Denizen 则提供更强的脚本能力。它们都不是装 Citizens 的前提，按玩法需要再加。

### 4. 核心工作流：先创建，再选中编辑

Citizens 的大多数编辑命令都作用于“当前选中的 NPC”。记住这个顺序，能少走很多弯路：

```text
# 站在 NPC 应出现的位置创建
/npc create 向导

# 如果之后选中了别的 NPC，用 id 或名字重新选中
/npc select 向导

# 查看 NPC 列表
/npc list
```

创建后通常继续做这几件事：

```text
# 改名
/npc rename 新手向导

# 使用某个正版玩家名的皮肤
/npc skin Steve

# 让 NPC 注视靠近的玩家（再次执行可切换）
/npc lookclose

# 给 NPC 穿装备/拿物品时进入装备编辑
/npc equip

# 设置对话文本时进入文本编辑
/npc text
```

不同实体类型可以在创建时指定：

```text
/npc create 守卫 --type villager
```

已创建的 NPC 也可以用 `/npc type <类型>` 更换类型，但换类型后皮肤、装备、trait 和行为不一定完全保留。重要 NPC 先备份 `saves.yml`，或在测试区域复制一个验证。

### 5. 常用命令

| 命令 | 说明 |
|------|------|
| `/npc create <名字>` | 在当前位置创建 NPC |
| `/npc create <名字> --type <类型>` | 创建指定实体类型的 NPC |
| `/npc select [id\|名字]` | 选中 NPC，后续编辑命令作用于它 |
| `/npc list` | 列出 NPC |
| `/npc rename <名字>` | 重命名当前 NPC |
| `/npc skin <玩家名>` | 使用该玩家皮肤 |
| `/npc skin --url <png直链>` | 使用公开 PNG 直链作为皮肤 |
| `/npc lookclose` | 切换注视靠近玩家 |
| `/npc equip` | 编辑当前 NPC 装备 |
| `/npc text` | 编辑当前 NPC 对话文本 |
| `/npc path` | 编辑路径点/巡逻路线 |
| `/npc command add <命令>` | 添加点击命令，默认以服务器身份执行 |
| `/npc command add -p <命令>` | 添加点击命令，以点击玩家身份执行 |
| `/npc tphere` | 把当前 NPC 传送到你身边 |
| `/npc tp` | 传送到当前 NPC |
| `/npc spawn` / `/npc despawn` | 生成 / 取消生成当前 NPC |
| `/npc remove` | 删除当前 NPC |
| `/npc help` | 查看当前版本完整命令 |
| `/citizens save` | 保存 Citizens 数据 |
| `/citizens reload` | 重载 Citizens |

命令很多且会随版本变化，游戏内 `/npc help` 和 `/npc help <命令>` 是最贴近当前构建的说明。Wiki 适合理解概念，参数细节以当前版本帮助为准。

### 6. 点击命令：大厅 NPC 的标准做法

点击命令是 Citizens 最常用的功能。默认情况下，命令以**服务器/控制台身份**执行，命令里不要写开头的 `/`；`<p>` 会替换为点击玩家名，`<npc>` 会替换为 NPC ID。

```text
# 玩家点击后，以玩家身份执行 /spawn
/npc command add -p spawn

# 以服务器身份把点击玩家传送到坐标
/npc command add tp <p> 0 64 0

# 打开菜单类插件时，通常让玩家自己执行菜单命令
/npc command add -p menu
```

`-p` 表示以点击玩家身份执行，目标命令自己的权限检查会生效。默认服务器身份则绕过玩家权限，适合传送、发奖励等受控动作，但也意味着任何能点击 NPC 的人都能触发它。涉及经济、权限、物品发放时，务必加冷却、权限要求或改用专门的商店/任务插件处理，不要把高权限命令裸露给所有人。

`-o` 会临时以 OP 身份执行，风险明显更高，官方文档也提醒它可能有副作用和性能问题。除非你非常清楚目标命令的权限模型，否则不要用 `-o` 图省事。

点击命令还支持左右键、冷却、延迟、权限要求和次数限制等选项。不同版本的帮助文本可能有细微差异，添加前先执行 `/npc help command` 确认当前构建的参数写法。

### 7. 对话、路径与权限

`/npc text` 适合做靠近说话、随机台词等轻量对话。玩家要能听见 NPC 对话，通常需要 `citizens.npc.talk` 权限；如果管理员能听见、普通玩家听不见，先查权限组，而不是反复改台词。

`/npc path` 用来设置巡逻路径点。路径 NPC 会真实移动，区块卸载、门、台阶、液体和保护插件都可能影响表现。主城巡逻路线先在低峰期测试完整一圈，确认 NPC 不会卡在墙角、掉进水里或走出保护区。

权限方面，OP 默认可管理 Citizens；普通管理组应按 `citizens.npc.*`、`citizens.admin` 等节点细粒度授权。不要为了方便把 NPC 创建/删除权限给普通玩家组，NPC 点击命令一旦配置不当，影响面比普通命令更大。

### 8. 汉化 / 语言机制

Citizens 的消息可以翻译，语言文件是 Java `.properties` 文件，不是 YAML。官方 Wiki 说明语言文件位于 `plugins/Citizens/lang/`，英文文件名为 `messages_en.properties`；官方源码中也存在中文资源 `messages_zh.properties`。

在 `plugins/Citizens/config.yml` 中设置：

```yaml
general:
  translation:
    locale: zh
```

然后重启服务器，或按当前版本要求重载并重新进入游戏确认。若没有显式设置，Citizens 默认跟随系统 locale；服务器系统语言不是中文时，消息可能仍显示英文。

注意两点：第一，中文文件名是 `messages_zh.properties`，不要自创 `messages_zh_CN.properties`；第二，Wiki 的可用翻译列表更新较慢，未列出中文不代表源码里没有中文资源。若升级后出现消息键名原样显示，优先检查 `lang/` 里是否有旧版语言文件残留，备份后让新版重新生成或合并缺失键。

### 9. 注意事项

> **备份 `saves.yml`**：NPC 的位置、皮肤、装备、路径和点击命令都在 Citizens 数据里。只备份世界、不备份 `plugins/Citizens/`，恢复后 NPC 可能全部消失或回到旧状态。

> **皮肤依赖正版资料服务**：用玩家名皮肤时，服务器网络、正版验证和代理转发都会影响结果。离线服或代理服皮肤不显示时，先查 online-mode、转发配置和皮肤 URL 是否为公开直链，不要先怀疑 NPC 本身。

> **升级先看 MC 小版本**：Citizens 对 NMS/内部实现敏感。服务器从一个 MC 补丁版升到另一个补丁版时，也要确认 Citizens 构建明确支持。

> **点击命令等于公开入口**：默认任何人点击都能触发。发钱、发物品、改权限、跨服传送这类动作，要加冷却/权限/次数限制，并用普通玩家账号实测。
