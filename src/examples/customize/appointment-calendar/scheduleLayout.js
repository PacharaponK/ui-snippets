import { formatDurationCompact, formatRange } from '../shared/dateUtils'
import { statuses } from '../shared/scheduleData'
import {
  firstMinute,
  lastMinute,
  lunchEnd,
  lunchStart,
  slotMinutes,
  times,
} from './calendarSeedData'

// === ตำแหน่งแถวบนกริดและสถานะตามเวลาจริง ===
export function rowAt(minutes) {
  return (minutes - firstMinute) / slotMinutes + 1
}

export function effectiveStatus(entry, todayKey, nowDate) {
  if (entry.status === 'blocked' || entry.status === 'completed') return entry.status
  if (entry.date < todayKey) return 'completed'
  if (entry.date === todayKey) {
    const minute = nowDate.getHours() * 60 + nowDate.getMinutes()
    if (minute >= entry.end) return 'completed'
  }
  return entry.status
}

export function elapsedRatio(entry, todayKey, nowDate) {
  if (entry.status === 'blocked' || entry.status === 'completed') return 0
  if (entry.date < todayKey) return 1
  if (entry.date > todayKey) return 0

  const minute = nowDate.getHours() * 60 + nowDate.getMinutes()
  if (minute <= entry.start) return 0
  if (minute >= entry.end) return 1
  return (minute - entry.start) / (entry.end - entry.start)
}

export function isElapsedFull(entry, todayKey, nowDate) {
  return entry.status !== 'blocked' && elapsedRatio(entry, todayKey, nowDate) >= 1
}

export function isElapsedPartial(entry, todayKey, nowDate) {
  const ratio = elapsedRatio(entry, todayKey, nowDate)
  return ratio > 0 && ratio < 1
}

// === ช่วงเวลาว่างและการชนกันของคิว ===
export function availableWindowsFor(entries, staffId, dayKey) {
  const busy = entries
    .filter(entry => entry.date === dayKey && entry.staffId === staffId)
    .map(entry => ({ start: entry.start, end: entry.end }))
  busy.push({ start: lunchStart, end: lunchEnd })
  busy.sort((first, second) => first.start - second.start)

  const windows = []
  let cursor = firstMinute
  for (const item of busy) {
    if (item.start > cursor) windows.push({ start: cursor, end: item.start })
    if (item.end > cursor) cursor = item.end
  }
  if (cursor < lastMinute) windows.push({ start: cursor, end: lastMinute })
  return windows
}

export function openSlotsFor(person) {
  const taken = new Set()
  for (let minute = lunchStart; minute < lunchEnd; minute += slotMinutes) {
    taken.add(minute)
  }
  for (const item of person.entries) {
    for (let minute = item.start; minute < item.end; minute += slotMinutes) {
      taken.add(minute)
    }
  }
  return times.slice(0, -1).filter(minute => !taken.has(minute))
}

export function hasScheduleConflict(entries, candidate) {
  return entries.some(
    existing =>
      existing.id !== candidate.id &&
      existing.date === candidate.date &&
      existing.staffId === candidate.staffId &&
      existing.start < candidate.end &&
      existing.end > candidate.start,
  )
}

// === ป้ายคำอธิบายและข้อมูลสรุปรายสัปดาห์ ===
export function entryLabel(entry, todayKey, nowDate) {
  const parts = entry.status === 'blocked'
    ? [entry.name, formatRange(entry.start, entry.end), statuses[entry.status]]
    : [entry.service, entry.name, formatRange(entry.start, entry.end), statuses[effectiveStatus(entry, todayKey, nowDate)]]
  if (entry.department || entry.location) {
    parts.push([entry.department, entry.location].filter(Boolean).join(' · '))
  }
  return parts.filter(Boolean).join(', ')
}

export function buildWeekCellData(entries, dayKey, staffId, todayKey, nowDate) {
  const dayItems = entries
    .filter(entry => entry.date === dayKey && entry.staffId === staffId)
    .sort((first, second) => first.start - second.start)

  const segments = []
  let cursor = firstMinute
  for (const item of dayItems) {
    if (item.start > cursor) {
      segments.push({ kind: 'available', start: cursor, end: item.start })
    }
    segments.push({
      kind: effectiveStatus(item, todayKey, nowDate),
      start: Math.max(firstMinute, item.start),
      end: Math.min(lastMinute, item.end),
    })
    cursor = Math.max(cursor, item.end)
  }
  if (cursor < lastMinute) {
    segments.push({ kind: 'available', start: cursor, end: lastMinute })
  }

  const bookings = dayItems.filter(item => item.status !== 'blocked')
  const pendingCount = bookings.filter(item => effectiveStatus(item, todayKey, nowDate) === 'pending').length
  const confirmedCount = bookings.filter(item => effectiveStatus(item, todayKey, nowDate) === 'confirmed').length
  const completedCount = bookings.filter(item => effectiveStatus(item, todayKey, nowDate) === 'completed').length
  const blockedCount = dayItems.filter(item => item.status === 'blocked').length

  let badge = { kind: 'available', text: 'ว่าง' }
  if (pendingCount > 0) badge = { kind: 'pending', text: `รอ ${pendingCount}` }
  else if (confirmedCount > 0) badge = { kind: 'confirmed', text: 'ยืนยันแล้ว' }
  else if (completedCount > 0) badge = { kind: 'completed', text: 'เสร็จสิ้น' }
  else if (blockedCount > 0) badge = { kind: 'blocked', text: `ไม่ว่าง ${blockedCount}` }

  const freeMinutes = availableWindowsFor(entries, staffId, dayKey).reduce(
    (sum, win) => sum + (win.end - win.start),
    0,
  )

  return {
    segments,
    queueCount: bookings.length,
    badge,
    freeLabel: dayKey < todayKey ? '' : `ว่าง ${formatDurationCompact(freeMinutes)}`,
  }
}
