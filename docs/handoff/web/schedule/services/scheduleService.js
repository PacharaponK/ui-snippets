import api from '@/config/axios'   // เปลี่ยน path ให้ตรงกับไฟล์ axios config ของคุณ
import { fromServerUtcToThaiDateKey, thaiWallTimeToServerUtcNoOffset } from '@/components/shared/dateUtils.js'
import { toBookingBody, toEntry, toScheduleStaff } from './mappers/scheduleMapper.js'

// ข้อมูลที่ไม่เปลี่ยนตามเดือน (โหลดครั้งเดียว)
export async function fetchScheduleOptions() {
  const [me, holidays, settings, topics, departments] = await Promise.all([
    api.get('/me'),
    api.get('/holidays'),
    api.get('/settings'),
    api.get('/meeting-topics'),
    api.get('/departments'),
  ])
  const lunch = settings.data.lunch_slots.find(slot => slot.id === settings.data.active_lunch_slot_id)
  return {
    role: me.data.role,   // 'manager' หรือ 'customer'
    currentUser: {
      id: me.data.id,
      name: me.data.display_name,
      phone: me.data.phone ?? '',
      department: me.data.department_name ?? '',
    },
    holidays: holidays.data.map(row => ({ dateKey: fromServerUtcToThaiDateKey(row.holiday_date), name: row.name })),
    lunchBreak: lunch ? { start: lunch.start_time, end: lunch.end_time } : null,
    topics: topics.data.map(row => ({ id: row.id, service: row.name })),
    departments: departments.data.map(row => ({ id: row.id, name: row.name })),
  }
}

// ข้อมูลของช่วงที่ปฏิทินขอมา (6 สัปดาห์)
export async function fetchScheduleRange({ startDateKey, endDateKey }) {
  const params = {
    from: thaiWallTimeToServerUtcNoOffset(startDateKey, '00:00:00'),
    to: thaiWallTimeToServerUtcNoOffset(endDateKey, '23:59:59'),
  }
  const [bookings, interpreters, adjustments, leaves] = await Promise.all([
    api.get('/bookings', { params }),
    api.get('/interpreters'),
    api.get('/shift-adjustments', { params }),
    api.get('/leaves', { params }),
  ])
  return {
    entries: bookings.data.map(toEntry),
    staff: interpreters.data.map(row => toScheduleStaff(row, adjustments.data, leaves.data)),
  }
}

export const scheduleActions = {
  async createEntry(entry) {
    const res = await api.post('/bookings', toBookingBody(entry))
    return { id: res.data.id, code: res.data.code }
  },
  async updateEntry(entry) {
    await api.put(`/bookings/${entry.id}`, toBookingBody(entry))
  },
  async approveEntry({ id }) {
    await api.put(`/bookings/${id}/approve`)
  },
  async rejectEntry({ id }) {
    await api.put(`/bookings/${id}/reject`)
  },
  async deleteEntry({ id }) {
    await api.delete(`/bookings/${id}`)
  },
  // ลากวางหลายคิวหรือปรับสมดุล → บันทึกพร้อมกันครั้งเดียว (ควรทำใน transaction)
  async saveMoves({ moves }) {
    await api.put('/bookings/moves', {
      moves: moves.map(move => ({
        id: move.id,
        interpreter_id: move.staffId,
        start_at: move.startAtUtc,
        end_at: move.endAtUtc,
      })),
    })
  },
}
