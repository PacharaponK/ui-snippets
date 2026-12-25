import { toMinutes } from '../shared/scheduleHelpers.js'

// === เกณฑ์ภาระงานเริ่มต้น และการเตรียมข้อมูลรายงานจาก API (ไม่มี mock data) ===

export const defaultThresholds = {
  dailyLow: 5, // < 5 ชม./วัน = ต่ำกว่าเกณฑ์ (เหลืองอ่อน)
  dailyHigh: 7, // ≥ 7 ชม./วัน = ภาระงานสูง (แดงอ่อน)
  wlHigh: 80, // WL ≥ 80% = ภาระงานสูง (แดงอ่อน) / < 80% = เหลืองอ่อน
  hoursPerDay: 8, // ฐานคำนวณสัดส่วนรายวัน
  hoursPerWeek: 40, // ฐาน Hr/Week สำหรับ WL/Week
}

function cloneMap(map) {
  return Object.fromEntries(Object.entries(map ?? {}).map(([id, values]) => [id, [...(values ?? [])]]))
}

/**
 * เติมค่าที่ขาดของข้อมูลรายงาน (ช่วงที่ยังไม่โหลดส่ง null หรือไม่ส่งมาก็ได้)
 *
 * weekly   { days: ['YYYY-MM-DD'], hours: { [staffId]: (number | null)[] }, queues, completedQueues?, ot?, leaves? }
 *          hours เป็น null = ลางานทั้งวัน · ot/leaves = { [staffId]: { [dateKey]: … } }
 * monthly  { monthKey: 'YYYY-MM', workingDays, weeks: [{ start, end }], hours, previousMonthHours? }
 * allTime  { workingDays, weeks?, parts?, hours, monthlyTotals: [{ monthKey, hours }], teamMonthlyTarget? }
 */
export function normalizeReportData(data) {
  const { weekly, monthly, allTime } = data ?? {}
  const allHours = cloneMap(allTime?.hours)
  const partCount = Math.max(0, ...Object.values(allHours).map(values => values.length))
  const allDays = Number(allTime?.workingDays) || 0
  return {
    weekly: {
      days: [...(weekly?.days ?? [])],
      hours: cloneMap(weekly?.hours),
      queues: cloneMap(weekly?.queues),
      completedQueues: cloneMap(weekly?.completedQueues),
      ot: weekly?.ot ?? {},
      leaves: weekly?.leaves ?? {},
    },
    monthly: {
      monthKey: monthly?.monthKey ?? '',
      workingDays: Number(monthly?.workingDays) || 0,
      weeks: [...(monthly?.weeks ?? [])],
      hours: cloneMap(monthly?.hours),
      previousMonthHours: Number(monthly?.previousMonthHours) || 0,
    },
    allTime: {
      workingDays: allDays,
      weeks: Number(allTime?.weeks) || allDays / 5,
      parts: allTime?.parts ?? Array.from({ length: partCount }, (_, index) => `Q${index + 1}`),
      hours: allHours,
      monthlyTotals: [...(allTime?.monthlyTotals ?? [])],
      teamMonthlyTarget: Number(allTime?.teamMonthlyTarget) || 0,
    },
  }
}

/** คิวที่ย้ายได้ 1 รายการ: { id, staffId, dateKey, service, customer, start, end, hours?, status, candidates? } */
export function normalizeMovableQueue(queue) {
  const start = toMinutes(queue.start, 0)
  const end = toMinutes(queue.end, 0)
  return { ...queue, start, end, hours: Number(queue.hours ?? (end - start) / 60) }
}

/** แกนกราฟที่ลงตัวพอดีกับข้อมูล (ประมาณ 4 ช่อง) */
export function niceAxis(values, fallback) {
  const max = Math.max(0, ...values) || fallback
  const steps = [1, 2, 4, 5, 10, 20, 40, 50, 100, 200, 400, 500, 1000, 2000, 4000, 5000]
  const interval = steps.find(step => step >= max / 4) ?? steps.at(-1)
  return { max: Math.ceil(max / interval) * interval, interval }
}
