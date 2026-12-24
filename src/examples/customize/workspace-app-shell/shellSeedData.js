import { customizeLocale, pickLocale } from '../shared/customizeLocale.js'

// === เมนูนำทางและรายการแจ้งเตือนเริ่มต้นของระบบ (TH default เพื่อความเข้ากันได้เดิม) ===
export const managerNavItems = [
  { id: 'schedule', label: 'หน้าหลัก', icon: 'bi-house', breadcrumb: 'หน้าหลัก / ตารางจองล่าม' },
  { id: 'manage', label: 'จัดการ', icon: 'bi-grid', breadcrumb: 'จัดการ / จัดการล่ามและตารางปฏิบัติงาน' },
  { id: 'reports', label: 'รายงาน', icon: 'bi-speedometer2', breadcrumb: 'รายงาน / รายงานชั่วโมงปฏิบัติงานล่าม' },
  { id: 'feedback', label: 'ผลประเมิน', icon: 'bi-star', breadcrumb: 'ผลประเมิน / สรุปผลประเมินและ Feedback ล่าม' },
  { id: 'settings', label: 'ตั้งค่า', icon: 'bi-gear-fill', breadcrumb: 'หน้าหลัก / ตั้งค่าระบบ' },
]

export const customerNavItems = [
  { id: 'schedule', label: 'หน้าหลัก', icon: 'bi-house', breadcrumb: 'หน้าหลัก / ตารางจองล่าม' },
  { id: 'bookings', label: 'รายการจอง', icon: 'bi-calendar2-check', breadcrumb: 'หน้าหลัก / การจองของฉัน' },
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

// === คำแปล 3 ภาษา (TH / EN / JA) ===
const NAV_I18N = {
  schedule: {
    label: { th: 'หน้าหลัก', en: 'Home', ja: 'ホーム' },
    breadcrumb: {
      th: 'หน้าหลัก / ตารางจองล่าม',
      en: 'Home / Interpreter Schedule',
      ja: 'ホーム / 通訳スケジュール',
    },
  },
  manage: {
    label: { th: 'จัดการ', en: 'Manage', ja: '管理' },
    breadcrumb: {
      th: 'จัดการ / จัดการล่ามและตารางปฏิบัติงาน',
      en: 'Manage / Interpreters & Shift Schedule',
      ja: '管理 / 通訳者・シフト管理',
    },
  },
  reports: {
    label: { th: 'รายงาน', en: 'Reports', ja: 'レポート' },
    breadcrumb: {
      th: 'รายงาน / รายงานชั่วโมงปฏิบัติงานล่าม',
      en: 'Reports / Interpreter Working Hours Report',
      ja: 'レポート / 通訳稼働時間レポート',
    },
  },
  feedback: {
    label: { th: 'ผลประเมิน', en: 'Feedback', ja: '評価結果' },
    breadcrumb: {
      th: 'ผลประเมิน / สรุปผลประเมินและ Feedback ล่าม',
      en: 'Feedback / Interpreter Evaluation Summary',
      ja: '評価結果 / 通訳評価・フィードバック集計',
    },
  },
  settings: {
    label: { th: 'ตั้งค่า', en: 'Settings', ja: '設定' },
    breadcrumb: {
      th: 'หน้าหลัก / ตั้งค่าระบบ',
      en: 'Home / System Settings',
      ja: 'ホーム / システム設定',
    },
  },
  bookings: {
    label: { th: 'รายการจอง', en: 'Bookings', ja: '予約一覧' },
    breadcrumb: {
      th: 'หน้าหลัก / การจองของฉัน',
      en: 'Home / My Bookings',
      ja: 'ホーム / 自分の予約',
    },
  },
  evaluate: {
    label: { th: 'ประเมินล่าม', en: 'Evaluate', ja: '通訳評価' },
    breadcrumb: {
      th: 'หน้าหลัก / ประเมินล่าม',
      en: 'Home / Interpreter Evaluation',
      ja: 'ホーム / 通訳評価',
    },
  },
}

const NOTIFICATION_I18N = {
  'notif-1': {
    title: {
      th: 'คำขอจองล่ามใหม่ · นำเที่ยวชมเมือง',
      en: 'New Booking Request · City Tour Briefing',
      ja: '新規通訳予約申請 · 市内視察ガイド',
    },
    tagLabel: { th: 'รออนุมัติ', en: 'Pending Approval', ja: '承認待ち' },
  },
  'notif-2': {
    title: {
      th: 'คำขอจองล่ามด่วน · เจรจาสัญญาคู่ค้า',
      en: 'Urgent Booking Request · Partner Contract Negotiation',
      ja: '緊急通訳予約申請 · パートナー契約交渉',
    },
    tagLabel: { th: 'เริ่มใน 2 ชม.', en: 'Starts in 2h', ja: '2時間後に開始' },
  },
  'notif-3': {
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
  },
}

const SHORTCUT_I18N = {
  '?': {
    th: 'เปิดหน้าต่างคีย์ลัดและศูนย์ช่วยเหลือ',
    en: 'Open keyboard shortcuts & help center',
    ja: 'ショートカットとヘルプセンターを開く',
  },
  T: {
    th: 'กระโดดกลับไปที่ตารางวันนี้',
    en: 'Jump back to today’s schedule',
    ja: '本日のスケジュールに戻る',
  },
  N: {
    th: 'เปิดหน้าต่างจองล่ามใหม่',
    en: 'Open new interpreter booking dialog',
    ja: '新規通訳予約ダイアログを開く',
  },
  Esc: {
    th: 'ปิดหน้าต่างหรือแถบแจ้งเตือนที่เปิดอยู่',
    en: 'Close active dialog or notification popover',
    ja: '開いているダイアログや通知ポップオーバーを閉じる',
  },
}

export function getLocalizedNavItems(role = 'manager', locale = customizeLocale.value) {
  const source = role === 'manager' ? managerNavItems : customerNavItems
  return source.map(item => {
    const dict = NAV_I18N[item.id]
    if (!dict) return item
    return {
      ...item,
      label: pickLocale(dict.label, locale),
      breadcrumb: pickLocale(dict.breadcrumb, locale),
    }
  })
}

export function localizeNotification(item, locale = customizeLocale.value) {
  const dict = NOTIFICATION_I18N[item.id]
  const next = { ...item }
  for (const field of ['title', 'sub', 'tagLabel']) {
    const val = item[field]
    if (val && typeof val === 'object') {
      next[field] = pickLocale(val, locale)
    } else if (dict?.[field] && val === dict[field].th) {
      next[field] = pickLocale(dict[field], locale)
    }
  }
  return next
}

export function getLocalizedShortcuts(locale = customizeLocale.value) {
  return keyboardShortcuts.map(item => ({
    ...item,
    label: SHORTCUT_I18N[item.key] ? pickLocale(SHORTCUT_I18N[item.key], locale) : item.label,
  }))
}
