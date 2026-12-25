import api from '@/config/axios'   // เปลี่ยน path ให้ตรงกับไฟล์ axios config ของคุณ
import { getThaiNow, thaiWallTimeToServerUtcNoOffset } from '@/components/shared/dateUtils.js'
import { toInterpreter, toLeave, toOtFlex, toTodayQueues } from './mappers/managementMapper.js'

export async function fetchManagement() {
  // ช่วงเวลาของ "วันนี้" ตามเวลาไทย ส่งเป็น UTC ไม่มี offset
  const today = getThaiNow().dateKey
  const from = thaiWallTimeToServerUtcNoOffset(today, '00:00:00')
  const to = thaiWallTimeToServerUtcNoOffset(today, '23:59:59')

  const [interpreters, adjustments, leaves, bookings, settings] = await Promise.all([
    api.get('/interpreters'),
    api.get('/shift-adjustments'),
    api.get('/leaves'),
    api.get('/bookings', { params: { from, to } }),
    api.get('/settings'),
  ])
  return {
    interpreters: interpreters.data.map(toInterpreter),
    otFlex: adjustments.data.map(toOtFlex),
    leaves: leaves.data.map(toLeave),
    todayQueues: toTodayQueues(bookings.data.filter(row => row.status !== 'blocked')),
    weeklyOtLimit: settings.data.weekly_ot_limit ?? 20,
  }
}

export const managementActions = {
  async saveInterpreter({ id, name, startTime, endTime, note }) {
    const body = { full_name: name, shift_start: startTime, shift_end: endTime, note }
    const res = id == null
      ? await api.post('/interpreters', body)
      : await api.put(`/interpreters/${id}`, body)
    return { id: res.data.id, code: res.data.code }
  },
  async deleteInterpreter({ id }) {
    await api.delete(`/interpreters/${id}`)
  },
  // type = 'ot' | 'flex' | 'leave' (id เป็น null เมื่อเพิ่มรายการใหม่)
  async saveShift({ id, type, staffId, startAtUtc, endAtUtc, period, reason }) {
    const path = type === 'leave' ? '/leaves' : '/shift-adjustments'
    const body = {
      interpreter_id: staffId,
      start_at: startAtUtc,
      end_at: endAtUtc,
      reason,
      ...(type === 'leave' ? { period } : { kind: type }),
    }
    const res = id == null ? await api.post(path, body) : await api.put(`${path}/${id}`, body)
    return { id: res.data.id }
  },
}
