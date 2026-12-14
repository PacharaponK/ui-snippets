import { staff } from '../shared/scheduleData'

export const shiftFilterOptions = [
  { label: 'กะงาน: ทั้งหมด', value: 'all' },
  { label: 'กะปกติ', value: 'regular' },
  { label: 'Flex Shift', value: 'flex' },
  { label: 'OT ล่วงเวลา', value: 'ot' },
  { label: 'ลางาน', value: 'leave' },
]

export const statusFilterOptions = [
  { label: 'สถานะ: ทั้งหมด', value: 'all' },
  { label: 'พร้อมปฏิบัติงาน', value: 'available' },
  { label: 'ลางาน', value: 'leave' },
]

export const workPatternOptions = [
  { label: 'ปกติ (08:00 – 17:00)', value: 'regular', start: '08:00', end: '17:00' },
  { label: 'Flex เช้า (07:00 – 16:00)', value: 'flex-early', start: '07:00', end: '16:00' },
  { label: 'Flex บ่าย (09:00 – 18:00)', value: 'flex-late', start: '09:00', end: '18:00' },
]

export const shiftSettingTypes = [
  { id: 'ot', label: 'OT ล่วงเวลา' },
  { id: 'flex', label: 'เวลา Flex' },
  { id: 'leave', label: 'ลางาน (Leave)' },
]

export const initialActiveOtFlex = [
  {
    id: 'active-1',
    staffId: 'kai',
    kind: 'ot',
    badgeLabel: 'OT ล่วงเวลา',
    dateLabel: 'อ. 24 พ.ย. 2569',
    timeLabel: '17:00 – 18:00 (+1 ชม.)',
    note: 'ประชุมคู่ค้าต่างประเทศรอบเย็น',
    hours: 1,
  },
  {
    id: 'active-2',
    staffId: 'iris',
    kind: 'flex',
    badgeLabel: 'Flex Shift',
    dateLabel: 'จ. 23 – ศ. 27 พ.ย.',
    timeLabel: '09:00 – 18:00',
    note: 'ปรับเวลางานรับลูกค้าต่างประเทศรอบเย็น',
    hours: 0,
  },
  {
    id: 'active-3',
    staffId: 'theo',
    kind: 'flex',
    badgeLabel: 'Flex Shift',
    dateLabel: 'จ. 23 – ศ. 27 พ.ย.',
    timeLabel: '07:00 – 16:00',
    note: 'ตรวจเยี่ยมโรงงานรอบเช้า',
    hours: 0,
  },
]

export const initialApprovedLeaves = [
  {
    id: 'leave-app-1',
    staffId: 'zara',
    leaveType: 'ลากิจเต็มวัน',
    dateLabel: 'อ. 24 พ.ย. 2569',
    shortDay: '24',
    shortMonth: 'พ.ย.',
    scheduleStatus: 'บล็อกตารางทั้งวันแล้ว',
    note: 'แจ้งล่วงหน้า 3 วัน',
  },
]

export const staffTodayQueues = {
  kai: [
    { time: '08:30 – 09:30', title: 'ตรวจเยี่ยมโรงงาน · Drew Adams', done: true },
    { time: '10:30 – 11:30', title: 'ประชุมแผนการตลาด · Cameron Price' },
    { time: '14:30 – 16:30', title: 'ประชุมออนไลน์ · Jamie Hill (รอยืนยัน)' },
    { time: '17:00 – 18:00', title: 'OT · ประชุมคู่ค้าต่างประเทศ' },
  ],
  maya: [
    { time: '09:30 – 10:30', title: 'ประชุมแผนการตลาด · Jordan Lee', done: true },
    { time: '10:45 – 11:15', title: 'ประชุมด่วนทีมขาย · Avery Shaw' },
    { time: '13:00 – 14:00', title: 'นำเที่ยวชมเมือง · Elena Rossi (รอยืนยัน)' },
    { time: '15:00 – 17:00', title: 'ประชุมแผนการตลาด · Noah Banks' },
  ],
}

export function buildInitialInterpreters() {
  return staff.map(person => ({
    ...person,
    note: person.otInfo?.note || '',
  }))
}
