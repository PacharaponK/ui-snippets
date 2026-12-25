import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  normalizeEntry,
  normalizeLunch,
  overlapsLunch,
  shiftBoundsFor,
} from '../src/examples/customize/appointment-calendar/scheduleLayout.js'
import { normalizeSession, sessionTimeRange } from '../src/examples/customize/interpreter-evaluation/evaluationHelpers.js'
import {
  buildInterpreter,
  normalizeLeave,
  normalizeOtFlex,
} from '../src/examples/customize/interpreter-management/managementHelpers.js'
import { buildSchedulePeriod, monthGridRange } from '../src/examples/customize/interpreter-schedule/scheduleStats.js'
import { withStaffDefaults } from '../src/examples/customize/shared/scheduleHelpers.js'

const TODAY = '2026-12-24'

test('normalizeEntry accepts clock text and finds the signed-in user by id before name', () => {
  const user = { id: 77, name: 'Jordan Lee' }
  const entry = normalizeEntry({ id: 1, staffId: 1, dateKey: TODAY, start: '09:30', end: '10:30', requesterId: 77, name: 'J.' }, { currentUser: user })
  assert.equal(entry.start, 570)
  assert.equal(entry.end, 630)
  assert.equal(entry.status, 'confirmed')
  assert.equal(entry.isMine, true)
  assert.equal(normalizeEntry({ requesterId: 78, name: 'Jordan Lee' }, { currentUser: user }).isMine, false)
  assert.equal(normalizeEntry({ name: 'Jordan Lee' }, { currentUser: { name: 'Jordan Lee' } }).isMine, true)
})

test('lunch break and per-day shifts from the API control the bookable time', () => {
  const lunch = normalizeLunch({ start: '12:00', end: '12:40' })
  assert.deepEqual(lunch, { start: 720, end: 760 })
  assert.equal(overlapsLunch(760, 820, lunch), false)
  assert.equal(overlapsLunch(720, 780, normalizeLunch(null)), false)

  const person = withStaffDefaults({
    id: 1,
    name: 'Maya Patel',
    dayShifts: { [TODAY]: { start: '09:00', end: '18:00', isOt: true }, '2026-12-25': { onLeave: true } },
  })
  assert.deepEqual(shiftBoundsFor(person, TODAY, TODAY), { start: 540, end: 1080, onLeave: false, otEnd: 1080 })
  assert.equal(shiftBoundsFor(person, '2026-12-25', TODAY).onLeave, true)
  assert.equal(shiftBoundsFor(person, '2026-12-28', TODAY).start, 480)
})

test('buildInterpreter derives today status from OT, flex, and leave records', () => {
  const person = { id: 1, name: 'Maya Patel' }
  const build = records => buildInterpreter(person, { todayKey: TODAY, ...records })
  const ot = normalizeOtFlex({ id: 1, staffId: '1', kind: 'ot', dateKey: TODAY, start: '17:00', end: '18:30' })
  assert.equal(ot.hours, 1.5)
  assert.equal(build({}).shiftType, 'regular')
  assert.equal(build({ otFlex: [ot] }).shiftType, 'ot')
  assert.equal(build({ leaves: [normalizeLeave({ staffId: 1, dateKey: '2026-12-23', endDateKey: '2026-12-25' })] }).status, 'leave')
  assert.equal(build({ leaves: [normalizeLeave({ staffId: 1, dateKey: '2026-12-25' })] }).status, 'available')
  assert.equal(build({ queues: [{ start: '09:00', end: '10:30' }] }).hoursToday, 1.5)
})

test('normalizeSession fills missing evaluation fields', () => {
  const session = normalizeSession({ id: 1, staff: { id: 2, name: 'Leo Brooks' }, startTime: '09:30', endTime: '10:30' })
  assert.equal(session.staff.initials, 'LB')
  assert.equal(session.evaluated, false)
  assert.deepEqual(session.improvements, [])
  assert.equal(sessionTimeRange(session), '09:30 – 10:30')
})

test('buildSchedulePeriod computes KPI numbers from entries only', () => {
  const date = new Date(2026, 11, 24)
  const options = {
    staffList: [{ id: 1, name: 'Maya Patel' }, { id: 2, name: 'Leo Brooks' }].map(withStaffDefaults),
    holidayKeys: new Set(),
    date,
    now: new Date(2026, 11, 24, 8, 0),
    lunch: { start: 720, end: 780 },
  }
  const entries = [
    { id: 1, staffId: 1, dateKey: TODAY, start: '09:00', end: '11:00' },
    { id: 2, staffId: 1, dateKey: TODAY, start: '13:00', end: '15:00', status: 'pending' },
    { id: 3, staffId: 2, dateKey: TODAY, start: '09:00', end: '10:00', status: 'blocked' },
  ].map(entry => normalizeEntry(entry))
  const day = buildSchedulePeriod('day', { ...options, entries })
  assert.equal(day.bookingCount, 2)
  assert.equal(day.utilization, 25)
  assert.match(day.pendingValue, /1/)

  const empty = buildSchedulePeriod('month', { ...options, entries: [], staffList: [] })
  assert.equal(empty.utilization, 0)
  assert.equal(JSON.stringify(empty).includes('NaN'), false)
  assert.deepEqual(monthGridRange(date), { startDateKey: '2026-11-30', endDateKey: '2027-01-10' })
})
