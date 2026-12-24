import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as seed from '../src/examples/customize/appointment-calendar/calendarSeedData.js'
import { gridRowFor, openSlotsFor } from '../src/examples/customize/appointment-calendar/scheduleLayout.js'

const { firstMinute, lastMinute, slotMinutes } = seed

function rowsOf(value) {
  const [start, end] = value.split('/').map(part => Number(part.trim()))
  return end - start
}

test('the day schedule uses 30-minute slots from 07:00 to 18:00', () => {
  assert.equal(slotMinutes, 30)
  assert.equal((lastMinute - firstMinute) % slotMinutes, 0)
})

test('gridRowFor fills whole slots, including times off the 30-minute grid', () => {
  assert.equal(rowsOf(gridRowFor(570, 630)), 2)
  assert.equal(rowsOf(gridRowFor(660, 690)), 1)
  assert.equal(gridRowFor(675, 705), gridRowFor(660, 720))
})

test('open slots always start on the 30-minute grid', () => {
  const person = { id: 'maya', shiftStart: 480, shiftEnd: 1020, entries: [] }
  const slots = openSlotsFor(person)
  assert.ok(slots.length > 0)
  assert.ok(slots.every(start => start % slotMinutes === 0))
})
