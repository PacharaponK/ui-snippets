import { addDays, dateKey, getThaiNow, isWeekend, startOfWeek } from './dateUtils.js'
import { registerMeetingServiceLabels, statusItems } from './scheduleHelpers.js'

// === ข้อมูลตัวอย่างสำหรับพรีวิวเท่านั้น (ไม่ต้องก็อปไปเว็บจริง) ===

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

// === คำแปลหัวข้อประชุมและข้อความตัวอย่าง ===
registerMeetingServiceLabels({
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
  'อบรมคำศัพท์': { th: 'อบรมคำศัพท์', en: 'Terminology Training', ja: '専門用語研修' },
  'เตรียมคำศัพท์เฉพาะ': { th: 'เตรียมคำศัพท์เฉพาะ', en: 'Terminology Prep', ja: '専門用語準備' },
  'แปลเอกสารประกอบ': { th: 'แปลเอกสารประกอบ', en: 'Reference Doc Translation', ja: '関連資料翻訳' },
  'ประชุมคู่ค้า': { th: 'ประชุมคู่ค้า', en: 'Partner Meeting', ja: 'パートナー会議' },
  'ประชุมคู่ค้าต่างประเทศ': { th: 'ประชุมคู่ค้าต่างประเทศ', en: 'International Partner Meeting', ja: '海外パートナー商談' },
  'คู่ค้าต่างประเทศ': { th: 'คู่ค้าต่างประเทศ', en: 'Overseas Partner', ja: '海外パートナー' },
  'ประชุมวางแผนการตลาดไตรมาส 4 มีสไลด์นำเสนอประกอบ': {
    th: 'ประชุมวางแผนการตลาดไตรมาส 4 มีสไลด์นำเสนอประกอบ',
    en: 'Q4 marketing planning meeting with presentation slides',
    ja: '第4四半期マーケティング計画会議（プレゼン資料あり）',
  },
  'พาแขกต่างชาติเที่ยวชมสถานที่สำคัญรอบเมือง': {
    th: 'พาแขกต่างชาติเที่ยวชมสถานที่สำคัญรอบเมือง',
    en: 'Accompany international guests on a city highlights tour',
    ja: '海外ゲストの市内名所視察アテンド',
  },
  'คำขอจองด่วนเริ่มภายใน 2 ชั่วโมง': {
    th: 'คำขอจองด่วนเริ่มภายใน 2 ชั่วโมง',
    en: 'Urgent booking request starting within 2 hours',
    ja: '2時間以内に開始する緊急予約リクエスト',
  },
  'อนุมัติ OT ล่วงเวลา 17:00 – 18:00 น.': {
    th: 'อนุมัติ OT ล่วงเวลา 17:00 – 18:00 น.',
    en: 'Approved overtime 17:00 – 18:00',
    ja: '残業承認済み 17:00 – 18:00',
  },
})

// === วันหยุดพิเศษตัวอย่าง (เดือนละ 2 วัน) ===
function demoHolidayKeys(year, month, today, { preferCurrentWeekThursday = false } = {}) {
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

/** วันหยุดพิเศษตัวอย่างของเดือนก่อนหน้าถึงเดือนถัดไป ในรูปแบบ [{ dateKey, name }] */
export function buildDemoHolidays(today) {
  return [-1, 0, 1].flatMap(offset => {
    const month = new Date(today.getFullYear(), today.getMonth() + offset, 1)
    const keys = demoHolidayKeys(month.getFullYear(), month.getMonth(), today, { preferCurrentWeekThursday: true })
    return [...keys].map(key => ({ dateKey: key, name: '' }))
  })
}

// === ชุด props สำเร็จรูปสำหรับพรีวิวปฏิทินย่อและตัวกรอง ===
export const miniCalendarDemoProps = { holidays: buildDemoHolidays(getThaiNow().date) }

const demoStatusCounts = { confirmed: 21, pending: 6, completed: 4, blocked: 1 }
export const filterPanelDemoProps = {
  staffList: staff,
  statuses: statusItems.map(item => ({ ...item, count: demoStatusCounts[item.key] })),
}
