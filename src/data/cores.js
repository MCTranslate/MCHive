// 服务器核心数据：插件端 / 混合与模组端 / 代理·基岩·独立实现
// 数据于 2026-12-12 逐个核对 GitHub 仓库（stars、最近提交、归档状态）。
import pluginCores from './cores-plugin.json'
import hybridCores from './cores-hybrid.json'
import otherCores from './cores-other.json'

export const coresCheckedAt = '2026-12-12'

export const cores = [...pluginCores, ...hybridCores, ...otherCores]

export const coreById = Object.fromEntries(cores.map(core => [core.id, core]))
