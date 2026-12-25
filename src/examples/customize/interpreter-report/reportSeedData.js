import { staff } from '../shared/scheduleSeedData.js'

// === ข้อมูลตัวอย่างสำหรับพรีวิวเท่านั้น (ไม่ต้องก็อปไปเว็บจริง) อ้างอิง Penpot: Manager · Report ===
// ตัวเลขทุกชุดเป็นชั่วโมงดิบ ค่าที่เหลือ (รวม, เฉลี่ย, WL%, สี, ป้ายวันที่) คำนวณใน reportMetrics.js

const DEMO_TODAY = '2026-11-24'

// === รายสัปดาห์ (จ. 23 – ศ. 27 พ.ย. 2026) — null = ลางานทั้งวัน ===
const weekly = {
  days: ['2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27'],
  hours: {
    kai: [7.5, 7.5, 7.0, 7.0, 7.0],
    maya: [7.0, 6.5, 7.0, 7.0, 6.5],
    leah: [6.5, 7.0, 6.5, 6.5, 6.5],
    rosa: [6.5, 6.0, 6.5, 6.5, 6.5],
    iris: [6.0, 5.5, 6.5, 6.0, 6.0],
    theo: [5.5, 5.0, 6.0, 6.0, 5.5],
    leo: [5.5, 4.5, 5.5, 6.0, 5.5],
    nia: [5.0, 4.0, 5.5, 5.0, 4.5],
    owen: [4.5, 3.5, 4.5, 4.5, 5.0],
    zara: [4.0, null, 5.5, 5.5, 5.0],
  },
  // จำนวนคิวต่อวัน (ใช้ในรายงานรายวัน)
  queues: {
    kai: [6, 6, 6, 5, 5],
    maya: [5, 5, 6, 5, 5],
    leah: [5, 5, 5, 5, 5],
    rosa: [5, 4, 5, 5, 5],
    iris: [4, 4, 5, 4, 4],
    theo: [4, 4, 4, 4, 4],
    leo: [4, 3, 4, 4, 4],
    nia: [4, 3, 4, 4, 3],
    owen: [3, 3, 3, 3, 4],
    zara: [3, 0, 4, 4, 4],
  },
  // จำนวนคิวที่เสร็จแล้ว (null = ให้หน้ารายงานคำนวณเอง)
  completedQueues: { kai: [null, 2] },
  ot: { kai: { '2026-11-24': { start: '17:00', end: '18:00' } } },
  leaves: { zara: { '2026-11-24': 'ลากิจเต็มวัน' } },
}

// === รายเดือน (พฤศจิกายน 2026 · 4 สัปดาห์ · 21 วันทำการ) ===
const monthly = {
  monthKey: '2026-11',
  workingDays: 21,
  previousMonthHours: 1106,
  weeks: [
    { start: '2026-11-02', end: '2026-11-06' },
    { start: '2026-11-09', end: '2026-11-13' },
    { start: '2026-11-16', end: '2026-11-20' },
    { start: '2026-11-23', end: '2026-11-27' },
  ],
  hours: {
    kai: [35.0, 34.0, 35.0, 36.0],
    maya: [33.0, 33.5, 33.5, 34.0],
    leah: [31.5, 32.0, 31.5, 33.0],
    rosa: [31.0, 30.5, 31.5, 32.0],
    iris: [29.5, 29.0, 30.5, 30.0],
    theo: [28.0, 28.5, 27.5, 28.0],
    leo: [27.0, 26.5, 27.5, 27.0],
    nia: [25.0, 24.5, 24.5, 24.0],
    owen: [23.0, 22.5, 22.5, 22.0],
    zara: [20.0, 20.5, 19.5, 20.0],
  },
}

// === ทั้งหมด (ม.ค. – พ.ย. 2026 · 220 วันทำการ · ฐาน 43.5 สัปดาห์) ===
const allTime = {
  workingDays: 220,
  weeks: 43.5,
  parts: ['Q1', 'Q2', 'Q3', 'Q4'],
  hours: {
    kai: [418, 412, 408, 274],
    maya: [396, 392, 398, 264],
    leah: [384, 378, 382, 252],
    rosa: [368, 364, 370, 248],
    iris: [350, 346, 352, 236],
    theo: [332, 328, 334, 222],
    leo: [318, 314, 320, 214],
    nia: [290, 286, 292, 194],
    owen: [262, 258, 264, 178],
    zara: [228, 226, 230, 158],
  },
  // ชั่วโมงรวมทั้งทีมรายเดือน
  monthlyTotals: [
    { monthKey: '2026-01', hours: 1110 },
    { monthKey: '2026-02', hours: 1086 },
    { monthKey: '2026-03', hours: 1150 },
    { monthKey: '2026-04', hours: 1064 },
    { monthKey: '2026-05', hours: 1120 },
    { monthKey: '2026-06', hours: 1120 },
    { monthKey: '2026-07', hours: 1130 },
    { monthKey: '2026-08', hours: 1105 },
    { monthKey: '2026-09', hours: 1115 },
    { monthKey: '2026-10', hours: 1106 },
    { monthKey: '2026-11', hours: 1134 },
  ],
  teamMonthlyTarget: 1100, // เกณฑ์ทีม 5 ชม./วัน × 10 ล่าม × 22 วัน
}

// === คิวที่ย้ายได้ของวันนี้ (อ้างอิง Penpot: Drawer · Interpreter Actions) ===
const movableQueues = [
  {
    id: 'mq-kai-1',
    staffId: 'kai',
    dateKey: DEMO_TODAY,
    service: 'ประชุมแผนการตลาด',
    customer: 'Cameron Price',
    start: '10:30',
    end: '12:00',
    status: 'confirmed',
    candidates: ['owen', 'nia', 'leo', 'theo'],
  },
  {
    id: 'mq-kai-2',
    staffId: 'kai',
    dateKey: DEMO_TODAY,
    service: 'ประชุมออนไลน์',
    customer: 'Jamie Hill',
    start: '14:00',
    end: '16:30',
    status: 'pending',
    candidates: ['owen', 'nia', 'leo'],
  },
  {
    id: 'mq-leah-1',
    staffId: 'leah',
    dateKey: DEMO_TODAY,
    service: 'เจรจาสัญญาคู่ค้า',
    customer: 'Liam Shaw',
    start: '11:00',
    end: '12:00',
    status: 'pending',
    candidates: ['owen', 'nia', 'theo'],
  },
  {
    id: 'mq-maya-1',
    staffId: 'maya',
    dateKey: DEMO_TODAY,
    service: 'นำเที่ยวชมเมือง',
    customer: 'Elena Rossi',
    start: '13:00',
    end: '14:00',
    status: 'pending',
    candidates: ['owen', 'leo', 'theo'],
  },
  {
    id: 'mq-rosa-1',
    staffId: 'rosa',
    dateKey: DEMO_TODAY,
    service: 'ประชุมแผนการตลาด',
    customer: 'Tessa Chen',
    start: '10:30',
    end: '11:30',
    status: 'pending',
    candidates: ['owen', 'nia', 'leo'],
  },
]

// ลำดับล่ามในตัวกรอง (เรียงตามชั่วโมงสะสมมาก → น้อย)
const staffOrder = ['kai', 'maya', 'leah', 'rosa', 'iris', 'theo', 'leo', 'nia', 'owen', 'zara']

export const reportDemoProps = {
  reportData: { weekly, monthly, allTime },
  staffList: staffOrder.map(id => staff.find(person => person.id === id)),
  movableQueues,
  today: DEMO_TODAY,
}
