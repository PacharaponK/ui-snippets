// === รายชื่อล่ามและข้อมูลตัวเลือก ===
export const staff = [
  { id: 'maya', name: 'Maya Patel', initials: 'MP', color: '#dcfce7', dot: '#10b981', count: 4 },
  { id: 'leo', name: 'Leo Brooks', initials: 'LB', color: '#e0e7ff', dot: '#6366f1', count: 3 },
  { id: 'nia', name: 'Nia Reed', initials: 'NR', color: '#fef3c7', dot: '#f59e0b', count: 3 },
  { id: 'kai', name: 'Kai Morgan', initials: 'KM', color: '#ccfbf1', dot: '#14b8a6', count: 3 },
  { id: 'rosa', name: 'Rosa Alvarez', initials: 'RA', color: '#ffe4e6', dot: '#f43f5e', count: 4 },
  { id: 'iris', name: 'Iris Chen', initials: 'IC', color: '#e0f2fe', dot: '#0ea5e9', count: 4 },
  { id: 'owen', name: 'Owen Park', initials: 'OP', color: '#f3e8ff', dot: '#a855f7', count: 3 },
  { id: 'leah', name: 'Leah Stone', initials: 'LS', color: '#ffedd5', dot: '#f97316', count: 3 },
  { id: 'theo', name: 'Theo Grant', initials: 'TG', color: '#cffafe', dot: '#06b6d4', count: 3 },
  { id: 'zara', name: 'Zara Singh', initials: 'ZS', color: '#fae8ff', dot: '#d946ef', count: 4 },
]

export const meetingTopics = [
  { label: 'ประชุมแผนการตลาด · 60 นาที', service: 'ประชุมแผนการตลาด', duration: 60 },
  { label: 'ประชุมทีมวิศวกรรม · 60 นาที', service: 'ประชุมทีมวิศวกรรม', duration: 60 },
  { label: 'เจรจาสัญญาคู่ค้า · 60 นาที', service: 'เจรจาสัญญาคู่ค้า', duration: 60 },
  { label: 'ตรวจเยี่ยมโรงงาน · 60 นาที', service: 'ตรวจเยี่ยมโรงงาน', duration: 60 },
  { label: 'ประชุมด่วนทีมขาย · 30 นาที', service: 'ประชุมด่วนทีมขาย', duration: 30 },
  { label: 'ประชุมออนไลน์ · 60 นาที', service: 'ประชุมออนไลน์', duration: 60 },
]

export const departments = ['Marketing', 'Engineering', 'Sales', 'Operations', 'HR', 'Legal']
export const languagePairs = ['EN ↔ TH', 'JP ↔ TH', 'CN ↔ TH']
export const customerSwatches = ['#e0e7ff', '#dcfce7', '#fef3c7', '#f3e8ff', '#ffe4e6', '#ccfbf1']

// === สถานะการจอง ===
export const statuses = {
  confirmed: 'ยืนยันแล้ว',
  pending: 'รอยืนยัน',
  completed: 'เสร็จสิ้น',
  blocked: 'ไม่ว่าง',
}

export const statusSeverities = {
  confirmed: 'success',
  pending: 'warn',
  completed: 'secondary',
  blocked: 'contrast',
}

export const statusItems = [
  { key: 'confirmed', label: statuses.confirmed, dot: '#059669', count: 14 },
  { key: 'pending', label: statuses.pending, dot: '#d97706', count: 8 },
  { key: 'completed', label: statuses.completed, dot: '#9333ea', count: 12 },
  { key: 'blocked', label: statuses.blocked, dot: '#64748b', count: 5 },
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
