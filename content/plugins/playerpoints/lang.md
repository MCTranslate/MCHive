# plugins/PlayerPoints/locale/zh_CN.yml（官方简体中文，节选；config.yml 里 locale: zh_CN）
# 插件信息前缀
prefix: '&7[<g:#E8A230:#ECD32D>{{PLUGIN_NAME}}&7] '

# 货币名称
currency-singular: '个点劵'
currency-plural: '多个点劵'
currency-separator: ','
currency-decimal: '.'
number-abbreviation-thousands: 'k'
number-abbreviation-millions: 'm'
number-abbreviation-billions: 'b'

# 杂项
no-permission: '&c您没有权限那么做!'
only-player: '&c该命令只能由玩家执行。'
invalid-amount: '&c数值必须为正数。'
unknown-player: '&c找不到玩家: &b%player%'
unknown-account: '&c无法找到帐户: &b%account%'
unknown-command: '&c未知命令: &b%input%'
invalid-argument: '无效参数: %message%。'
command-usage: '&c使用方法: &b/%cmd% %args%'
argument-handler-string: '文本不能为空'
argument-handler-enum: '%enum% 类型 [%input%] 不存在'
argument-handler-enum-list: '%enum% 类型 [%input%] 不存在。有效类型：%types%'
argument-handler-value: '值 [%input%] 无效'
votifier-voted: '&e感谢您在 %service% 上为我们投票! &b%amount% &e已经被添加到您的账户。'
leaderboard-empty-entry: '这可能是你!'
command-cooldown: '&c请等待一段时间再使用该命令。'

# 基础命令信息
base-command-color: '&e'
base-command-help: '&e使用 &b/%cmd% help &e来获取命令信息。'

# 帮助命令
command-help-description: '显示帮助菜单... 就是您现在看着的这个'
command-help-title: '&e可用命令:'
command-help-list-description: '&8 - &d/%cmd% %subcmd% %args% &7- %desc%'
command-help-list-description-no-args: '&8 - &d/%cmd% %subcmd% &7- %desc%'

# 给予命令
command-give-description: '给一名玩家点劵'
command-give-success: '&b%player% &a被给予了 &b%amount% &a%currency%。'
command-give-received: '&e您被给予了 &b%amount% &e%currency%。'

# 给予全体命令
command-giveall-description: '给予所有在线玩家点劵'
command-giveall-success: '&a已成功给予 &b%amount% &a%currency% 给所有在线玩家。'

# 拿去命令
command-take-description: '从玩家那取走点劵'
command-take-success: '&a成功从玩家 &b%player% 那拿走 &b%amount% &a%currency% 。'
command-take-taken: ''
command-take-not-enough: '&b%player% &c没有足够的点劵 %currency% 来被拿走。'

# 查看命令
command-look-description: '查看一名玩家的点卷数'
command-look-success: '&b%player% &e有 &b%amount% &e%currency%。'

# 转账命令
command-pay-description: '给一名玩家转账'
command-pay-self: '&c您不能给自己转账。'
command-pay-sent: '&a您向玩家 &b%player% 转账了 %amount% &a%currency%。'
command-pay-received: '&e您收到了来自玩家 &b%player% &e的 &b%amount% &e%currency% 。'
command-pay-lacking-funds: '&c您没有多于 %currency% 的点劵来那么做。'
command-pay-minimum-amount: '&c您可以支付的最低金额为 &b%amount% &c%currency%。'

# 设置命令
command-set-description: '设置一名玩家的点劵'
command-set-success: '&a已设置玩家 &b%player% &a的 %currency% 至 &b%amount%&a。'

# 重置命令
command-reset-description: '重置一名玩家的点劵'
command-reset-success: '&a已重置 &b%player% &a的 %currency% 。'

# 自查命令
command-me-description: '查看您的点劵'
command-me-success: '&e您有 &b%amount% &e%currency%。'

# 排行
command-lead-description: '查看排行榜'
command-lead-title: '&e排行榜 &7(页 #%page%/%pages%)'
command-lead-entry: '&b%position%). &e%player% &7- &6%amount% %currency%'
command-lead-usage: '&c无效的排行榜页面.'
