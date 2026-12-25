import { createTranslator, customizeLocale } from '../shared/customizeLocale.js'
import { getLongMonths, getShortMonths, parseDateKey, weekdayDayLabel, weekdayShortFormat } from '../shared/dateUtils.js'

// === ป้ายวันที่ / สัปดาห์ / เดือน ของหน้ารายงาน คำนวณจาก 'YYYY-MM-DD' และ 'YYYY-MM' ตามภาษา ===

const t = createTranslator('reportLabels')

const shortMonthOf = (date, locale) => getShortMonths(locale)[date.getMonth()]
const monthStart = monthKey => parseDateKey(`${monthKey}-01`)

function weekdayOf(date, locale) {
  const text = weekdayShortFormat.format(date, locale)
  return locale === 'ja' ? `(${text})` : text
}

/** เลขสัปดาห์ของปีตาม ISO 8601 (สัปดาห์เริ่มวันจันทร์) */
export function isoWeekNumber(date) {
  const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  target.setUTCDate(target.getUTCDate() + 4 - (target.getUTCDay() || 7))
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1))
  return Math.ceil(((target - yearStart) / 86400000 + 1) / 7)
}

/** 'จ. 23' และ 'จ. 23 พ.ย. 2026' */
export function dayLabels(key, locale = customizeLocale.value) {
  const date = parseDateKey(key)
  const label = weekdayDayLabel(date, locale)
  const month = shortMonthOf(date, locale)
  const year = date.getFullYear()
  const longLabel = locale === 'ja'
    ? `${year}年${month}${label}`
    : locale === 'en'
      ? `${weekdayOf(date, locale)}, ${month} ${date.getDate()}, ${year}`
      : `${label} ${month} ${year}`
  return { key, label, longLabel }
}

/** '23–27 พ.ย. 2026' (withYear = false → '23–27 พ.ย.') */
export function dateRangeLabel(startKey, endKey, locale = customizeLocale.value, { withYear = true } = {}) {
  const start = parseDateKey(startKey)
  const end = parseDateKey(endKey)
  const sameMonth = start.getMonth() === end.getMonth()
  const startMonth = shortMonthOf(start, locale)
  const endMonth = shortMonthOf(end, locale)
  const year = end.getFullYear()
  if (locale === 'ja') {
    if (!withYear) {
      return `${start.getMonth() + 1}/${start.getDate()}〜${sameMonth ? '' : `${end.getMonth() + 1}/`}${end.getDate()}`
    }
    return `${year}年${startMonth}${start.getDate()}日〜${sameMonth ? '' : endMonth}${end.getDate()}日`
  }
  if (locale === 'en') {
    const text = `${startMonth} ${start.getDate()}–${sameMonth ? '' : `${endMonth} `}${end.getDate()}`
    return withYear ? `${text}, ${year}` : text
  }
  const text = `${start.getDate()}${sameMonth ? '' : ` ${startMonth}`}–${end.getDate()} ${endMonth}`
  return withYear ? `${text} ${year}` : text
}

/** 'จ. 23 – ศ. 27 พ.ย. 2026' */
export function longDateRangeLabel(startKey, endKey, locale = customizeLocale.value) {
  const start = parseDateKey(startKey)
  const end = parseDateKey(endKey)
  const sameMonth = start.getMonth() === end.getMonth()
  const startText = weekdayDayLabel(start, locale)
  const endText = weekdayDayLabel(end, locale)
  const startMonth = shortMonthOf(start, locale)
  const endMonth = shortMonthOf(end, locale)
  const year = end.getFullYear()
  if (locale === 'ja') return `${year}年${startMonth}${startText}〜${sameMonth ? '' : endMonth}${endText}`
  return `${startText}${sameMonth ? '' : ` ${startMonth}`} – ${endText} ${endMonth} ${year}`
}

/** 'จ.–ศ.' */
export function weekdayRangeLabel(startKey, endKey, locale = customizeLocale.value) {
  const [start, end] = [startKey, endKey].map(key => {
    const date = parseDateKey(key)
    return locale === 'ja' ? weekdayShortFormat.format(date, locale) : weekdayDayLabel(date, locale).split(' ')[0]
  })
  return locale === 'ja' ? `${start}〜${end}` : `${start}–${end}`
}

/** { monthLabel: 'พฤศจิกายน 2026', shortLabel: 'พ.ย. 2026', monthOnly: 'พ.ย.' } */
export function monthLabels(monthKey, locale = customizeLocale.value) {
  const date = monthStart(monthKey)
  const year = date.getFullYear()
  const long = getLongMonths(locale)[date.getMonth()]
  const short = shortMonthOf(date, locale)
  return locale === 'ja'
    ? { monthLabel: `${year}年${long}`, shortLabel: `${year}年${short}`, monthOnly: short }
    : { monthLabel: `${long} ${year}`, shortLabel: `${short} ${year}`, monthOnly: short }
}

/** 'ม.ค. – พ.ย. 2026' (คร่อมปีแสดงปีทั้งสองฝั่ง) */
export function monthRangeLabel(startMonthKey, endMonthKey, locale = customizeLocale.value) {
  const start = monthLabels(startMonthKey, locale)
  const end = monthLabels(endMonthKey, locale)
  if (startMonthKey === endMonthKey) return end.shortLabel
  const sameYear = startMonthKey.slice(0, 4) === endMonthKey.slice(0, 4)
  if (locale === 'ja') return `${start.shortLabel}〜${sameYear ? end.monthOnly : end.shortLabel}`
  return `${sameYear ? start.monthOnly : start.shortLabel} – ${end.shortLabel}`
}

/** ป้ายสัปดาห์ที่ n ของเดือน: { label: 'สัปดาห์ 1', short: 'ส. 1', rangeLabel: '2–6 พ.ย.' } */
export function weekLabels(week, index, locale = customizeLocale.value) {
  const params = { index: index + 1 }
  return {
    label: t('week', params, locale),
    short: t('weekShort', params, locale),
    rangeLabel: dateRangeLabel(week.start, week.end, locale, { withYear: false }),
  }
}

/** ตัวเลือกช่วงรายงาน */
export function getPeriodOptions(locale = customizeLocale.value) {
  return ['daily', 'weekly', 'monthly', 'all'].map(value => ({ value, label: t(`period_${value}`, null, locale) }))
}
