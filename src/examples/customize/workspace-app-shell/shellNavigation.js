import { createTranslator } from '../shared/customizeLocale.js'

// === เมนูของแต่ละบทบาท (ข้อความอยู่ใน shared/locales/*.json → WorkspaceAppShell) ===
// id ใช้จับคู่กับ route ของเว็บผ่าน event @navigate และ prop :active-nav
const NAV_ITEMS = {
  manager: [
    { id: 'schedule', icon: 'bi-house', labelKey: 'navSchedule', breadcrumbKey: 'crumbSchedule' },
    { id: 'manage', icon: 'bi-grid', labelKey: 'navManage', breadcrumbKey: 'crumbManage' },
    { id: 'reports', icon: 'bi-speedometer2', labelKey: 'navReports', breadcrumbKey: 'crumbReports' },
    { id: 'feedback', icon: 'bi-star', labelKey: 'navFeedback', breadcrumbKey: 'crumbFeedback' },
    { id: 'settings', icon: 'bi-gear-fill', labelKey: 'navSettings', breadcrumbKey: 'crumbSettings' },
  ],
  customer: [
    { id: 'schedule', icon: 'bi-house', labelKey: 'navSchedule', breadcrumbKey: 'crumbSchedule' },
    { id: 'bookings', icon: 'bi-calendar2-check', labelKey: 'navBookings', breadcrumbKey: 'crumbBookings' },
    { id: 'evaluate', icon: 'bi-star-fill', labelKey: 'navEvaluate', breadcrumbKey: 'crumbEvaluate' },
  ],
}

const SHORTCUTS = [
  { key: '?', labelKey: 'shortcutHelp' },
  { key: 'T', labelKey: 'shortcutToday' },
  { key: 'N', labelKey: 'shortcutNew' },
  { key: 'Esc', labelKey: 'shortcutClose' },
]

const t = createTranslator('WorkspaceAppShell')

/**
 * เมนูของบทบาทพร้อมข้อความตามภาษาปัจจุบัน
 * @param {'manager' | 'customer'} role
 * @param {{ visible?: string[] | null, badges?: Record<string, number> }} [options]
 */
export function getNavItems(role = 'manager', { visible = null, badges = {} } = {}) {
  return (NAV_ITEMS[role] ?? NAV_ITEMS.customer)
    .filter(item => !Array.isArray(visible) || visible.includes(item.id))
    .map(item => ({
      id: item.id,
      icon: item.icon,
      label: t(item.labelKey),
      breadcrumb: t(item.breadcrumbKey),
      badgeCount: badges?.[item.id] || 0,
    }))
}

export function getShortcuts() {
  return SHORTCUTS.map(item => ({ key: item.key, label: t(item.labelKey) }))
}
