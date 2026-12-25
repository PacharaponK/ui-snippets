import { filterStatusFor, overlapsLunch, shiftBoundsFor, sumBookingHours } from '../appointment-calendar/scheduleLayout.js'
import { createTranslator, customizeLocale } from '../shared/customizeLocale.js'
import {
  addDays,
  dateKey,
  isWeekend,
  monthTitleFormat,
  parseDateKey,
  shortDateRange,
  startOfWeek,
  weekdayShortFormat,
} from '../shared/dateUtils.js'

// === ตัวเลข KPI และจำนวนในตัวกรอง คำนวณจากรายการจองที่โหลดมา (ไม่มี mock data) ===

const t = createTranslator('scheduleStats')

const URGENT_MINUTES = 120
const numberFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 })

/** ช่วงวันที่ต้องโหลดจาก API ของเดือนที่เปิดอยู่: ครบทุกช่องของปฏิทินเดือน (6 สัปดาห์) */
export function monthGridRange(date) {
  const start = startOfWeek(new Date(date.getFullYear(), date.getMonth(), 1))
  return { startDateKey: dateKey(start), endDateKey: dateKey(addDays(start, 41)) }
}

/** วันแรกและวันสุดท้ายของช่วงที่กำลังดู (period = 'day' | 'week' | 'month') */
export function periodRange(period, date) {
  if (period === 'week') {
    const start = startOfWeek(date)
    return { startKey: dateKey(start), endKey: dateKey(addDays(start, 4)) }
  }
  if (period === 'month') {
    return {
      startKey: dateKey(new Date(date.getFullYear(), date.getMonth(), 1)),
      endKey: dateKey(new Date(date.getFullYear(), date.getMonth() + 1, 0)),
    }
  }
  return { startKey: dateKey(date), endKey: dateKey(date) }
}

const entriesBetween = (entries, startKey, endKey) =>
  entries.filter(entry => entry.dateKey >= startKey && entry.dateKey <= endKey)

/** จำนวนรายการแยกตามสถานะและตามล่าม ใช้แสดงท้ายแถวในตัวกรอง */
export function countEntries(entries, { period, date, now }) {
  const { startKey, endKey } = periodRange(period, date)
  const todayKey = dateKey(now)
  const byStatus = {}
  const byStaff = {}
  for (const entry of entriesBetween(entries, startKey, endKey)) {
    const status = filterStatusFor(entry, todayKey, now)
    byStatus[status] = (byStatus[status] ?? 0) + 1
    if (status !== 'blocked') byStaff[entry.staffId] = (byStaff[entry.staffId] ?? 0) + 1
  }
  return { byStatus, byStaff }
}

function workdaysBetween(startKey, endKey, holidayKeys) {
  const days = []
  let holidays = 0
  for (let day = parseDateKey(startKey); dateKey(day) <= endKey; day = addDays(day, 1)) {
    if (isWeekend(day)) continue
    if (holidayKeys.has(dateKey(day))) holidays += 1
    else days.push(dateKey(day))
  }
  return { days, holidays }
}

/** ชั่วโมงทำงานของทีมทั้งหมดในช่วง (หักพักเที่ยงและวันลา) */
function capacityHours(staffList, days, todayKey, lunch) {
  let minutes = 0
  for (const day of days) {
    for (const person of staffList) {
      const bounds = shiftBoundsFor(person, day, todayKey)
      if (bounds.onLeave) continue
      minutes += bounds.end - bounds.start
      if (overlapsLunch(bounds.start, bounds.end, lunch)) minutes -= lunch.end - lunch.start
    }
  }
  return Math.max(0, minutes / 60)
}

function weekdayName(date, locale) {
  if (locale === 'th') return new Intl.DateTimeFormat('th-TH', { weekday: 'long' }).format(date).replace(/^วัน/, '')
  return weekdayShortFormat.format(date, locale)
}

/** '+12% จากอังคารก่อน' (ไม่มีข้อมูลช่วงก่อนหน้า = null) */
function changeBadge(current, previous, comparedTo) {
  if (!previous) return null
  const percent = ((current - previous) / previous) * 100
  return { text: t('change', { pct: `${percent >= 0 ? '+' : '−'}${numberFormat.format(Math.abs(percent))}`, comparedTo }), up: percent >= 0 }
}

/**
 * สร้างตัวชี้วัด 1 ช่วงเวลาสำหรับ ScheduleKpiCards
 * @param {'day'|'week'|'month'} period
 * @param {object} options
 * @param {object[]} options.entries    รายการจองที่ผ่าน normalizeEntry แล้ว
 * @param {object[]} options.staffList
 * @param {Set<string>} options.holidayKeys
 * @param {Date} options.date           วันที่ที่เลือกในปฏิทิน
 * @param {Date} options.now            เวลาไทยปัจจุบัน
 * @param {{ start: number, end: number }} options.lunch
 * @param {number} [options.previousMonthHours] ชั่วโมงรวมของเดือนก่อน (ไม่ส่ง = ไม่แสดงการเปรียบเทียบรายเดือน)
 */
export function buildSchedulePeriod(period, { entries, staffList, holidayKeys, date, now, lunch, previousMonthHours = 0 }) {
  const locale = customizeLocale.value
  const todayKey = dateKey(now)
  const { startKey, endKey } = periodRange(period, date)
  const isCurrent = todayKey >= startKey && todayKey <= endKey
  const items = entriesBetween(entries, startKey, endKey)
  const bookings = items.filter(entry => entry.status !== 'blocked')
  const pendingItems = bookings.filter(entry => filterStatusFor(entry, todayKey, now) === 'pending')
  const { byStatus } = countEntries(entries, { period, date, now })
  const { days, holidays } = workdaysBetween(startKey, endKey, holidayKeys)
  const hours = sumBookingHours(items)
  const capacity = capacityHours(staffList, days, todayKey, lunch)

  const range = period === 'month' ? monthTitleFormat.format(date, locale) : shortDateRange(startKey, endKey, locale)
  const titled = name => (isCurrent ? t(`${name}_${period}`) : t(`${name}_range`, { range }))

  // === เทียบกับช่วงก่อนหน้า (ใช้เฉพาะเมื่ออยู่ในข้อมูลที่โหลดมาแล้ว) ===
  const isLoaded = key => key >= monthGridRange(date).startDateKey
  const previousStart = dateKey(addDays(parseDateKey(startKey), -7))
  const previous = period !== 'month' && isLoaded(previousStart)
    ? entriesBetween(entries, previousStart, dateKey(addDays(parseDateKey(endKey), -7))).filter(entry => entry.status !== 'blocked')
    : []
  const comparedTo = period === 'day'
    ? t('lastWeekday', { weekday: weekdayName(date, locale) })
    : t(period === 'week' ? 'lastWeek' : 'lastMonth')
  const bookingChange = period === 'day' ? changeBadge(bookings.length, previous.length, comparedTo) : null
  const hoursChange = changeBadge(hours, period === 'month' ? previousMonthHours : sumBookingHours(previous), comparedTo)

  // === ล่ามที่พร้อมทำงาน / มีงานในช่วงนี้ ===
  const leaveCount = period === 'day'
    ? staffList.filter(person => shiftBoundsFor(person, startKey, todayKey).onLeave).length
    : 0
  const busyCount = new Set(bookings.map(entry => entry.staffId)).size
  const staffParams = { count: period === 'day' ? staffList.length - leaveCount : busyCount, total: staffList.length }

  // === รายการรอยืนยัน ===
  const nowMinute = now.getHours() * 60 + now.getMinutes()
  const countPending = (from, to) => entriesBetween(pendingItems, from, to).length
  const tomorrowKey = dateKey(addDays(now, 1))
  const week = periodRange('week', now)
  let pendingBadge = null
  let pendingSub = t('pendingOfTotal', { total: bookings.length })
  if (isCurrent && pendingItems.length) {
    if (period === 'day') {
      const urgent = pendingItems.filter(entry => entry.start >= nowMinute && entry.start - nowMinute <= URGENT_MINUTES).length
      if (urgent) {
        pendingBadge = t('urgent', { count: urgent })
        pendingSub = t('startsSoon', { count: urgent, hours: URGENT_MINUTES / 60 })
      }
    } else if (period === 'week') {
      const today = countPending(todayKey, todayKey)
      const tomorrow = countPending(tomorrowKey, tomorrowKey)
      pendingBadge = t('pendingToday', { count: today })
      pendingSub = t('pendingTomorrow', { tomorrow, rest: pendingItems.length - today - tomorrow })
    } else {
      const thisWeek = countPending(week.startKey, week.endKey)
      pendingBadge = t('pendingThisWeek', { count: thisWeek })
      pendingSub = t('pendingLater', { count: pendingItems.length - thisWeek })
    }
  }

  return {
    id: period,
    bookingTitle: titled('bookings'),
    bookingCount: bookings.length,
    bookingBadge: period === 'day'
      ? bookingChange?.text ?? null
      : t(holidays ? 'workdaysWithHoliday' : 'workdays', { days: days.length, holidays }),
    bookingBadgeTone: bookingChange?.up ? 'green' : 'neutral',
    bookingSub: t('statusSummary', {
      confirmed: byStatus.confirmed ?? 0,
      pending: byStatus.pending ?? 0,
      completed: byStatus.completed ?? 0,
    }),
    utilTitle: t(period === 'day' ? 'utilization' : 'avgUtilization'),
    utilization: capacity > 0 ? Math.min(100, Math.round((hours / capacity) * 100)) : 0,
    utilBadge: t(period === 'day' ? (leaveCount ? 'staffReadyWithLeave' : 'staffReady') : 'staffBusy', { ...staffParams, leave: leaveCount }),
    hoursTitle: titled('hours'),
    totalHours: t('hoursText', { hours: numberFormat.format(hours) }),
    hoursBadge: hoursChange?.text ?? null,
    hoursBadgeTone: hoursChange?.up ? 'green' : 'neutral',
    avgText: t('avgPerBooking', {
      minutes: bookings.length ? Math.round((hours * 60) / bookings.length) : 0,
      capacity: numberFormat.format(capacity),
    }),
    pendingTitle: titled('pending'),
    pendingValue: t('itemCount', { count: pendingItems.length }),
    pendingBadge,
    pendingSub,
  }
}
