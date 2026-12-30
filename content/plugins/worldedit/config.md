# plugins/WorldEdit/config.yml（缩进用 4 个空格，不要用 Tab）
limits: # 操作上限
    max-blocks-changed: # 单次操作最多变更方块数，-1 不限制
        default: -1
        maximum: -1
    vertical-height: # 垂直方向操作最大高度
        default: 256
    max-polygonal-points: # 多边形选区（//sel poly）最多顶点数
        default: -1
        maximum: 20
    max-radius: -1 # 半径类命令最大半径，-1 不限制
    max-super-pickaxe-size: 5 # 超级镐范围模式最大尺寸
    max-brush-radius: 5 # 笔刷最大半径
    butcher-radius: # //butcher 清理生物半径，-1 不限制
        default: -1
        maximum: -1
    disallowed-blocks: # 禁止用于填充/替换的方块，改成 [] 全部放开
    - "minecraft:oak_sapling"
    - "minecraft:jungle_sapling"
    - "minecraft:dark_oak_sapling"
    - "minecraft:spruce_sapling"
    - "minecraft:birch_sapling"
    - "minecraft:acacia_sapling"
    - "minecraft:black_bed"
    - "minecraft:blue_bed"
    - "minecraft:brown_bed"
    - "minecraft:cyan_bed"
    - "minecraft:gray_bed"
    - "minecraft:green_bed"
    - "minecraft:light_blue_bed"
    - "minecraft:light_gray_bed"
    - "minecraft:lime_bed"
    - "minecraft:magenta_bed"
    - "minecraft:orange_bed"
    - "minecraft:pink_bed"
    - "minecraft:purple_bed"
    - "minecraft:red_bed"
    - "minecraft:white_bed"
    - "minecraft:yellow_bed"
    - "minecraft:powered_rail"
    - "minecraft:detector_rail"
    - "minecraft:short_grass"
    - "minecraft:dead_bush"
    - "minecraft:moving_piston"
    - "minecraft:piston_head"
    - "minecraft:sunflower"
    - "minecraft:rose_bush"
    - "minecraft:dandelion"
    - "minecraft:poppy"
    - "minecraft:brown_mushroom"
    - "minecraft:red_mushroom"
    - "minecraft:tnt"
    - "minecraft:torch"
    - "minecraft:fire"
    - "minecraft:redstone_wire"
    - "minecraft:wheat"
    - "minecraft:potatoes"
    - "minecraft:carrots"
    - "minecraft:melon_stem"
    - "minecraft:pumpkin_stem"
    - "minecraft:beetroots"
    - "minecraft:rail"
    - "minecraft:lever"
    - "minecraft:redstone_torch"
    - "minecraft:redstone_wall_torch"
    - "minecraft:repeater"
    - "minecraft:comparator"
    - "minecraft:stone_button"
    - "minecraft:birch_button"
    - "minecraft:acacia_button"
    - "minecraft:dark_oak_button"
    - "minecraft:jungle_button"
    - "minecraft:oak_button"
    - "minecraft:spruce_button"
    - "minecraft:cactus"
    - "minecraft:sugar_cane"
    - "minecraft:bedrock"

use-inventory: # 背包模式：只能用背包里真实有的方块填充
    enable: false # 是否开启背包模式
    allow-override: true # 是否允许用权限绕过
    creative-mode-overrides: false # 创造模式是否无视背包限制

logging: # 命令日志
    log-commands: false # 是否记录命令使用
    file: worldedit.log # 日志文件名
    format: "[%1$tY-%1$tm-%1$td %1$tH:%1$tM:%1$tS %4$s]: %5$s%6$s%n" # 日志格式（java.util.Formatter 格式串）

super-pickaxe: # 超级镐
    drop-items: true # 单格超级镐破坏方块是否掉落物品
    many-drop-items: false # 范围超级镐是否掉落物品

snapshots: # 快照（//restore 用）
    directory: # 快照目录，留空关闭快照

navigation-wand: # 导航魔杖
    item: minecraft:compass # 导航魔杖物品
    max-distance: 100 # 导航传送最大距离

scripting: # CraftScript 脚本
    timeout: 3000 # 脚本超时（毫秒）
    dir: craftscripts # 脚本目录

saving: # 建筑文件
    dir: schematics # //schem 保存目录

files: # 文件
    allow-symbolic-links: false # 是否允许符号链接

history: # 历史记录（//undo 用）
    size: 15 # 每人保留多少步撤销记录
    expiration: 10 # 记录保留分钟数

calculation: # 表达式计算
    timeout: 100 # 计算超时（毫秒）

debugging: # 调试
    trace-unflushed-sessions: false # 未正常结束的操作是否打印调试信息

wand-item: minecraft:wooden_axe # 选区魔杖物品
shell-save-type: # //schematic 保存类型，留空默认
no-op-permissions: false # 未声明权限的玩家是否默认有全部权限
debug: false # 调试模式
show-help-on-first-use: true # 首次使用是否发送帮助信息
server-side-cui: true # 服务端选区可视化
command-block-support: false # 是否允许命令方块执行 WorldEdit 命令
