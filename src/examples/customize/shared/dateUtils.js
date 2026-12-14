// === ตัวจัดรูปแบบวันที่และเวลาภาษาไทย ===
export const thaiShortMonths = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']

export const timeFormat = new Intl.DateTimeFormat('th-TH', { hour: '2-digit', minute: '2-digit', hour12: false })
export const dayTitleFormat = new Intl.DateTimeFormat('th-TH', { weekday: 'long', day: 'numeric', month: 'long' })
export const fullDateFormat = new Intl.DateTimeFormat('th-TH', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })
export const monthTitleFormat = new Intl.DateTimeFormat('th-TH', { month: 'long', year: 'numeric' })
export const monthShortFormat = new Intl.DateTimeFormat('th-TH', { month: 'short', year: 'numeric' })
export const monthDayFormat = new Intl.DateTimeFormat('th-TH', { day: 'numeric', month: 'short' })
export const weekdayShortFormat = new Intl.DateTimeFormat('th-TH', { weekday: 'short' })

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

export function formatDurationCompact(minutes) {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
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

// === วันที่แบบย่อภาษาไทยตามดีไซน์ เช่น "อ. 24 พ.ย. 2569" / "อ. 24 พฤศจิกายน 2569" ===
export const thaiShortWeekdays = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.']
export const thaiLongMonths = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม',
]

export function shortThaiDate(date) {
  return `${thaiShortWeekdays[date.getDay()]} ${date.getDate()} ${thaiShortMonths[date.getMonth()]} ${date.getFullYear() + 543}`
}

export function longThaiDate(date) {
  return `${thaiShortWeekdays[date.getDay()]} ${date.getDate()} ${thaiLongMonths[date.getMonth()]} ${date.getFullYear() + 543}`
}

export function weekdayDayLabel(date) {
  return `${thaiShortWeekdays[date.getDay()]} ${date.getDate()}`
}
