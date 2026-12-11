---
id: itemsadder
name: ItemsAdder
description: 付费自定义内容框架 — 用配置和资源包添加自定义物品、方块、家具、表情、HUD 与生物，适合做服务器专属内容。
category: 美化
pricing: paid
version: 4.0.18（MC 1.20.6 - 26.2；2026-12-11 核对）
tags: [自定义物品, 资源包, 家具, 方块, HUD, 表情, 付费]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

> **付费声明**：ItemsAdder 为**付费插件**，需通过官方渠道购买后才能使用。本站仅提供文档说明，**不提供 jar 下载，也不链接非官方/盗版来源**；购买前请确认价格、授权范围与版本支持。

## ItemsAdder 安装教程

### 1. 这个插件解决什么问题

ItemsAdder 是把“自定义内容”做成配置驱动系统的付费插件：服主准备贴图、模型和 YAML 配置，它负责生成并分发资源包，让玩家不用装模组也能看到自定义物品、方块、家具、盔甲、表情、HUD、生物等内容。

它适合想做服务器专属玩法的团队，例如：

- RPG / 生存服的自定义武器、材料、食物和配方；
- 建筑服的家具、装饰方块和主题内容包；
- 大厅服的表情、HUD、菜单图标和活动道具；
- 已经有美术资源，希望统一生成资源包并自动发给玩家。

ItemsAdder 的门槛不在“装 jar”，而在内容组织和资源包分发。贴图路径、namespace、托管方式、客户端是否接受资源包，任何一环错了，玩家看到的都可能是紫黑方块、原版纸片或完全没变化。

### 2. 版本、平台与获取方式

截至 **2026-12-11** 核对，ItemsAdder 当前版本为 **4.0.18**。官方 BuiltByBit 页面列明：**v4** 兼容 Spigot 的 **1.20.6、1.21.1、1.21.3、1.21.4、1.21.5、1.21.6、1.21.7、1.21.8、1.21.10、1.21.11、26.1.1、26.1.2、26.2**，需要 **Java 21**；**v3** 面向 1.15.2–1.20.4 的旧版本线。

ItemsAdder 是付费插件。本站只提供使用文档，不提供 jar 下载，也不链接非官方来源。请通过官方 Wiki 列出的销售渠道购买和更新：

- 官方 Wiki：[wiki.itemsadder.com](https://wiki.itemsadder.com/)
- 首次安装：[First Install](https://wiki.itemsadder.com/plugin-usage/first-install)
- 命令文档：[Commands](https://wiki.itemsadder.com/plugin-usage/plugin-configuration/commands/)
- 语言文档：[Languages](https://wiki.itemsadder.com/plugin-usage/plugin-configuration/languages/)
- 官方商店页：[BuiltByBit · ItemsAdder](https://builtbybit.com/resources/itemsadder.10839/)

> **版本边界**：截至本文核对日，官方页面列到的最高 MC 版本是 **26.2**。不要把 4.0.18 直接套到 26.3 / 26.4 生产服；等官方发布对应支持，或先在测试服验证加载、资源包生成、自定义方块和家具行为。

平台方面，官方商店页列出 Spigot / Paper。Folia 支持未在本文核对的官方页面中明确确认，不要默认可用。

### 3. 安装与依赖

**ProtocolLib 是必需依赖。** ItemsAdder 4.0.9 及更新版本不再需要 LoneLibs；旧 v3 安装则可能仍需要它。官方首次安装流程可以概括为：

1. 停服，确认服务器 MC 版本在 v4 支持列表内，Java 版本符合要求。
2. 把 ProtocolLib jar 放入 `plugins/`。
3. 把购买取得的 ItemsAdder jar 放入 `plugins/`。
4. 启动服务器，等待 ItemsAdder 完整加载，不要在生成资源包时强行关服。
5. 按官方 Wiki 选择资源包托管方式。官方首次安装指南推荐 `simple_self_host` 自托管方案。
6. 用测试账号进服，确认客户端收到并接受资源包，再开始加自定义内容。

资源包托管是 ItemsAdder 的核心环节。自托管通常需要额外端口，例如官方示例中出现过 `pack-port: 8163`；使用云服务器、面板服或反向代理时，要确认端口放行、地址可被玩家客户端访问、HTTPS/代理配置正确。外部托管则要把生成的资源包上传到可公开下载的位置，并在配置中填写正确 URL。

常见目录：

| 路径 | 用途 |
|------|------|
| `plugins/ItemsAdder/config.yml` | 主配置，如语言、资源包托管和全局行为 |
| `plugins/ItemsAdder/contents/` | 自定义内容包，每个子目录通常是一个 namespace |
| `plugins/ItemsAdder/lang/` | 消息/GUI 语言文件 |
| `plugins/ItemsAdder/output/generated.zip` | 外部托管流程中常见的生成资源包位置 |

### 4. 第一个自定义物品

ItemsAdder 用 namespace 组织内容。假设要做一个 `myitems:ruby`，先准备贴图：

```text
plugins/ItemsAdder/contents/myitems/textures/item/ruby.png
```

再创建配置 `plugins/ItemsAdder/contents/myitems/configs/items.yml`：

```yaml
info:
  namespace: myitems

items:
  ruby:
    name: 红宝石
    material: PAPER
    graphics:
      texture: item/ruby
```

保存后执行：

```text
/iazip
/iaget myitems:ruby
```

`/iazip` 会重载配置并生成资源包；`/iaget` 把指定物品给自己测试。若物品到手但贴图不对，先查三件事：贴图文件是否在对应 namespace 下、配置里的 `texture` 路径是否与文件相对位置一致、客户端是否真正加载了新资源包。必要时用 `/iatexture` 强制自己重新加载资源包，用 `/iatexture all` 让所有玩家重新加载。

不同大版本和内容类型的配置字段会演进。旧教程里的 `resource:`、`display_name:` 写法与新文档中的 `graphics:`、`name:` 写法可能同时存在于不同页面；新增内容时优先照当前官方 Wiki 对应内容类型的页面写，不要把多个年代的示例拼在一起。

### 5. 常用命令与权限

| 命令 | 说明 | 常见权限 |
|------|------|----------|
| `/ia` | 打开物品列表 GUI | `ia.user.ia` |
| `/ia <分类>` | 打开指定分类 GUI | `ia.user.ia.categories` |
| `/iaimage` | 查看字体图片/表情等列表 | 见官方命令表 |
| `/iaget <物品> [数量]` | 给自己指定 ItemsAdder 物品 | `ia.admin.iaget` |
| `/iagive <物品> [数量] [silent]` | 给予物品，常用于奖励/脚本场景 | `ia.admin.iagive` |
| `/iarecipe [物品]` | 查看配方 | 见官方命令表 |
| `/iareload` | 重载配置文件 | `ia.admin.iareload` |
| `/iazip` | 重载并生成资源包 | `ia.admin.iazip` |
| `/iatexture` | 强制自己重新加载资源包 | `ia.user.iatexture` |
| `/iatexture all` | 强制所有玩家重新加载资源包 | `ia.user.iatexture.all` |
| `/iasha1` | 计算当前资源包 SHA-1 | 见官方命令表 |
| `/iainfo` | 查看 ItemsAdder 信息 | 见官方命令表 |
| `/iaemote <表情> [玩家]` | 播放表情动作 | 见官方命令表 |

权限要认真配。`/ia` 物品浏览器如果对普通玩家开放，等于让玩家能浏览甚至取得内容列表中的物品；生存服通常只给管理员或特定组。通配权限如 `ia.user.*` 应通过 LuckPerms 等权限插件管理，不要假设 Bukkit 默认权限已经足够精细。

### 6. 汉化 / 语言机制

ItemsAdder 官方语言文档列出中文 **`zh_cn`**，同时覆盖消息/GUI 和物品字典。在 `plugins/ItemsAdder/config.yml` 中设置：

```yaml
config_files:
  lang: 'zh_cn'
  dictionaries-lang: 'zh_cn'
```

两项含义不同：

- `lang` 控制命令消息、GUI 等文本；
- `dictionaries-lang` 控制物品名、lore、`/ia` 分类名等字典文本。

自定义消息语言时，官方做法是在 `plugins/ItemsAdder/lang/` 中复制 `en.yml`，翻译后把 `config_files.lang` 改为新文件名（不带 `.yml`）。不要凭空编一个语言文件名再指望插件自动识别。

还要分清 ItemsAdder 字典和 Minecraft 客户端语言文件：字典是静态的，所有玩家看到同一套服务器配置语言；客户端语言文件则随玩家自己的游戏语言变化。做多语言服时，先决定哪些文本跟随玩家、哪些文本全服统一，再配置字典和 `minecraft_lang_overwrite` 等高级选项。

### 7. 内容包与更新注意事项

> **先备份，再改内容包**：备份整个 `plugins/ItemsAdder/`、生成的资源包和世界。自定义方块/家具一旦大量放置，删除内容包或改 namespace 都可能让已放置内容失去对应定义。

> **不要乱删默认内容**：想移除不需要的默认内容时，按官方指南处理 `contents/` 下对应目录，并执行清理与重新生成资源包的步骤。直接删一半文件最容易留下失效引用。

> **资源包失败先查分发链路**：玩家看不到贴图时，顺序查托管地址、端口、客户端是否拒绝资源包、`/iazip` 是否成功、`/iatexture` 后是否恢复。不要一上来重写全部物品配置。

> **第三方内容包看授权**：买来的模型、贴图和内容包通常有自己的使用范围。不要把付费插件 jar、付费素材或生成包随意转发给其他服务器。

> **升级跨 MC 大版本要等官方支持**：ItemsAdder 深度依赖版本内部实现和资源包格式。服务器先升 MC、插件还没跟上时，轻则资源包异常，重则插件直接禁用。
