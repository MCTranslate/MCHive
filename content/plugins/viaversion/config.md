# plugins/ViaVersion/config.yml
check-for-updates: true # 检查更新
send-supported-versions: false # 服务器列表 ping 里附带支持的版本范围
block-versions: [] # 屏蔽的客户端版本，如 ["<1.16", "1.16.4", ">1.17.1"]
block-protocols: [] # 屏蔽的协议号
block-disconnect-msg: "You are using an unsupported Minecraft version!" # 被上面两项拦截时的踢出消息，可改中文
reload-disconnect-msg: "Server reload, please rejoin!" # 用 ProtocolLib 时重载踢出玩家的消息，可改中文
logging:
  log-blocked-joins: false # 记录因版本被拦的加入
  log-entity-data-errors: true # 记录实体数据转换错误
  log-text-component-conversion-errors: false # 记录文本组件转换错误
  log-other-conversion-warnings: false # 记录其他物品/方块/数据转换警告
  max-error-length: 1500 # 控制台错误信息最大长度
config-version: 1 # 配置自动更新用，不要改
init-config-version: 1 # 同上，不要改
migrate-default-config-changes: true # 升级时把仍为默认值的键迁移到新默认值
send-player-details: true # 玩家连接时把其真实版本发给服务器（插件消息）
send-server-details: true # 玩家连接时把服务器真实版本发给玩家（插件消息）
# Velocity 专用
velocity-ping-interval: 60 # ping 后端服务器的间隔（秒），-1 关闭
velocity-ping-save: true # 把 ping 到的版本写回下面的 velocity-servers
velocity-servers: {} # 后端名: 协议号，如 servername: 47
# 发包速率限制，max-per-second 或 sustained-max-per-second 设 -1 关闭对应限制
packet-limiter:
  enabled: true # 开启包速率限制
  max-per-second: 800 # 每秒最多发多少包
  max-per-second-kick-message: "You are sending too many packets!" # 超限踢出消息，可改中文
  sustained-max-per-second: 200 # 长时间平均每秒上限
  sustained-period-seconds: 7 # 长时统计窗口（秒）
  sustained-threshold: 4 # 窗口内超限达到这个秒数才踢
  sustained-kick-message: "You are sending too many packets, :(" # 长时超限踢出消息，可改中文
# 包大小限制（KB/秒）
packet-size-limiter:
  enabled: false
  max-per-second: -1
  max-per-second-kick-message: "You are sending too large packets!" # 可改中文
  sustained-max-per-second: -1
  sustained-period-seconds: 5
  sustained-threshold: 3
  sustained-kick-message: "You are sending too large packets, :(" # 可改中文
# 多版本兼容修正，一般保持默认
hologram-patch: false # 全息图位置不对时开启
hologram-y: -0.96 # 全息图偏移
register-userconnections-on-join: true # 在 PlayerJoinEvent 前就备好 UserConnection
piston-animation-patch: false # 禁用 1.11/1.11.1 客户端的活塞动画
quick-move-action-fix: false # 修复 1.12 客户端 shift 快速移动
multi-reddust-color-fix: false # 修复 1.13+ 客户端红石粉颜色随机
team-colour-fix: true # 1.13+ 客户端用前缀做队伍颜色
disable-1_13-auto-complete: false # 禁用 1.13 新版命令补全
1_13-tab-complete-delay: 0 # Tab 补全请求延迟（tick），0 不延迟
fix-low-snow-collision: false # 给 1.13+ 客户端把一层雪发成两层以恢复碰撞
fix-infested-block-breaking: true # 被虫蚀方块重映射为普通石头
truncate-1_14-books: false # 把成书截断到 50 页
change-1_9-hitbox: false # 1.9-1.13 客户端在 1.8 服务器上的碰撞箱修正
change-1_14-hitbox: false # 1.14+ 玩家在 1.8-1.13 服务器上的碰撞箱修正
fix-non-full-blocklight: true # 修复 1.14+ 客户端非完整方块光照为 0
fix-1_14-health-nan: true # 修复生命值为 NaN 时不显示行走动画
use-1_15-instant-respawn: false # 1.15+ 客户端立即重生、不显示死亡界面
serverside-blockconnections: true # 服务端方块连接（1.13+ 客户端）
blockconnection-method: packet # 方块连接方式：packet 或 world
vine-climb-fix: false # 未连接方块的藤蔓映射为空气
ignore-long-1_16-channel-names: true # 忽略 1.16+ 客户端超过 32 字符的插件通道名
forced-use-1_17-resource-pack: false # 强制 1.17+ 客户端接受服务器资源包
resource-pack-1_17-prompt: '' # 1.17+ 客户端资源包提示文字，可改中文
cache-1_17-light: true # 缓存光照直到区块卸载
armor-toggle-fix: true # 1.19.4+ 玩家交换已占用盔甲槽时强制刷新背包
map-1_16-world-names: # 各维度的世界名
  overworld: "minecraft:overworld"
  nether: "minecraft:the_nether"
  end: "minecraft:the_end"
translate-ocelot-to-cat: false # 驯服的猫在 1.14+ 客户端上显示为豹猫还是猫
enforce-secure-chat: false # 1.19+ 客户端加入时上报的安全聊天状态
handle-invalid-item-count: false # 处理 1.20.3 服务器上数量非法的物品
backup-nested-items: false # 备份潜影盒/收纳袋内物品的原始数据
hide-scoreboard-numbers: false # 隐藏 1.20.3+ 客户端侧边栏计分板数字
fix-1_21-placement-rotation: true # 修复 1.21+ 客户端快速移动时放水/岩浆桶位置错误
cancel-swing-in-inventory: true # 取消打开背包时的挥手包（1.15.2 及以下服务器）
emulate-negative-jump-boost: true # 模拟负跳跃提升效果
ignore-1_20_5-1_21_4-click-items: true # 忽略 1.20.5-1.21.4 客户端点击背包时发的物品数据
emulate-26_3-biome-zoom: false # 给 26.4+ 客户端模拟 26.3 的平滑生物群系边界
# 1.9+ 客户端进 1.8 服务器专用
prevent-collision: true # 防止玩家碰撞
auto-team: true # 自动把玩家编入队伍以实现防碰撞
auto-team-name: viaversion # 自动队伍名
shield-blocking: true # 1.9+ 玩家可用盾牌格挡
no-delay-shield-blocking: false # 主手触发格挡（更快）
show-shield-when-sword-in-hand: false # 手持剑时立即显示盾牌
simulate-pt: true # 模拟玩家 tick（修复进食、喝水、下界传送门）
nms-player-ticking: true # 用 NMS 玩家模拟数据包
bossbar-patch: true # Boss 血条兼容
bossbar-anti-flicker: false # Boss 血条闪烁时设 true
use-new-effect-indicator: true # 右上角显示新版效果指示
use-new-deathmessages: true # 死亡界面显示新版死亡消息
item-cache: true # 缓存物品
replace-pistons: false # 替换伸出的活塞（仅区块加载时）
replacement-piston-id: 0 # 替换成的方块 id，默认空气
chunk-border-fix: false # 修复 1.9+ 客户端远处区块不渲染
left-handed-handling: true # 允许 1.9+ 左撇子主手
cancel-block-sounds: true # 取消 1.8 服务器发给 1.9+ 客户端的方块破坏/放置声音
use-1_8-hitbox-margin: true # 1.21.11+ 客户端攻击时用更大的实体碰撞箱
validate-1_8-entity-status-bits: true # 移除 1.8 服务器发的发光/鞘翅状态位
