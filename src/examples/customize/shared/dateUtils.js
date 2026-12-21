import { customizeLocale } from './customizeLocale.js'

// === รายชื่อเดือนและวันประจำสัปดาห์ 3 ภาษา (TH / EN / JA) ===
export const thaiShortMonths = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']
export const thaiLongMonths = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม',
]
export const thaiShortWeekdays = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.']

const SHORT_MONTHS = {
  th: thaiShortMonths,
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ja: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
}

const LONG_MONTHS = {
  th: thaiLongMonths,
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  ja: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
}

const SHORT_WEEKDAYS_SUN = {
  th: thaiShortWeekdays,
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  ja: ['日', '月', '火', '水', '木', '金', '土'],
}

const MON_WEEKDAYS = {
  th: ['จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส', 'อา'],
  en: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
  ja: ['月', '火', '水', '木', '金', '土', '日'],
}

const INTL_LOCALE = {
  th: 'th-TH',
  en: 'en-US',
  ja: 'ja-JP',
}

function getIntl(locale = customizeLocale.value) {
  return INTL_LOCALE[locale] || 'th-TH'
}

export function getShortMonths(locale = customizeLocale.value) {
  return SHORT_MONTHS[locale] || SHORT_MONTHS.th
}

export function getLongMonths(locale = customizeLocale.value) {
  return LONG_MONTHS[locale] || LONG_MONTHS.th
}

export function getMonWeekdays(locale = customizeLocale.value) {
  return MON_WEEKDAYS[locale] || MON_WEEKDAYS.th
}

export function formatYearLabel(year, locale = customizeLocale.value) {
  if (locale === 'th') return `พ.ศ. ${year + 543}`
  if (locale === 'ja') return `${year}年`
  return String(year)
}

function makeDynamicFormatter(options) {
  const cache = new Map()
  return {
    format(date, locale = customizeLocale.value) {
      const code = getIntl(locale)
      if (!cache.has(code)) {
        cache.set(code, new Intl.DateTimeFormat(code, options))
      }
      return cache.get(code).format(date)
    },
  }
}

export const timeFormat = new Intl.DateTimeFormat('th-TH', { hour: '2-digit', minute: '2-digit', hour12: false })
export const dayTitleFormat = makeDynamicFormatter({ weekday: 'long', day: 'numeric', month: 'long' })
export const fullDateFormat = makeDynamicFormatter({ weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })
export const monthTitleFormat = makeDynamicFormatter({ month: 'long', year: 'numeric' })
export const monthShortFormat = makeDynamicFormatter({ month: 'short', year: 'numeric' })
export const monthDayFormat = makeDynamicFormatter({ day: 'numeric', month: 'short' })
export const weekdayShortFormat = makeDynamicFormatter({ weekday: 'short' })

// === ฟังก์ชันคำนวณเวลาและคีย์วันที่ ===
export function timeAt(minutes) {
  return new Date(2000, 0, 1, 0, minutes)
}

export function formatTime(minutes) {
  return timeFormat.format(timeAt(minutes))
}

export function formatRange(start, end) {
  return `${formatTime(start)} – ${formatTime(end)}`
}

export function formatDurationCompact(minutes, locale = customizeLocale.value) {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (locale === 'en') {
    if (hours && mins) return `${hours}h ${mins}m`
    if (hours) return `${hours}h`
    return `${mins} min`
  }
  if (locale === 'ja') {
    if (hours && mins) return `${hours}時間${mins}分`
    if (hours) return `${hours}時間`
    return `${mins}分`
  }
  if (hours && mins) return `${hours} ชม. ${mins} น.`
  if (hours) return `${hours} ชม.`
  return `${mins} นาที`
}

export function dateKey(date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(part => String(part).padStart(2, '0'))
    .join('-')
}

export function parseDateKey(key) {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function addDays(date, offset) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset)
}

export function startOfWeek(date) {
  return addDays(date, -((date.getDay() + 6) % 7))
}

export function isWeekend(date) {
  const day = date.getDay()
  return day === 0 || day === 6
}

// === วันหยุดพิเศษประจำเดือน ===
export function getSpecialHolidayKeys(year, month, today, { preferCurrentWeekThursday = false } = {}) {
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const todayStr = dateKey(today)
  const result = new Set()

  if (preferCurrentWeekThursday) {
    const thursday = addDays(startOfWeek(today), 3)
    if (thursday.getFullYear() === year && thursday.getMonth() === month && dateKey(thursday) !== todayStr) {
      result.add(dateKey(thursday))
    }
  }

  for (const candidateDay of [11, 26, 15, 22]) {
    if (result.size >= 2) break
    if (candidateDay > daysInMonth) continue
    const candidate = new Date(year, month, candidateDay)
    const key = dateKey(candidate)
    if (!isWeekend(candidate) && key !== todayStr) {
      result.add(key)
    }
  }

  return result
}

// === วันที่แบบย่อตามภาษา เช่น "อ. 24 พ.ย. 2569" / "Tue, Nov 24, 2026" / "2026年11月24日(火)" ===
export function shortThaiDate(date, locale = customizeLocale.value) {
  const wd = (SHORT_WEEKDAYS_SUN[locale] || SHORT_WEEKDAYS_SUN.th)[date.getDay()]
  const mo = getShortMonths(locale)[date.getMonth()]
  if (locale === 'en') return `${wd}, ${mo} ${date.getDate()}, ${date.getFullYear()}`
  if (locale === 'ja') return `${date.getFullYear()}年${mo}${date.getDate()}日(${wd})`
  return `${wd} ${date.getDate()} ${mo} ${date.getFullYear() + 543}`
}

export function longThaiDate(date, locale = customizeLocale.value) {
  const wd = (SHORT_WEEKDAYS_SUN[locale] || SHORT_WEEKDAYS_SUN.th)[date.getDay()]
  const mo = getLongMonths(locale)[date.getMonth()]
  if (locale === 'en') return `${wd}, ${mo} ${date.getDate()}, ${date.getFullYear()}`
  if (locale === 'ja') return `${date.getFullYear()}年${mo}${date.getDate()}日(${wd})`
  return `${wd} ${date.getDate()} ${mo} ${date.getFullYear() + 543}`
}

export function weekdayDayLabel(date, locale = customizeLocale.value) {
  const wd = (SHORT_WEEKDAYS_SUN[locale] || SHORT_WEEKDAYS_SUN.th)[date.getDay()]
  if (locale === 'ja') return `${date.getDate()}日(${wd})`
  return `${wd} ${date.getDate()}`
}
