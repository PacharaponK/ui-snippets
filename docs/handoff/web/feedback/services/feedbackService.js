import api from '@/config/axios'   // เปลี่ยน path ให้ตรงกับไฟล์ axios config ของคุณ
import { getThaiNow } from '@/components/shared/dateUtils.js'
import { toFeedbackPeriod } from './mappers/feedbackMapper.js'

// ช่วงละ 6 เดือน เรียงเก่าไปใหม่ (ยังไม่มีข้อมูล จะโหลดเมื่อเปิดดูช่วงนั้น)
export function buildPeriods(count = 4) {
  const now = getThaiNow()
  return Array.from({ length: count }, (_, index) => ({
    months: Array.from({ length: 6 }, (_, month) => {
      const offset = (count - 1 - index) * 6 + (5 - month)
      const date = new Date(now.year, now.month - 1 - offset, 1)
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    }),
  }))
}

export async function fetchStaff() {
  const res = await api.get('/interpreters')
  return res.data.map(row => ({ id: row.id, name: row.full_name }))
}

export async function fetchFeedbackPeriod(months) {
  const res = await api.get('/feedback/summary', { params: { from: months[0], to: months.at(-1) } })
  return toFeedbackPeriod(months, res.data)
}
