import { customizeLocale, pickLocale } from '../shared/customizeLocale.js'
import { dateKey, parseDateKey } from '../shared/dateUtils.js'

// === Pure helpers สำหรับหน้า Settings (ไม่มี mock data) ===
export function getLunchSlotById(id, slots = []) {
  if (!Array.isArray(slots) || !slots.length) return null
  return slots.find(opt => opt.id === id) ?? slots[0] ?? null
}

export function formatLunchRange(slot) {
  return `${slot.start} – ${slot.end}`
}

export function calculateInclusiveDays(startDate, endDate) {
  if (!(startDate instanceof Date) || !(endDate instanceof Date)) return 0
  const s = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate())
  const e = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate())
  const diff = Math.round((e.getTime() - s.getTime()) / 86400000)
  return diff >= 0 ? diff + 1 : 0
}

export function validateDelegationRange(staffId, startDate, endDate) {
  if (!staffId) return 'missingStaff'
  if (!(startDate instanceof Date) || !(endDate instanceof Date)) return 'missingDates'
  if (calculateInclusiveDays(startDate, endDate) <= 0) return 'invalidRange'
  return ''
}

export function extractInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return 'MG'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function resolveLocalizedText(value, locale = customizeLocale.value) {
  if (value && typeof value === 'object') return pickLocale(value, locale)
  return value ?? ''
}

export function formatHolidayDateBadge(key, locale = customizeLocale.value) {
  const date = parseDateKey(key)
  const day = String(date.getDate()).padStart(2, '0')
  const tag = locale === 'ja' ? 'ja-JP' : locale === 'en' ? 'en-US' : 'th-TH'
  const month = new Intl.DateTimeFormat(tag, { month: 'short' }).format(date)
  const fullDate = new Intl.DateTimeFormat(tag, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
  return { day, month, fullDate }
}

export function formatShortDateRange(startKey, endKey, locale = customizeLocale.value) {
  const s = parseDateKey(startKey)
  const e = parseDateKey(endKey)
  const tag = locale === 'ja' ? 'ja-JP' : locale === 'en' ? 'en-US' : 'th-TH'
  const fmt = new Intl.DateTimeFormat(tag, { day: 'numeric', month: 'short', year: 'numeric' })
  return `${fmt.format(s)} – ${fmt.format(e)}`
}

/** มีชื่อนี้อยู่ในรายการแล้วหรือไม่ (ไม่สนตัวพิมพ์เล็ก/ใหญ่ และข้ามรายการที่กำลังแก้ไข) */
export function hasDuplicateText(list, field, text, ignoreId = '') {
  const target = String(text).trim().toLowerCase()
  return list.some(item => item.id !== ignoreId && resolveLocalizedText(item[field]).trim().toLowerCase() === target)
}

export function normalizeDateKey(date) {
  return date instanceof Date ? dateKey(date) : ''
}
