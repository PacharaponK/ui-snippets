import AppointmentCalendar from '../examples/customize/AppointmentCalendar.vue'
import appointmentCalendarSource from '../examples/customize/AppointmentCalendar.vue?snippet-source'
import ScheduleKpiCards from '../examples/customize/ScheduleKpiCards.vue'
import scheduleKpiCardsSource from '../examples/customize/ScheduleKpiCards.vue?snippet-source'
import MiniCalendar from '../examples/customize/MiniCalendar.vue'
import miniCalendarSource from '../examples/customize/MiniCalendar.vue?snippet-source'
import ScheduleFilterPanel from '../examples/customize/ScheduleFilterPanel.vue'
import scheduleFilterPanelSource from '../examples/customize/ScheduleFilterPanel.vue?snippet-source'
import {
  appointmentCalendarId,
  customizeCategoryId,
  miniCalendarId,
  scheduleFilterPanelId,
  scheduleKpiCardsId,
} from './libraryAccess'

export default [
  {
    id: appointmentCalendarId,
    name: 'Appointment Calendar',
    description: 'An interpreter schedule calendar with Day, Week, and Month views, lunch-break band, and booking dialogs.',
    framework: 'primevue',
    category: customizeCategoryId,
    tags: ['calendar', 'schedule', 'staff', 'booking', 'availability', 'bootstrap'],
    previewComponent: AppointmentCalendar,
    ...appointmentCalendarSource,
    widePreview: true,
  },
  {
    id: scheduleKpiCardsId,
    name: 'Schedule KPI Cards',
    description: 'Four summary metric cards for interpreter bookings, utilization rate, total hours, and next open slot.',
    framework: 'primevue',
    category: customizeCategoryId,
    tags: ['kpi', 'metrics', 'summary', 'cards', 'schedule', 'bootstrap'],
    previewComponent: ScheduleKpiCards,
    ...scheduleKpiCardsSource,
    widePreview: true,
  },
  {
    id: miniCalendarId,
    name: 'Mini Calendar',
    description: 'A compact Thai date and month-picker card with weekend and special holiday highlights.',
    framework: 'primevue',
    category: customizeCategoryId,
    tags: ['calendar', 'mini', 'datepicker', 'sidebar', 'holiday', 'bootstrap'],
    previewComponent: MiniCalendar,
    ...miniCalendarSource,
  },
  {
    id: scheduleFilterPanelId,
    name: 'Schedule Filter Panel',
    description: 'A sidebar filter card with search input, booking status checkboxes, and interpreter toggles.',
    framework: 'primevue',
    category: customizeCategoryId,
    tags: ['filter', 'search', 'sidebar', 'checkbox', 'staff', 'bootstrap'],
    previewComponent: ScheduleFilterPanel,
    ...scheduleFilterPanelSource,
  },
]
