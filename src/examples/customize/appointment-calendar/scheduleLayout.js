import { createTranslator, customizeLocale } from '../shared/customizeLocale.js'
import { formatDurationCompact, formatRange } from '../shared/dateUtils.js'
import { getLocalizedMeetingService, getStatusLabel, sameId, toMinutes } from '../shared/scheduleHelpers.js'
import {
  dailyHighHours,
  dailyLowHours,
  defaultLunch,
  firstMinute,
  lastMinute,
  regularEndMinute,
  regularStartMinute,
  slotMinutes,
  times,
  weeklyHighPercent,
} from './scheduleConstants.js'

// === เตรียมรายการจองจาก API ===
/**
 * แปลงรายการจอง 1 รายการให้พร้อมใช้ในตาราง
 * - start / end รับได้ทั้งนาทีของวัน (570) และข้อความ ('09:30')
 * - isMine: เป็นคิวของผู้ใช้ที่ล็อกอินหรือไม่ (เทียบ requesterId ก่อน ถ้าไม่มีใช้ชื่อผู้จอง)
 */
export function normalizeEntry(entry, { staffMap = {}, currentUser = null } = {}) {
  const hasIds = entry.requesterId != null && currentUser?.id != null
  const isMine = hasIds
    ? sameId(entry.requesterId, currentUser.id)
    : Boolean(currentUser?.name) && entry.name === currentUser.name
  return {
    code: '',
    name: '',
    service: '',
    department: '',
    location: '',
    phone: '',
    note: '',
    isPrivate: false,
    isOt: false,
    ...entry,
    staffId: staffMap[entry.staffId]?.id ?? entry.staffId,
    status: entry.status || 'confirmed',
    start: toMinutes(entry.start, regularStartMinute),
    end: toMinutes(entry.end, regularStartMinute + slotMinutes),
    isMine: entry.isMine ?? isMine,
  }
}

/** แปลงช่วงพักเที่ยงจาก { start: '12:00', end: '12:40' } เป็นนาที (null = ไม่มีพักเที่ยง) */
export function normalizeLunch(lunchBreak) {
  if (!lunchBreak) return { start: 0, end: 0 }
  return {
    start: toMinutes(lunchBreak.start, defaultLunch.start),
    end: toMinutes(lunchBreak.end, defaultLunch.end),
  }
}

export function overlapsLunch(start, end, lunch) {
  return start < lunch.end && end > lunch.start
}

// === ขอบเขตเวลาปฏิบัติงานของล่ามแต่ละคน (รองรับ Flex, OT และวันลา) ===
const clampToGrid = minute => Math.min(lastMinute, Math.max(firstMinute, minute))

/**
 * เวลาทำงานของล่ามในวันที่กำหนด
 * - person.dayShifts['YYYY-MM-DD'] = { start, end, isOt? } หรือ { onLeave: true } ใช้ก่อนเสมอ
 * - ถ้าไม่มี: วันนี้ดูจาก status 'leave' และ otInfo วันอื่นใช้กะประจำ
 */
export function shiftBoundsFor(person, dayKey, todayKey) {
  const regular = { start: regularStartMinute, end: regularEndMinute, onLeave: false, otEnd: null }
  if (!person) return regular
  const start = toMinutes(person.shiftStart, regularStartMinute)
  const end = toMinutes(person.shiftEnd, regularEndMinute)
  const override = person.dayShifts?.[dayKey]
  if (override) {
    if (override.onLeave) return { ...regular, onLeave: true }
    const dayEnd = toMinutes(override.end, end)
    return {
      start: clampToGrid(toMinutes(override.start, start)),
      end: clampToGrid(dayEnd),
      onLeave: false,
      otEnd: override.isOt ? dayEnd : null,
    }
  }
  const isToday = Boolean(dayKey) && dayKey === todayKey
  if (isToday && person.status === 'leave') return { ...regular, onLeave: true }
  const otEnd = isToday && person.otInfo ? toMinutes(person.otInfo.end, end) : null
  return { start: clampToGrid(start), end: clampToGrid(Math.max(end, otEnd ?? end)), onLeave: false, otEnd }
}

export function offShiftBandsFor(bounds) {
  if (bounds.onLeave) return []
  const bands = []
  if (bounds.start > firstMinute) bands.push({ start: firstMinute, end: bounds.start })
  if (bounds.end < lastMinute) bands.push({ start: bounds.end, end: lastMinute })
  return bands
}

// === ตำแหน่งแถวบนกริดและสถานะตามเวลาจริง ===
export function rowAt(minutes) {
  return (minutes - firstMinute) / slotMinutes + 1
}

/** ค่า grid-row ของช่วงเวลา (เวลาที่ไม่ลงช่องพอดีจะขยายให้เต็มช่อง และไม่ล้นออกนอกตาราง) */
export function gridRowFor(start, end) {
  const top = Math.min(clampToGrid(start), lastMinute - slotMinutes)
  const bottom = Math.max(clampToGrid(end), top + slotMinutes)
  return `${Math.floor(rowAt(top))} / ${Math.ceil(rowAt(bottom))}`
}

export function effectiveStatus(entry, todayKey, nowDate) {
  if (entry.isOt) return 'ot'
  if (entry.status === 'blocked') return 'blocked'
  if (entry.dateKey < todayKey) return 'completed'
  if (entry.dateKey === todayKey) {
    const minute = nowDate.getHours() * 60 + nowDate.getMinutes()
    if (minute >= entry.end) return 'completed'
  }
  return entry.status === 'completed' ? 'confirmed' : entry.status
}

/** สถานะที่ใช้กับตัวกรอง (งาน OT นับตามสถานะการจองจริง) */
export function filterStatusFor(entry, todayKey, nowDate) {
  return entry.isOt ? entry.status : effectiveStatus(entry, todayKey, nowDate)
}

export function elapsedRatio(entry, todayKey, nowDate) {
  if (entry.status === 'blocked' || entry.isOt) return 0
  if (entry.dateKey < todayKey) return 1
  if (entry.dateKey > todayKey) return 0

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
export function availableWindowsFor(entries, person, dayKey, todayKey = dayKey, lunch = defaultLunch) {
  const bounds = shiftBoundsFor(person, dayKey, todayKey)
  if (bounds.onLeave) return []

  const busy = entries
    .filter(entry => entry.dateKey === dayKey && entry.staffId === person?.id)
    .map(entry => ({ start: entry.start, end: entry.end }))
  if (lunch.end > lunch.start) busy.push({ ...lunch })
  busy.sort((first, second) => first.start - second.start)

  const windows = []
  let cursor = bounds.start
  for (const item of busy) {
    if (cursor >= bounds.end) break
    if (item.start > cursor) windows.push({ start: cursor, end: Math.min(item.start, bounds.end) })
    if (item.end > cursor) cursor = item.end
  }
  if (cursor < bounds.end) windows.push({ start: cursor, end: bounds.end })
  return windows
}

export function openSlotsFor(person, lunch = defaultLunch) {
  const bounds = person.bounds ?? shiftBoundsFor(person)
  if (bounds.onLeave) return []
  const taken = new Set()
  const busy = lunch.end > lunch.start ? [lunch, ...person.entries] : person.entries
  for (const item of busy) {
    const firstSlot = firstMinute + Math.floor((item.start - firstMinute) / slotMinutes) * slotMinutes
    for (let minute = firstSlot; minute < item.end; minute += slotMinutes) {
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
      existing.dateKey === candidate.dateKey &&
      existing.staffId === candidate.staffId &&
      existing.start < candidate.end &&
      existing.end > candidate.start,
  )
}

const t = createTranslator('scheduleLayout')

/** ข้อความจาก API: เป็นข้อความธรรมดา หรือ { th, en, ja } ก็ได้ */
export function localizeCalendarText(text, locale = customizeLocale.value) {
  return getLocalizedMeetingService(text, locale)
}

// === ป้ายคำอธิบายและข้อมูลสรุปรายสัปดาห์ ===
export function entryLabel(entry, todayKey, nowDate) {
  const locale = customizeLocale.value
  const parts = entry.status === 'blocked'
    ? [localizeCalendarText(entry.name, locale), formatRange(entry.start, entry.end), getStatusLabel(entry.status, { locale })]
    : [
        localizeCalendarText(entry.service, locale),
        localizeCalendarText(entry.name, locale),
        formatRange(entry.start, entry.end),
        getStatusLabel(effectiveStatus(entry, todayKey, nowDate), { locale }),
      ]
  if (entry.department || entry.location) {
    parts.push([entry.department, entry.location].filter(Boolean).join(' · '))
  }
  return parts.filter(Boolean).join(', ')
}

export function buildWeekCellData(entries, dayKey, person, { todayKey, nowDate, lunch = defaultLunch }) {
  const locale = customizeLocale.value
  const bounds = shiftBoundsFor(person, dayKey, todayKey)
  if (bounds.onLeave) {
    return {
      segments: [{ kind: 'leave', start: regularStartMinute, end: regularEndMinute }],
      queueCount: 0,
      badge: { kind: 'leave', text: t('leave', null, locale) },
      freeLabel: '',
    }
  }

  const windowStart = Math.min(regularStartMinute, bounds.start)
  const windowEnd = Math.max(regularEndMinute, bounds.end)
  const dayItems = entries
    .filter(entry => entry.dateKey === dayKey && entry.staffId === person.id)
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

  let badge = { kind: 'available', text: t('available', null, locale) }
  if (pendingCount > 0) badge = { kind: 'pending', text: t('pendingBadge', { n: pendingCount }, locale) }
  else if (confirmedCount > 0) badge = { kind: 'confirmed', text: getStatusLabel('confirmed', { locale }) }
  else if (completedCount > 0) badge = { kind: 'completed', text: getStatusLabel('completed', { locale }) }
  else if (blockedCount > 0) badge = { kind: 'blocked', text: t('blockedBadge', { n: blockedCount }, locale) }

  const freeMinutes = availableWindowsFor(entries, person, dayKey, todayKey, lunch).reduce(
    (sum, win) => sum + (win.end - win.start),
    0,
  )

  return {
    segments,
    queueCount: bookings.length,
    badge,
    freeLabel: dayKey < todayKey ? '' : t('freeWindow', { duration: formatDurationCompact(freeMinutes, locale) }, locale),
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

// === คำนวณชั่วโมงปฏิบัติงานและแผนปรับสมดุลอัตโนมัติ (อ้างอิง Penpot) ===
export function sumBookingHours(items) {
  const minutes = items
    .filter(entry => entry.status !== 'blocked')
    .reduce((total, entry) => total + Math.max(0, entry.end - entry.start), 0)
  return Math.round((minutes / 60) * 10) / 10
}

export function dailyHoursTone(hours) {
  if (hours >= dailyHighHours) return 'high'
  if (hours >= dailyLowHours) return 'normal'
  return 'low'
}

export function weeklyHoursTone(hours, baseHours) {
  if (baseHours <= 0) return 'low'
  return (hours / baseHours) * 100 >= weeklyHighPercent ? 'high' : 'low'
}

export function formatHoursShort(value, locale = customizeLocale.value) {
  const rounded = Math.round(value * 10) / 10
  const formatted = Number.isInteger(rounded) ? rounded : rounded.toFixed(1)
  if (locale === 'en') return `${formatted}h`
  if (locale === 'ja') return `${formatted}時間`
  return `${formatted} ชม.`
}

/**
 * วางแผนย้ายคิวอัตโนมัติโดยไม่เปลี่ยนเวลาลูกค้า (ล็อกงานที่เสร็จสิ้นแล้ว, ไม่ว่าง และ OT)
 * includePast = true: ถ้าคิวของวันนี้ผ่านเวลาไปหมดแล้ว ให้ลองปรับสมดุลจากคิวเหล่านั้นแทน (ใช้ในตัวอย่าง)
 */
export function planAutoBalance(allEntries, { staffList, dayKey, todayKey, nowDate, lunch = defaultLunch, includePast = false }) {
  const activeStaff = staffList.filter(person => !shiftBoundsFor(person, dayKey, todayKey).onLeave)

  function runPass(respectClock) {
    const working = allEntries.map(entry => ({ ...entry }))
    const dayItems = () => working.filter(entry => entry.dateKey === dayKey)
    const hoursMap = () => Object.fromEntries(
      staffList.map(person => [person.id, sumBookingHours(dayItems().filter(e => e.staffId === person.id))]),
    )

    const beforeHours = hoursMap()
    const moves = []

    for (let step = 0; step < 6; step += 1) {
      const current = hoursMap()
      const movable = dayItems().filter(entry => {
        if (entry.status === 'blocked' || entry.isOt || entry.status === 'completed') return false
        if (!respectClock) return true
        const eff = effectiveStatus(entry, todayKey, nowDate)
        return eff !== 'completed' && !isElapsedPartial(entry, todayKey, nowDate)
      })

      let bestMove = null
      for (const entry of movable) {
        const durationHrs = Math.round(((entry.end - entry.start) / 60) * 10) / 10
        const fromHours = current[entry.staffId] ?? 0
        for (const candidate of activeStaff) {
          if (candidate.id === entry.staffId) continue
          const bounds = shiftBoundsFor(candidate, dayKey, todayKey)
          if (entry.start < bounds.start || entry.end > bounds.end) continue
          if (overlapsLunch(entry.start, entry.end, lunch)) continue
          if (hasScheduleConflict(working, { ...entry, staffId: candidate.id })) continue

          const toHours = current[candidate.id] ?? 0
          // ย้ายเมื่อช่วยลดช่องว่างระหว่างต้นทางกับปลายทางอย่างน้อย 0.5 ชม.
          const beforeGap = fromHours - toHours
          const afterGap = Math.abs((fromHours - durationHrs) - (toHours + durationHrs))
          const gain = beforeGap - afterGap
          if (gain >= 0.5 && (!bestMove || gain > bestMove.gain || (gain === bestMove.gain && toHours < bestMove.toBefore))) {
            bestMove = {
              entryId: entry.id,
              service: entry.service,
              customer: entry.name,
              start: entry.start,
              end: entry.end,
              durationHours: durationHrs,
              fromStaffId: entry.staffId,
              toStaffId: candidate.id,
              fromBefore: fromHours,
              fromAfter: Math.round((fromHours - durationHrs) * 10) / 10,
              toBefore: toHours,
              toAfter: Math.round((toHours + durationHrs) * 10) / 10,
              gain,
            }
          }
        }
      }

      if (!bestMove) break
      const target = working.find(e => e.id === bestMove.entryId)
      target.staffId = bestMove.toStaffId
      moves.push(bestMove)
    }

    return { working, beforeHours, afterHours: hoursMap(), moves }
  }

  let result = runPass(true)
  if (includePast && result.moves.length === 0 && dayKey === todayKey) {
    result = runPass(false)
  }

  const { working, beforeHours, afterHours, moves } = result
  // เรียงรายการย้ายตามเวลาเริ่ม (เช้า → เย็น) เพื่อให้หมายเลขลูกศร 1–N ไล่จากบนลงล่าง
  moves.sort((a, b) => a.start - b.start || a.end - b.end || String(a.entryId).localeCompare(String(b.entryId), undefined, { numeric: true }))

  const stats = (map) => {
    const vals = activeStaff.map(p => map[p.id] ?? 0)
    const max = vals.length ? Math.max(...vals) : 0
    const min = vals.length ? Math.min(...vals) : 0
    return {
      overloaded: vals.filter(h => h >= dailyHighHours).length,
      normal: vals.filter(h => h >= dailyLowHours && h < dailyHighHours).length,
      spread: Math.round((max - min) * 10) / 10,
    }
  }

  return {
    moves,
    previewEntries: working,
    beforeHours,
    afterHours,
    beforeStats: stats(beforeHours),
    afterStats: stats(afterHours),
  }
}
