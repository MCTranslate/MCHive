# plugins/WorldGuard/config.yml（每个世界可在 worlds/<世界名>/config.yml 单独覆盖）
regions: # 区域
  enable: true # 是否启用区域保护
  max-region-count-per-player: # 每人可拥有的区域数，键名是权限组名，取最大值
    default: 7
    # vip: 15
    # staff: 50
  max-claim-volume: 30000 # /rg claim 单个区域体积上限（方块数）
  claim-only-inside-existing-regions: false # 认领的区域是否必须与自己已有区域重叠
  wand: minecraft:leather # 区域查询魔杖物品（/wg wand）
  nether-portal-protection: true # 保护下界传送门不被破坏/改变
  invincibility-removes-mobs: false # 无敌区域内玩家进入后怪物消失
  protect-against-liquid-flow: false # 阻止液体流入/流出区域
  location-flags-only-inside-regions: false # spawn 等位置类 flag 只在区域内生效
  fake-player-build-override: true # 假玩家可绕过建造限制
build-permission-nodes: # 按权限节点限制建造
  enable: false # 是否开启
  deny-message: "&eSorry, but you are not permitted to do that here." # 无权限时的提示，可改中文
ignition: # 点火/爆炸物，true 为禁止
  block-tnt: false # 禁止点燃 TNT
  block-tnt-block-damage: false # TNT 爆炸不破坏地形
  block-lighter: false # 禁止使用打火石
mobs: # 生物破坏，true 为禁止
  block-creeper-explosions: false # 禁止苦力怕爆炸
  block-creeper-block-damage: false # 苦力怕爆炸不破坏地形
  block-wither-explosions: false # 禁止凋灵爆炸
  block-wither-block-damage: false # 凋灵爆炸不破坏地形
  block-fireball-block-damage: false # 火球不破坏地形
  block-enderdragon-block-damage: false # 末影龙不破坏地形
  disable-enderman-griefing: false # 末影人不搬方块
fire: # 火焰蔓延，true 为禁止
  disable-all-fire-spread: false # 彻底禁止火焰蔓延
  disable-lava-fire-spread: false # 禁止岩浆点燃周围方块
protection: # 其他防护
  item-durability: true # 区域保护生效期间工具不掉耐久
  remove-infinite-stacks: false # 清理旧版无限堆叠物品
  disable-xp-orb-drops: false # 禁止掉落经验球
