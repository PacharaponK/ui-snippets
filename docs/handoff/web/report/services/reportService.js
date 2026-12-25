import api from '@/config/axios'   // เปลี่ยน path ให้ตรงกับไฟล์ axios config ของคุณ
import { addDays, dateKey, getThaiNow, parseDateKey, startOfWeek } from '@/components/shared/dateUtils.js'
import { toAllTime, toMonthly, toMovableQueue, toWeekly } from './mappers/reportMapper.js'

export function currentRange() {
  const { dateKey: todayKey } = getThaiNow()
  const monday = startOfWeek(parseDateKey(todayKey))
  return { startDateKey: dateKey(monday), endDateKey: dateKey(addDays(monday, 4)), month: todayKey.slice(0, 7) }
}

// ใช้ทั้งหน้ารายวันและรายสัปดาห์ (จันทร์–ศุกร์)
export async function fetchWeek({ startDateKey, endDateKey }) {
  const params = { from: startDateKey, to: endDateKey }
  const [report, movable] = await Promise.all([
    api.get('/reports/weekly', { params }),
    api.get('/bookings/movable', { params }),
  ])
  const monday = parseDateKey(startDateKey)
  const days = Array.from({ length: 7 }, (_, index) => dateKey(addDays(monday, index))).filter(key => key <= endDateKey)
  return { weekly: toWeekly(days, report.data), movableQueues: movable.data.map(toMovableQueue) }
}

export async function fetchMonth(month) {
  const res = await api.get('/reports/monthly', { params: { month } })
  return toMonthly(res.data)
}

export async function fetchReport() {
  const range = currentRange()
  const [staff, week, monthly, allTime] = await Promise.all([
    api.get('/interpreters'),
    fetchWeek(range),
    fetchMonth(range.month),
    api.get('/reports/all-time'),
  ])
  return {
    staff: staff.data.map(row => ({
      id: row.id,
      name: row.full_name,
      shiftStart: row.shift_start,
      shiftEnd: row.shift_end,
    })),
    weekly: week.weekly,
    movableQueues: week.movableQueues,
    monthly,
    allTime: toAllTime(allTime.data),
  }
}

export const reportActions = {
  async reassignQueue({ queueId, toStaffId }) {
    await api.put(`/bookings/${queueId}/interpreter`, { interpreter_id: toStaffId })
  },
}
