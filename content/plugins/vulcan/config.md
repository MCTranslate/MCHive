# plugins/Vulcan/config.yml
prefix: '&4&lVulcan &8»' # 聊天前缀
checks: # 检查项，每项可单独启停、设阈值与惩罚（子项以你生成的文件为准）
  combat: # 战斗
    aim: {} # 准星异常
    autoblock: {} # 自动格挡
    autoclicker: {} # 自动连点
    criticals: {} # 非法暴击
    fastbow: {} # 快速射弓
    hitbox: {} # 碰撞箱异常
    killaura: {} # KillAura
    reach: {} # 超距攻击
    velocity: {} # 击退异常
  movement: # 移动
    antilevitation: {} # 反漂浮
    boatfly: {} # 船飞行
    elytra: {} # 鞘翅飞行异常
    entityflight: {} # 实体飞行
    entityspeed: {} # 实体速度
    fastclimb: {} # 快速攀爬
    flight: {} # 飞行
    jesus: {} # 水上行走
    jump: {} # 跳跃异常
    motion: {} # 运动异常
    nosaddle: {} # 无鞍骑行
    noslow: {} # 无减速
    speed: {} # 移动速度
    sprint: {} # 疾跑异常
    step: {} # 步高异常
    strafe: {} # 侧移异常
    vclip: {} # 垂直穿墙
    wallclimb: {} # 爬墙
  player: # 玩家行为
    airplace: {} # 空中放置
    badpackets: {} # 异常数据包
    baritone: {} # Baritone 自动挖掘
    fastbreak: {} # 快速挖掘
    fastplace: {} # 快速放置
    fastuse: {} # 快速使用
    ghosthand: {} # 隔墙操作
    groundspoof: {} # 地面状态伪造
    improbable: {} # 综合统计不可能行为
    invalid: {} # 无效数据
    inventory: {} # 背包操作异常
    scaffold: {} # 脚手架/搭桥
    timer: {} # Timer 加速
    tower: {} # 塔建
settings:
  async-alerts: false # 异步发送警报
  bstats: true # bStats 统计
  cinematic: false # 电影模式（减少旗帜闪烁）
  debug: true # 调试信息
  enable-api: true # 启用 API
  entity-collision: true # 实体碰撞检查
  flight-cooldown: 40 # 飞行检测冷却
  hook-brewery: true # 联动 Brewery
  hook-gsit: true # 联动 GSit
  hook-mcmmo: true # 联动 mcMMO
  hook-mythicmobs: true # 联动 MythicMobs
  ignore-floodgate: true # 忽略基岩玩家（Geyser+Floodgate 开）
  ignore-geyser-prefix: '*' # 基岩玩家前缀
  ignore-geyser-prefixes: true # 忽略基岩玩家前缀
  ignore-vivecraft: false # 忽略 Vivecraft（VR）玩家
  incompatability-manager: true # 不兼容管理器
  inject-early: true # 尽早注入
  join-check-wait-time: 2500 # 进服后开始检查的等待时间（毫秒）
  lenient-scaffolding: true # 宽松脚手架检测
  max-alert-violation: 250 # 警报最大违规等级
  max-logs-file-size: 7500 # 日志文件最大行数
  min-ticks-existed: 3 # 玩家最少先存在的 tick 数
punishments: # 惩罚
  message: [] # 惩罚时执行的命令（支持 %player%）
  broadcast: [] # 惩罚时全服广播
judgement-days: # 判决日（攒一批一起封）
  started-broadcast: [] # 开始时广播
  ended-broadcast: [] # 结束时广播
  commands: [] # 执行的命令
  broadcast: true # 是否广播
  cooldown: 0 # 冷却时间
  run-at-interval: false # 是否定时运行
freeze: # 冻结
  logged-out-while-frozen-commands: [] # 冻结时退出服务器执行的命令
ghost-blocks-fix: # 幽灵方块修复
  enabled: true # 开启修复
  ghost-water-fix: true # 水方块幽灵修复
  minimum-tps: 18.0 # 低于此 TPS 不修复
  setback: true # 是否回退位置
discord-webhook:
  cooldown: 0 # Webhook 冷却
  alerts: [] # 警报 Webhook URL
  punishments: [] # 惩罚 Webhook URL
messages: # 全部消息都在这一段，见 lang 页
