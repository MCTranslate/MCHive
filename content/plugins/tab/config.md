# plugins/TAB/config.yml（节选；文本值可直接改中文）
header-footer:                  # Tab 列表顶部/底部
  enabled: true
  designs:
    default:
      header:                   # 顶部文字（多行）
        - "&3&lServer name"
        - "&r&7&l>> %animation:Welcome%&3 &l%player%&7&l! &7&l<<"
        - "&r&7Online players: &f%online%"
        - "&6Online staff: &e%staffonline%"
      footer:                   # 底部文字
        - "%animation:time%"
        - "&2Ping: %ping%"
        - "&7&l Used memory: %memory-used% MB / %memory-max% MB"
        - "&r&7Visit our webpage %animation:web%"

tablist-name-formatting:        # Tab 列表名字格式
  enabled: true
  disable-condition: '%world%=disabledworld'  # 在该世界禁用

scoreboard-teams:               # 头顶名牌与排序
  enabled: true
  enable-collision: true        # 玩家碰撞
  invisible-nametags: false     # 隐形时隐藏名牌
  sorting-types:                # Tab 列表排序规则
    - "GROUPS:owner,admin,mod,helper,builder,vip,default"  # 按权限组排
    - "PLACEHOLDER_A_TO_Z:%player%"  # 再按玩家名排
  case-sensitive-sorting: true  # 排序区分大小写
  can-see-friendly-invisibles: false  # 能看见同队隐形玩家

playerlist-objective:           # Tab 列表右侧数值
  enabled: true
  value: "%ping%"               # 显示延迟
  fancy-value: "&7Ping: %ping%"
  render-type: INTEGER

belowname-objective:            # 头顶名字下方数值
  enabled: false
  value: "%health%"             # 显示生命值
  fancy-value: "&c%health%"
  title: "&cHealth"
  view-distance: 10             # 可见距离

bossbar:                        # Boss 血条
  enabled: false
  toggle-command: /bossbar      # 玩家开关命令
  remember-toggle-choice: false # 记住玩家的开关选择
  bars:
    ServerInfo:
      style: "PROGRESS"         # 样式：PROGRESS / NOTCHED_6 / NOTCHED_10 / NOTCHED_12 / NOTCHED_20
      color: "%animation:barcolors%"  # 颜色
      progress: "100"           # 进度（%）
      text: "&fWebsite: &bwww.domain.com"

scoreboard:                     # 侧边栏记分板
  enabled: false
  toggle-command: /sb
  remember-toggle-choice: false
  delay-on-join-milliseconds: 0 # 进服后延迟显示（毫秒）
  scoreboards:
    scoreboard:
      title: "<#E0B11E>MyServer</#FF0000>"
      lines:
        - "&7%date%"
        - "&6Online:"
        - "* &eOnline&7: &f%online%"
        - "* &eCurrent World&7: &f%worldonline%"
        - "* &eStaff&7: &f%staffonline%"
        - "&6Personal Info:"
        - "* &bRank&7: &f%group%"
        - "* &bPing&7: &f%ping%&8ms"
        - "* &bWorld&7: &f%world%"

placeholders:
  date-format: "dd.MM.yyyy"     # 日期格式
  time-format: "[HH:mm:ss / h:mm a]"  # 时间格式
  time-offset: 0                # 时间偏移（小时）
  register-tab-expansion: false # 注册 TAB 的 PAPI 扩展
  locale: en-US                 # 语言地区

placeholder-refresh-intervals:  # 变量刷新间隔（毫秒）
  default-refresh-interval: 500
  "%server_tps_1_colored%": 1000
  "%player_health%": 200
  "%player_ping%": 1000

assign-groups-by-permissions: false  # 用权限节点分配组（不用权限插件的组）
permission-refresh-interval: 1000    # 权限/组刷新间隔（毫秒）
debug: false                         # 调试日志

mysql:                          # MySQL（跨服同步用）
  enabled: false
  host: 127.0.0.1
  port: 3306
  database: tab
  username: user
  useSSL: true

components:
  minimessage-support: true     # 支持 MiniMessage 格式
config-version: 8               # 配置版本，不要改
