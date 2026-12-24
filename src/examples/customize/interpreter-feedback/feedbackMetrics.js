import { createTranslator, customizeLocale, pickLocale } from '../shared/customizeLocale.js'
import { getShortMonths, monthDayFormat, parseDateKey } from '../shared/dateUtils.js'
import { getLocalizedMeetingService } from '../shared/scheduleData.js'

// === Pure helpers สำหรับสรุปผลประเมินล่าม (ไม่มี state, ทดสอบได้ตรงๆ) ===

const t = createTranslator('feedbackMetrics')

// ด้านที่ให้คะแนน เรียงตามคอลัมน์ในตาราง
export const aspectKeys = ['accuracy', 'fluency', 'terminology', 'punctuality']

/** เกณฑ์ "ดีมาก" ที่ใช้เป็นเส้นอ้างอิงในกราฟ */
export const excellentScore = 4.5

/**
 * แปลงคะแนนเฉลี่ยเป็นโทนสี: high (≥ 4.5 เขียว) · mid (4.0–4.4 เหลืองอำพัน) · low (< 4.0 แดง)
 * @param {number} score
 * @returns {'high'|'mid'|'low'}
 */
export function scoreTone(score) {
  if (score >= excellentScore) return 'high'
  if (score >= 4.0) return 'mid'
  return 'low'
}

// ใช้ซ้ำคลาสและ CSS variables จาก shared/tokens.css
export const scoreToneMeta = {
  high: {
    label: 'ดีมาก',
    labelI18n: { th: 'ดีมาก', en: 'Excellent', ja: '非常に良い' },
    className: 'tone-load-normal',
    solid: 'var(--load-normal-solid)',
  },
  mid: {
    label: 'ดี',
    labelI18n: { th: 'ดี', en: 'Good', ja: '良い' },
    className: 'tone-load-low',
    solid: 'var(--load-low-solid)',
  },
  low: {
    label: 'ติดตาม',
    labelI18n: { th: 'ติดตาม', en: 'Follow-up', ja: '要フォロー' },
    className: 'tone-load-high',
    solid: 'var(--load-high-solid)',
  },
}

export function getScoreToneLabel(tone, locale = customizeLocale.value) {
  const entry = scoreToneMeta[tone]
  return entry ? pickLocale(entry.labelI18n, locale) : ''
}

// === ป้ายเดือนและช่วงเวลา (monthKey = 'YYYY-MM') ===
const monthIndexOf = monthKey => Number(monthKey.slice(5, 7)) - 1

function monthYearLabel(monthKey, locale) {
  const year = Number(monthKey.slice(0, 4))
  const month = getShortMonths(locale)[monthIndexOf(monthKey)]
  if (locale === 'ja') return `${year}年${month}`
  return `${month} ${locale === 'th' ? year + 543 : year}`
}

export function formatMonthShort(monthKey, locale = customizeLocale.value) {
  return getShortMonths(locale)[monthIndexOf(monthKey)]
}

/** เช่น "มิ.ย. – พ.ย. 2569" (แสดงปีทั้งสองฝั่งเมื่อคร่อมปี) */
export function formatPeriodRange(months, locale = customizeLocale.value) {
  if (!months?.length) return ''
  const first = months[0]
  const last = months[months.length - 1]
  if (first === last) return monthYearLabel(first, locale)
  if (first.slice(0, 4) !== last.slice(0, 4)) {
    return `${monthYearLabel(first, locale)} – ${monthYearLabel(last, locale)}`
  }
  return locale === 'ja'
    ? `${monthYearLabel(first, locale)} – ${formatMonthShort(last, locale)}`
    : `${formatMonthShort(first, locale)} – ${monthYearLabel(last, locale)}`
}

// === ความคิดเห็นจากลูกค้า ===
export function formatCommentMeta(comment, locale = customizeLocale.value) {
  const who = comment.anonymous
    ? `${t('anonymous', null, locale)} (${comment.department})`
    : `${comment.evaluator} (${comment.department})`
  const date = monthDayFormat.format(parseDateKey(comment.date), locale)
  return t('evaluatorMeta', { who, date }, locale)
}

export function formatCommentContext(comment, locale = customizeLocale.value) {
  const service = typeof comment.service === 'object'
    ? pickLocale(comment.service, locale)
    : getLocalizedMeetingService(comment.service, locale)
  return comment.anonymous || !comment.code ? `· ${service}` : `· ${service} (${comment.code})`
}

// === สิ่งที่ควรปรับปรุง ===
/** เช่น "คำศัพท์เฉพาะทาง (96)" หรือ '' ถ้าไม่มีรายการ */
export function formatImprovement(item, locale = customizeLocale.value) {
  return item ? `${pickLocale(item.label, locale)} (${item.count})` : ''
}

// === ส่งออก CSV ===
function csvEscape(value) {
  const text = String(value ?? '')
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

/**
 * สร้าง CSV (UTF-8 BOM) ของตารางสรุปผลประเมินรายบุคคลในช่วงที่เลือก
 */
export function buildFeedbackCsv(period, staffById, locale = customizeLocale.value) {
  const noIssues = t('noIssues', null, locale)
  const header = [
    t('interpreter', null, locale),
    t('colReviews', null, locale),
    t('avgScore', null, locale),
    t('accuracy', null, locale),
    t('fluency', null, locale),
    t('colTerminology', null, locale),
    t('colPunctuality', null, locale),
    t('colTopImprovement', null, locale),
  ]
  const body = period.rows.map(row => [
    staffById[row.staffId]?.name ?? row.staffId,
    row.reviews,
    row.avg.toFixed(2),
    ...aspectKeys.map(key => row[key].toFixed(1)),
    formatImprovement(row.improvements[0], locale) || noIssues,
  ])
  const footer = [
    t('teamAvgCsv', { count: period.rows.length }, locale),
    period.totalReviews,
    period.summary.avg.toFixed(2),
    ...aspectKeys.map(key => period.summary[key].toFixed(2)),
    formatImprovement(period.improvements[0], locale) || noIssues,
  ]
  return `﻿${[header, ...body, footer].map(line => line.map(csvEscape).join(',')).join('\n')}`
}
