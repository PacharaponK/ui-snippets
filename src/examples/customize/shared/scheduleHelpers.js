import { shallowReactive } from 'vue'
import { customizeLocale, pickLocale } from './customizeLocale.js'

// === Helper เรื่องล่าม สถานะการจอง และหัวข้อประชุมที่ใช้ร่วมกันหลายหน้า (ไม่มี mock data) ===

// === ตัวเลือกสถานะการจอง (ใช้ในตัวกรองและฟอร์ม) ===
export const statusItems = [
  { key: 'confirmed', dot: '#059669' },
  { key: 'pending', dot: '#d97706' },
  { key: 'completed', dot: '#94a3b8' },
  { key: 'blocked', dot: '#475569' },
]

export const bookingStatuses = ['confirmed', 'pending']

// === ชุดสีประจำตัวล่าม (ใช้เมื่อข้อมูลจาก API ไม่มีสีมาให้) ===
const STAFF_THEMES = [
  { color: '#dcfce7', textColor: '#166534', ring: '#86efac', dot: '#10b981' },
  { color: '#e0e7ff', textColor: '#3730a3', ring: '#a5b4fc', dot: '#6366f1' },
  { color: '#fef3c7', textColor: '#92400e', ring: '#fcd34d', dot: '#f59e0b' },
  { color: '#ccfbf1', textColor: '#115e59', ring: '#5eead4', dot: '#14b8a6' },
  { color: '#ffe4e6', textColor: '#9f1239', ring: '#fda4af', dot: '#f43f5e' },
  { color: '#e0f2fe', textColor: '#075985', ring: '#7dd3fc', dot: '#0ea5e9' },
  { color: '#f3e8ff', textColor: '#6b21a8', ring: '#d8b4fe', dot: '#a855f7' },
  { color: '#ffedd5', textColor: '#9a3412', ring: '#fdba74', dot: '#f97316' },
  { color: '#cffafe', textColor: '#155e75', ring: '#67e8f9', dot: '#06b6d4' },
  { color: '#fae8ff', textColor: '#86198f', ring: '#f0abfc', dot: '#d946ef' },
]

const CUSTOMER_SWATCHES = ['#e0e7ff', '#dcfce7', '#fef3c7', '#f3e8ff', '#ffe4e6', '#ccfbf1']

function hashText(text) {
  let hash = 0
  for (let index = 0; index < text.length; index += 1) {
    hash = (hash * 31 + text.charCodeAt(index)) >>> 0
  }
  return hash
}

/** เทียบ id โดยไม่สนว่าเป็นตัวเลขหรือข้อความ (API ส่ง 12 หรือ '12' ก็ได้) */
export function sameId(a, b) {
  return a != null && b != null && String(a) === String(b)
}

export function initialsFor(name) {
  return String(name ?? '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => (Array.from(part)[0] ?? '').toUpperCase())
    .join('')
}

export function avatarColorFor(name) {
  return CUSTOMER_SWATCHES[hashText(String(name ?? '')) % CUSTOMER_SWATCHES.length]
}

/** แปลงเวลาเป็นนาทีของวัน รองรับ 570, '09:30', '09.30' และ '09:30:00' */
export function toMinutes(value, fallback = null) {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  const match = /^(\d{1,2})[:.](\d{2})/.exec(String(value ?? '').trim())
  return match ? Number(match[1]) * 60 + Number(match[2]) : fallback
}

/** แปลงนาทีของวันเป็นข้อความ 'HH:mm' เช่น 570 → '09:30' */
export function toClock(minutes) {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
}

/**
 * เติมค่าที่ขาดของข้อมูลล่าม 1 คน ให้ API ส่งมาแค่ { id, name } ก็แสดงผลได้
 * (ชื่อย่อ, สีประจำตัว, กะ 08:00–17:00) เวลากะส่งเป็นนาทีหรือ 'HH:mm' ก็ได้
 */
export function withStaffDefaults(person) {
  const theme = STAFF_THEMES[hashText(String(person.id ?? person.name)) % STAFF_THEMES.length]
  const provided = Object.fromEntries(
    Object.entries(person).filter(([, value]) => value !== undefined && value !== null && value !== ''),
  )
  const shiftStart = toMinutes(person.shiftStart, 8 * 60)
  const shiftEnd = toMinutes(person.shiftEnd, 17 * 60)
  return {
    ...theme,
    initials: initialsFor(person.name),
    shiftType: 'regular',
    shiftLabel: `${toClock(shiftStart)} – ${toClock(shiftEnd)}`,
    status: 'available',
    ...provided,
    shiftStart,
    shiftEnd,
  }
}

// === สไตล์อวาตาร์ล่าม (สีพื้น ตัวอักษร และขอบประจำตัว) ใช้คู่กับ class="staff-avatar" ===
export function staffAvatarStyle(person, size = '1.75rem', fontSize = '0.62rem') {
  return {
    '--avatar-fill': person?.color,
    '--avatar-text': person?.textColor,
    '--avatar-ring': person?.ring,
    width: size,
    height: size,
    fontSize,
  }
}

// === คำแปล 3 ภาษา (TH / EN / JA) สำหรับสถานะ ตำแหน่งล่าม และประเภทลา ===
const STATUS_LABELS_I18N = {
  confirmed: { th: 'ยืนยันแล้ว', en: 'Confirmed', ja: '確定済み' },
  pending: { th: 'รอยืนยัน', en: 'Pending', ja: '承認待ち' },
  completed: { th: 'เสร็จสิ้น', en: 'Completed', ja: '完了' },
  blocked: { th: 'ไม่ว่าง', en: 'Unavailable', ja: '対応不可' },
  blockedCustomer: { th: 'ปิดช่วงเวลา', en: 'Blocked', ja: '受付停止' },
  ot: { th: 'OT ล่วงเวลา', en: 'Overtime (OT)', ja: '残業 (OT)' },
  leave: { th: 'ลางาน', en: 'On Leave', ja: '休暇中' },
  available: { th: 'พร้อมปฏิบัติงาน', en: 'Available', ja: '対応可能' },
}

const ROLE_LABEL_I18N = {
  'ล่ามภาษาอังกฤษ–ไทย': { th: 'ล่ามภาษาอังกฤษ–ไทย', en: 'EN–TH Interpreter', ja: '英・タイ通訳' },
  'ล่ามภาษาญี่ปุ่น–ไทย': { th: 'ล่ามภาษาญี่ปุ่น–ไทย', en: 'JA–TH Interpreter', ja: '日・タイ通訳' },
  'ล่ามภาษาญี่ปุ่น/จีน–ไทย': { th: 'ล่ามภาษาญี่ปุ่น/จีน–ไทย', en: 'JA/ZH–TH Interpreter', ja: '日・中・タイ通訳' },
  'ล่ามภาษาจีน–ไทย': { th: 'ล่ามภาษาจีน–ไทย', en: 'ZH–TH Interpreter', ja: '中・タイ通訳' },
  'ล่ามภาษาเกาหลี–ไทย': { th: 'ล่ามภาษาเกาหลี–ไทย', en: 'KO–TH Interpreter', ja: '韓・タイ通訳' },
  'ล่ามภาษาอังกฤษ/ญี่ปุ่น–ไทย': { th: 'ล่ามภาษาอังกฤษ/ญี่ปุ่น–ไทย', en: 'EN/JA–TH Interpreter', ja: '英・日・タイ通訳' },
}

const LEAVE_LABEL_I18N = {
  'ลากิจเต็มวัน': { th: 'ลากิจเต็มวัน', en: 'Full-day Personal Leave', ja: '終日私用休暇' },
  'ลาพักร้อน': { th: 'ลาพักร้อน', en: 'Annual Leave', ja: '年次有給休暇' },
  'ลาป่วย': { th: 'ลาป่วย', en: 'Sick Leave', ja: '病気休暇' },
  'ลากิจ': { th: 'ลากิจ', en: 'Personal Leave', ja: '私用休暇' },
  'ลางาน': { th: 'ลางาน', en: 'On Leave', ja: '休暇中' },
}

export function getStatusLabel(key, { roleMode = 'manager', locale = customizeLocale.value } = {}) {
  if (key === 'blocked' && roleMode === 'customer') {
    return pickLocale(STATUS_LABELS_I18N.blockedCustomer, locale)
  }
  const entry = STATUS_LABELS_I18N[key]
  return entry ? pickLocale(entry, locale) : key
}

/** roleLabel เป็นข้อความธรรมดา หรือ { th, en, ja } ก็ได้ */
export function getLocalizedRoleLabel(roleLabel, locale = customizeLocale.value) {
  if (roleLabel && typeof roleLabel === 'object') return pickLocale(roleLabel, locale)
  const entry = ROLE_LABEL_I18N[roleLabel]
  return entry ? pickLocale(entry, locale) : roleLabel
}

/** leaveLabel เป็นข้อความธรรมดา หรือ { th, en, ja } ก็ได้ */
export function getLocalizedLeaveLabel(leaveLabel, locale = customizeLocale.value) {
  if (leaveLabel && typeof leaveLabel === 'object') return pickLocale(leaveLabel, locale)
  const entry = LEAVE_LABEL_I18N[leaveLabel]
  return entry ? pickLocale(entry, locale) : leaveLabel
}

// === คำแปลหัวข้อประชุม ===
const meetingServiceLabels = shallowReactive({})

/**
 * ลงทะเบียนคำแปลของหัวข้อประชุม เช่น { 'ประชุมออนไลน์': { th, en, ja } }
 * ไม่จำเป็นต้องเรียก: หัวข้อที่ไม่มีคำแปลจะแสดงตามข้อความเดิมจาก API
 */
export function registerMeetingServiceLabels(labels) {
  Object.assign(meetingServiceLabels, labels)
}

/** service เป็นข้อความธรรมดา หรือ { th, en, ja } ก็ได้ */
export function getLocalizedMeetingService(service, locale = customizeLocale.value) {
  if (!service) return ''
  if (typeof service === 'object') return pickLocale(service, locale)
  const entry = meetingServiceLabels[service]
  if (entry) return pickLocale(entry, locale)
  if (service.startsWith('OT · ')) {
    return `OT · ${getLocalizedMeetingService(service.slice(5), locale)}`
  }
  return service
}
