import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  dateKey,
  formatServerUtcThaiTime,
  fromServerUtcToThaiDate,
  fromServerUtcToThaiDateKey,
  fromServerUtcToThaiIso,
  fromServerUtcToThaiParts,
  parseDateKey,
  parseServerUtc,
  thaiWallTimeToServerUtcNoOffset,
  thaiWallTimeToThaiIso,
  toServerUtcNoOffset,
} from '../src/examples/customize/shared/dateUtils.js'

test('receiving from backend: UTC with no offset converts to Thailand time with +07:00 offset', () => {
  assert.equal(fromServerUtcToThaiIso('2026-12-22T05:30:00'), '2026-12-22T12:30:00+07:00')
  assert.equal(fromServerUtcToThaiIso('2026-12-22 05:30:00'), '2026-12-22T12:30:00+07:00')
  assert.equal(fromServerUtcToThaiIso('2026-12-22T05:30:00.456789'), '2026-12-22T12:30:00+07:00')
  assert.equal(fromServerUtcToThaiIso('2026-12-22T05:30:00.456789', { includeMs: true }), '2026-12-22T12:30:00.456+07:00')
  // Midnight crossing forward into next Thailand day
  assert.equal(fromServerUtcToThaiIso('2026-12-21T17:00:00'), '2026-12-22T00:00:00+07:00')
  assert.equal(fromServerUtcToThaiIso('2026-12-22T18:15:00'), '2026-12-23T01:15:00+07:00')

  assert.equal(fromServerUtcToThaiDateKey('2026-12-21T17:00:00'), '2026-12-22')
  assert.equal(fromServerUtcToThaiDateKey('2026-12-22T18:15:00'), '2026-12-23')
  assert.equal(fromServerUtcToThaiDateKey('2026-12-22'), '2026-12-22')
  assert.equal(formatServerUtcThaiTime('2026-12-22T05:30:00'), '12:30')

  const parts = fromServerUtcToThaiParts('2026-12-22T18:15:30')
  assert.equal(parts.year, 2026)
  assert.equal(parts.month, 12)
  assert.equal(parts.day, 23)
  assert.equal(parts.hour, 1)
  assert.equal(parts.minute, 15)
  assert.equal(parts.second, 30)
  assert.equal(parts.minutesOfDay, 75)

  const thaiDate = fromServerUtcToThaiDate('2026-12-21T17:00:00')
  assert.equal(dateKey(thaiDate), '2026-12-22')
  assert.equal(thaiDate.getHours(), 0)
})

test('sending to backend: Thailand time converts to UTC with no offset (no Z / no +00:00)', () => {
  assert.equal(toServerUtcNoOffset('2026-12-22T12:30:00+07:00'), '2026-12-22T05:30:00')
  // Midnight crossing backward into previous UTC day
  assert.equal(toServerUtcNoOffset('2026-12-22T02:15:00+07:00'), '2026-12-21T19:15:00')
  assert.equal(toServerUtcNoOffset('2026-12-22T00:00:00+07:00'), '2026-12-21T17:00:00')
  // Naive frontend Thai string → UTC with no offset
  assert.equal(toServerUtcNoOffset('2026-12-22 09:00:00'), '2026-12-22T02:00:00')
  assert.equal(toServerUtcNoOffset('2026-12-22'), '2026-12-21T17:00:00')

  // DatePicker wall-clock + Thai time helpers
  assert.equal(thaiWallTimeToThaiIso('2026-12-22', '09:30'), '2026-12-22T09:30:00+07:00')
  assert.equal(thaiWallTimeToServerUtcNoOffset('2026-12-22', '09:30'), '2026-12-22T02:30:00')
  assert.equal(thaiWallTimeToServerUtcNoOffset('2026-12-22', 570), '2026-12-22T02:30:00')
  assert.equal(thaiWallTimeToServerUtcNoOffset(new Date(2026, 11, 22), '00:00:00'), '2026-12-21T17:00:00')
  assert.equal(thaiWallTimeToServerUtcNoOffset(new Date(2026, 11, 22), '23:59:59'), '2026-12-22T16:59:59')

  // Strictly no timezone suffix on server output
  const out = toServerUtcNoOffset('2026-12-22T12:30:00+07:00')
  assert.ok(!/[Z+-]\d{0,2}:?\d{0,2}$/.test(out.slice(10)), `Unexpected timezone suffix in ${out}`)
})

test('server UTC no-offset round-trips losslessly through Thailand +07:00 ISO', () => {
  const samples = [
    '2026-01-01T00:00:00',
    '2026-12-21T17:00:00',
    '2026-12-22T05:30:45',
    '2026-12-31T23:59:59',
  ]
  for (const rawUtc of samples) {
    const thaiIso = fromServerUtcToThaiIso(rawUtc)
    assert.ok(thaiIso.endsWith('+07:00'))
    assert.equal(toServerUtcNoOffset(thaiIso), rawUtc)
  }

  // parseDateKey handles UTC no-offset strings by converting to Thailand calendar date
  assert.equal(dateKey(parseDateKey('2026-12-04T17:00:00')), '2026-12-05')
  assert.equal(parseServerUtc('2026-12-22T05:30:00').toISOString(), '2026-12-22T05:30:00.000Z')
})
