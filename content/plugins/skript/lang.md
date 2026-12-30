# plugins/Skript/lang/simplifiedchinese.lang（官方简体中文，节选；config.sk 里 language: simplifiedchinese）
version: @version@

# What null (nothing) should show up as in a string/text
none: <none>

# -- Skript --
skript:
	copyright: ~ created by & © Peter Güttinger aka Njol ~
	prefix: <gray>[<gold>Skript<gray>] <reset>
	quotes error: 无效的引号使用（"）。如果你想在"引号文本"中使用引号，双写它们（""）。
	brackets error: 括号的数量或位置无效。请确保每一个左括号都有一个相应的右括号。
	invalid reload: Skript只能通过Bukkit的“/reload”或Skript的“/skript reload”命令来重新加载。
	no scripts: 没有发现任何脚本，也许你应该写一些 ;)
	no errors: 所有脚本都已加载，没有错误。
	scripts loaded: 已加载%s个脚本，总共包含%s个结构。 (耗时%s）
	finished loading: 已完成加载。

# -- Skript command --
skript command:
	usage: 用法：
	help:
		description: Skript的主命令
		help: 显示此帮助信息。使用“/skript reload/enable/disable/update”来获取更多信息。
		reload:
			description: 重新加载某个特定的脚本、所有的脚本、配置或所有的内容。
			all: 重新加载配置、所有alias和所有脚本
			config: 重新加载主配置
			aliases: 重新加载alias配置（aliases-english.zip或插件jar）
			scripts: 重新加载所有脚本
			<script>: 重新加载某个特定的脚本或某个文件夹的脚本
		enable:
			description: 启用所有脚本或某个特定的脚本
			all: 启用所有脚本
			<script>: 启用某个特定的脚本或某个文件夹的脚本
		disable:
			description: 禁用所有脚本或某个特定的脚本
			all: 禁用所有脚本
			<script>: 禁用某个特定的脚本或某个文件夹的脚本
		update:
			description: 检查更新，阅读更新日志，或下载最新版本的Skript
			check: 检查新版本
			changes: 列出自当前版本以来的所有变化
		info: 打印一个带有Skript的别名和文档链接的信息
		gen-docs: 使用插件文件夹中的docs/templates生成文档
		test: 用于运行内部的Skript测试

	invalid script: 无法在scripts文件夹中找到脚本<grey>“<gold>%s<grey>”<red>！
	invalid folder: 无法在scripts文件夹中找到文件夹<grey>“<gold>%s<grey>”<red>！
	reload:
		warning line info: <gold><bold>第%s行：<gray>（%s）<reset>\n
		error line info: <light red><bold>第%s行：<gray>（%s）<reset>\n
		reloading: 正在重新加载<gold>%s<reset>…
		reloaded: <lime>已成功重新加载<gold>%s<lime>。<gray>（<gold>%2$sms<gray>）
		error: <light red>在重新加载<gold>%1$s<light red>时遇到了<gold>%2$s<light red>个错误！<gray>（<gold>%3$sms<gray>）
		script disabled: <gold>%s<reset>已禁用。使用<gray>/<gold>skript <cyan>enable <red>%s<reset>来启用它。
