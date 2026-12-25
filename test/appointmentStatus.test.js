import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildInitialEntries } from '../src/examples/customize/appointment-calendar/calendarSeedData.js'
import {
  effectiveStatus,
  elapsedRatio,
  isElapsedFull,
  isElapsedPartial,
} from '../src/examples/customize/appointment-calendar/scheduleLayout.js'
import { dateKey } from '../src/examples/customize/shared/dateUtils.js'

test('effectiveStatus and elapsed helpers only mark entries gray once their time has passed', () => {
  const today = new Date(2026, 11, 22)
  const dk = dateKey(today)
  const now0820 = new Date(2026, 11, 22, 8, 20)

  const upcomingConfirmed = { dateKey: dk, start: 570, end: 630, status: 'confirmed', isOt: false }
  const upcomingPending = { dateKey: dk, start: 630, end: 720, status: 'pending', isOt: false }
  const upcomingStaleCompleted = { dateKey: dk, start: 570, end: 630, status: 'completed', isOt: false }
  const inProgress = { dateKey: dk, start: 480, end: 600, status: 'confirmed', isOt: false }
  const finished = { dateKey: dk, start: 420, end: 480, status: 'confirmed', isOt: false }
  const pastDay = { dateKey: '2026-12-21', start: 900, end: 960, status: 'pending', isOt: false }
  const futureDay = { dateKey: '2026-12-23', start: 480, end: 540, status: 'pending', isOt: false }
  const blocked = { dateKey: dk, start: 420, end: 480, status: 'blocked', isOt: false }
  const ot = { dateKey: dk, start: 1020, end: 1080, status: 'confirmed', isOt: true }

  // Upcoming today entries keep their own status color and are not elapsed
  assert.equal(effectiveStatus(upcomingConfirmed, dk, now0820), 'confirmed')
  assert.equal(isElapsedFull(upcomingConfirmed, dk, now0820), false)
  assert.equal(isElapsedPartial(upcomingConfirmed, dk, now0820), false)

  assert.equal(effectiveStatus(upcomingPending, dk, now0820), 'pending')
  assert.equal(isElapsedFull(upcomingPending, dk, now0820), false)

  // Even if raw status was 'completed', an entry whose time has not passed must not turn gray
  assert.equal(effectiveStatus(upcomingStaleCompleted, dk, now0820), 'confirmed')
  assert.equal(isElapsedFull(upcomingStaleCompleted, dk, now0820), false)
  assert.equal(elapsedRatio(upcomingStaleCompleted, dk, now0820), 0)

  // In-progress entry keeps status color with partial elapsed overlay only
  assert.equal(effectiveStatus(inProgress, dk, now0820), 'confirmed')
  assert.equal(isElapsedPartial(inProgress, dk, now0820), true)
  assert.equal(isElapsedFull(inProgress, dk, now0820), false)
  assert.ok(Math.abs(elapsedRatio(inProgress, dk, now0820) - 20 / 120) < 1e-9)

  // Entries whose end time or date has passed become completed / fully elapsed
  assert.equal(effectiveStatus(finished, dk, now0820), 'completed')
  assert.equal(isElapsedFull(finished, dk, now0820), true)
  assert.equal(isElapsedPartial(finished, dk, now0820), false)

  assert.equal(effectiveStatus(pastDay, dk, now0820), 'completed')
  assert.equal(isElapsedFull(pastDay, dk, now0820), true)

  // Future day entry keeps its status color
  assert.equal(effectiveStatus(futureDay, dk, now0820), 'pending')
  assert.equal(isElapsedFull(futureDay, dk, now0820), false)

  // Blocked and OT keep their dedicated styles
  assert.equal(effectiveStatus(blocked, dk, now0820), 'blocked')
  assert.equal(isElapsedFull(blocked, dk, now0820), false)
  assert.equal(effectiveStatus(ot, dk, now0820), 'ot')
  assert.equal(isElapsedFull(ot, dk, now0820), false)
})

test('today seed entries before end time are never marked completed prematurely', () => {
  const today = new Date(2026, 11, 22)
  const dk = dateKey(today)
  const { list } = buildInitialEntries(today, new Set())
  const todayItems = list.filter(item => item.dateKey === dk)

  // At 08:20, no entry ending after 08:20 should be completed or fully elapsed
  const now0820 = new Date(2026, 11, 22, 8, 20)
  for (const item of todayItems) {
    if (item.status === 'blocked' || item.isOt) continue
    if (item.end > 500) {
      assert.notEqual(
        effectiveStatus(item, dk, now0820),
        'completed',
        `entry ${item.id} (${item.start}-${item.end}) should not be completed at 08:20`,
      )
      assert.equal(isElapsedFull(item, dk, now0820), false)
    }
  }

  // At 10:30, all entries ending at or before 10:30 automatically become completed
  const now1030 = new Date(2026, 11, 22, 10, 30)
  const endedBy1030 = todayItems.filter(item => item.status !== 'blocked' && !item.isOt && item.end <= 630)
  assert.ok(endedBy1030.length > 0)
  for (const item of endedBy1030) {
    assert.equal(effectiveStatus(item, dk, now1030), 'completed')
    assert.equal(isElapsedFull(item, dk, now1030), true)
  }
})
