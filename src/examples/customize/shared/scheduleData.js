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
