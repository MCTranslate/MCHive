// Unified 24x24 stroke icon set and semantic mappings carried over from the Vue UI.
export const iconPaths: Record<string, string> = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20.7 15.4A8.9 8.9 0 0 1 8.6 3.3a9 9 0 1 0 12.1 12.1Z"/>',
  monitor: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  'arrow-right': '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  'arrow-left': '<path d="M20 12H4m6 6-6-6 6-6"/>',
  'arrow-up': '<path d="M12 20V4m-6 6 6-6 6 6"/>',
  'arrow-down': '<path d="M12 4v16m6-6-6 6-6-6"/>',
  'arrow-up-right': '<path d="M6 18 18 6M8 6h10v10"/>',
  'chevron-down': '<path d="m5 9 7 7 7-7"/>',
  'chevron-right': '<path d="m9 5 7 7-7 7"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14Z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
  'book-open': '<path d="M12 6c-2-1.5-4.5-2-8-2v14c3.5 0 6 .5 8 2 2-1.5 4.5-2 8-2V4c-3.5 0-6 .5-8 2Z"/><path d="M12 6v14"/>',
  puzzle: '<path d="M10 3.5a2 2 0 1 1 4 0c.6.2 1 .7 1 1.3V8h3.2c.6 0 1.1.4 1.3 1a2 2 0 1 1 0 4c-.2.6-.7 1-1.3 1H15v3.2c0 .6-.4 1.1-1 1.3a2 2 0 1 1-4 0c-.6-.2-1-.7-1-1.3V14H5.8c-.6 0-1.1-.4-1.3-1a2 2 0 1 1 0-4c.2-.6.7-1 1.3-1H9V4.8c0-.6.4-1.1 1-1.3Z"/>',
  wrench: '<path d="M14.7 6.3a4.5 4.5 0 0 0-6 6L3 18l3 3 5.7-5.7a4.5 4.5 0 0 0 6-6L14 13l-3-3 3.7-3.7Z"/>',
  shield: '<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3Z"/><path d="m9 12 2 2 4-4"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
  zap: '<path d="M13 2 4.5 13.5H11L9.5 22 19 10h-6.5L13 2Z"/>',
  database: '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  coins: '<circle cx="9" cy="9" r="6"/><path d="M14.5 5.2A6 6 0 1 1 9 15M9 6.5v5M7.2 8h3.6M7.2 10h3.6"/>',
  message: '<path d="M21 12a8 8 0 0 1-8 8H4l2-3.2A8 8 0 1 1 21 12Z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/>',
  map: '<path d="m9 4-5 2v14l5-2 6 2 5-2V4l-5 2-6-2ZM9 4v14M15 6v14"/>',
  rocket: '<path d="M12 15c5-3.5 7-8.5 7-12-3.5 0-8.5 2-12 7l-3 7 7-3Z"/><circle cx="14.5" cy="9.5" r="1.8"/><path d="M5 15c-1.5.5-2.5 2-3 5 3-.5 4.5-1.5 5-3"/>',
  plug: '<path d="M9 2v6M15 2v6M6 8h12v3a6 6 0 0 1-12 0V8ZM12 17v5"/>',
  coffee: '<path d="M4 9h13v6a5 5 0 0 1-5 5h-3a5 5 0 0 1-5-5V9Z"/><path d="M17 10h1.5a3 3 0 0 1 0 6H17M7 2.5c0 1.5-1 2-1 3.5M11 2.5c0 1.5-1 2-1 3.5"/>',
  phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18.5h2"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4M12 15.5v2"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
  link: '<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>',
  server: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3M12.5 15H17"/>',
  download: '<path d="M12 3v12m0 0 5-5m-5 5-5-5M4 21h16"/>',
  upload: '<path d="M12 15V3m0 0 5 5m-5-5L7 8M4 21h16"/>',
  file: '<path d="M6 2h8l5 5v15H6V2Z"/><path d="M14 2v5h5M9 13h6M9 17h6"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/>',
  package: '<path d="m12 2.5 8.5 4.7v9.6L12 21.5l-8.5-4.7V7.2L12 2.5Z"/><path d="M3.5 7.2 12 12l8.5-4.8M12 12v9.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  alert: '<path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 10v4.5M12 17.5h.01"/>',
  settings: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5 5l2.1 2.1M16.9 16.9 19 19M19 5l-2.1 2.1M7.1 16.9 5 19"/>',
  check: '<path d="m4 12.5 5 5L20 6.5"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  grid: '<rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5"/>',
  list: '<path d="M8.5 6h12M8.5 12h12M8.5 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
  sparkles: '<path d="M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z"/><path d="M19 15.5l.8 2.2 2.2.8-2.2.8L19 21.5l-.8-2.2-2.2-.8 2.2-.8L19 15.5Z"/>',
  home: '<path d="m3.5 10.5 8.5-7 8.5 7V21h-6v-6h-5v6h-6V10.5Z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 5.2a3.5 3.5 0 0 1 0 6M17.8 14.2A6.5 6.5 0 0 1 21.5 20"/>',
  box: '<path d="M21 8.5v7L12 20.5 3 15.5v-7L12 3.5l9 5Z"/><path d="m3 8.5 9 5 9-5M12 13.5v7"/>',
  cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="10" y="10" width="4" height="4"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  network: '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M12 7.5 5.8 16.7M12 7.5l6.2 9.2M7.5 19h9"/>',
  languages: '<path d="M4 5h9M8.5 3v2c0 4-2.5 7.5-5.5 9.5M5.5 8.5c1.5 2.8 4 5 7 6.5M12.5 21l4.5-10 4.5 10M14.3 17h5.4"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
  refresh: '<path d="M20.5 12a8.5 8.5 0 1 1-2.5-6M20.5 3v5h-5"/>',
  play: '<path d="m7 4.5 13 7.5-13 7.5v-15Z"/>',
  code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8h.01"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.8-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.4l6.1-.8L12 3Z"/>',
  hexagon: '<path d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4L12 2.8Z"/>',
  hive: '<path d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4L12 2.8Z"/><path d="M4 12h16M8.5 7.2v9.6M15.5 7.2v9.6"/>',
  castle: '<path d="M5 21V8h3V4h3v4h2V4h3v4h3v13H5Z"/><path d="M10 21v-4a2 2 0 0 1 4 0v4"/>',
  'life-ring': '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m5.6 5.6 3 3M15.4 15.4l3 3M18.4 5.6l-3 3M8.6 15.4l-3 3"/>',
  truck: '<path d="M2.5 6h12v11h-12zM14.5 10h4l3 3.5V17h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>',
  gauge: '<path d="M4 15a8 8 0 1 1 16 0"/><path d="M12 15l4.5-5.5M2.5 19h19"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.9 1.8-1.8 0-.8-.6-1.3-.6-2.2 0-1 .8-1.8 1.9-1.8H17a4.5 4.5 0 0 0 4.5-4.5C21.5 6.4 17.2 3 12 3Z"/><circle cx="7.5" cy="10.5" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="16.5" cy="10.5" r="1"/>',
  hammer: '<path d="m13 5 6 6M10.5 3.5a4.5 4.5 0 0 1 6 6L13 6l-3.5-3.5 1-1ZM11 11l8.5 8.5a2 2 0 0 1-2.8 2.8L8.2 13.8"/>',
  flag: '<path d="M5 21V4c4-2 7 2 12 0v9c-5 2-8-2-12 0"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  github: '<path d="M9 19c-4.3 1.4-4.3-2.1-6-2.5M15 21v-3.9a3.4 3.4 0 0 0-.9-2.7c3-.3 6.1-1.5 6.1-6.7a5.2 5.2 0 0 0-1.4-3.6 4.8 4.8 0 0 0-.1-3.6S17.5.2 15 2.3a13.4 13.4 0 0 0-7 0C5.5.2 4.3.5 4.3.5a4.8 4.8 0 0 0-.1 3.6 5.2 5.2 0 0 0-1.4 3.6c0 5.2 3.1 6.4 6.1 6.7A3.4 3.4 0 0 0 8 17.1V21"/>'
}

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

export function categoryIcon(category: string | undefined) {
  return (category && categoryIcons[category as keyof typeof categoryIcons]) || 'puzzle'
}

export function guideIcon(id: string) {
  return guideIcons[id as keyof typeof guideIcons] || 'book'
}

// Icon tiles use one quiet ink-on-paper treatment (see styles/astro.css).

// Pricing disclosure: every plugin carries pricing: free | paid | freemium | unknown.
// Paid/freemium/unknown must be visible wherever the plugin is recommended.
export const pricingLabels = {
  paid: '付费插件',
  freemium: '含付费版',
  free: '免费',
  unknown: '价格未核实'
}
export function pricingLabel(pricing: string | undefined) {
  return (pricing && pricingLabels[pricing as keyof typeof pricingLabels]) || ''
}
