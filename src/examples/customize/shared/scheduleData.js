import { customizeLocale, pickLocale } from './customizeLocale.js'

// === รายชื่อล่ามและข้อมูลตัวเลือก ===
export const staff = [
  {
    id: 'maya',
    code: '#INT-001',
    name: 'Maya Patel',
    initials: 'MP',
    color: '#dcfce7',
    textColor: '#166534',
    ring: '#86efac',
    dot: '#10b981',
    count: 4,
    shiftStart: 480,
    shiftEnd: 1020,
    shiftType: 'regular',
    shiftLabel: '08:00 – 17:00',
    status: 'available',
    hoursToday: 4.5,
    roleLabel: 'ล่ามภาษาอังกฤษ–ไทย',
    annualLeave: { left: 9, total: 10 },
    personalLeave: { left: 5, total: 6 },
  },
  {
    id: 'leo',
    code: '#INT-002',
    name: 'Leo Brooks',
    initials: 'LB',
    color: '#e0e7ff',
    textColor: '#3730a3',
    ring: '#a5b4fc',
    dot: '#6366f1',
    count: 3,
    shiftStart: 480,
    shiftEnd: 1020,
    shiftType: 'regular',
    shiftLabel: '08:00 – 17:00',
    status: 'available',
    hoursToday: 3.5,
    roleLabel: 'ล่ามภาษาญี่ปุ่น–ไทย',
    annualLeave: { left: 7, total: 10 },
    personalLeave: { left: 6, total: 6 },
  },
  {
    id: 'nia',
    code: '#INT-003',
    name: 'Nia Reed',
    initials: 'NR',
    color: '#fef3c7',
    textColor: '#92400e',
    ring: '#fcd34d',
    dot: '#f59e0b',
    count: 3,
    shiftStart: 480,
    shiftEnd: 1020,
    shiftType: 'regular',
    shiftLabel: '08:00 – 17:00',
    status: 'available',
    hoursToday: 4.0,
    roleLabel: 'ล่ามภาษาอังกฤษ–ไทย',
    annualLeave: { left: 8, total: 10 },
    personalLeave: { left: 5, total: 6 },
  },
  {
    id: 'kai',
    code: '#INT-004',
    name: 'Kai Morgan',
    initials: 'KM',
    color: '#ccfbf1',
    textColor: '#115e59',
    ring: '#5eead4',
    dot: '#14b8a6',
    count: 4,
    shiftStart: 480,
    shiftEnd: 1020,
    shiftType: 'ot',
    shiftLabel: '08:00 – 17:00',
    status: 'available',
    hoursToday: 5.0,
    roleLabel: 'ล่ามภาษาญี่ปุ่น/จีน–ไทย',
    otInfo: {
      start: 1020,
      end: 1080,
      title: 'OT · ประชุมคู่ค้า',
      note: 'อนุมัติแล้ว · ประชุมคู่ค้าต่างประเทศรอบเย็น',
      hours: 1,
    },
    annualLeave: { left: 8, total: 10 },
    personalLeave: { left: 4, total: 6 },
  },
  {
    id: 'rosa',
    code: '#INT-005',
    name: 'Rosa Alvarez',
    initials: 'RA',
    color: '#ffe4e6',
    textColor: '#9f1239',
    ring: '#fda4af',
    dot: '#f43f5e',
    count: 4,
    shiftStart: 480,
    shiftEnd: 1020,
    shiftType: 'regular',
    shiftLabel: '08:00 – 17:00',
    status: 'available',
    hoursToday: 4.5,
    roleLabel: 'ล่ามภาษาจีน–ไทย',
    annualLeave: { left: 10, total: 10 },
    personalLeave: { left: 6, total: 6 },
  },
  {
    id: 'iris',
    code: '#INT-006',
    name: 'Iris Chen',
    initials: 'IC',
    color: '#e0f2fe',
    textColor: '#075985',
    ring: '#7dd3fc',
    dot: '#0ea5e9',
    count: 4,
    shiftStart: 540,
    shiftEnd: 1080,
    shiftType: 'flex',
    shiftLabel: '09:00 – 18:00',
    status: 'available',
    hoursToday: 4.0,
    roleLabel: 'ล่ามภาษาญี่ปุ่น–ไทย',
    annualLeave: { left: 9, total: 10 },
    personalLeave: { left: 4, total: 6 },
  },
  {
    id: 'owen',
    code: '#INT-007',
    name: 'Owen Park',
    initials: 'OP',
    color: '#f3e8ff',
    textColor: '#6b21a8',
    ring: '#d8b4fe',
    dot: '#a855f7',
    count: 3,
    shiftStart: 480,
    shiftEnd: 1020,
    shiftType: 'regular',
    shiftLabel: '08:00 – 17:00',
    status: 'available',
    hoursToday: 4.0,
    roleLabel: 'ล่ามภาษาอังกฤษ–ไทย',
    annualLeave: { left: 6, total: 10 },
    personalLeave: { left: 5, total: 6 },
  },
  {
    id: 'leah',
    code: '#INT-008',
    name: 'Leah Stone',
    initials: 'LS',
    color: '#ffedd5',
    textColor: '#9a3412',
    ring: '#fdba74',
    dot: '#f97316',
    count: 3,
    shiftStart: 480,
    shiftEnd: 1020,
    shiftType: 'regular',
    shiftLabel: '08:00 – 17:00',
    status: 'available',
    hoursToday: 3.5,
    roleLabel: 'ล่ามภาษาญี่ปุ่น–ไทย',
    annualLeave: { left: 8, total: 10 },
    personalLeave: { left: 3, total: 6 },
  },
  {
    id: 'theo',
    code: '#INT-009',
    name: 'Theo Grant',
    initials: 'TG',
    color: '#cffafe',
    textColor: '#155e75',
    ring: '#67e8f9',
    dot: '#06b6d4',
    count: 3,
    shiftStart: 420,
    shiftEnd: 960,
    shiftType: 'flex',
    shiftLabel: '07:00 – 16:00',
    status: 'available',
    hoursToday: 4.0,
    roleLabel: 'ล่ามภาษาจีน–ไทย',
    annualLeave: { left: 7, total: 10 },
    personalLeave: { left: 5, total: 6 },
  },
  {
    id: 'zara',
    code: '#INT-010',
    name: 'Zara Singh',
    initials: 'ZS',
    color: '#fae8ff',
    textColor: '#86198f',
    ring: '#f0abfc',
    dot: '#d946ef',
    count: 0,
    shiftStart: 480,
    shiftEnd: 1020,
    shiftType: 'leave',
    shiftLabel: '08:00 – 17:00',
    status: 'leave',
    leaveLabel: 'ลากิจเต็มวัน',
    hoursToday: 0,
    roleLabel: 'ล่ามภาษาอังกฤษ–ไทย',
    annualLeave: { left: 8, total: 10 },
    personalLeave: { left: 3, total: 6 },
  },
]

export const meetingTopics = [
  { label: 'ประชุมแผนการตลาด · 60 นาที', service: 'ประชุมแผนการตลาด', duration: 60 },
  { label: 'ประชุมทีมวิศวกรรม · 60 นาที', service: 'ประชุมทีมวิศวกรรม', duration: 60 },
  { label: 'เจรจาสัญญาคู่ค้า · 60 นาที', service: 'เจรจาสัญญาคู่ค้า', duration: 60 },
  { label: 'ตรวจเยี่ยมโรงงาน · 60 นาที', service: 'ตรวจเยี่ยมโรงงาน', duration: 60 },
  { label: 'นำเที่ยวชมเมือง · 60 นาที', service: 'นำเที่ยวชมเมือง', duration: 60 },
  { label: 'ประชุมด่วนทีมขาย · 30 นาที', service: 'ประชุมด่วนทีมขาย', duration: 30 },
  { label: 'ประชุมออนไลน์ · 60 นาที', service: 'ประชุมออนไลน์', duration: 60 },
]

export const departments = ['Marketing', 'Engineering', 'Sales', 'Operations', 'Tourism', 'HR', 'Legal']
export const customerSwatches = ['#e0e7ff', '#dcfce7', '#fef3c7', '#f3e8ff', '#ffe4e6', '#ccfbf1']

// === สถานะการจอง ===
export const statuses = {
  confirmed: 'ยืนยันแล้ว',
  pending: 'รอยืนยัน',
  completed: 'เสร็จสิ้น',
  blocked: 'ไม่ว่าง',
  ot: 'OT ล่วงเวลา',
  leave: 'ลางาน',
}

export const statusSeverities = {
  confirmed: 'success',
  pending: 'warn',
  completed: 'secondary',
  blocked: 'contrast',
  ot: 'info',
  leave: 'danger',
}

export const statusItems = [
  { key: 'confirmed', label: statuses.confirmed, dot: '#059669', count: 13 },
  { key: 'pending', label: statuses.pending, dot: '#d97706', count: 7 },
  { key: 'completed', label: statuses.completed, dot: '#94a3b8', count: 11 },
  { key: 'blocked', label: statuses.blocked, dot: '#475569', count: 5 },
]

export const bookingStatuses = ['confirmed', 'pending']

// === ยูทิลิตี้สร้างตัวย่อและสีอวาตาร์ ===
export function initialsFor(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => (Array.from(part)[0] ?? '').toUpperCase())
    .join('')
}

export function avatarColorFor(name) {
  let hash = 0
  for (let index = 0; index < name.length; index += 1) {
    hash = (hash * 31 + name.charCodeAt(index)) >>> 0
  }
  return customerSwatches[hash % customerSwatches.length]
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

// === คำแปล 3 ภาษา (TH / EN / JA) สำหรับสถานะ, ตำแหน่งล่าม, ประเภทลา และหัวข้อประชุม ===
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

const MEETING_SERVICE_I18N = {
  'ประชุมแผนการตลาด': { th: 'ประชุมแผนการตลาด', en: 'Marketing Strategy Meeting', ja: 'マーケティング戦略会議' },
  'ประชุมทีมวิศวกรรม': { th: 'ประชุมทีมวิศวกรรม', en: 'Engineering Team Sync', ja: 'エンジニアリング定例会議' },
  'เจรจาสัญญาคู่ค้า': { th: 'เจรจาสัญญาคู่ค้า', en: 'Partner Contract Negotiation', ja: 'パートナー契約交渉' },
  'ตรวจเยี่ยมโรงงาน': { th: 'ตรวจเยี่ยมโรงงาน', en: 'Factory Site Visit', ja: '工場視察アテンド' },
  'นำเที่ยวชมเมือง': { th: 'นำเที่ยวชมเมือง', en: 'City Tour Briefing', ja: '市内視察ガイド' },
  'ประชุมด่วนทีมขาย': { th: 'ประชุมด่วนทีมขาย', en: 'Urgent Sales Huddle', ja: '営業緊急ミーティング' },
  'ประชุมออนไลน์': { th: 'ประชุมออนไลน์', en: 'Online Conference', ja: 'オンライン会議' },
  'ประชุมออนไลน์กับลูกค้าญี่ปุ่น': { th: 'ประชุมออนไลน์กับลูกค้าญี่ปุ่น', en: 'Online Call with JP Client', ja: '日本顧客オンライン会議' },
  'ประชุมวางแผนโครงการใหม่': { th: 'ประชุมวางแผนโครงการใหม่', en: 'New Project Kickoff', ja: '新規プロジェクト企画会議' },
  'อบรมคำศัพท์เฉพาะทาง': { th: 'อบรมคำศัพท์เฉพาะทาง', en: 'Terminology Workshop', ja: '専門用語研修' },
  'เตรียมคำศัพท์และเอกสาร': { th: 'เตรียมคำศัพท์และเอกสาร', en: 'Glossary & Doc Prep', ja: '用語集・資料準備' },
  'แปลเอกสารสัญญา': { th: 'แปลเอกสารสัญญา', en: 'Contract Translation', ja: '契約書翻訳' },
  'พักกลางวัน': { th: 'พักกลางวัน', en: 'Lunch Break', ja: '昼休憩' },
  'ปิดช่วงเวลา': { th: 'ปิดช่วงเวลา', en: 'Blocked Time', ja: 'ブロック時間' },
  'ประชุมสรุปผลไตรมาส': { th: 'ประชุมสรุปผลไตรมาส', en: 'Quarterly Review Meeting', ja: '四半期レビュー会議' },
  'ประชุมทีมออกแบบผลิตภัณฑ์': { th: 'ประชุมทีมออกแบบผลิตภัณฑ์', en: 'Product Design Review', ja: '製品デザイン会議' },
}

export function getStatusLabel(key, { roleMode = 'manager', locale = customizeLocale.value } = {}) {
  if (key === 'blocked' && roleMode === 'customer') {
    return pickLocale(STATUS_LABELS_I18N.blockedCustomer, locale)
  }
  const entry = STATUS_LABELS_I18N[key]
  return entry ? pickLocale(entry, locale) : (statuses[key] ?? key)
}

export function getLocalizedRoleLabel(roleLabel, locale = customizeLocale.value) {
  const entry = ROLE_LABEL_I18N[roleLabel]
  return entry ? pickLocale(entry, locale) : roleLabel
}

export function getLocalizedLeaveLabel(leaveLabel, locale = customizeLocale.value) {
  const entry = LEAVE_LABEL_I18N[leaveLabel]
  return entry ? pickLocale(entry, locale) : leaveLabel
}

export function getLocalizedMeetingService(service, locale = customizeLocale.value) {
  if (!service) return ''
  const entry = MEETING_SERVICE_I18N[service]
  if (entry) return pickLocale(entry, locale)
  if (service.startsWith('OT · ')) {
    return `OT · ${getLocalizedMeetingService(service.slice(5), locale)}`
  }
  return service
}

export function getLocalizedMeetingTopics(locale = customizeLocale.value) {
  const unit = locale === 'en' ? 'min' : locale === 'ja' ? '分' : 'นาที'
  return meetingTopics.map(item => {
    const localized = getLocalizedMeetingService(item.service, locale)
    return {
      ...item,
      service: localized,
      label: `${localized} · ${item.duration} ${unit}`,
    }
  })
}
