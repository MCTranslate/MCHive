# plugins/ProtocolLib/config.yml
global:
  auto updater:          # 自动更新
    notify: true         # 有新版本时提醒
    download: false      # 自动下载新版本
    delay: 43200         # 检查间隔（秒，43200 = 12 小时）
  metrics: true          # bStats 匿名统计
  chat warnings: true    # 给有 protocol.info 权限的玩家发聊天警告
  ignore version check:  # 填 MC 版本号可跳过该版本的兼容检查（先备份世界）
  debug: false           # 启用 /filter 命令
  detailed error: false  # 每个警告都打印完整堆栈
  script engine: JavaScript  # /filter 用的脚本引擎
  suppressed reports:    # 屏蔽的错误报告类型
