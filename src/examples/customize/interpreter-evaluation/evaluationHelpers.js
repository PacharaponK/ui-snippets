import { createTranslator, customizeLocale, pickLocale } from '../shared/customizeLocale.js'
import { addDays, dateKey, fullDateFormat, monthDayFormat, parseDateKey } from '../shared/dateUtils.js'
import { toClock, toMinutes, withStaffDefaults } from '../shared/scheduleHelpers.js'

// === แปลงข้อมูลการประชุมจาก API และข้อความวันเวลาของหน้าประเมินล่าม (ไม่มี mock data) ===

const t = createTranslator('evaluationHelpers')

/**
 * เติมค่าที่ขาดของการประชุม 1 รายการ
 * { id, code, staff: { id, name }, service, department, room, dateKey, startTime, endTime,
 *   evaluated, scores: { [criterionId]: 1–5 }, improvements: id[], comment, anonymous }
 */
export function normalizeSession(session) {
  return {
    ...session,
    code: session.code ?? '',
    staff: withStaffDefaults(session.staff ?? { id: session.staffId, name: '' }),
    service: session.service ?? '',
    evaluated: Boolean(session.evaluated),
    scores: { ...session.scores },
    improvements: [...(session.improvements ?? [])],
    comment: session.comment ?? '',
    anonymous: session.anonymous ?? true,
  }
}

export function sessionTimeRange(session) {
  return `${toClock(toMinutes(session.startTime, 0))} – ${toClock(toMinutes(session.endTime, 0))}`
}

export function sessionDuration(session) {
  return t('durationMinutes', { count: toMinutes(session.endTime, 0) - toMinutes(session.startTime, 0) })
}

/** เช่น "วันอังคารที่ 24 พ.ย. 2569" */
export function sessionDateLabel(session, locale = customizeLocale.value) {
  return session.dateKey ? fullDateFormat.format(parseDateKey(session.dateKey), locale) : ''
}

/** "วันนี้" / "เมื่อวาน" / "20 พ.ย." */
export function sessionShortDate(session, todayKey, locale = customizeLocale.value) {
  if (!session.dateKey) return ''
  if (session.dateKey === todayKey) return t('today', null, locale)
  if (session.dateKey === dateKey(addDays(parseDateKey(todayKey), -1))) return t('yesterday', null, locale)
  return monthDayFormat.format(parseDateKey(session.dateKey), locale)
}

/** ความคิดเห็นเป็นข้อความธรรมดา หรือ { th, en, ja } ก็ได้ */
export function sessionComment(session, locale = customizeLocale.value) {
  return pickLocale(session.comment, locale) ?? ''
}
