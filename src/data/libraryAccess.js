export const customizeCategoryId = 'customize'
export const appointmentCalendarId = 'appointment-calendar'
export const scheduleKpiCardsId = 'schedule-kpi-cards'
export const miniCalendarId = 'mini-calendar'
export const scheduleFilterPanelId = 'schedule-filter-panel'

const customizeComponentIds = [
  appointmentCalendarId,
  scheduleKpiCardsId,
  miniCalendarId,
  scheduleFilterPanelId,
]

export function isCustomizeRoute(route) {
  return (route.name === 'gallery' && route.query.category === customizeCategoryId)
    || (route.name === 'component' && customizeComponentIds.includes(route.params.id))
}
