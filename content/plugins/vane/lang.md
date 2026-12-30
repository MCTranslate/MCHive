# lang-zh-cn.yml（自带简体中文，每个模块一份，如 vane-core、vane-trifles）
# vane-core/lang-zh-cn.yml
Version: 5
ResourcePackLangCode: 'zh_cn'
CommandNotAPlayer: "§c错误:§6 该指令只能由玩家执行！"
CommandPermissionDenied: "§c错误:§6 沒有权限！"
InvalidTimeFormat: "§c错误:§6 时间格式无效：%1$s"
BreakLootBlockPrevented: "§6此方块具有战利品表，并会在一段时间后自动补充如果确定要摧毁此方块，请等待5秒后再次破坏"
CommandCustomitem:
  Usage: "%1$s §a给予 §7<§b物品§7>"
  Description: "给予玩家特定的自定义物品"
  Help: "§a给予 §7<§b物品§7>:§r 给予玩家特定的自定义物品"
CommandEnchant:
  LevelTooLow: "§c错误:§6 等级 %1$s§6 过低，必须至少为 %2$s"
  LevelTooHigh: "§c错误:§6 等级 %1$s§6 过高，必须最多为 %2$s"
  InvalidEnchantment: "§c错误: %1$s§6 不能應用於 %2$s"
  Usage: "%1$s §b附魔 §7[§b等级§7]"
  Description: "将手中物品附魔"
  Help: "将手中物品附魔"
CommandVane:
  ReloadSuccess: "%1$s§7: §a重新载入成功"
  ReloadFail: "%1$s§7: §c重新载入失败"
  ResourcePackGenerateSuccess: "§a资源包生成成功：%1$s"
  ResourcePackGenerateFail: "§c生成资源包时发生错误"
  Usage: "%1$s §7<§areload§7|§agenerate_resource_pack§7>"
  Description: "管理vane插件"
ResourcePack:
  PackRequired: "§e此必需的自定义资源包用于本地化和自定义项目纹理。"
  PackSuggested: "§e此可选自定义资源包用于本地化和自定义项目纹理。"
Menus:
  HeadSelector:
    Title: "%1$s §8§l头颅"
    FilterTitle: "§8§l头颅仓库筛选器"
  ItemSelector:
    Accept:
      Name: "§a§l接受"
    Cancel:
      Name: "§c§l取消"
    Selected:
      Name: "§d§l已选物品"
  GenericSelector:
    Filter:
      Name: "§d§l筛选"
      Lore:
        - "§b左键点击可打开筛选菜单"
        - "§b右键点击可重置筛选器"
    Cancel:
      Name: "§c§l取消"
      Lore: [ "§6取消选择" ]
# vane-trifles/lang-zh-cn.yml
CommandHeads:
  Description: "从头颅仓库中取得头颅。"
  Help: "打开头颅仓库。"
CommandFinditem:
  Description: "在附近的容器和实体中搜寻指定的物品。"
CommandSetspawn:
  Description: "将全局重生点设定为您当前位置。"
Storage:
  OpenStackedItem: "你需要将这些物品拆开才能打开它们。"
  ItemPouch:
    Name: "小袋子"
  ItemBackpack:
    Name: "背包"
XpBottles:
  ItemSmallXpBottle:
    Name: "小型经验之瓶"
  ItemMediumXpBottle:
    Name: "中型经验之瓶"
  ItemLargeXpBottle:
    Name: "大型经验之瓶"
ItemNorthCompass:
  Name: "指北针"
ItemReinforcedElytra:
  Name: "下界合金鞘翅"
ItemFile:
  Name: "锉刀"
ItemSlimeBucket:
  Name: "史莱姆桶"
ItemTrowel:
  Name: "抹刀"
  Lore:
    - "§7右键点击你的物品栏以更改建筑材料。"
    - "§7目前建筑材料：%1$s"
Scrolls:
  ItemHomeScroll:
    Name: "传送卷轴（家）"
  ItemSpawnScroll:
    Name: "传送卷轴（出生点）"
  ItemDeathScroll:
    Name: "传送卷轴（死亡点）"
    TeleportNoRecentDeath: "§c你最近没有死亡，或已经使用过死亡卷轴！"
