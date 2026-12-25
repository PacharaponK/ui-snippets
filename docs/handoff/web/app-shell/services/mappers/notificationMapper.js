// ชนิดแจ้งเตือนของหลังบ้าน → สีของการ์ด และเมนูที่เปิดเมื่อกด
const TYPES = {
  booking_request: { severity: 'warn', navId: 'schedule' },
  leave: { severity: 'danger', navId: 'manage' },
  evaluation: { severity: 'info', navId: 'feedback' },
}

export function toNotification(row) {
  const type = TYPES[row.type] ?? { severity: 'info' }
  return {
    id: row.id,
    title: row.title,
    sub: row.detail ?? '',
    tagLabel: row.type_label ?? '',
    unread: !row.read_at,
    ...type,
  }
}
