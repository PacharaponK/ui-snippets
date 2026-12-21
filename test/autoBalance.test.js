import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildInitialEntries } from '../src/examples/customize/appointment-calendar/calendarSeedData.js'
import { hasScheduleConflict, planAutoBalance } from '../src/examples/customize/appointment-calendar/scheduleLayout.js'
import { dateKey } from '../src/examples/customize/shared/dateUtils.js'

test('planAutoBalance rebalances overloaded staff cleanly in both morning and evening', () => {
  const today = new Date(2026, 11, 21)
  const dk = dateKey(today)
  const { list } = buildInitialEntries(today, new Set())

  for (const hour of [9, 17, 21]) {
    const plan = planAutoBalance(list, dk, dk, new Date(2026, 11, 21, hour, 30))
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
    const dayPreview = plan.previewEntries.filter(e => e.date === dk)
    for (const entry of dayPreview) {
      assert.equal(hasScheduleConflict(dayPreview, entry), false, `conflict for entry ${entry.id}`)
    }
  }
})
