# 无语言文件；下面是区域 flag 的默认文本，用 /rg flag <区域> <flag> <文本> 设置，可直接写中文
deny-message: "Hey! Sorry, but you can't %what% here." # 在区域里做被禁止的事时的提示，%what% 是动作名
entry-deny-message: "Hey! You are not permitted to enter this area." # 禁止进入区域时的提示
exit-deny-message: "Hey! You are not permitted to leave this area." # 禁止离开区域时的提示
teleport-message: "Teleported you to the region '%id%'." # 传送到区域时的提示，%id% 是区域名
greeting: "" # 进入区域提示，无默认值，自己写
farewell: "" # 离开区域提示，无默认值，自己写
greeting-title: "" # 进入区域标题，无默认值，自己写
farewell-title: "" # 离开区域标题，无默认值，自己写
# plugins/WorldGuard/config.yml 里可改中文的一条
build-permission-nodes:
  deny-message: "&eSorry, but you are not permitted to do that here." # 按权限节点限制建造时的无权限提示
