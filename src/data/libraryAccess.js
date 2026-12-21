export const customizeCategoryId = 'customize'
export const interpreterScheduleId = 'interpreter-schedule'
export const appointmentCalendarId = 'appointment-calendar'
export const scheduleKpiCardsId = 'schedule-kpi-cards'
export const miniCalendarId = 'mini-calendar'
export const scheduleFilterPanelId = 'schedule-filter-panel'
export const workspaceAppShellId = 'workspace-app-shell'
export const interpreterEvaluationId = 'interpreter-evaluation'
export const interpreterFeedbackId = 'interpreter-feedback'
export const interpreterManagementId = 'interpreter-management'
export const interpreterReportId = 'interpreter-report'
export const interpreterSettingsId = 'interpreter-settings'

const customizeComponentIds = [
  interpreterScheduleId,
  appointmentCalendarId,
  scheduleKpiCardsId,
  miniCalendarId,
  scheduleFilterPanelId,
  workspaceAppShellId,
  interpreterEvaluationId,
  interpreterFeedbackId,
  interpreterManagementId,
  interpreterReportId,
  interpreterSettingsId,
]

export function isCustomizeRoute(route) {
  return (route.name === 'gallery' && route.query.category === customizeCategoryId)
    || (route.name === 'component' && customizeComponentIds.includes(route.params.id))
}
