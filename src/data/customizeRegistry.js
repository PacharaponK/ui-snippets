import AppointmentCalendar from '../examples/customize/AppointmentCalendar.vue'
import appointmentCalendarSource from '../examples/customize/AppointmentCalendar.vue?snippet-source'
import { appointmentCalendarId, customizeCategoryId } from './libraryAccess'

export default [
  {
    id: appointmentCalendarId,
    name: 'Appointment Calendar',
    description: 'A manager interpreter schedule with KPI summary, sidebar filters, and Day/Week/Month views.',
    framework: 'primevue',
    category: customizeCategoryId,
    tags: ['calendar', 'schedule', 'staff', 'booking', 'availability', 'bootstrap'],
    previewComponent: AppointmentCalendar,
    ...appointmentCalendarSource,
    widePreview: true,
  },
]
