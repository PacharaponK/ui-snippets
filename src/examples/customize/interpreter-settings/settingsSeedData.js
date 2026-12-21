import { customizeLocale, pickLocale } from '../shared/customizeLocale.js'
import { dateKey, parseDateKey } from '../shared/dateUtils.js'

// === ตัวเลือกช่วงเวลาพักกลางวัน 3 รอบ (40 นาที) ตามดีไซน์ Penpot ===
export const lunchSlotOptions = [
  { id: 'slot-1', round: 1, start: '11.50', end: '12.30', minutes: 40 },
  { id: 'slot-2', round: 2, start: '12.00', end: '12.40', minutes: 40 },
  { id: 'slot-3', round: 3, start: '12.10', end: '12.50', minutes: 40 },
]

export const defaultLunchSlotId = 'slot-2'

// === ค่าเริ่มต้นของฟอร์ม (สำหรับ demo) ===
// ใช้งานจริงส่ง :form-defaults="{}" เพื่อเริ่มฟอร์มว่าง (วันหยุด = วันนี้, ยังไม่เลือกผู้รับมอบหมาย)
export const defaultFormValues = {
  holidayDateKey: '2026-12-31',
  delegation: { staffId: 'iris', startDateKey: '2026-12-01', endDateKey: '2026-12-05' },
}

// === วันหยุดพิเศษเริ่มต้น (ปี 2569 / 2026) ===
export const defaultSpecialHolidays = [
  {
    id: 'hol-2026-11-11',
    dateKey: '2026-11-11',
    name: { th: 'วันหยุดพิเศษบริษัท', en: 'Company Special Holiday', ja: '会社特別休日' },
  },
  {
    id: 'hol-2026-11-15',
    dateKey: '2026-11-15',
    name: { th: 'วันหยุดชดเชยประจำปี', en: 'Annual Substitution Holiday', ja: '年次振替休日' },
  },
  {
    id: 'hol-2026-12-05',
    dateKey: '2026-12-05',
    name: { th: 'วันพ่อแห่งชาติ', en: 'National Father’s Day', ja: 'タイ父の日（祝日）' },
  },
  {
    id: 'hol-2026-12-10',
    dateKey: '2026-12-10',
    name: { th: 'วันรัฐธรรมนูญ', en: 'Constitution Day', ja: '憲法記念日' },
  },
]

// === ผู้จัดการชั่วคราวเริ่มต้น ===
export const defaultActiveDelegation = {
  staffId: 'kai',
  startDateKey: '2026-11-25',
  endDateKey: '2026-11-28',
  note: {
    th: 'ผู้จัดการหลักลาพักร้อนและประชุมต่างประเทศ',
    en: 'Primary manager on annual leave & overseas summit',
    ja: '主管理者の年次休暇・海外会議出張のため',
  },
}

// === ข้อมูลโปรไฟล์ผู้จัดการเริ่มต้น ===
export const defaultManagerProfile = {
  displayName: 'Maya Patel',
  email: 'maya.patel@company.co.th',
  role: {
    th: 'ผู้จัดการศูนย์ล่าม (Manager)',
    en: 'Interpreter Center Manager',
    ja: '通訳センター管理者 (Manager)',
  },
  avatarColorId: 'emerald',
  photoUrl: '',
  updatedTimeLabel: {
    th: 'วันนี้ 09:15 น.',
    en: 'Today 09:15',
    ja: '本日 09:15',
  },
}

// === ชุดสีอวาตาร์เริ่มต้น (กรณีไม่ใช้รูปภาพ) ===
export const avatarColorSwatches = [
  { id: 'emerald', fill: '#d1fae5', ring: '#059669', text: '#065f46' },
  { id: 'indigo', fill: '#e0e7ff', ring: '#6366f1', text: '#3730a3' },
  { id: 'sky', fill: '#e0f2fe', ring: '#0284c7', text: '#0369a1' },
  { id: 'amber', fill: '#fef3c7', ring: '#d97706', text: '#92400e' },
  { id: 'rose', fill: '#fce7f3', ring: '#db2777', text: '#9d174d' },
  { id: 'violet', fill: '#f3e8ff', ring: '#9333ea', text: '#6b21a8' },
]

// === Pure helpers ===
export function getLunchSlotById(id, slots = lunchSlotOptions) {
  return slots.find(opt => opt.id === id)
    ?? slots.find(opt => opt.id === defaultLunchSlotId)
    ?? slots[0]
    ?? null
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

export function normalizeDateKey(date) {
  return date instanceof Date ? dateKey(date) : ''
}
