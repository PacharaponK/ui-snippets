// === เมนูนำทางและรายการแจ้งเตือนเริ่มต้นของระบบ ===
export const managerNavItems = [
  { id: 'schedule', label: 'หน้าหลัก', icon: 'bi-house', breadcrumb: 'หน้าหลัก / ตารางจองล่าม' },
  { id: 'manage', label: 'จัดการ', icon: 'bi-grid', breadcrumb: 'จัดการ / จัดการล่ามและตารางปฏิบัติงาน' },
  { id: 'reports', label: 'รายงาน', icon: 'bi-speedometer2', breadcrumb: 'รายงาน / รายงานชั่วโมงปฏิบัติงานล่าม' },
  { id: 'feedback', label: 'ผลประเมิน', icon: 'bi-star', breadcrumb: 'ผลประเมิน / สรุปผลประเมินและ Feedback ล่าม' },
  { id: 'settings', label: 'ตั้งค่า', icon: 'bi-gear-fill', breadcrumb: 'หน้าหลัก / ตั้งค่าระบบ' },
]

export const customerNavItems = [
  { id: 'schedule', label: 'หน้าหลัก', icon: 'bi-house', breadcrumb: 'หน้าหลัก / ตารางจองล่าม' },
  { id: 'evaluate', label: 'ประเมินล่าม', icon: 'bi-star-fill', badgeCount: 3, breadcrumb: 'หน้าหลัก / ประเมินล่าม' },
]

export const initialNotifications = [
  {
    id: 'notif-1',
    title: 'คำขอจองล่ามใหม่ · นำเที่ยวชมเมือง',
    sub: 'Elena Rossi · Maya Patel · 13:00–14:00',
    tagLabel: 'รออนุมัติ',
    severity: 'warn',
    unread: true,
  },
  {
    id: 'notif-2',
    title: 'คำขอจองล่ามด่วน · เจรจาสัญญาคู่ค้า',
    sub: 'Harper Ellis · Nia Reed · 10:30–11:30',
    tagLabel: 'เริ่มใน 2 ชม.',
    severity: 'warn',
    unread: true,
  },
  {
    id: 'notif-3',
    title: 'บันทึกวันลาเต็มวัน · Zara Singh',
    sub: 'ลากิจ · วันอังคารที่ 24 พ.ย. 2569',
    tagLabel: 'ลางานวันนี้',
    severity: 'danger',
    unread: true,
  },
]

export const keyboardShortcuts = [
  { key: '?', label: 'เปิดหน้าต่างคีย์ลัดและศูนย์ช่วยเหลือ' },
  { key: 'T', label: 'กระโดดกลับไปที่ตารางวันนี้' },
  { key: 'N', label: 'เปิดหน้าต่างจองล่ามใหม่' },
  { key: 'Esc', label: 'ปิดหน้าต่างหรือแถบแจ้งเตือนที่เปิดอยู่' },
]
