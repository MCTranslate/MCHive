---
id: drivebackupv2
name: DriveBackupV2
description: 定时把世界与插件目录打包并上传到 Google Drive、OneDrive、Dropbox、(S)FTP 或 S3 的异地备份插件。
category: 运维工具
pricing: free
version: 1.8.1（Bukkit/Paper/Purpur/Spigot，MC 1.8+，2026-12-11 核对）
tags: [备份, 云盘, Google Drive, OneDrive, SFTP, 运维]
sections:
  - id: tutorial
    name: 安装教程
    file: tutorial.md
downloads: []
---

## DriveBackupV2 安装教程

DriveBackupV2 会按计划把指定目录压缩成 zip，并上传到异地存储。它解决的是“服务器磁盘或机房出问题时还有一份副本”，不能替代本地快照，也不能保证正在写入的世界文件在任意瞬间都完全一致。

> 本文于 2026-12-11 核对，官方 GitHub Releases 最新版为 1.8.1。官方说明支持 Java 8+ 与 Bukkit/Spigot/Paper/Purpur，MC 1.8+；新 MC 大版本上线后仍应以当前 release 的兼容说明为准。

### 1. 下载与安装

官方入口：

- [GitHub 仓库](https://github.com/MaxMaeder/DriveBackupV2)
- [GitHub Releases](https://github.com/MaxMaeder/DriveBackupV2/releases)
- [CurseForge 页面](https://Www.Curseforge.com/minecraft/bukkit-plugins/drivebackupv2)

安装步骤：

1. 从 GitHub Releases、Modrinth、CurseForge、Spigot 或 Bukkit 等官方列出的渠道下载 jar。
2. 把 jar 放入服务器 `plugins/` 并重启。
3. 确认生成 `plugins/DriveBackupV2/config.yml` 与 `intl.yml`。
4. 先手动执行一次备份并下载回来解压验证，再依赖定时任务。

DriveBackupV2 不需要 Vault 等插件前置，但需要可用的云盘账号、(S)FTP/S3 凭据或足够的本地磁盘空间。备份包含插件配置时，云盘账号本身必须开启强密码与双重验证。

### 2. 选择备份目标

Google Drive、OneDrive、Dropbox 使用账号链接流程：

```text
/drivebackup linkaccount googledrive
/drivebackup linkaccount onedrive
/drivebackup linkaccount dropbox
```

按游戏内或控制台给出的链接完成授权。链接与验证码等同凭据，不要发到公开聊天、Issue 或日志分享站。

(S)FTP 与 S3 在 `config.yml` 对应区域填写主机、端口、路径与凭据。只做本地备份时，设置 `local-keep-count`；设为 `-1` 表示本地不限份数，但这会持续吃磁盘，生产服不建议无上限保留。

注意 1.8.0 起 Google Drive 新链接方式有变化，官方 release 说明新链接不能再使用共享云盘，旧链接仍可工作。若你的备份依赖 Google Workspace 共享云盘，升级或重新链接前先验证目标位置。

### 3. 核心配置

配置文件：`plugins/DriveBackupV2/config.yml`。改完执行 `/drivebackup reloadconfig`。

| 配置项 | 作用 |
|--------|------|
| `delay` | 自动备份间隔，单位分钟，默认 60 |
| `backup-list` | 要备份的文件与目录，默认包含 `world` 与 `plugins` |
| `keep-count` | 远程保留份数，超出后删除最旧备份 |
| `local-keep-count` | 本地保留份数 |
| `backups-require-players` | 无玩家活动时是否跳过自动备份 |
| `destination` | 远程备份目录名 |
| `scheduled-backups` / `backup-schedule-list` | 按星期与时间执行计划备份 |
| `ftp` | FTP、FTPS 或 SFTP 连接设置 |

默认只备份 `world` 与 `plugins` 往往不够。Paper 服务器还应根据目录结构考虑 `world_nether`、`world_the_end`、自定义世界目录、重要数据库文件与服务端根目录配置。不要把正在运行的 MySQL 数据目录直接塞进 zip 当数据库备份；数据库应先用其自身工具导出，再备份导出文件。

`backup-list` 支持路径、glob、zip 文件名格式与 blacklist。排除缓存、日志、地图瓦片等可再生大文件能显著缩短上传时间，但排除前要确认恢复时确实不需要。

### 4. 常用命令

| 命令 | 说明 |
|------|------|
| `/drivebackup backup` | 立即手动备份 |
| `/drivebackup status` | 查看备份状态 |
| `/drivebackup nextbackup` | 查看下次自动备份时间 |
| `/drivebackup test <service>` | 测试指定远程服务连接 |
| `/drivebackup linkaccount <service>` | 链接 Google Drive、OneDrive 或 Dropbox |
| `/drivebackup unlink <service>` | 解除云服务链接 |
| `/drivebackup reloadconfig` | 重载 `config.yml` |
| `/drivebackup version` | 查看插件版本 |
| `/drivebackup commands` | 查看命令列表 |

链接账号需要 `drivebackup.linkAccounts` 权限，重载配置需要 `drivebackup.reloadConfig`。这些权限等同于备份系统管理权，不要给普通玩家组。

### 5. 汉化方式

DriveBackupV2 的消息集中在 `plugins/DriveBackupV2/intl.yml`。官方仓库的 `translations/` 目录提供社区翻译，其中有 `zh-CN.yml`。使用时以官方仓库当前文件为准，把中文内容用于 `intl.yml`，并在升级后对比新增键；不要把 `zh-CN.yml` 直接丢进插件目录就以为会自动切换，插件实际读取的是 `intl.yml`。

翻译文件使用 MiniMessage 风格标签。修改时保留 `<gold>`、`<click:...>` 等标签与占位符，只翻译可见文本。改完重载配置或重启，并测试备份开始、完成、失败与权限不足提示。

### 6. 恢复演练与注意事项

- 每月至少抽一份远程备份下载到独立目录，检查 zip 能否完整解压、世界目录与插件配置是否齐全。
- 恢复前停服并保留当前损坏现场，不要直接覆盖唯一副本。
- 备份频率要与上传带宽匹配。世界很大时每小时全量 zip 可能长期占用带宽与磁盘 IO。
- `keep-count` 太小会让误删或勒索事件很快轮换掉可用备份；重要服务器应保留多代，并另做离线或版本化备份。
- 插件配置、数据库导出与云盘授权信息都可能含密钥。远程备份目录不要公开分享。
- 备份成功提示不等于可恢复。没有做过恢复演练的备份，只能算“可能存在的副本”。
