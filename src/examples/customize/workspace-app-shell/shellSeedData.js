// === ข้อมูลตัวอย่างสำหรับพรีวิวเท่านั้น (ไม่ต้องก็อปไปเว็บจริง) ===
export const shellDemoProps = {
  user: { name: 'Maya Patel' },
  showRoleSwitch: true,
  navBadges: { evaluate: 3 },
  statusText: {
    th: 'ซิงค์ข้อมูลอัตโนมัติ · อัปเดตเมื่อ 2 วินาทีก่อน · ศูนย์ล่ามสำนักงานใหญ่',
    en: 'Auto-synced · Updated 2s ago · HQ Interpreter Center',
    ja: '自動同期中 · 2秒前に更新 · 本社通訳センター',
  },
  version: 'v2.4',
  notifications: [
    {
      id: 'notif-1',
      title: {
        th: 'คำขอจองล่ามใหม่ · นำเที่ยวชมเมือง',
        en: 'New Booking Request · City Tour Briefing',
        ja: '新規通訳予約申請 · 市内視察ガイド',
      },
      sub: 'Elena Rossi · Maya Patel · 13:00–14:00',
      tagLabel: { th: 'รออนุมัติ', en: 'Pending Approval', ja: '承認待ち' },
      severity: 'warn',
      unread: true,
    },
    {
      id: 'notif-2',
      title: {
        th: 'คำขอจองล่ามด่วน · เจรจาสัญญาคู่ค้า',
        en: 'Urgent Booking Request · Partner Contract Negotiation',
        ja: '緊急通訳予約申請 · パートナー契約交渉',
      },
      sub: 'Harper Ellis · Nia Reed · 10:30–11:30',
      tagLabel: { th: 'เริ่มใน 2 ชม.', en: 'Starts in 2h', ja: '2時間後に開始' },
      severity: 'warn',
      unread: true,
    },
    {
      id: 'notif-3',
      title: {
        th: 'บันทึกวันลาเต็มวัน · Zara Singh',
        en: 'Full-day Leave Logged · Zara Singh',
        ja: '終日休暇登録 · Zara Singh',
      },
      sub: {
        th: 'ลากิจ · วันอังคารที่ 24 พ.ย. 2569',
        en: 'Personal Leave · Tue, Nov 24, 2026',
        ja: '私用休暇 · 2026年11月24日(火)',
      },
      tagLabel: { th: 'ลางานวันนี้', en: 'On Leave Today', ja: '本日休暇' },
      severity: 'danger',
      unread: true,
    },
  ],
}
