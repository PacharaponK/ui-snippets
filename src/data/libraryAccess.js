export const customizeCategoryId = 'customize'
export const appointmentCalendarId = 'appointment-calendar'
export const scheduleKpiCardsId = 'schedule-kpi-cards'
export const miniCalendarId = 'mini-calendar'
export const scheduleFilterPanelId = 'schedule-filter-panel'
export const workspaceAppShellId = 'workspace-app-shell'
export const interpreterEvaluationId = 'interpreter-evaluation'
export const interpreterManagementId = 'interpreter-management'

const customizeComponentIds = [
  appointmentCalendarId,
  scheduleKpiCardsId,
  miniCalendarId,
  scheduleFilterPanelId,
  workspaceAppShellId,
  interpreterEvaluationId,
  interpreterManagementId,
]

export function isCustomizeRoute(route) {
  return (route.name === 'gallery' && route.query.category === customizeCategoryId)
    || (route.name === 'component' && customizeComponentIds.includes(route.params.id))
}
