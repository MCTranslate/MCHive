// 服务器核心数据：插件端 / 混合与模组端 / 代理·基岩·独立实现
// 数据于 2026-12-12 逐个核对 GitHub 仓库（stars、最近提交、归档状态）。
// Refactor note: data facts are unchanged from the Vue version.
import pluginCores from '../data/cores-plugin.json'
import hybridCores from '../data/cores-hybrid.json'
import otherCores from '../data/cores-other.json'

export interface Core {
  id: string
  name: string
  type: string
  status: string
  upstream?: string
  mc?: string
  suitable?: string
  caution?: string
  tags?: string[]
  stars?: number | null
  lastPush?: string
  repo?: string
  url?: string
}

export const coresCheckedAt = '2026-12-12'
export const cores = [...pluginCores, ...hybridCores, ...otherCores] as Core[]
export const coreById: Record<string, Core> = Object.fromEntries(cores.map((c) => [c.id, c]))
