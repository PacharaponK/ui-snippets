import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildInitialEntries } from '../src/examples/customize/appointment-calendar/calendarSeedData.js'
import { hasScheduleConflict, planAutoBalance } from '../src/examples/customize/appointment-calendar/scheduleLayout.js'
import { dateKey } from '../src/examples/customize/shared/dateUtils.js'
import { staff } from '../src/examples/customize/shared/scheduleSeedData.js'
import { withStaffDefaults } from '../src/examples/customize/shared/scheduleHelpers.js'

test('planAutoBalance rebalances overloaded staff cleanly in both morning and evening', () => {
  const today = new Date(2026, 11, 21)
  const dk = dateKey(today)
  const { list } = buildInitialEntries(today, new Set())

  for (const hour of [9, 17, 21]) {
    const plan = planAutoBalance(list, {
      staffList: staff.map(withStaffDefaults),
      dayKey: dk,
      todayKey: dk,
      nowDate: new Date(2026, 11, 21, hour, 30),
      includePast: true,
    })
    assert.ok(plan.moves.length >= 2, `expected moves at ${hour}:30, got ${plan.moves.length}`)
    assert.ok(plan.afterStats.overloaded < plan.beforeStats.overloaded, 'overloaded staff should decrease')
    assert.ok(plan.afterStats.spread < plan.beforeStats.spread, 'hour spread should narrow')

    // Moves are sorted chronologically so arrow badges 1..N read top-to-bottom
    for (let i = 1; i < plan.moves.length; i += 1) {
      assert.ok(plan.moves[i].start >= plan.moves[i - 1].start, 'moves should be sorted by start time')
    }

    // Never moves completed, blocked, or OT entries
    for (const move of plan.moves) {
      const original = list.find(e => e.id === move.entryId)
      assert.notEqual(original.status, 'completed')
      assert.notEqual(original.status, 'blocked')
      assert.equal(original.isOt, false)
    }

    // Zero conflicts in resulting preview entries
    const dayPreview = plan.previewEntries.filter(e => e.dateKey === dk)
    for (const entry of dayPreview) {
      assert.equal(hasScheduleConflict(dayPreview, entry), false, `conflict for entry ${entry.id}`)
    }
  }
})

test('planAutoBalance leaves past entries alone unless includePast is set', () => {
  const dk = '2026-12-21'
  const staffList = [{ id: 1, name: 'A' }, { id: 2, name: 'B' }].map(withStaffDefaults)
  const entries = [540, 600, 780, 840, 900, 960].map((start, index) => (
    { id: index, dateKey: dk, staffId: 1, start, end: start + 60, status: 'confirmed', isOt: false }
  ))
  const options = { staffList, dayKey: dk, todayKey: dk, nowDate: new Date(2026, 11, 21, 17, 30) }
  assert.equal(planAutoBalance(entries, options).moves.length, 0)
  assert.ok(planAutoBalance(entries, { ...options, includePast: true }).moves.length > 0)
})
