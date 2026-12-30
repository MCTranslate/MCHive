# plugins/CoreProtect/config.yml
donation-key: ''              # 捐赠密钥，没有就留空，不影响使用

use-mysql: false              # false 用内嵌 SQLite，true 用 MySQL
table-prefix: co_             # 表名前缀，多服共用一个库时各服要不同
mysql-host: 127.0.0.1         # 数据库地址
mysql-port: 3306              # 数据库端口
mysql-database: database      # 数据库名
mysql-username: root          # 数据库用户
mysql-password: ''            # 数据库密码

language: en                  # 改 zh-CN 启用简体中文
auto-purge: false             # 自动清理过期记录，如 30d / 12w / 6mo；false 关闭
check-updates: true           # 启动时检查更新
error-reporting: true         # 出错时自动上报错误给作者
api-enabled: true             # 是否允许其他插件调用 CoreProtect API

verbose: true                 # 回滚/恢复时显示详细信息
default-radius: 10            # 没写 r: 时默认套用的半径，0 表示不套用
max-radius: 100               # 单条命令的最大半径，0 表示不限制
rollback-items: true          # 回滚时是否还原容器里的物品
rollback-entities: true       # 回滚时是否还原被杀死的实体

# 记录范围，true = 记录
skip-generic-data: true       # 跳过通用数据（如僵尸白天烧死）不记录
block-place: true             # 玩家放置方块
block-break: true             # 玩家破坏方块
natural-break: true           # 附着物掉落（如挖掉泥土后火把掉落），关了床/门回滚不准
block-movement: true          # 方块位移（沙子、沙砾下落）
pistons: true                 # 活塞推动的方块
block-burn: true              # 方块被火烧毁
block-ignite: true            # 方块被自然点燃
fire-extinguish: false        # 火焰自然熄灭，默认关
explosions: true              # 爆炸（TNT、苦力怕）
entity-change: true           # 实体改变方块（如末影人搬方块）
entity-kills: true            # 实体被杀死
sign-text: true               # 木牌文字，关了回滚出的牌子是空白的
buckets: true                 # 用桶放/收水与岩浆
leaf-decay: true              # 树叶自然凋零
tree-growth: true             # 树木生长
mushroom-growth: true         # 蘑菇生长
vine-growth: true             # 藤蔓生长
sculk-spread: true            # 幽匿催发体扩散
portals: true                 # 传送门自然生成
water-flow: true              # 水流
lava-flow: true               # 岩浆流
liquid-tracking: true         # 把液体和放置它的玩家关联起来
item-transactions: true       # 容器物品取放
item-drops: true              # 玩家丢弃物品
item-pickups: true            # 玩家拾取物品
hopper-transactions: true     # 漏斗传输
player-interactions: true     # 玩家交互（开门、按按钮），只能查不能回滚
player-messages: true         # 玩家聊天
player-commands: true         # 玩家执行的命令
player-sessions: true         # 玩家登录/登出
username-changes: true        # 玩家改名
worldedit: true               # WorldEdit 造成的改动
