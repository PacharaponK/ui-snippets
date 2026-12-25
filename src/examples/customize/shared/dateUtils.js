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
  if (key instanceof Date && !Number.isNaN(key.getTime())) {
    return new Date(key.getFullYear(), key.getMonth(), key.getDate())
  }
  const raw = String(key ?? '').trim()
  if (!raw) return new Date(Number.NaN)
  if (raw.includes('T') || raw.includes(' ')) {
    const parts = fromServerUtcToThaiParts(raw)
    if (parts) return new Date(parts.year, parts.month - 1, parts.day)
  }
  const [year, month, day] = raw.split('-').map(Number)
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

/**
 * ช่วงวันที่แบบย่อจาก 'YYYY-MM-DD' สองค่า เช่น "จ. 23 – ศ. 27 พ.ย." / "Mon 23 – Fri 27 Nov" / "11月23日(月) – 27日(金)"
 * วันเดียวกัน (หรือไม่ส่ง endKey) แสดงเป็นวันที่เต็มวันเดียว
 */
export function shortDateRange(startKey, endKey = startKey, locale = customizeLocale.value) {
  const start = parseDateKey(startKey)
  const end = parseDateKey(endKey || startKey)
  if (dateKey(start) === dateKey(end)) return shortThaiDate(start, locale)
  const months = getShortMonths(locale)
  const sameMonth = start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear()
  const startMonth = months[start.getMonth()]
  const endMonth = months[end.getMonth()]
  if (locale === 'ja') {
    return `${startMonth}${weekdayDayLabel(start, locale)} – ${sameMonth ? '' : endMonth}${weekdayDayLabel(end, locale)}`
  }
  const startText = weekdayDayLabel(start, locale) + (sameMonth ? '' : ` ${startMonth}`)
  return `${startText} – ${weekdayDayLabel(end, locale)} ${endMonth}`
}

// =====================================================================
// แปลงวันเวลาระหว่าง Server (UTC with no offset) ↔ เวลาไทย (Asia/Bangkok, +07:00)
// - รับจากหลังบ้าน: '2026-12-22T05:30:00' (UTC no offset) → '2026-12-22T12:30:00+07:00'
// - ส่งเข้าหลังบ้าน: '2026-12-22T12:30:00+07:00' (เวลาไทย) → '2026-12-22T05:30:00' (UTC no offset)
// =====================================================================
export const THAILAND_TIMEZONE = 'Asia/Bangkok'
export const THAILAND_UTC_OFFSET = '+07:00'
export const THAILAND_OFFSET_MINUTES = 7 * 60
const THAILAND_OFFSET_MS = THAILAND_OFFSET_MINUTES * 60 * 1000

const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/
const HAS_TZ_SUFFIX_RE = /(?:Z|[+-]\d{2}:?\d{2})$/i
const DATETIME_SPACE_RE = /^(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)(.*)$/

const pad2 = n => String(n).padStart(2, '0')
const pad3 = n => String(n).padStart(3, '0')

function normalizeIsoText(raw) {
  let str = String(raw ?? '').trim()
  if (!str) return ''
  const spaceMatch = str.match(DATETIME_SPACE_RE)
  if (spaceMatch) {
    str = `${spaceMatch[1]}T${spaceMatch[2]}${spaceMatch[3]}`
  }
  // ตัดทศนิยมวินาทีเกิน 3 หลัก (เช่น .123456 จาก Python/Postgres) ให้ JS Date.parse อ่านได้ตรงทุกเบราว์เซอร์
  str = str.replace(/\.(\d{3})\d+/, '.$1')
  return str
}

function formatUtcComponents(date, { includeSeconds = true, includeMs = false, suffix = '' } = {}) {
  const y = date.getUTCFullYear()
  const mo = pad2(date.getUTCMonth() + 1)
  const d = pad2(date.getUTCDate())
  const h = pad2(date.getUTCHours())
  const mi = pad2(date.getUTCMinutes())
  const s = pad2(date.getUTCSeconds())
  const ms = pad3(date.getUTCMilliseconds())
  let out = `${y}-${mo}-${d}T${h}:${mi}`
  if (includeSeconds) out += `:${s}`
  if (includeMs) out += `.${ms}`
  return `${out}${suffix}`
}

function normalizeWallTime(time = '00:00:00') {
  if (typeof time === 'number' && Number.isFinite(time)) {
    const clamped = Math.max(0, Math.min(1439, Math.floor(time)))
    return { hour: Math.floor(clamped / 60), minute: clamped % 60, second: 0 }
  }
  const clean = String(time ?? '00:00:00').trim().replace(/\./g, ':')
  const [h = 0, m = 0, s = 0] = clean.split(':').map(Number)
  return {
    hour: Number.isFinite(h) ? h : 0,
    minute: Number.isFinite(m) ? m : 0,
    second: Number.isFinite(s) ? s : 0,
  }
}

/**
 * แปลงค่าวันเวลาจากหลังบ้าน (UTC with no offset เช่น '2026-12-22T05:30:00' หรือ '2026-12-22 05:30:00')
 * ให้เป็น JS Date โดยตีความค่าที่ไม่มี offset ว่าเป็น UTC เสมอ (ไม่ปล่อยให้ JS ตีความเป็นเวลาเครื่อง)
 */
export function parseServerUtc(value) {
  if (value == null || value === '') return null
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : new Date(value.getTime())
  }
  if (typeof value === 'number') {
    const d = new Date(value)
    return Number.isNaN(d.getTime()) ? null : d
  }
  const str = normalizeIsoText(value)
  if (!str) return null
  let iso = str
  if (DATE_ONLY_RE.test(str)) {
    iso = `${str}T00:00:00Z`
  } else if (!HAS_TZ_SUFFIX_RE.test(str)) {
    iso = `${str}Z`
  }
  const parsed = new Date(iso)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

/**
 * แปลงวันเวลา UTC จากหลังบ้าน เป็นองค์ประกอบเวลาไทย (+07:00)
 * คืนค่า { year, month, day, hour, minute, second, ms, dateKey, time, timeWithSeconds, minutesOfDay, iso, date, utcDate }
 */
export function fromServerUtcToThaiParts(value) {
  const utcDate = parseServerUtc(value)
  if (!utcDate) return null
  const shifted = new Date(utcDate.getTime() + THAILAND_OFFSET_MS)
  const year = shifted.getUTCFullYear()
  const month = shifted.getUTCMonth() + 1
  const day = shifted.getUTCDate()
  const hour = shifted.getUTCHours()
  const minute = shifted.getUTCMinutes()
  const second = shifted.getUTCSeconds()
  const ms = shifted.getUTCMilliseconds()
  const dKey = `${year}-${pad2(month)}-${pad2(day)}`
  const time = `${pad2(hour)}:${pad2(minute)}`
  const timeWithSeconds = `${time}:${pad2(second)}`
  return {
    year,
    month,
    day,
    hour,
    minute,
    second,
    ms,
    dateKey: dKey,
    time,
    timeWithSeconds,
    minutesOfDay: hour * 60 + minute,
    iso: `${dKey}T${timeWithSeconds}${THAILAND_UTC_OFFSET}`,
    date: new Date(year, month - 1, day, hour, minute, second, ms),
    utcDate,
  }
}

/**
 * รับจากหลังบ้าน (UTC no offset) → แปลงเป็น ISO เวลาไทยแบบมี offset (+07:00)
 * ตัวอย่าง: '2026-12-22T05:30:00' → '2026-12-22T12:30:00+07:00'
 */
export function fromServerUtcToThaiIso(value, { includeSeconds = true, includeMs = false } = {}) {
  const utcDate = parseServerUtc(value)
  if (!utcDate) return ''
  const shifted = new Date(utcDate.getTime() + THAILAND_OFFSET_MS)
  return formatUtcComponents(shifted, { includeSeconds, includeMs, suffix: THAILAND_UTC_OFFSET })
}

/**
 * รับจากหลังบ้าน (UTC no offset) → แปลงเป็น Date ที่วันและเวลาตรงตามเวลาไทย (เหมาะสำหรับ bind PrimeVue DatePicker)
 */
export function fromServerUtcToThaiDate(value) {
  return fromServerUtcToThaiParts(value)?.date ?? null
}

/**
 * รับจากหลังบ้าน (UTC no offset หรือ 'YYYY-MM-DD') → แปลงเป็นคีย์วันที่เวลาไทย 'YYYY-MM-DD'
 * ตัวอย่าง: '2026-12-21T17:00:00' (UTC) → '2026-12-22' (เวลาไทย)
 */
export function fromServerUtcToThaiDateKey(value) {
  if (value == null || value === '') return ''
  if (typeof value === 'string' && DATE_ONLY_RE.test(value.trim())) {
    return value.trim()
  }
  return fromServerUtcToThaiParts(value)?.dateKey ?? ''
}

/**
 * แปลงวันที่ (Date หรือ 'YYYY-MM-DD') + เวลาไทย ('09:30' / '09.30' / 570 นาที) → ISO เวลาไทยมี offset (+07:00)
 */
export function thaiWallTimeToThaiIso(dateOrKey, time = '00:00:00', { includeSeconds = true, includeMs = false } = {}) {
  const key = dateOrKey instanceof Date
    ? dateKey(dateOrKey)
    : fromServerUtcToThaiDateKey(dateOrKey)
  if (!key || !DATE_ONLY_RE.test(key)) return ''
  const { hour, minute, second } = normalizeWallTime(time)
  let out = `${key}T${pad2(hour)}:${pad2(minute)}`
  if (includeSeconds) out += `:${pad2(second)}`
  if (includeMs) out += '.000'
  return `${out}${THAILAND_UTC_OFFSET}`
}

/**
 * ส่งเข้า Server → แปลงเวลาไทย (ISO มี +07:00, สตริงเวลาไทย, หรือ Date) เป็น UTC with NO offset
 * ตัวอย่าง: '2026-12-22T12:30:00+07:00' → '2026-12-22T05:30:00' (ไม่มี Z / ไม่มี +00:00)
 */
export function toServerUtcNoOffset(value, { includeSeconds = true, includeMs = false, treatDateAsThaiWallTime = false } = {}) {
  if (value == null || value === '') return ''
  let instant = null

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return ''
    instant = treatDateAsThaiWallTime
      ? new Date(Date.UTC(
          value.getFullYear(),
          value.getMonth(),
          value.getDate(),
          value.getHours(),
          value.getMinutes(),
          value.getSeconds(),
          value.getMilliseconds(),
        ) - THAILAND_OFFSET_MS)
      : value
  } else if (typeof value === 'number') {
    const d = new Date(value)
    if (!Number.isNaN(d.getTime())) instant = d
  } else {
    const str = normalizeIsoText(value)
    if (!str) return ''
    let iso = str
    if (DATE_ONLY_RE.test(str)) {
      iso = `${str}T00:00:00${THAILAND_UTC_OFFSET}`
    } else if (!HAS_TZ_SUFFIX_RE.test(str)) {
      // ค่าที่ผู้ใช้กรอกฝั่งหน้าบ้านโดยไม่มี offset ให้ถือว่าเป็นเวลาไทย (+07:00)
      iso = `${str}${THAILAND_UTC_OFFSET}`
    }
    const parsed = new Date(iso)
    if (!Number.isNaN(parsed.getTime())) instant = parsed
  }

  if (!instant) return ''
  return formatUtcComponents(instant, { includeSeconds, includeMs, suffix: '' })
}

/**
 * ส่งเข้า Server → แปลงวันที่จากหน้าจอ (DatePicker / 'YYYY-MM-DD') + เวลาไทย เป็น UTC with NO offset
 * ตัวอย่าง: ('2026-12-22', '00:00:00') → '2026-12-21T17:00:00'
 * ตัวอย่าง: ('2026-12-22', '09:30') → '2026-12-22T02:30:00'
 */
export function thaiWallTimeToServerUtcNoOffset(dateOrKey, time = '00:00:00', options = {}) {
  const thaiIso = thaiWallTimeToThaiIso(dateOrKey, time, options)
  return thaiIso ? toServerUtcNoOffset(thaiIso, options) : ''
}

/**
 * แปลงวันเวลา UTC จากหลังบ้าน เป็นเวลา HH:mm ตามเวลาไทย (เช่น '12:30')
 */
export function formatServerUtcThaiTime(value) {
  return fromServerUtcToThaiParts(value)?.time ?? ''
}

/**
 * แปลงวันเวลา UTC จากหลังบ้าน เป็นข้อความวันเวลาตามภาษา UI (TH / EN / JA) ในเขตเวลาไทย (Asia/Bangkok)
 */
export function formatServerUtcThaiDateTime(value, locale = customizeLocale.value) {
  const utcDate = parseServerUtc(value)
  if (!utcDate) return ''
  return new Intl.DateTimeFormat(getIntl(locale), {
    timeZone: THAILAND_TIMEZONE,
    dateStyle: 'medium',
    timeStyle: 'short',
    hour12: false,
  }).format(utcDate)
}

/**
 * เวลาปัจจุบันในเขตเวลาไทย (Asia/Bangkok, +07:00) ไม่ขึ้นกับ timezone ของเครื่องผู้ใช้
 */
export function getThaiNow() {
  return fromServerUtcToThaiParts(new Date())
}
