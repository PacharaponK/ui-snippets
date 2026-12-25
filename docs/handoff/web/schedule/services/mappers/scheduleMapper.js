import { addDays, dateKey, formatServerUtcThaiTime, fromServerUtcToThaiDateKey, parseDateKey } from '@/components/shared/dateUtils.js'

// รายการจอง 1 รายการ (start_at / end_at เป็น UTC ไม่มี offset)
export function toEntry(row) {
  return {
    id: row.id,
    code: row.code ?? '',
    staffId: row.interpreter_id,
    dateKey: fromServerUtcToThaiDateKey(row.start_at),
    start: formatServerUtcThaiTime(row.start_at),
    end: formatServerUtcThaiTime(row.end_at),
    status: row.status,   // 'confirmed' | 'pending' | 'completed' | 'blocked'
    name: row.requester_name ?? row.reason ?? '',   // ชื่อผู้จอง หรือเหตุผลที่ปิดช่วงเวลา
    service: row.topic_name ?? '',
    department: row.department_name ?? '',
    location: row.location ?? '',
    phone: row.phone ?? '',
    note: row.note ?? '',
    isPrivate: row.is_private,
    isOt: row.is_ot,
    requesterId: row.requester_id,   // ใช้หาคิวของตัวเองในมุมมองลูกค้า
  }
}

// ล่าม 1 คน พร้อมกะที่ต่างจากปกติรายวัน (Flex / OT / วันลา) ใน dayShifts
export function toScheduleStaff(row, adjustments, leaves) {
  const dayShifts = {}
  const setDays = (item, shiftFor) => {
    const lastKey = fromServerUtcToThaiDateKey(item.end_at)
    for (let day = parseDateKey(item.start_at); dateKey(day) <= lastKey; day = addDays(day, 1)) {
      const key = dateKey(day)
      dayShifts[key] = shiftFor(dayShifts[key])
    }
  }
  const mine = list => list.filter(item => item.interpreter_id === row.id)

  for (const item of mine(adjustments).filter(record => record.kind === 'flex')) {
    setDays(item, () => ({ start: formatServerUtcThaiTime(item.start_at), end: formatServerUtcThaiTime(item.end_at) }))
  }
  for (const item of mine(adjustments).filter(record => record.kind === 'ot')) {
    setDays(item, current => ({ start: row.shift_start, ...current, end: formatServerUtcThaiTime(item.end_at), isOt: true }))
  }
  for (const item of mine(leaves).filter(record => record.period === 'full')) {
    setDays(item, () => ({ onLeave: true }))
  }
  return { id: row.id, name: row.full_name, shiftStart: row.shift_start, shiftEnd: row.shift_end, dayShifts }
}

// ข้อมูลจากฟอร์ม → รูปแบบที่ API รับ
export function toBookingBody(entry) {
  const isBlock = entry.status === 'blocked'
  return {
    interpreter_id: entry.staffId,
    start_at: entry.startAtUtc,
    end_at: entry.endAtUtc,
    status: entry.status,
    topic_id: entry.topicId,
    topic_name: entry.topicId == null ? entry.service : undefined,   // หัวข้อที่พิมพ์เอง
    department_id: entry.departmentId,
    location: entry.location,
    phone: entry.phone,
    note: entry.note,
    is_private: entry.isPrivate,
    is_ot: entry.isOt,
    ...(isBlock ? { reason: entry.name } : { requester_name: entry.name }),
  }
}
