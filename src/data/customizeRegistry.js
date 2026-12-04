import AppointmentCalendar from '../examples/customize/appointment-calendar/AppointmentCalendar.vue'
import appointmentCalendarSource from '../examples/customize/appointment-calendar/AppointmentCalendar.vue?snippet-workspace'
import ScheduleKpiCards from '../examples/customize/schedule-kpi-cards/ScheduleKpiCards.vue'
import scheduleKpiCardsSource from '../examples/customize/schedule-kpi-cards/ScheduleKpiCards.vue?snippet-workspace'
import MiniCalendar from '../examples/customize/mini-calendar/MiniCalendar.vue'
import miniCalendarSource from '../examples/customize/mini-calendar/MiniCalendar.vue?snippet-workspace'
import ScheduleFilterPanel from '../examples/customize/schedule-filter-panel/ScheduleFilterPanel.vue'
import scheduleFilterPanelSource from '../examples/customize/schedule-filter-panel/ScheduleFilterPanel.vue?snippet-workspace'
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
    moduleGroup: 'Interpreter Schedule Kit',
    tags: ['calendar', 'schedule', 'staff', 'booking', 'availability', 'bootstrap'],
    previewComponent: AppointmentCalendar,
    ...appointmentCalendarSource,
    widePreview: true,
    howItWorks: 'AppointmentCalendar.vue connects the shared date toolbar, view switcher, and PrimeVue dialogs to useCalendarSchedule.js, which owns all booking state, working-hour slot math, and drag-and-drop rescheduling.',
    fileNotes: {
      'appointment-calendar/AppointmentCalendar.vue': 'Root orchestrator wiring the toolbar, Day/Week/Month views, and detail/editor dialogs to the composable.',
      'appointment-calendar/useCalendarSchedule.js': 'Reactive schedule state, working-hour window calculation, validation, and drag-and-drop rescheduling.',
      'appointment-calendar/calendarSeedData.js': 'Working hours (08:00–17:00), 15-minute slot constants, lunch break band, and initial seed records.',
      'appointment-calendar/CalendarDayView.vue': 'Multi-column interpreter timeline with lunch break indicator, live time line, and drag-and-drop slots.',
      'appointment-calendar/CalendarWeekView.vue': '5-day overview matrix displaying availability segments and booking summary badges per interpreter.',
      'appointment-calendar/CalendarMonthView.vue': 'Monthly calendar grid highlighting today, weekends, special holidays, and daily booking counts.',
      'appointment-calendar/AppointmentDetailsDialog.vue': 'PrimeVue Dialog showing full booking metadata with Edit and Delete actions.',
      'appointment-calendar/AppointmentEditorDialog.vue': 'PrimeVue Dialog form for creating or editing bookings and blocked time slots.',
      'shared/SegmentedControl.vue': 'Reusable pill segmented switcher shared across calendar views, KPI periods, and mini-calendar.',
      'shared/scheduleData.js': 'Shared interpreter profiles, departments, language pairs, meeting topics, and status palettes.',
      'shared/dateUtils.js': 'Thai Intl date/time formatters, duration formatting, week/month helpers, and holiday detection.',
      'shared/tokens.css': 'Scoped .schedule-theme CSS variables, status color tokens, and shared button/avatar helpers.',
    },
    editGuide: [
      {
        goal: 'Change working hours, slot step, or lunch break',
        file: 'appointment-calendar/calendarSeedData.js',
        hint: 'Edit firstMinute, lastMinute, slotMinutes, lunchStart, or lunchEnd',
        query: 'lunchStart',
      },
      {
        goal: 'Replace sample bookings or connect a real API',
        file: 'appointment-calendar/useCalendarSchedule.js',
        hint: 'Swap buildInitialEntries() and saveEntry / deleteEntry handlers',
        query: 'saveEntry',
      },
      {
        goal: 'Edit interpreter list, departments, or status labels',
        file: 'shared/scheduleData.js',
        hint: 'Update staff, departments, meetingTopics, or statuses',
        query: 'export const staff',
      },
      {
        goal: 'Customize theme colors, fonts, or status palettes',
        file: 'shared/tokens.css',
        hint: 'Adjust --sched-* variables and [data-status] color tokens',
        query: '--sched-accent',
      },
      {
        goal: 'Change booking form fields or validation rules',
        file: 'appointment-calendar/AppointmentEditorDialog.vue',
        hint: 'Update draft defaults and form controls in the modal',
        query: 'draft.value',
      },
      {
        goal: 'Adjust Day, Week, or Month grid layout',
        file: 'appointment-calendar/CalendarDayView.vue',
        hint: 'Edit the view template, staff column structure, or slot cells',
        query: 'staffSchedule',
      },
    ],
  },
  {
    id: scheduleKpiCardsId,
    name: 'Schedule KPI Cards',
    description: 'Four summary metric cards for interpreter bookings, utilization rate, total hours, and pending approvals.',
    framework: 'primevue',
    category: customizeCategoryId,
    moduleGroup: 'Interpreter Schedule Kit',
    tags: ['kpi', 'metrics', 'summary', 'cards', 'schedule', 'bootstrap'],
    previewComponent: ScheduleKpiCards,
    ...scheduleKpiCardsSource,
    widePreview: true,
    howItWorks: 'ScheduleKpiCards.vue binds a local selectedPeriod ref to SegmentedControl.vue and renders four responsive metric cards styled with shared .schedule-theme CSS tokens.',
    fileNotes: {
      'schedule-kpi-cards/ScheduleKpiCards.vue': 'Responsive 4-card KPI grid with period switcher, utilization progress bar, and trend badges.',
      'shared/SegmentedControl.vue': 'Reusable pill segmented switcher used for toggling Day, Week, and Month metric periods.',
      'shared/tokens.css': 'Scoped .schedule-theme CSS variables for card surfaces, borders, typography, and accent fills.',
    },
    editGuide: [
      {
        goal: 'Connect live KPI metrics or edit period values',
        file: 'schedule-kpi-cards/ScheduleKpiCards.vue',
        hint: 'Replace the static periods array with props or API data',
        query: 'const periods',
      },
      {
        goal: 'Change the high-utilization warning threshold (85%)',
        file: 'schedule-kpi-cards/ScheduleKpiCards.vue',
        hint: 'Update the metrics.utilization >= 85 condition on the progress bar',
        query: 'utilization >= 85',
      },
      {
        goal: 'Customize card surfaces, borders, or accent color',
        file: 'shared/tokens.css',
        hint: 'Edit --sched-surface, --sched-line, and --sched-accent variables',
        query: '--sched-accent',
      },
      {
        goal: 'Change responsive card columns (4 / 2 / 1)',
        file: 'schedule-kpi-cards/ScheduleKpiCards.vue',
        hint: 'Update .kpi-grid grid-template-columns and media queries',
        query: '.kpi-grid',
      },
    ],
  },
  {
    id: miniCalendarId,
    name: 'Mini Calendar',
    description: 'A compact Thai date and month-picker card with weekend and special holiday highlights.',
    framework: 'primevue',
    category: customizeCategoryId,
    moduleGroup: 'Interpreter Schedule Kit',
    tags: ['calendar', 'mini', 'datepicker', 'sidebar', 'holiday', 'bootstrap'],
    previewComponent: MiniCalendar,
    ...miniCalendarSource,
    howItWorks: 'MiniCalendar.vue switches between a 42-cell date grid and a 12-month Buddhist Era picker using SegmentedControl.vue, delegating Thai locale formatting and holiday detection to shared/dateUtils.js.',
    fileNotes: {
      'mini-calendar/MiniCalendar.vue': 'Sidebar date and month picker with weekend, holiday, and active selection states.',
      'shared/SegmentedControl.vue': 'Reusable segmented control toggling between Date and Month picker modes.',
      'shared/dateUtils.js': 'Thai short months, date formatters, week alignment, and special holiday helper.',
      'shared/tokens.css': 'Scoped .schedule-theme CSS variables controlling surface, accent, and weekend colors.',
    },
    editGuide: [
      {
        goal: 'Bind selectedDate to a parent component (v-model)',
        file: 'mini-calendar/MiniCalendar.vue',
        hint: 'Convert local selectedDate ref into defineModel() or prop/emit',
        query: 'const selectedDate',
      },
      {
        goal: 'Customize holiday rules or locale formatting',
        file: 'shared/dateUtils.js',
        hint: 'Update getSpecialHolidayKeys() or Intl.DateTimeFormat locale',
        query: 'getSpecialHolidayKeys',
      },
      {
        goal: 'Adjust widget width or selected/holiday styles',
        file: 'mini-calendar/MiniCalendar.vue',
        hint: 'Edit .mini-calendar-wrap max-width and .mini-day-btn classes',
        query: '.mini-calendar-wrap',
      },
      {
        goal: 'Update shared accent and border tokens',
        file: 'shared/tokens.css',
        hint: 'Modify --sched-accent, --sched-now, and --sched-line',
        query: '--sched-accent',
      },
    ],
  },
  {
    id: scheduleFilterPanelId,
    name: 'Schedule Filter Panel',
    description: 'A sidebar filter card with search input, booking status checkboxes, and interpreter toggles.',
    framework: 'primevue',
    category: customizeCategoryId,
    moduleGroup: 'Interpreter Schedule Kit',
    tags: ['filter', 'search', 'sidebar', 'checkbox', 'staff', 'bootstrap'],
    previewComponent: ScheduleFilterPanel,
    ...scheduleFilterPanelSource,
    howItWorks: 'ScheduleFilterPanel.vue holds reactive search, status, and interpreter selections initialized from shared/scheduleData.js, filtering the interpreter list live and summarizing active filters.',
    fileNotes: {
      'schedule-filter-panel/ScheduleFilterPanel.vue': 'Sidebar filter panel with live interpreter search, status checkboxes, select-all toggle, and summary footer.',
      'shared/scheduleData.js': 'Shared staff array and statusItems definitions with dot colors and counts.',
      'shared/tokens.css': 'Scoped .schedule-theme CSS variables for card borders, inputs, and accent checkboxes.',
    },
    editGuide: [
      {
        goal: 'Emit active filters to a parent schedule page',
        file: 'schedule-filter-panel/ScheduleFilterPanel.vue',
        hint: 'Lift searchQuery, selectedStatuses, and selectedStaffIds via props/emits',
        query: 'selectedStatuses',
      },
      {
        goal: 'Edit status options, dot colors, or interpreter list',
        file: 'shared/scheduleData.js',
        hint: 'Modify statusItems and staff arrays',
        query: 'export const statusItems',
      },
      {
        goal: 'Change search matching or reset behavior',
        file: 'schedule-filter-panel/ScheduleFilterPanel.vue',
        hint: 'Edit visibleStaffList computed or resetFilters()',
        query: 'visibleStaffList',
      },
      {
        goal: 'Adjust panel width or checkbox accent color',
        file: 'schedule-filter-panel/ScheduleFilterPanel.vue',
        hint: 'Update .filter-panel-wrap max-width and .filter-checkbox styles',
        query: '.filter-panel-wrap',
      },
    ],
  },
]
