import { createTranslator, customizeLocale } from '../shared/customizeLocale.js'
import { formatDurationCompact, formatRange } from '../shared/dateUtils.js'
import { getLocalizedMeetingService, getStatusLabel, staff } from '../shared/scheduleData.js'
import {
  firstMinute,
  lastMinute,
  lunchEnd,
  lunchStart,
  regularEndMinute,
  regularStartMinute,
  slotMinutes,
  times,
} from './calendarSeedData.js'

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

/** ค่า grid-row ของช่วงเวลา (เวลาที่ไม่ลงช่องพอดีจะขยายให้เต็มช่อง) */
export function gridRowFor(start, end) {
  return `${Math.floor(rowAt(start))} / ${Math.ceil(rowAt(end))}`
}

export function effectiveStatus(entry, todayKey, nowDate) {
  if (entry.isOt) return 'ot'
  if (entry.status === 'blocked') return 'blocked'
  if (entry.date < todayKey) return 'completed'
  if (entry.date === todayKey) {
    const minute = nowDate.getHours() * 60 + nowDate.getMinutes()
    if (minute >= entry.end) return 'completed'
  }
  return entry.status === 'completed' ? 'confirmed' : entry.status
}

export function elapsedRatio(entry, todayKey, nowDate) {
  if (entry.status === 'blocked' || entry.isOt) return 0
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
      existing.date === candidate.date &&
      existing.staffId === candidate.staffId &&
      existing.start < candidate.end &&
      existing.end > candidate.start,
  )
}

const t = createTranslator('scheduleLayout')

const EXTRA_CALENDAR_TEXT_I18N = {
  'อบรมคำศัพท์': { th: 'อบรมคำศัพท์', en: 'Terminology Training', ja: '専門用語研修' },
  'เตรียมคำศัพท์เฉพาะ': { th: 'เตรียมคำศัพท์เฉพาะ', en: 'Terminology Prep', ja: '専門用語準備' },
  'แปลเอกสารประกอบ': { th: 'แปลเอกสารประกอบ', en: 'Reference Doc Translation', ja: '関連資料翻訳' },
  'ประชุมคู่ค้า': { th: 'ประชุมคู่ค้า', en: 'Partner Meeting', ja: 'パートナー会議' },
  'คู่ค้าต่างประเทศ': { th: 'คู่ค้าต่างประเทศ', en: 'Overseas Partner', ja: '海外パートナー' },
  'ประชุมวางแผนการตลาดไตรมาส 4 มีสไลด์นำเสนอประกอบ': {
    th: 'ประชุมวางแผนการตลาดไตรมาส 4 มีสไลด์นำเสนอประกอบ',
    en: 'Q4 marketing planning meeting with presentation slides',
    ja: '第4四半期マーケティング計画会議（プレゼン資料あり）',
  },
  'พาแขกต่างชาติเที่ยวชมสถานที่สำคัญรอบเมือง': {
    th: 'พาแขกต่างชาติเที่ยวชมสถานที่สำคัญรอบเมือง',
    en: 'Accompany international guests on a city highlights tour',
    ja: '海外ゲストの市内名所視察アテンド',
  },
  'คำขอจองด่วนเริ่มภายใน 2 ชั่วโมง': {
    th: 'คำขอจองด่วนเริ่มภายใน 2 ชั่วโมง',
    en: 'Urgent booking request starting within 2 hours',
    ja: '2時間以内に開始する緊急予約リクエスト',
  },
  'อนุมัติ OT ล่วงเวลา 17:00 – 18:00 น.': {
    th: 'อนุมัติ OT ล่วงเวลา 17:00 – 18:00 น.',
    en: 'Approved overtime 17:00 – 18:00',
    ja: '残業承認済み 17:00 – 18:00',
  },
}

export function localizeCalendarText(text, locale = customizeLocale.value) {
  if (!text) return ''
  if (text.startsWith('OT · ')) {
    return `OT · ${localizeCalendarText(text.slice(5), locale)}`
  }
  const extra = EXTRA_CALENDAR_TEXT_I18N[text]
  if (extra) return extra[locale] ?? extra.en ?? extra.th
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

export function buildWeekCellData(entries, dayKey, staffId, todayKey, nowDate) {
  const locale = customizeLocale.value
  const bounds = shiftBoundsFor(staffId, dayKey, todayKey)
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

  let badge = { kind: 'available', text: t('available', null, locale) }
  if (pendingCount > 0) badge = { kind: 'pending', text: t('pendingBadge', { n: pendingCount }, locale) }
  else if (confirmedCount > 0) badge = { kind: 'confirmed', text: getStatusLabel('confirmed', { locale }) }
  else if (completedCount > 0) badge = { kind: 'completed', text: getStatusLabel('completed', { locale }) }
  else if (blockedCount > 0) badge = { kind: 'blocked', text: t('blockedBadge', { n: blockedCount }, locale) }

  const freeMinutes = availableWindowsFor(entries, staffId, dayKey, todayKey).reduce(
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
  if (hours >= 7) return 'high'
  if (hours >= 5) return 'normal'
  return 'low'
}

export function weeklyHoursTone(hours, baseHours) {
  if (baseHours <= 0) return 'low'
  return (hours / baseHours) * 100 >= 80 ? 'high' : 'low'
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
 * หากเป็นช่วงท้ายวันจนงานส่วนใหญ่ผ่านเวลาไปแล้ว จะจำลองปรับสมดุลจากคิวที่ยังไม่ถูกตั้งสถานะเป็น completed
 */
export function planAutoBalance(allEntries, dayKey, todayKey, nowDate) {
  const activeStaff = staff.filter(person => !shiftBoundsFor(person, dayKey, todayKey).onLeave)

  function runPass(respectClock) {
    const working = allEntries.map(entry => ({ ...entry }))
    const dayItems = () => working.filter(entry => entry.date === dayKey)
    const hoursMap = () => Object.fromEntries(
      staff.map(person => [person.id, sumBookingHours(dayItems().filter(e => e.staffId === person.id))]),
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
          if (entry.start < lunchEnd && entry.end > lunchStart) continue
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
  // หากเปิดทดสอบในช่วงบ่ายแก่ๆ/ค่ำของวันนี้จนคิวผ่านเวลาไปหมดแล้ว ให้ปรับสมดุลจากคิวที่สถานะยังไม่ completed
  if (result.moves.length === 0 && dayKey === todayKey) {
    result = runPass(false)
  }

  const { working, beforeHours, afterHours, moves } = result
  // เรียงรายการย้ายตามเวลาเริ่ม (เช้า → เย็น) เพื่อให้หมายเลขลูกศร 1–N ไล่จากบนลงล่าง
  moves.sort((a, b) => a.start - b.start || a.end - b.end || a.entryId - b.entryId)

  const stats = (map) => {
    const vals = activeStaff.map(p => map[p.id] ?? 0)
    const max = vals.length ? Math.max(...vals) : 0
    const min = vals.length ? Math.min(...vals) : 0
    return {
      overloaded: vals.filter(h => h >= 7).length,
      normal: vals.filter(h => h >= 5 && h < 7).length,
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
