# plugins/BentoBox/locales/zh-CN.yml（官方简体中文，节选）
prefixes:
  bentobox: '<gold>BentoBox </gold><gray><bold>> </bold></gray>'
  island: 岛屿
  Island: 岛屿
  Islands: 岛屿
  an-island: 岛屿
  islands: 岛屿
general:
  dialogs:
    game-mode-selection:
      title: '<green>选择你的游戏</green>'
  did-you-mean:
    suggestion: '<gray>你是想输入 </gray><yellow>[command]</yellow><gray> 吗？点击此处或输入 </gray><green>yes</green><gray> 来执行。</gray>[run_command: [command]][hover: 点击执行 [command]]'
    header: '<gray>你是想输入以下命令之一吗？点击即可执行:</gray>'
    option: '<yellow>  [command]</yellow>[run_command: [command]][hover: 点击执行 [command]]'
  success: '<green>成功!</green>'
  invalid: 无效
  misplaced-addon:
    moved: '<red>[name] 是 BentoBox 的附属插件，之前放在了 plugins 文件夹中。现已移动到 plugins/BentoBox/addons。请重启服务器以加载它。</red>'
    move-failed: '<red>[name] 是 BentoBox 的附属插件，必须放在 plugins/BentoBox/addons 中，而不是 plugins 文件夹。请将其移动到那里并重启服务器。</red>'
    duplicate: '<red>[name] 同时存在于 plugins 文件夹和 plugins/BentoBox/addons 中。请删除 plugins 文件夹中的那个并重启服务器。</red>'
  beta: '<light_purple><bold>此命令在Beta中。确保您有备份！</bold></light_purple>'
  errors:
    command-cancelled: '<red>命令已取消.</red>'
    no-permission: '<red>你无权执行此命令. (</red><gray>[permission]</gray><red>)</red>'
    insufficient-rank: '<red>你的身份等级不够高! (</red><gray>[rank]</gray><red>)</red>'
    use-in-game: '<red>此命令只能在游戏内使用.</red>'
    use-in-console: '<red>此命令只能在控制台使用.</red>'
    no-team: '<red>你没有加入团队!</red>'
    no-island: '<red>你现在没有岛屿!</red>'
    player-has-island: '<red>该玩家已有岛屿!</red>'
    player-has-no-island: '<red>该玩家没有岛屿!</red>'
    already-have-island: '<red>你已经有岛屿了!</red>'
    no-safe-location-found: '<red>试图将你传送到岛屿上时找不到安全的落脚点.</red>'
    not-owner: '<red>你不是这座岛屿的岛主!</red>'
    player-is-not-owner: '<aqua>[name]</aqua><red>不是这座岛屿的岛主!</red>'
    not-in-team: '<red>该玩家不在你的团队中!</red>'
    offline-player: '<red>该玩家已离线或不存在.</red>'
    unknown-player: '<red>未知玩家: [name]!</red>'
    general: '<red>该命令尚未就绪 - 请联系管理员</red>'
    unknown-command: '<red>未知命令. 使用</red><aqua>/[label] help</aqua><red>查看帮助.</red>'
    wrong-world: '<red>当前世界不能这么做!</red>'
    you-must-wait: '<red>你必须等待[number]秒后才能执行该命令.</red>'
    must-be-positive-number: '<red>[number]不是一个正数.</red>'
    not-on-island: '<red>你不在岛上!</red>'
    slow-down: '<red>慢点。点击慢一些。</red>'
  worlds:
    overworld: 主世界
    nether: 下界
    the-end: 末地
