---
id: luckperms-config-practice
title: LuckPerms 配置实战：从建组到排查
description: 权限设计那篇讲「怎么想」，这篇讲「怎么动手」 — 建组、继承、权重、前后缀的完整命令流程，临时权限、verbose 排查和网页编辑器。
icon: 🔑
tags: [权限, LuckPerms, 配置, 命令, 排查]
order: 35
---

# LuckPerms 配置实战：从建组到排查

> 本教程更新于 2026 年 12 月，适用 LuckPerms 5.5.x、Paper 26.x / 1.21.x。命令以游戏内 `/lp` 为准，控制台去掉斜杠即可。

先分工：[权限系统设计](#/guide/permissions-design)讲的是分组模型、继承关系该怎么设计；本文不重复设计，只讲**动手流程**——命令敲什么、顺序是什么、出了问题怎么查。还没想好分组的，先看那篇再回来。

本文假设你已经装好 [LuckPerms](#/plugin/luckperms)，并且自己是 OP 或有 `luckperms.*` 权限。

---

## 一、五分钟建好一套基础组

目标结构（示例，按你的服改名）：

```text
default（默认组，所有人）
  └─ vip（继承 default）
       └─ svip（继承 vip）
  └─ helper（继承 default）
       └─ admin（继承 helper）
```

### 1. 建组并设权重

权重（weight）决定组的排序：权重越高，组越「靠前」，影响前缀显示优先级和继承冲突时的判定。

```text
/lp creategroup vip
/lp creategroup svip
/lp creategroup helper
/lp creategroup admin

/lp group default setweight 1
/lp group vip setweight 10
/lp group svip setweight 20
/lp group helper setweight 50
/lp group admin setweight 90
```

`default` 组不用建，插件自带，所有玩家默认在里面。

### 2. 设继承（parent）

```text
/lp group vip parent add default
/lp group svip parent add vip
/lp group helper parent add default
/lp group admin parent add helper
```

继承的意思是：子组自动拥有父组的全部权限，只需要写增量。**不要**把 default 的权限复制粘贴到每个组，改一处要改五处，迟早不一致。

### 3. 给组加权限

```text
/lp group default permission set essentials.spawn true
/lp group default permission set essentials.home true
/lp group default permission set essentials.sethome true
/lp group vip permission set essentials.sethome.multiple.vip true
/lp group vip permission set essentials.kits.vip true
/lp group helper permission set essentials.kick true
/lp group helper permission set essentials.mute true
/lp group admin permission set essentials.ban true
/lp group admin permission set coreprotect.inspect true
```

权限节点从哪来：每个插件的文档/站内插件页都有权限表。原则是**按需给**，不要图省事给 `essentials.*` 这种通配符——通配符会把你没想到的管理命令一起送出去。

否定权限（明确禁止）写法是把值设为 `false`：

```text
/lp group default permission set essentials.tpa false
```

子组想覆盖父组的否定，重新 `set ... true` 即可，子组优先。

### 4. 前缀与后缀

```text
/lp group vip meta addprefix 100 "&6[VIP] "
/lp group svip meta addprefix 100 "&c[SVIP] "
/lp group helper meta addprefix 100 "&a[Helper] "
/lp group admin meta addprefix 100 "&4[Admin] "
/lp group default meta addprefix 100 "&7[玩家] "
```

- `100` 是前缀的**优先级**，数字越大越优先显示。玩家同时在多个组时，只显示优先级最高的那条（同优先级看组权重）。
- 颜色代码用 `&`，需要聊天插件支持（EssentialsChat、[PlaceholderAPI](#/plugin/placeholderapi) 占位符 `%luckperms_prefix%` 等）。只设前缀没装聊天格式化插件，聊天里是不会显示的，这是最常见的「设了没效果」。
- 后缀同理：`meta addsuffix 100 " &7后缀"`。
- 改错了用 `/lp group vip meta clear` 清掉该组全部 meta，或 `meta removeprefix 100 "&6[VIP] "` 精确删除。

### 5. 把玩家放进组

```text
/lp user Steve parent add vip
/lp user Steve parent set svip
/lp user Steve parent remove vip
```

- `parent add`：在原有组基础上再加一个组（玩家可以同时在多个组）。
- `parent set`：清掉其他组，只留这一个（会保留 default 的隐式成员关系）。升组降组一般用 `set`，避免旧组权限残留。
- 查看玩家当前状态：`/lp user Steve info`，列出所在组、权限、meta。

到这里一套能用的权限就搭完了。下面是日常运营会用到的进阶操作。

---

## 二、临时权限与临时组

活动、补偿、试用管理员，都不要直接给永久权限，用临时（temp）：

```text
/lp user Steve parent addtemp vip 7d
/lp user Steve permission settemp essentials.fly true 2h
/lp user Steve parent addtemp helper 30d
```

- 时长写法：`30s`、`10m`、`2h`、`7d`、`1w`、`1mo`、`1y`，可以组合如 `1d12h`。
- 到期自动回收，不用记得手动删。
- 查看剩余时间：`/lp user Steve info` 里会显示临时条目的到期时间。
- 提前取消：`parent removetemp vip` / `permission unsettemp essentials.fly`。

---

## 三、上下文（context）：按世界/服务器给权限

同一个权限在主世界能用、资源世界不能用，用上下文限制：

```text
/lp group vip permission set essentials.fly true world=resource
/lp user Steve parent add admin server=lobby
```

- `world=世界名`：只在该世界生效（多世界服）。
- `server=服务器名`：群组服里只在某台子服生效，需要各子服 LuckPerms 配置里的 `server` 名一致、且共用同一数据库。
- 不带上下文 = 全局生效。排查「权限时有时无」时，先查是不是带了上下文。

---

## 四、排查三板斧

### 1. check：他到底有没有这个权限

```text
/lp user Steve permission check essentials.fly
/lp group vip permission check essentials.kits.vip
```

返回 true/false 以及来源（哪个组、哪条继承链）。玩家说「我没权限」时先敲这个，别猜。

### 2. verbose：看插件到底在查什么权限

玩家执行某个命令被拒，但你不知道该给哪个节点时：

```text
/lp verbose on Steve
# 让 Steve 再执行一次那个命令
/lp verbose off
```

verbose 会把这段时间里对 Steve 的每一次权限检查打到聊天/日志里，节点名一目了然。也可以录制后上传分析：

```text
/lp verbose record Steve
# 复现问题
/lp verbose upload
```

注意 verbose 会刷屏，只在排查时开，查完立刻关。

### 3. 继承链检查

```text
/lp group svip info
/lp user Steve info
/lp listgroups
```

组权限「莫名其妙多出来」通常是继承链里某个父组给了通配符。顺着 `info` 里的 parents 一层层查。

常见翻车对照：

| 现象 | 原因 |
|---|---|
| 前缀不显示 | 没装聊天格式化插件，或占位符没接上 |
| 给了组权限玩家还是没权限 | 玩家没真正进组（`parent set/add` 没执行成功），或权限被父组 `false` 否定 |
| 权限在某个世界失效 | 条目带了 `world=` 上下文，或多世界插件在切世界时换了权限 |
| 改了不生效 | 群组服没同步，试 `/lp sync`；或改的是另一个服的本地数据库 |
| 管理员权限太大 | 给了 `*` 或 `插件.*` 通配符，逐项收回 |

---

## 五、网页编辑器

命令敲多了容易错，LuckPerms 自带网页编辑器：

```text
/lp editor
```

会生成一个链接，打开后在网页里可视化编辑组、权限、继承，改完点 Apply 会生成一条命令，粘贴回游戏/控制台执行才真正生效。**编辑器本身不直接写数据库**，最后那条命令没执行等于没改。

编辑器链接包含会话信息，不要发到公开群里。

---

## 六、备份与迁移

```text
/lp export backup-2026-12
/lp import backup-2026-12
/lp sync
```

- `export` 把全部权限数据导出成文件（在插件目录下），大改权限前先导出一份。
- `import` 覆盖导入，执行前确认，因为它会替换现有数据。
- 存储方式在 `config.yml` 里选：单服默认本地文件（H2/YAML）够用；群组服多子服共享必须用 MySQL 等数据库，并统一 `server` 名。换存储方式前先 export，换完 import。

数据库选型和群组服拓扑见 [Velocity 群组服](#/guide/velocity-network)，本文不展开。

---

## 七、日常操作速查

| 目的 | 命令 |
|---|---|
| 建组 | `/lp creategroup <组名>` |
| 设权重 | `/lp group <组> setweight <数值>` |
| 设继承 | `/lp group <组> parent add <父组>` |
| 给组权限 | `/lp group <组> permission set <节点> true` |
| 前缀 | `/lp group <组> meta addprefix 100 "&6[VIP] "` |
| 玩家升组 | `/lp user <玩家> parent set <组>` |
| 临时组 | `/lp user <玩家> parent addtemp <组> 7d` |
| 查权限 | `/lp user <玩家> permission check <节点>` |
| 排查节点 | `/lp verbose on <玩家>` |
| 编辑器 | `/lp editor` |
| 备份 | `/lp export <文件名>` |

## 相关阅读

- [权限系统设计：别让权限越用越乱](#/guide/permissions-design) — 先设计，再动手
- [LuckPerms 插件页](#/plugin/luckperms) — 安装与版本
- [EssentialsX 配置实战](#/guide/essentials-config-practice) — 权限节点的大头来源
- [PlaceholderAPI](#/plugin/placeholderapi) — 前缀占位符
