import { formatServerUtcThaiTime, fromServerUtcToThaiDateKey } from '@/components/shared/dateUtils.js'

export function toInterpreter(row) {
  return {
    id: row.id,
    code: row.code,
    name: row.full_name,
    shiftStart: row.shift_start,   // เวลาไทย '08:00' หรือ '08:00:00'
    shiftEnd: row.shift_end,
    note: row.note ?? '',
    // โควต้าวันลา (ไม่ส่งทั้งสองค่า = ไม่แสดงกล่องโควต้า)
    annualLeave: { left: row.annual_leave_left, total: row.annual_leave_total },
    personalLeave: { left: row.personal_leave_left, total: row.personal_leave_total },
  }
}

// OT / Flex 1 รายการ (start_at / end_at เป็น UTC ไม่มี offset)
export function toOtFlex(row) {
  return {
    id: row.id,
    staffId: row.interpreter_id,
    kind: row.kind,   // 'ot' หรือ 'flex'
    dateKey: fromServerUtcToThaiDateKey(row.start_at),
    endDateKey: fromServerUtcToThaiDateKey(row.end_at),
    start: formatServerUtcThaiTime(row.start_at),
    end: formatServerUtcThaiTime(row.end_at),
    note: row.reason ?? '',
  }
}

export function toLeave(row) {
  return {
    id: row.id,
    staffId: row.interpreter_id,
    leaveType: row.leave_type ?? '',   // เช่น 'ลาพักร้อน'
    dateKey: fromServerUtcToThaiDateKey(row.start_at),
    endDateKey: fromServerUtcToThaiDateKey(row.end_at),
    period: row.period,   // 'full' | 'am' | 'pm'
    note: row.reason ?? '',
  }
}

// คิวงานวันนี้ → { [id ล่าม]: คิวเรียงตามเวลา }
export function toTodayQueues(rows) {
  const queues = {}
  for (const row of [...rows].sort((a, b) => a.start_at.localeCompare(b.start_at))) {
    queues[row.interpreter_id] ??= []
    queues[row.interpreter_id].push({
      start: formatServerUtcThaiTime(row.start_at),
      end: formatServerUtcThaiTime(row.end_at),
      service: row.topic_name,
      customer: row.requester_name,
      status: row.status,   // 'confirmed' | 'pending' | 'completed'
      isOt: row.is_ot,
    })
  }
  return queues
}
