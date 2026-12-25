import { todaySeedEntries } from '../appointment-calendar/calendarSeedData.js'
import { staff } from '../shared/scheduleSeedData.js'

// === ข้อมูลตัวอย่างสำหรับพรีวิวเท่านั้น (ไม่ต้องก็อปไปเว็บจริง) ===
const TODAY = '2026-11-24'

// กะประจำของล่าม: OT และวันลาของวันนี้มาจาก initialOtFlex / initialLeaves ด้านล่าง
const interpreters = staff.map(({ otInfo, leaveLabel, status, ...person }) => ({
  ...person,
  shiftType: person.shiftType === 'flex' ? 'flex' : 'regular',
}))

const otFlexRecords = [
  {
    id: 1,
    staffId: 'kai',
    kind: 'ot',
    dateKey: TODAY,
    start: '17:00',
    end: '18:00',
    hours: 1,
    note: { th: 'ประชุมคู่ค้าต่างประเทศรอบเย็น', en: 'Evening meeting with international partners', ja: '夕方の海外パートナー商談' },
  },
  {
    id: 2,
    staffId: 'iris',
    kind: 'flex',
    dateKey: '2026-11-23',
    endDateKey: '2026-11-27',
    start: '09:00',
    end: '18:00',
    note: { th: 'ปรับเวลางานรับลูกค้าต่างประเทศรอบเย็น', en: 'Adjusted shift for evening international clients', ja: '夕方の海外顧客対応に合わせたシフト調整' },
  },
  {
    id: 3,
    staffId: 'theo',
    kind: 'flex',
    dateKey: '2026-11-23',
    endDateKey: '2026-11-27',
    start: '07:00',
    end: '16:00',
    note: { th: 'ตรวจเยี่ยมโรงงานรอบเช้า', en: 'Early-morning factory site visit', ja: '早朝の工場視察アテンド' },
  },
]

const leaveRecords = [
  {
    id: 1,
    staffId: 'zara',
    leaveType: 'ลากิจเต็มวัน',
    dateKey: TODAY,
    period: 'full',
    note: { th: 'แจ้งล่วงหน้า 3 วัน', en: '3 days advance notice', ja: '3日前に事前申請' },
  },
]

function demoQueues() {
  const result = {}
  for (const [staffId, start, end, customer, service, status] of todaySeedEntries) {
    if (status === 'blocked') continue
    ;(result[staffId] ??= []).push({ start, end, service, customer, status })
  }
  return {
    ...result,
    kai: [
      { start: '08:30', end: '09:30', service: 'ตรวจเยี่ยมโรงงาน', customer: 'Drew Adams', status: 'completed' },
      { start: '10:30', end: '11:30', service: 'ประชุมแผนการตลาด', customer: 'Cameron Price', status: 'confirmed' },
      { start: '14:30', end: '16:30', service: 'ประชุมออนไลน์', customer: 'Jamie Hill', status: 'pending' },
      { start: '17:00', end: '18:00', service: 'OT · ประชุมคู่ค้าต่างประเทศ', status: 'confirmed' },
    ],
    maya: [
      { start: '09:30', end: '10:30', service: 'ประชุมแผนการตลาด', customer: 'Jordan Lee', status: 'completed' },
      { start: '10:45', end: '11:15', service: 'ประชุมด่วนทีมขาย', customer: 'Avery Shaw', status: 'confirmed' },
      { start: '13:00', end: '14:00', service: 'นำเที่ยวชมเมือง', customer: 'Elena Rossi', status: 'pending' },
      { start: '15:00', end: '17:00', service: 'ประชุมแผนการตลาด', customer: 'Noah Banks', status: 'confirmed' },
    ],
  }
}

export const managementDemoProps = {
  today: TODAY,
  initialInterpreters: interpreters,
  initialOtFlex: otFlexRecords,
  initialLeaves: leaveRecords,
  todayQueues: demoQueues(),
  weeklyOtLimit: 20,
}
