export const customizeCategoryId = 'customize'
export const appointmentCalendarId = 'appointment-calendar'

const customizeComponentIds = [appointmentCalendarId]

export function isCustomizeRoute(route) {
  return (route.name === 'gallery' && route.query.category === customizeCategoryId)
    || (route.name === 'component' && customizeComponentIds.includes(route.params.id))
}
