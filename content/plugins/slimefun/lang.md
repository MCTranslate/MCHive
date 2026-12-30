# plugins/Slimefun/languages/zh/messages.yml（以下为原版英文条目，值改中文即可；跟随客户端语言，config.yml 里 forceEnglishInterface: false）
commands:
  help: Displays this help screen  # 显示帮助
  cheat: Allows you to cheat Items  # 作弊获取物品
  give: Give somebody some Slimefun Items  # 给某人 Slimefun 物品
  guide: Gives yourself a Slimefun Guide  # 给自己一本 Slimefun 指南
  teleporter: See other Player's Waypoints  # 查看其他玩家的传送点
  versions: Lists all installed Addons  # 列出已装附属
  search: Searches your Guide for the given term  # 在指南里搜索
  open_guide: Opens Slimefun's guide without using the book  # 不用书打开指南
  stats: Shows some Stats about a Player  # 查看玩家统计
  research:
    description: Unlock/Reset researches for a player  # 解锁/重置玩家研究
    reset: '&cYou have reset %player%''s Knowledge'  # 已重置某人的研究
    reset-target: '&cYour Knowledge has been reset'  # 你的研究已被重置
  backpack:
    description: Retrieve a copy of an existing backpack  # 取回已有背包的副本
    invalid-id: '&4The id must be a non-negative number!'  # id 必须是非负数
    player-never-joined: '&4No player with that name could be found!'  # 找不到该玩家
    backpack-does-not-exist: '&4The specified backpack does not exist!'  # 背包不存在
    restored-backpack-given: '&aYour backpack has been restored and was added to your inventory!'  # 背包已恢复
  charge:
    description: Charges the item you are holding  # 给手持物品充能
    charge-success: Item has been charged!  # 充能成功
    not-rechargeable: This item can not be charged!  # 该物品不能充能
guide:
  locked: 'LOCKED'  # 已锁定
  work-in-progress: 'This feature is not fully finished yet!'  # 功能未完成
  search:
    message: '&bWhat would you like to search for?'  # 想搜索什么
    name: '&7Search...'  # 搜索框
    tooltip: '&bClick to search for an item'  # 点击搜索物品
    inventory: 'Searching for: %item%'  # 正在搜索
  tooltips:
    open-itemgroup: 'Click to open'  # 点击打开分类
    versions-notice: 'These are very important when reporting bugs!'  # 报 bug 时需要
    wiki: 'View this Item on the official Slimefun Wiki'  # 查看官方 Wiki
  pages:
    previous: 'Previous page'  # 上一页
    next: 'Next page'  # 下一页
  back:
    title: 'Back'  # 返回
    guide: 'Go back to the Slimefun Guide'  # 返回指南
    settings: 'Go back to the Settings Panel'  # 返回设置
  languages:
    updated: '&aYour language was successfully set to: &b%lang%'  # 语言已切换
    selected-language: 'Currently selected:'  # 当前选择
    select: 'Click to select this language'  # 点击选择此语言
    change: 'Click to select a new language'  # 点击换语言
  modes:
    selected: 'Slimefun Guide Type: '  # 指南类型
    SURVIVAL_MODE: 'Survival Mode'  # 生存模式
    CHEAT_MODE: 'Cheat Sheet'  # 作弊模式
  title:
    main: 'Slimefun Guide'  # 指南标题
    settings: 'Settings & Info'  # 设置与信息
    languages: 'Select your preferred language'  # 选择语言
actionbar:
  radiation: '&6Radiation Exposure Level: &c%level%&7/&e100'  # 辐射值
