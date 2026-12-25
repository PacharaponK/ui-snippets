import api from '@/config/axios'   // เปลี่ยน path ให้ตรงกับไฟล์ axios config ของคุณ
import { toNotification } from './mappers/notificationMapper.js'

// หมายเหตุ: ถ้า axios interceptor ของคุณ unwrap response.data ไว้แล้ว ให้ตัด .data ออกได้เลย
export async function fetchShell() {
  const [me, notifications] = await Promise.all([
    api.get('/me'),
    api.get('/notifications'),
  ])
  return {
    user: { name: me.data.display_name, photoUrl: me.data.photo_url ?? '' },
    role: me.data.role,   // ต้องเป็น 'manager' หรือ 'customer'
    notifications: notifications.data.map(toNotification),
  }
}

export const shellActions = {
  async markNotificationRead({ id }) {
    await api.put(`/notifications/${id}/read`)
  },
  async markAllNotificationsRead({ ids }) {
    await api.put('/notifications/read', { ids })
  },
}
