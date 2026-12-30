# plugins/BlueMap/ 下的 .conf 文件（HOCON 格式，节选）

# ===== core.conf =====
accept-download: false        # 首次启动改 true，同意下载 Mojang 客户端资源，否则不渲染
data: "bluemap"               # 运行时数据目录
render-thread-count: 1        # 渲染线程数；负数 = CPU 核数减该值，如 -2 在 6 核上用 4 条
#render-thread-priority: 1    # 渲染线程优先级 1-10，默认不写
update-cooldown: 60           # 区域文件更新冷却（秒）
full-update-interval: 1440    # 全量检查间隔（分钟），0 关闭
region-file-check-interval: 5 # 检查区域文件变化的间隔（分钟），0 关闭
scan-for-mod-resources: true  # 是否扫描模组资源和数据包
metrics: true                 # 是否发送匿名统计

# ===== webserver.conf =====
enabled: true                 # 是否启用内置 Web 服务器
webroot: "bluemap/web"        # 网页文件目录，和 webapp.conf 里保持一致
port: 8100                    # 网页地图端口
sse-enabled: true             # 是否用 SSE 推送瓦片和标记更新

# ===== plugin.conf =====
live-player-markers: true     # 地图上是否显示在线玩家标记
hidden-game-modes: [          # 这些游戏模式的玩家不在地图上显示
  "spectator"
]
hide-vanished: true           # 隐身（vanish）玩家是否隐藏
hide-invisible: true          # 隐形药水效果玩家是否隐藏
hide-sneaking: false          # 潜行玩家是否隐藏
hide-below-sky-light: 0       # 天空光照低于此值时隐藏玩家，0 不隐藏
hide-below-block-light: 0     # 方块光照低于此值时隐藏玩家，0 不隐藏
hide-different-world: false   # 是否隐藏其他世界的玩家
skin-download: true           # 是否下载玩家皮肤用于标记
player-render-limit: -1       # 在线人数达到此值时暂停渲染，-1 不暂停

# ===== storages/file.conf =====
storage-type: file            # 存储类型，不要改
root: "bluemap/web/maps"      # 渲染结果存放目录
compression: gzip             # 压缩格式：gzip / zstd / deflate / none
