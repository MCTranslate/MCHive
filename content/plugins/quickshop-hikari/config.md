# plugins/QuickShop-Hikari/config.yml（节选）
config-version: 1050            # 配置版本，不要改
game-language: default          # default = 跟随玩家客户端语言；强制简体填 zh-CN
enabled-languages:
  - '*'                         # 启用全部语言（'*' = 全部）
lang-processor:
  replace-filler-post-process: false  # 填充符后处理（测试功能）
  papi-post-process: true       # 翻译文本里可用 PlaceholderAPI 变量
  fix-item-always-italic: true  # 修复物品名始终斜体
mojangapi-mirror: 0             # Mojang 翻译资源下载源：0 = 官方，1 = BMCLAPI 镜像
crowdin-host: "https://crowdinota.hikari.r2.quickshop-powered.top"  # Crowdin OTA 地址
use-crowdin-ota: true           # 自动从 Crowdin 更新语言文件
dev-mode: false                 # 开发者模式

shop-tax:                       # 交易税
  type: basic                   # basic = 固定税率，progressive = 按余额分段
  account: tax                  # 税款存入的账户名；留空只扣不存
  show: false                   # 交易消息里显示税额
  disable-for-unlimited-shop: false  # 无限商店免税
  apply-to: player              # 向谁收税：player / shop / payee / both
  basic:
    rate: 0.05                  # 固定税率（0.05 = 5%）

economy-type: 0                 # 经济插件：0 = Vault
use-decimal-format: false       # 金额用小数格式显示
decimal-format: "#,###.##"      # 小数格式模板
auto-report-errors: true        # 自动上报错误

database:                       # 数据库（默认本地 H2 文件）
  mysql: false                  # true = 改用 MySQL
  host: localhost               # MySQL 地址
  port: 3306                    # MySQL 端口
  database: quickshop           # 数据库名
  user: root                    # 用户名
  prefix: "qs_"                 # 表前缀（每台服必须不同）
  usessl: false                 # MySQL 用 SSL 连接

limits:                         # 每人商店数量上限
  use: false                    # 启用上限
  default: 10                   # 默认上限
  ranks:                        # 按权限节点给上限（quickshop.example 权限 = 20 个）
    quickshop.example: 20

shop-blocks:                    # 可作商店容器的方块
  - CHEST                       # 木箱
  - TRAPPED_CHEST               # 陷阱箱
  - BARREL                      # 木桶

shop:
  shoppable-check: true         # 检查商店容器是否仍有效
  update-sign-on-load: false    # 加载时更新招牌文字
  skip-command-confirmation: false  # 跳过删除商店等操作的确认
  cost: 0                       # 创建商店费用（0 = 免费）
  refund: false                 # 商店被删时退还创建费用
  disable-creative-mode-trading: false  # 禁止创造模式交易

protect:                        # 商店保护
  explode: true                 # 防爆炸破坏
  hopper: true                  # 防漏斗抽取
  hopper-owner-exclude: false   # 店主自己的漏斗也受限
