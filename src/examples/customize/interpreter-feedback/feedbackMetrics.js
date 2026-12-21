import { createTranslator, customizeLocale, pickLocale } from '../shared/customizeLocale.js'
import { getLocalizedMeetingService } from '../shared/scheduleData.js'
import {
  localizeExtraFeedbackService,
  localizeFeedbackDate,
  localizeFeedbackTag,
} from './feedbackSeedData.js'

// === Pure helpers สำหรับสรุปผลประเมินล่าม (ไม่มี state, ทดสอบได้ตรงๆ) ===

const t = createTranslator('feedbackMetrics')

/**
 * แปลงคะแนนเฉลี่ยเป็นโทนสี: high (≥ 4.5 เขียว) · mid (4.0–4.4 เหลืองอำพัน) · low (< 4.0 แดง)
 * @param {number} score
 * @returns {'high'|'mid'|'low'}
 */
export function scoreTone(score) {
  if (score >= 4.5) return 'high'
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

export function formatCommentMeta(comment, locale = customizeLocale.value) {
  const who = comment.anonymous
    ? `${t('anonymous', null, locale)} (${comment.department})`
    : `${comment.evaluator} (${comment.department})`
  const date = localizeFeedbackDate(comment.dateLabel, locale)
  return t('evaluatorMeta', { who, date }, locale)
}

export function formatCommentContext(comment, locale = customizeLocale.value) {
  const service = localizeExtraFeedbackService(comment.service, locale)
    ?? getLocalizedMeetingService(comment.service, locale)
  return comment.anonymous ? `· ${service}` : `· ${service} (${comment.code})`
}

function csvEscape(value) {
  const text = String(value ?? '')
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

/**
 * สร้าง CSV (UTF-8 BOM) ของตารางสรุปผลประเมินรายบุคคลประจำเดือน
 */
export function buildFeedbackCsv(month, staffById, locale = customizeLocale.value) {
  const header = [
    t('interpreter', null, locale),
    t('colReviews', null, locale),
    t('avgScore', null, locale),
    t('accuracy', null, locale),
    t('fluency', null, locale),
    t('colTerminology', null, locale),
    t('colPunctuality', null, locale),
    t('topStrength', null, locale),
    t('colTopImprovement', null, locale),
  ]
  const body = month.rows.map(row => [
    staffById[row.staffId]?.name ?? row.staffId,
    row.reviews,
    row.avg.toFixed(2),
    row.accuracy.toFixed(1),
    row.fluency.toFixed(1),
    row.terminology.toFixed(1),
    row.punctuality.toFixed(1),
    localizeFeedbackTag(row.topStrength, locale),
    row.topImprovement ? localizeFeedbackTag(row.topImprovement, locale) : t('noIssues', null, locale),
  ])
  const footer = [
    t('teamAvgCsv', { count: month.rows.length }, locale),
    month.totalReviews,
    month.summary.avg.toFixed(2),
    month.summary.accuracy.toFixed(2),
    month.summary.fluency.toFixed(2),
    month.summary.terminology.toFixed(2),
    month.summary.punctuality.toFixed(2),
    localizeFeedbackTag(month.summary.topStrength, locale),
    localizeFeedbackTag(month.summary.topImprovement, locale),
  ]
  return `\uFEFF${[header, ...body, footer].map(line => line.map(csvEscape).join(',')).join('\n')}`
}
