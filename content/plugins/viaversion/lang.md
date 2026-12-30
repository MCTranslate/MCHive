# plugins/ViaVersion/config.yml（无语言文件，玩家可见文本只有下面几条，可直接改中文）
block-disconnect-msg: "You are using an unsupported Minecraft version!" # 版本被 block-versions/block-protocols 拦截时的踢出消息
reload-disconnect-msg: "Server reload, please rejoin!" # 用 ProtocolLib 时重载踢出玩家的消息
packet-limiter:
  max-per-second-kick-message: "You are sending too many packets!" # 发包太快被踢
  sustained-kick-message: "You are sending too many packets, :(" # 持续发包太快被踢
packet-size-limiter:
  max-per-second-kick-message: "You are sending too large packets!" # 发的包太大被踢
  sustained-kick-message: "You are sending too large packets, :(" # 持续发大包被踢
