// Semantic icon mapping: content data may carry legacy emoji in frontmatter,
// but the UI always renders these unified SVG icons instead.
export const categoryIcons = {
  '基础工具': 'wrench',
  '玩家管理': 'users',
  '权限管理': 'shield',
  '经济交易': 'coins',
  '聊天美化': 'message',
  '菜单界面': 'grid',
  '世界管理': 'globe',
  '领地保护': 'castle',
  '建筑工具': 'hammer',
  '功能插件': 'sparkles',
  '任务系统': 'flag',
  '社区互动': 'users',
  '地图工具': 'map',
  '跨版本': 'layers',
  '开发前置': 'code',
  '运维工具': 'server',
  '安全管理': 'lock',
  '性能优化': 'gauge',
  '美化': 'palette'
}

export const guideIcons = {
  'account-security': 'lock',
  'chat-system': 'message',
  'choose-core': 'target',
  'database-setup': 'database',
  'economy-setup': 'coins',
  faq: 'life-ring',
  'geyser-bedrock': 'phone',
  intro: 'book-open',
  'java-runtime-choice': 'coffee',
  'lag-diagnosis': 'search',
  'map-render': 'map',
  'multi-world-setup': 'globe',
  'performance-tuning': 'rocket',
  'permissions-design': 'sliders',
  'plugin-combos': 'puzzle',
  'plugin-localization': 'languages',
  'port-forwarding': 'plug',
  'quick-start': 'zap',
  'region-protection': 'castle',
  'security-hardening': 'shield',
  'server-maintenance': 'wrench',
  'server-migration': 'truck',
  'startup-script': 'terminal',
  'tab-scoreboard': 'chart',
  'velocity-network': 'network',
  'version-compat': 'compass',
  'hosting-choice': 'server',
  'domain-and-srv': 'globe',
  'first-week-checklist': 'calendar',
  'crash-report-reading': 'alert',
  'backup-and-rollback': 'refresh',
  'datapack-resourcepack': 'package',
  'server-properties-guide': 'settings',
  'spigot-bukkit-config': 'sliders',
  'luckperms-config-practice': 'shield',
  'essentials-config-practice': 'wrench',
  'worldgen-and-seed': 'map',
  'anti-xray-and-ore': 'search'
}

export function categoryIcon(category) {
  return categoryIcons[category] || 'puzzle'
}

export function guideIcon(id) {
  return guideIcons[id] || 'book'
}

// Deterministic warm palette for plugin tiles, keyed by category so the
// same category always reads as the same color family across pages.
const tileHues = [38, 24, 96, 160, 200, 262, 330, 12, 52, 128, 186, 222, 286, 348, 70, 110, 176, 240, 300]
const categoryOrder = Object.keys(categoryIcons)

export function tileStyle(category, seed = '') {
  const idx = Math.max(0, categoryOrder.indexOf(category))
  let hash = 0
  for (const ch of String(seed)) hash = (hash * 31 + ch.codePointAt(0)) % 997
  const hue = (tileHues[idx % tileHues.length] + (hash % 17) - 8 + 360) % 360
  return {
    '--tile-hue': hue,
    background: `linear-gradient(145deg, hsl(${hue} 55% 90%), hsl(${(hue + 36) % 360} 48% 82%))`,
    color: `hsl(${hue} 38% 38%)`
  }
}

// Pricing disclosure: every plugin carries pricing: free | paid | freemium.
// Paid/freemium must be visible wherever the plugin is recommended.
export const pricingLabels = {
  paid: '付费插件',
  freemium: '含付费版',
  free: '免费',
  unknown: '价格未核实'
}
export function pricingLabel(pricing) {
  return pricingLabels[pricing] || ''
}
