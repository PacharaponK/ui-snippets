// === Seed data หน้ารายงานชั่วโมงปฏิบัติงานล่าม (อ้างอิง Penpot: Manager · Report) ===
// ตัวเลขทุกชุดเป็นชั่วโมงดิบ ค่าที่เหลือ (รวม, เฉลี่ย, WL%, สี) คำนวณใน reportMetrics.js
import { customizeLocale, pickLocale } from '../shared/customizeLocale.js'

// ลำดับล่ามในตาราง (เรียงตามชั่วโมงสะสมมาก → น้อย)
export const reportStaffOrder = ['kai', 'maya', 'leah', 'rosa', 'iris', 'theo', 'leo', 'nia', 'owen', 'zara']

// === ค่าคงที่เกณฑ์ภาระงาน ===
export const thresholds = {
  dailyLow: 5, // < 5 ชม./วัน = ต่ำกว่าเกณฑ์ (เหลืองอ่อน)
  dailyHigh: 7, // ≥ 7 ชม./วัน = ภาระงานสูง (แดงอ่อน)
  wlHigh: 80, // WL ≥ 80% = ภาระงานสูง (แดงอ่อน) / < 80% = เหลืองอ่อน
  hoursPerDay: 8, // ฐานคำนวณสัดส่วนรายวัน
  hoursPerWeek: 40, // ฐาน Hr/Week สำหรับ WL/Week
}

// === รายสัปดาห์ (สัปดาห์ที่ 48 · จ. 23 – ศ. 27 พ.ย. 2026) — null = ลางานทั้งวัน ===
export const weeklyReport = {
  weekNumber: 48,
  rangeLabel: '23–27 พ.ย. 2026',
  longRangeLabel: 'จ. 23 – ศ. 27 พ.ย. 2026',
  days: [
    { key: '2026-11-23', label: 'จ. 23', longLabel: 'จ. 23 พ.ย. 2026' },
    { key: '2026-11-24', label: 'อ. 24', longLabel: 'อ. 24 พ.ย. 2026' },
    { key: '2026-11-25', label: 'พ. 25', longLabel: 'พ. 25 พ.ย. 2026' },
    { key: '2026-11-26', label: 'พฤ. 26', longLabel: 'พฤ. 26 พ.ย. 2026' },
    { key: '2026-11-27', label: 'ศ. 27', longLabel: 'ศ. 27 พ.ย. 2026' },
  ],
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
  // กะพิเศษรายวัน (นอกเหนือจากกะของล่ามใน shared/scheduleData.js)
  shiftNotes: {
    kai: { 1: { kind: 'ot', label: 'OT 17:00–18:00' } },
  },
  leaveLabel: 'ลากิจเต็มวัน',
  defaultDayIndex: 1, // อ. 24 พ.ย. 2026
}

// === รายเดือน (พฤศจิกายน 2026 · 4 สัปดาห์ · 21 วันทำการ) ===
export const monthlyReport = {
  monthLabel: 'พฤศจิกายน 2026',
  shortLabel: 'พ.ย. 2026',
  workingDays: 21,
  weeks: [
    { label: 'สัปดาห์ 1', short: 'ส. 1', rangeLabel: '2–6 พ.ย.' },
    { label: 'สัปดาห์ 2', short: 'ส. 2', rangeLabel: '9–13 พ.ย.' },
    { label: 'สัปดาห์ 3', short: 'ส. 3', rangeLabel: '16–20 พ.ย.' },
    { label: 'สัปดาห์ 4', short: 'ส. 4', rangeLabel: '23–27 พ.ย.' },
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
export const allTimeReport = {
  rangeLabel: 'ม.ค. – พ.ย. 2026',
  yearLabel: '2026',
  workingDays: 220,
  weeks: 43.5,
  quarters: ['Q1', 'Q2', 'Q3', 'Q4'],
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
  // ชั่วโมงรวมทั้งทีมรายเดือน (ม.ค. – พ.ย.)
  monthlyTotals: [
    { label: 'ม.ค.', hours: 1110 },
    { label: 'ก.พ.', hours: 1086 },
    { label: 'มี.ค.', hours: 1150 },
    { label: 'เม.ย.', hours: 1064 },
    { label: 'พ.ค.', hours: 1120 },
    { label: 'มิ.ย.', hours: 1120 },
    { label: 'ก.ค.', hours: 1130 },
    { label: 'ส.ค.', hours: 1105 },
    { label: 'ก.ย.', hours: 1115 },
    { label: 'ต.ค.', hours: 1106 },
    { label: 'พ.ย.', hours: 1134 },
  ],
  teamMonthlyTarget: 1100, // เกณฑ์ทีม 5 ชม./วัน × 10 ล่าม × 22 วัน
}

// === ตัวเลือกช่วงรายงาน (SelectButton) ===
export const periodOptions = [
  { label: 'รายวัน', value: 'daily' },
  { label: 'รายสัปดาห์', value: 'weekly' },
  { label: 'รายเดือน', value: 'monthly' },
  { label: 'ทั้งหมด', value: 'all' },
]

// === คำแปล 3 ภาษา (TH / EN / JA) สำหรับป้ายวันที่ เดือน และช่วงรายงาน ===
const WEEKLY_META_I18N = {
  rangeLabel: { th: '23–27 พ.ย. 2026', en: 'Nov 23–27, 2026', ja: '2026年11月23日〜27日' },
  longRangeLabel: { th: 'จ. 23 – ศ. 27 พ.ย. 2026', en: 'Mon 23 – Fri 27 Nov 2026', ja: '2026年11月23日(月)〜27日(金)' },
  leaveLabel: { th: 'ลากิจเต็มวัน', en: 'Full-day Leave', ja: '終日休暇' },
  days: [
    {
      key: '2026-11-23',
      label: { th: 'จ. 23', en: 'Mon 23', ja: '23日(月)' },
      longLabel: { th: 'จ. 23 พ.ย. 2026', en: 'Mon, Nov 23, 2026', ja: '2026年11月23日(月)' },
    },
    {
      key: '2026-11-24',
      label: { th: 'อ. 24', en: 'Tue 24', ja: '24日(火)' },
      longLabel: { th: 'อ. 24 พ.ย. 2026', en: 'Tue, Nov 24, 2026', ja: '2026年11月24日(火)' },
    },
    {
      key: '2026-11-25',
      label: { th: 'พ. 25', en: 'Wed 25', ja: '25日(水)' },
      longLabel: { th: 'พ. 25 พ.ย. 2026', en: 'Wed, Nov 25, 2026', ja: '2026年11月25日(水)' },
    },
    {
      key: '2026-11-26',
      label: { th: 'พฤ. 26', en: 'Thu 26', ja: '26日(木)' },
      longLabel: { th: 'พฤ. 26 พ.ย. 2026', en: 'Thu, Nov 26, 2026', ja: '2026年11月26日(木)' },
    },
    {
      key: '2026-11-27',
      label: { th: 'ศ. 27', en: 'Fri 27', ja: '27日(金)' },
      longLabel: { th: 'ศ. 27 พ.ย. 2026', en: 'Fri, Nov 27, 2026', ja: '2026年11月27日(金)' },
    },
  ],
}

const MONTHLY_META_I18N = {
  monthLabel: { th: 'พฤศจิกายน 2026', en: 'November 2026', ja: '2026年11月' },
  shortLabel: { th: 'พ.ย. 2026', en: 'Nov 2026', ja: '2026年11月' },
  weeks: [
    {
      label: { th: 'สัปดาห์ 1', en: 'Week 1', ja: '第1週' },
      short: { th: 'ส. 1', en: 'W1', ja: 'W1' },
      rangeLabel: { th: '2–6 พ.ย.', en: 'Nov 2–6', ja: '11/2〜6' },
    },
    {
      label: { th: 'สัปดาห์ 2', en: 'Week 2', ja: '第2週' },
      short: { th: 'ส. 2', en: 'W2', ja: 'W2' },
      rangeLabel: { th: '9–13 พ.ย.', en: 'Nov 9–13', ja: '11/9〜13' },
    },
    {
      label: { th: 'สัปดาห์ 3', en: 'Week 3', ja: '第3週' },
      short: { th: 'ส. 3', en: 'W3', ja: 'W3' },
      rangeLabel: { th: '16–20 พ.ย.', en: 'Nov 16–20', ja: '11/16〜20' },
    },
    {
      label: { th: 'สัปดาห์ 4', en: 'Week 4', ja: '第4週' },
      short: { th: 'ส. 4', en: 'W4', ja: 'W4' },
      rangeLabel: { th: '23–27 พ.ย.', en: 'Nov 23–27', ja: '11/23〜27' },
    },
  ],
}

const ALL_TIME_META_I18N = {
  rangeLabel: { th: 'ม.ค. – พ.ย. 2026', en: 'Jan – Nov 2026', ja: '2026年1月〜11月' },
  monthLabels: {
    th: ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.'],
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
    ja: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月'],
  },
}

const PERIOD_LABELS_I18N = {
  daily: { th: 'รายวัน', en: 'Daily', ja: '日次' },
  weekly: { th: 'รายสัปดาห์', en: 'Weekly', ja: '週次' },
  monthly: { th: 'รายเดือน', en: 'Monthly', ja: '月次' },
  all: { th: 'ทั้งหมด', en: 'All Time', ja: '全期間' },
}

export function getPeriodOptions(locale = customizeLocale.value) {
  return periodOptions.map((option) => ({
    value: option.value,
    label: pickLocale(PERIOD_LABELS_I18N[option.value], locale),
  }))
}

export function getLocalizedWeeklyMeta(locale = customizeLocale.value) {
  return {
    rangeLabel: pickLocale(WEEKLY_META_I18N.rangeLabel, locale),
    longRangeLabel: pickLocale(WEEKLY_META_I18N.longRangeLabel, locale),
    leaveLabel: pickLocale(WEEKLY_META_I18N.leaveLabel, locale),
    days: WEEKLY_META_I18N.days.map((day) => ({
      key: day.key,
      label: pickLocale(day.label, locale),
      longLabel: pickLocale(day.longLabel, locale),
    })),
  }
}

export function getLocalizedMonthlyMeta(locale = customizeLocale.value) {
  return {
    monthLabel: pickLocale(MONTHLY_META_I18N.monthLabel, locale),
    shortLabel: pickLocale(MONTHLY_META_I18N.shortLabel, locale),
    weeks: MONTHLY_META_I18N.weeks.map((week) => ({
      label: pickLocale(week.label, locale),
      short: pickLocale(week.short, locale),
      rangeLabel: pickLocale(week.rangeLabel, locale),
    })),
  }
}

export function getLocalizedAllTimeMeta(locale = customizeLocale.value) {
  const labels = ALL_TIME_META_I18N.monthLabels[locale] || ALL_TIME_META_I18N.monthLabels.th
  return {
    rangeLabel: pickLocale(ALL_TIME_META_I18N.rangeLabel, locale),
    yearLabel: allTimeReport.yearLabel,
    monthlyTotals: allTimeReport.monthlyTotals.map((month, index) => ({
      label: labels[index] ?? month.label,
      hours: month.hours,
    })),
  }
}

// === คิวที่สามารถย้ายได้ในหน้ารายวัน (อ้างอิง Penpot: Drawer · Interpreter Actions) ===
export const initialDailyMovableQueues = [
  {
    id: 'mq-kai-1',
    staffId: 'kai',
    service: 'ประชุมแผนการตลาด',
    customer: 'Cameron Price',
    timeRange: '10:30 – 12:00',
    hours: 1.5,
    status: 'confirmed',
    candidates: ['owen', 'nia', 'leo', 'theo'],
  },
  {
    id: 'mq-kai-2',
    staffId: 'kai',
    service: 'ประชุมออนไลน์',
    customer: 'Jamie Hill',
    timeRange: '14:00 – 16:30',
    hours: 2.5,
    status: 'pending',
    candidates: ['owen', 'nia', 'leo'],
  },
  {
    id: 'mq-leah-1',
    staffId: 'leah',
    service: 'เจรจาสัญญาคู่ค้า',
    customer: 'Liam Shaw',
    timeRange: '11:00 – 12:00',
    hours: 1.0,
    status: 'pending',
    candidates: ['owen', 'nia', 'theo'],
  },
  {
    id: 'mq-maya-1',
    staffId: 'maya',
    service: 'นำเที่ยวชมเมือง',
    customer: 'Elena Rossi',
    timeRange: '13:00 – 14:00',
    hours: 1.0,
    status: 'pending',
    candidates: ['owen', 'leo', 'theo'],
  },
  {
    id: 'mq-rosa-1',
    staffId: 'rosa',
    service: 'ประชุมแผนการตลาด',
    customer: 'Tessa Chen',
    timeRange: '10:30 – 11:30',
    hours: 1.0,
    status: 'pending',
    candidates: ['owen', 'nia', 'leo'],
  },
]
