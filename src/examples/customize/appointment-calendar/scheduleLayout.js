import { formatDurationCompact, formatRange } from '../shared/dateUtils'
import { staff, statuses } from '../shared/scheduleData'
import {
  firstMinute,
  lastMinute,
  lunchEnd,
  lunchStart,
  regularEndMinute,
  regularStartMinute,
  slotMinutes,
  times,
} from './calendarSeedData'

const staffLookup = Object.fromEntries(staff.map(person => [person.id, person]))

// === ขอบเขตเวลาปฏิบัติงานของล่ามแต่ละคน (รองรับ Flex, OT และวันลา) ===
export function shiftBoundsFor(staffOrId, dayKey, todayKey) {
  const person = typeof staffOrId === 'string' ? staffLookup[staffOrId] : staffOrId
  if (!person) return { start: regularStartMinute, end: regularEndMinute, onLeave: false }
  const isToday = todayKey ? dayKey === todayKey : false
  if (isToday && person.status === 'leave') {
    return { start: regularStartMinute, end: regularEndMinute, onLeave: true }
  }
  const start = person.shiftStart ?? regularStartMinute
  const baseEnd = person.shiftEnd ?? regularEndMinute
  const end = isToday && person.otInfo ? Math.max(baseEnd, person.otInfo.end) : baseEnd
  return { start, end, onLeave: false }
}

export function offShiftBandsFor(person, isToday) {
  if (isToday && person.status === 'leave') return []
  const bounds = shiftBoundsFor(person, isToday ? 'today' : 'other', isToday ? 'today' : '')
  const bands = []
  if (bounds.start > firstMinute) {
    bands.push({ start: firstMinute, end: bounds.start })
  }
  if (bounds.end < lastMinute) {
    bands.push({ start: bounds.end, end: lastMinute })
  }
  return bands
}

// === ตำแหน่งแถวบนกริดและสถานะตามเวลาจริง ===
export function rowAt(minutes) {
  return (minutes - firstMinute) / slotMinutes + 1
}

export function effectiveStatus(entry, todayKey, nowDate) {
  if (entry.isOt) return 'ot'
  if (entry.status === 'blocked' || entry.status === 'completed') return entry.status
  if (entry.date < todayKey) return 'completed'
  if (entry.date === todayKey) {
    const minute = nowDate.getHours() * 60 + nowDate.getMinutes()
    if (minute >= entry.end) return 'completed'
  }
  return entry.status
}

export function elapsedRatio(entry, todayKey, nowDate) {
  if (entry.status === 'blocked' || entry.status === 'completed' || entry.isOt) return 0
  if (entry.date < todayKey) return 1
  if (entry.date > todayKey) return 0

  const minute = nowDate.getHours() * 60 + nowDate.getMinutes()
  if (minute <= entry.start) return 0
  if (minute >= entry.end) return 1
  return (minute - entry.start) / (entry.end - entry.start)
}

export function isElapsedFull(entry, todayKey, nowDate) {
  return entry.status !== 'blocked' && !entry.isOt && elapsedRatio(entry, todayKey, nowDate) >= 1
}

export function isElapsedPartial(entry, todayKey, nowDate) {
  const ratio = elapsedRatio(entry, todayKey, nowDate)
  return ratio > 0 && ratio < 1
}

// === ช่วงเวลาว่างและการชนกันของคิว ===
export function availableWindowsFor(entries, staffId, dayKey, todayKey = dayKey) {
  const bounds = shiftBoundsFor(staffId, dayKey, todayKey)
  if (bounds.onLeave) return []

  const busy = entries
    .filter(entry => entry.date === dayKey && entry.staffId === staffId)
    .map(entry => ({ start: entry.start, end: entry.end }))
  busy.push({ start: lunchStart, end: lunchEnd })
  busy.sort((first, second) => first.start - second.start)

  const windows = []
  let cursor = bounds.start
  for (const item of busy) {
    if (item.start > cursor) windows.push({ start: cursor, end: Math.min(item.start, bounds.end) })
    if (item.end > cursor) cursor = item.end
  }
  if (cursor < bounds.end) windows.push({ start: cursor, end: bounds.end })
  return windows
}

export function openSlotsFor(person, isToday = false) {
  if (isToday && person.status === 'leave') return []
  const bounds = shiftBoundsFor(person, isToday ? 'today' : 'other', isToday ? 'today' : '')
  const taken = new Set()
  for (let minute = lunchStart; minute < lunchEnd; minute += slotMinutes) {
    taken.add(minute)
  }
  for (const item of person.entries) {
    for (let minute = item.start; minute < item.end; minute += slotMinutes) {
      taken.add(minute)
    }
  }
  return times
    .slice(0, -1)
    .filter(minute => minute >= bounds.start && minute < bounds.end && !taken.has(minute))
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
  const bounds = shiftBoundsFor(staffId, dayKey, todayKey)
  if (bounds.onLeave) {
    return {
      segments: [{ kind: 'leave', start: regularStartMinute, end: regularEndMinute }],
      queueCount: 0,
      badge: { kind: 'leave', text: 'ลางาน' },
      freeLabel: '',
    }
  }

  const windowStart = Math.min(regularStartMinute, bounds.start)
  const windowEnd = Math.max(regularEndMinute, bounds.end)
  const dayItems = entries
    .filter(entry => entry.date === dayKey && entry.staffId === staffId)
    .sort((first, second) => first.start - second.start)

  const segments = []
  let cursor = windowStart
  for (const item of dayItems) {
    if (item.start > cursor) {
      segments.push({ kind: 'available', start: cursor, end: item.start })
    }
    segments.push({
      kind: effectiveStatus(item, todayKey, nowDate),
      start: Math.max(windowStart, item.start),
      end: Math.min(windowEnd, item.end),
    })
    cursor = Math.max(cursor, item.end)
  }
  if (cursor < windowEnd) {
    segments.push({ kind: 'available', start: cursor, end: windowEnd })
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

  const freeMinutes = availableWindowsFor(entries, staffId, dayKey, todayKey).reduce(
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

// แบ่งแถบพักเที่ยงเป็นช่วงคอลัมน์ต่อเนื่อง โดยข้ามล่ามที่ลางานทั้งวัน
// คืนค่า [{ start: index คอลัมน์แรก (เริ่ม 0), span, showLabel }] — ป้ายแสดงเฉพาะช่วงที่กว้างที่สุด
export function lunchSegmentsFor(people) {
  const segments = []
  people.forEach((person, index) => {
    if (person.onLeave) return
    const last = segments[segments.length - 1]
    if (last && last.start + last.span === index) last.span += 1
    else segments.push({ start: index, span: 1, showLabel: false })
  })
  const widest = segments.reduce((best, item) => (!best || item.span > best.span ? item : best), null)
  if (widest) widest.showLabel = true
  return segments
}
