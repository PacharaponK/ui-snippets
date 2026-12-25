import { formatServerUtcThaiTime, fromServerUtcToThaiDateKey } from '@/components/shared/dateUtils.js'

// แถวรายวัน { interpreter_id, <ช่อง> } → { [id ล่าม]: ค่าเรียงตามวันหรือสัปดาห์ }
function toGrid(rows, keys, keyOf, valueOf) {
  const grid = {}
  for (const row of rows) {
    const index = keys.indexOf(keyOf(row))
    if (index === -1) continue
    grid[row.interpreter_id] ??= keys.map(() => 0)
    grid[row.interpreter_id][index] = valueOf(row)
  }
  return grid
}

// รายสัปดาห์ (หน้ารายวันใช้ชุดเดียวกัน)
export function toWeekly(days, data) {
  const dayOf = row => row.work_date   // 'YYYY-MM-DD' ตามเวลาไทย
  const weekly = {
    days,
    hours: toGrid(data.hours, days, dayOf, row => (row.on_leave ? null : row.hours)),   // null = ลางานทั้งวัน
    queues: toGrid(data.hours, days, dayOf, row => row.booking_count),
    completedQueues: toGrid(data.hours, days, dayOf, row => row.completed_count),
    ot: {},
    leaves: {},
  }
  for (const row of data.overtime) {
    weekly.ot[row.interpreter_id] ??= {}
    weekly.ot[row.interpreter_id][fromServerUtcToThaiDateKey(row.start_at)] = {
      start: formatServerUtcThaiTime(row.start_at),
      end: formatServerUtcThaiTime(row.end_at),
    }
  }
  for (const row of data.hours.filter(item => item.on_leave)) {
    weekly.leaves[row.interpreter_id] ??= {}
    weekly.leaves[row.interpreter_id][row.work_date] = row.leave_type ?? 'ลางาน'
  }
  return weekly
}

export function toMonthly(data) {
  const weeks = data.weeks.map(week => ({ start: week.start_date, end: week.end_date }))
  return {
    monthKey: data.month,   // 'YYYY-MM'
    workingDays: data.working_days,
    weeks,
    hours: toGrid(data.hours, weeks.map(week => week.start), row => row.week_start, row => row.hours),
    previousMonthHours: data.previous_month_hours,
  }
}

export function toAllTime(data) {
  const parts = data.quarters   // เช่น ['Q1', 'Q2', 'Q3', 'Q4']
  return {
    workingDays: data.working_days,
    parts,
    hours: toGrid(data.hours, parts, row => row.quarter, row => row.hours),
    monthlyTotals: data.monthly_totals.map(row => ({ monthKey: row.month, hours: row.hours })),
    teamMonthlyTarget: data.team_monthly_target ?? 0,
  }
}

// คิวที่ยังไม่เริ่ม ย้ายให้ล่ามคนอื่นได้
export function toMovableQueue(row) {
  return {
    id: row.id,
    staffId: row.interpreter_id,
    dateKey: fromServerUtcToThaiDateKey(row.start_at),
    service: row.topic_name,
    customer: row.requester_name,
    start: formatServerUtcThaiTime(row.start_at),
    end: formatServerUtcThaiTime(row.end_at),
    status: row.status,
    candidates: row.available_interpreter_ids,   // ล่ามที่ว่างช่วงนั้น (ไม่ส่ง = เลือกได้ทุกคนที่ไม่ลา)
  }
}
