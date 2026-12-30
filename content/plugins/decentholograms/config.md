# plugins/DecentHolograms/config.yml
defaults:
  text: Blank Line            # 新建一行的默认文字
  display-range: 48           # 全息默认显示距离（格）
  update-range: 48            # 全息默认更新距离（格）
  update-interval: 20         # 全息默认更新间隔（tick）
  lru-cache-size: 500         # 图案处理结果缓存数量，不懂别改
  height:                     # 各类型行的默认高度
    text: 0.3
    icon: 0.6
    head: 0.75
    smallhead: 0.6
  down-origin: false          # 是否以下方为原点

update-checker: true          # 启动时检查更新
click-cooldown: 1             # 点击全息的冷却（tick）
allow-placeholders-inside-animations: false  # 动画帧里是否解析占位符，开了吃 CPU
update-visibility-on-teleport: false         # 传送/重生后是否刷新全息可见性
holograms-eye-level-positioning: false       # 全息是否按玩家眼睛高度定位
displays-eye-level-positioning: false        # Display 全息是否按眼睛高度定位
player-skin-connection-timeout: 5            # 拉取玩家皮肤的超时（秒，1-60）

damage-display:               # 伤害飘字
  enabled: false              # 是否启用
  players: true               # 是否显示玩家受到的伤害
  mobs: true                  # 是否显示生物受到的伤害
  zero-damage: false          # 是否显示 0 伤害
  duration: 40                # 飘字停留时间（tick）
  appearance: '&c{damage}'    # 飘字格式，{damage} 是伤害值
  critical-appearance: '&4&lCrit!&4 {damage}'  # 暴击时的格式
  height: 0                   # 高度偏移

healing-display:              # 治疗飘字
  enabled: false
  players: true
  mobs: true
  duration: 40
  appearance: '&a+ {heal}'    # {heal} 是治疗量
  height: 0

custom-replacements:          # 自定义文字替换
  '[x]': '█'
  '[X]': '█'
  '[/]': '▌'
  '[,]': '░'
  '[,,]': '▒'
  '[,,,]': '▓'
  '[p]': '•'
  '[P]': '•'
  '[|]': '⎹'
