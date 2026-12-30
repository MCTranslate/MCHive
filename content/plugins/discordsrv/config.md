# plugins/DiscordSRV/config.yml（节选）
BotToken: "BOTTOKEN"          # Discord 机器人 Token，改完要重启服务器
Channels: {"global": "000000000000000000"}  # 游戏频道名: Discord 频道 ID；global 是玩家聊天
DiscordConsoleChannelId: "000000000000000000"  # 控制台频道 ID，留空禁用
DiscordInviteLink: "https://discord.gg/changethisintheconfig.yml"  # /discord 显示的邀请链接

Experiment_WebhookChatMessageDelivery: false  # 是否用 Webhook 转发聊天
AvatarUrl: ""                 # 头像 URL 格式，留空用默认
Experiment_MCDiscordReserializer_ToDiscord: false   # 游戏内格式转 Discord Markdown
Experiment_MCDiscordReserializer_ToMinecraft: false # Discord 格式转游戏内
ForcedLanguage: none          # 强制语言，none 表示不强制
TimestampFormat: EEE, d. MMM yyyy HH:mm:ss z  # 时间戳格式
DateFormat: yyyy-MM-dd        # 日期格式
Timezone: default             # 时区
MinecraftMentionSound: true   # Discord 里被 @ 时游戏内是否响提示音

DisabledPluginHooks: []       # 要禁用的插件联动，填插件名
VentureChatBungee: false      # VentureChat 的跨服功能
EnablePresenceInformation: false  # 是否启用在线状态信息（需在开发者后台开 Presence Intent）
UseModernPaperChatEvent: false    # 聊天插件用 Paper AsyncChatEvent 时才开

DiscordGameStatus: ["playing Minecraft"]  # 机器人状态文字，可写多条轮换
DiscordOnlineStatus: ONLINE   # 机器人在线状态：ONLINE / DND / IDLE / INVISIBLE
StatusUpdateRateInMinutes: 2  # 状态轮换间隔（分钟）

DiscordChatChannelDiscordToMinecraft: true   # Discord 消息是否同步到游戏
DiscordChatChannelMinecraftToDiscord: true   # 游戏消息是否同步到 Discord
DiscordChatChannelTruncateLength: 256        # Discord 转游戏的消息最大长度
DiscordChatChannelTranslateMentions: true    # 是否转换 @ 提及
DiscordChatChannelAllowedMentions: [user, channel, emote]  # 允许的提及类型
DiscordChatChannelEmojiBehavior: "name"      # emoji 转游戏内：show / name / hide
DiscordChatChannelEmoteBehavior: "name"      # 表情包转游戏内：name / hide
DiscordChatChannelPrefixRequiredToProcessMessage: ""  # 设 "!" 则只有 ! 开头的消息才同步
DiscordChatChannelPrefixActsAsBlacklist: false        # 前缀是否反过来当黑名单
DiscordChatChannelRolesAllowedToUseColorCodesInChat: ["Developer", "Owner", "Admin", "Moderator"]  # 能用颜色代码的身份组
DiscordChatChannelBroadcastDiscordMessagesToConsole: true  # Discord 消息是否打到控制台
DiscordChatChannelRequireLinkedAccount: false  # Discord 发言是否必须先绑定账号
DiscordChatChannelBlockBots: false             # 是否屏蔽机器人消息
DiscordChatChannelBlockWebhooks: true          # 是否屏蔽 Webhook 消息

DiscordConsoleChannelLogRefreshRateInSeconds: 5  # 控制台频道发送间隔（秒）
DiscordConsoleChannelBlacklistedCommands: ["?", "op", "deop", "execute"]  # 控制台频道禁用的命令
DiscordConsoleChannelLevels: [info, warn, error]  # 发送到控制台频道的日志级别
DiscordConsoleChannelUseCodeBlocks: true       # 控制台消息是否用代码块包裹
DiscordConsoleChannelBlockBots: true           # 是否禁止机器人在控制台频道发命令

DiscordChatChannelConsoleCommandEnabled: true  # 是否允许在聊天频道用 !c 执行命令
DiscordChatChannelConsoleCommandPrefix: "!c"   # 执行命令的前缀
DiscordChatChannelConsoleCommandRolesAllowed: ["Owner", "Developer"]  # 能执行命令的身份组
DiscordChatChannelConsoleCommandWhitelist: ["say", "lag", "tps"]      # 允许执行的命令白名单

DiscordChatChannelListCommandEnabled: true     # 是否启用玩家列表命令
DiscordChatChannelListCommandMessage: "playerlist"  # 触发玩家列表的文字

ChannelTopicUpdaterChannelTopicsAtShutdownEnabled: true  # 关服时是否更新频道主题
ChannelTopicUpdaterRateInMinutes: 10           # 频道主题更新间隔（分钟）
DiscordCannedResponses: {"!ip": "yourserveripchange.me", "!site": "http://yoursiteurl.net"}  # 快捷回复：触发词: 回复内容

MinecraftDiscordAccountLinkedRoleNameToAddUserTo: "Linked"  # 绑定后给的身份组名
MinecraftDiscordAccountLinkedUsePM: true       # 是否用私信绑定账号
ServerWatchdogEnabled: true                   # 是否启用卡服看门狗
ServerWatchdogTimeout: 30                     # 多久没 tick 算卡住（秒）
Debug: []                                     # 调试分类，不排查问题别开
