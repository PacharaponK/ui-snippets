import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createRenderer, nextTick, reactive } from 'vue'
import { useInterpreterSchedule } from '../src/examples/customize/interpreter-schedule/useInterpreterSchedule.js'
import { statusItems } from '../src/examples/customize/shared/scheduleHelpers.js'

const allStatuses = statusItems.map(item => item.key)

// ตัว render เปล่าไม่ต้องมี DOM: ให้ watch, onMounted และ onUnmounted ทำงานเหมือนหน้าจริง
const { createApp } = createRenderer({
  createComment: () => ({}),
  insert() {},
  remove() {},
  parentNode: () => null,
  nextSibling: () => null,
})

function setup(t, overrides = {}) {
  const props = reactive({
    entries: [],
    staffList: [{ id: 'maya', name: 'Maya Patel' }, { id: 'kai', name: 'Kai Tan' }],
    holidays: [],
    lunchBreak: { start: '12:00', end: '13:00' },
    currentUser: null,
    previousMonthHours: 0,
    initialRole: 'manager',
    initialView: 'day',
    initialDate: new Date(2026, 10, 24),
    showKpi: true,
    initialSidebarOpen: true,
    ...overrides,
  })
  const events = []
  let page
  const app = createApp({
    setup() {
      page = useInterpreterSchedule(props, { emit: (name, payload) => events.push([name, payload]) })
      return () => null
    },
  })
  app.mount({})
  t.after(() => app.unmount())
  return { props, events, ...page }
}

test('schedule page asks for the visible range on open and again when the month changes', async t => {
  const { state, events } = setup(t)
  assert.deepEqual(events, [['range-change', { startDateKey: '2026-10-26', endDateKey: '2026-12-06' }]])

  state.selectedDate.value = new Date(2026, 10, 25)
  await nextTick()
  assert.equal(events.length, 1)

  state.selectedDate.value = new Date(2026, 11, 1)
  await nextTick()
  assert.deepEqual(events[1], ['range-change', { startDateKey: '2026-11-30', endDateKey: '2027-01-10' }])
})

test('schedule page follows changes to initialRole, initialSidebarOpen, and entries', async t => {
  const { props, state, commands } = setup(t)
  commands.toggleSidebar()
  assert.equal(state.sidebarOpen.value, false)
  commands.toggleSidebar()

  props.initialRole = 'customer'
  props.initialSidebarOpen = false
  props.entries = [{ id: 1 }]
  await nextTick()
  assert.equal(state.roleMode.value, 'customer')
  assert.equal(state.sidebarOpen.value, false)
  assert.equal(state.liveEntries.value.length, 1)
})

test('KPI row follows the calendar view and is only shown to managers', t => {
  const { state, views } = setup(t, { initialView: 'week' })
  assert.equal(views.kpiPeriod.value, 'week')
  assert.equal(views.kpiPeriods.value.length, 1)
  state.viewMode.value = 'overview'
  assert.equal(views.kpiPeriod.value, 'month')
  state.roleMode.value = 'customer'
  assert.equal(views.showKpiRow.value, false)
  assert.deepEqual(views.kpiPeriods.value, [])
  assert.equal((setup(t, { showKpi: false })).views.showKpiRow.value, false)
})

test('filter counts come from the entries of the open day', t => {
  const entry = { id: 1, dateKey: '2026-11-24', start: '09:00', end: '10:00', staffId: 'maya', status: 'pending', name: 'A', service: 'S' }
  const { state, views } = setup(t, { entries: [entry, { ...entry, id: 2, dateKey: '2026-11-25' }] })
  assert.equal(views.filterStaff.value.find(person => person.id === 'maya').count, 1)
  assert.equal(views.filterStatuses.value.reduce((sum, item) => sum + item.count, 0), 1)
  state.viewMode.value = 'week'
  assert.equal(views.filterStaff.value.find(person => person.id === 'maya').count, 2)
})

test('active filter badge counts only filters that narrow the calendar', t => {
  const { views, commands } = setup(t)
  assert.equal(views.activeFilterCount.value, 0)
  commands.handleFilterChange({ searchQuery: '  ', selectedStatuses: allStatuses, selectedStaffIds: ['maya', 'kai'] })
  assert.equal(views.activeFilterCount.value, 0)
  commands.handleFilterChange({ searchQuery: 'maya', selectedStatuses: ['pending'], selectedStaffIds: ['maya'] })
  assert.equal(views.activeFilterCount.value, 3)
})
