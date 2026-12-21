import { customizeLocale, pickLocale } from '../shared/customizeLocale.js'

// === ข้อมูลตัวชี้วัดตัวอย่างแยกตามช่วงเวลา (TH default เพื่อความเข้ากันได้เดิม) ===
export const defaultKpiPeriods = [
  {
    id: 'day',
    label: 'วัน',
    bookingTitle: 'การจองล่ามวันนี้',
    bookingCount: 31,
    bookingBadge: '+12% จากอังคารก่อน',
    bookingBadgeTone: 'green',
    bookingSub: 'ยืนยัน 13 · รอยืนยัน 7 · เสร็จสิ้น 11',
    utilTitle: 'อัตราการใช้งานล่าม',
    utilization: 40,
    utilBadge: 'พร้อมปฏิบัติงาน 9 / 10 คน · ลา 1',
    hoursTitle: 'ชั่วโมงล่ามรวมวันนี้',
    totalHours: '28.5 ชม.',
    hoursBadge: '+8.4% จากอังคารก่อน',
    avgText: 'เฉลี่ย 55 นาทีต่อรอบ · จาก 72 ชม.',
    pendingTitle: 'รายการรอยืนยันวันนี้',
    pendingValue: '7 รายการ',
    pendingBadge: 'เร่งด่วน 3 รายการ',
    pendingSub: '3 รายการเริ่มใน 2 ชม. · รอจัดสรร 2',
  },
  {
    id: 'week',
    label: 'สัปดาห์',
    bookingTitle: 'การจองล่ามสัปดาห์นี้',
    bookingCount: 128,
    bookingBadge: '4 วันทำการ · หยุดพิเศษ 1 วัน',
    bookingBadgeTone: 'neutral',
    bookingSub: 'ยืนยัน 56 · รอยืนยัน 26 · เสร็จสิ้น 46',
    utilTitle: 'อัตราการใช้งานล่ามเฉลี่ย',
    utilization: 34,
    utilBadge: 'ปฏิบัติงาน 10 / 10 คน',
    hoursTitle: 'ชั่วโมงล่ามรวมสัปดาห์นี้',
    totalHours: '108 ชม.',
    hoursBadge: '+6.4% จากสัปดาห์ก่อน',
    avgText: 'เฉลี่ย 51 นาทีต่อรอบ · จาก 320 ชม.',
    pendingTitle: 'รายการรอยืนยันสัปดาห์นี้',
    pendingValue: '26 รายการ',
    pendingBadge: 'วันนี้ 7 รายการ',
    pendingSub: 'พรุ่งนี้ 9 · วันศุกร์ 10 รายการ',
  },
  {
    id: 'month',
    label: 'เดือน',
    bookingTitle: 'การจองล่ามเดือนนี้',
    bookingCount: 608,
    bookingBadge: '19 วันทำการ · หยุดพิเศษ 2 วัน',
    bookingBadgeTone: 'neutral',
    bookingSub: 'ยืนยัน 74 · รอยืนยัน 40 · เสร็จสิ้น 494',
    utilTitle: 'อัตราการใช้งานล่ามเฉลี่ย',
    utilization: 34,
    utilBadge: 'ปฏิบัติงาน 10 / 10 คน',
    hoursTitle: 'ชั่วโมงล่ามรวมเดือนนี้',
    totalHours: '512 ชม.',
    hoursBadge: '+14.2% จากเดือนก่อน',
    avgText: 'เฉลี่ย 51 นาทีต่อรอบ · จาก 1,520 ชม.',
    pendingTitle: 'รายการรอยืนยันเดือนนี้',
    pendingValue: '40 รายการ',
    pendingBadge: 'สัปดาห์นี้ 26 รายการ',
    pendingSub: 'สัปดาห์หน้าขึ้นไป 14 รายการ',
  },
  {
    id: 'manage',
    label: 'จัดการล่าม',
    bookingTitle: 'ล่ามทั้งหมด',
    bookingCount: '10 คน',
    bookingBadge: 'พร้อมปฏิบัติงาน 9 คน',
    bookingBadgeTone: 'green',
    bookingSub: 'กะปกติ 6 · Flex 2 · OT 1 · ลางาน 1',
    utilTitle: 'เวลาทำงานยืดหยุ่น (Flex)',
    utilization: 20,
    utilDisplay: '2 คน',
    utilBadge: '20% ของทีม',
    hoursTitle: 'งานล่วงเวลา (OT) สัปดาห์นี้',
    totalHours: '3 ชม.',
    hoursBadge: 'อนุมัติ 1 · รอ 1',
    avgText: 'วันนี้: Kai Morgan (17:00–18:00)',
    pendingTitle: 'คำขอรออนุมัติ',
    pendingValue: '3 รายการ',
    pendingBadge: 'ต้องตรวจสอบ',
    pendingSub: 'OT 1 รายการ · วันลา 2 รายการ',
  },
]

// === คำแปล 3 ภาษา (TH / EN / JA) สำหรับตัวชี้วัดแต่ละช่วงเวลา ===
export const kpiPeriodTranslations = {
  day: {
    label: { th: 'วัน', en: 'Day', ja: '日' },
    bookingTitle: { th: 'การจองล่ามวันนี้', en: 'Bookings Today', ja: '本日の予約' },
    bookingBadge: { th: '+12% จากอังคารก่อน', en: '+12% vs last Tue', ja: '先週火曜比 +12%' },
    bookingSub: {
      th: 'ยืนยัน 13 · รอยืนยัน 7 · เสร็จสิ้น 11',
      en: 'Confirmed 13 · Pending 7 · Done 11',
      ja: '確定 13 · 承認待ち 7 · 完了 11',
    },
    utilTitle: { th: 'อัตราการใช้งานล่าม', en: 'Interpreter Utilization', ja: '通訳稼働率' },
    utilBadge: {
      th: 'พร้อมปฏิบัติงาน 9 / 10 คน · ลา 1',
      en: 'Available 9 / 10 · Leave 1',
      ja: '稼働可 9 / 10名 · 休暇 1',
    },
    hoursTitle: { th: 'ชั่วโมงล่ามรวมวันนี้', en: 'Total Hours Today', ja: '本日の総稼働時間' },
    totalHours: { th: '28.5 ชม.', en: '28.5 hrs', ja: '28.5時間' },
    hoursBadge: { th: '+8.4% จากอังคารก่อน', en: '+8.4% vs last Tue', ja: '先週火曜比 +8.4%' },
    avgText: {
      th: 'เฉลี่ย 55 นาทีต่อรอบ · จาก 72 ชม.',
      en: 'Avg 55 min/session · of 72 hrs',
      ja: '平均 55分/回 · 総枠 72時間',
    },
    pendingTitle: { th: 'รายการรอยืนยันวันนี้', en: 'Pending Today', ja: '本日の承認待ち' },
    pendingValue: { th: '7 รายการ', en: '7 items', ja: '7件' },
    pendingBadge: { th: 'เร่งด่วน 3 รายการ', en: '3 urgent', ja: '緊急 3件' },
    pendingSub: {
      th: '3 รายการเริ่มใน 2 ชม. · รอจัดสรร 2',
      en: '3 start within 2h · 2 unassigned',
      ja: '2時間以内開始 3件 · 未割当 2件',
    },
  },
  week: {
    label: { th: 'สัปดาห์', en: 'Week', ja: '週' },
    bookingTitle: { th: 'การจองล่ามสัปดาห์นี้', en: 'Bookings This Week', ja: '今週の予約' },
    bookingBadge: {
      th: '4 วันทำการ · หยุดพิเศษ 1 วัน',
      en: '4 workdays · 1 holiday',
      ja: '4営業日 · 特別休日 1日',
    },
    bookingSub: {
      th: 'ยืนยัน 56 · รอยืนยัน 26 · เสร็จสิ้น 46',
      en: 'Confirmed 56 · Pending 26 · Done 46',
      ja: '確定 56 · 承認待ち 26 · 完了 46',
    },
    utilTitle: { th: 'อัตราการใช้งานล่ามเฉลี่ย', en: 'Avg. Utilization', ja: '平均通訳稼働率' },
    utilBadge: {
      th: 'ปฏิบัติงาน 10 / 10 คน',
      en: 'Active 10 / 10',
      ja: '稼働 10 / 10名',
    },
    hoursTitle: { th: 'ชั่วโมงล่ามรวมสัปดาห์นี้', en: 'Total Hours This Week', ja: '今週の総稼働時間' },
    totalHours: { th: '108 ชม.', en: '108 hrs', ja: '108時間' },
    hoursBadge: { th: '+6.4% จากสัปดาห์ก่อน', en: '+6.4% vs last week', ja: '先週比 +6.4%' },
    avgText: {
      th: 'เฉลี่ย 51 นาทีต่อรอบ · จาก 320 ชม.',
      en: 'Avg 51 min/session · of 320 hrs',
      ja: '平均 51分/回 · 総枠 320時間',
    },
    pendingTitle: { th: 'รายการรอยืนยันสัปดาห์นี้', en: 'Pending This Week', ja: '今週の承認待ち' },
    pendingValue: { th: '26 รายการ', en: '26 items', ja: '26件' },
    pendingBadge: { th: 'วันนี้ 7 รายการ', en: '7 today', ja: '本日 7件' },
    pendingSub: {
      th: 'พรุ่งนี้ 9 · วันศุกร์ 10 รายการ',
      en: 'Tomorrow 9 · Friday 10',
      ja: '明日 9件 · 金曜 10件',
    },
  },
  month: {
    label: { th: 'เดือน', en: 'Month', ja: '月' },
    bookingTitle: { th: 'การจองล่ามเดือนนี้', en: 'Bookings This Month', ja: '今月の予約' },
    bookingBadge: {
      th: '19 วันทำการ · หยุดพิเศษ 2 วัน',
      en: '19 workdays · 2 holidays',
      ja: '19営業日 · 特別休日 2日',
    },
    bookingSub: {
      th: 'ยืนยัน 74 · รอยืนยัน 40 · เสร็จสิ้น 494',
      en: 'Confirmed 74 · Pending 40 · Done 494',
      ja: '確定 74 · 承認待ち 40 · 完了 494',
    },
    utilTitle: { th: 'อัตราการใช้งานล่ามเฉลี่ย', en: 'Avg. Utilization', ja: '平均通訳稼働率' },
    utilBadge: {
      th: 'ปฏิบัติงาน 10 / 10 คน',
      en: 'Active 10 / 10',
      ja: '稼働 10 / 10名',
    },
    hoursTitle: { th: 'ชั่วโมงล่ามรวมเดือนนี้', en: 'Total Hours This Month', ja: '今月の総稼働時間' },
    totalHours: { th: '512 ชม.', en: '512 hrs', ja: '512時間' },
    hoursBadge: { th: '+14.2% จากเดือนก่อน', en: '+14.2% vs last month', ja: '先月比 +14.2%' },
    avgText: {
      th: 'เฉลี่ย 51 นาทีต่อรอบ · จาก 1,520 ชม.',
      en: 'Avg 51 min/session · of 1,520 hrs',
      ja: '平均 51分/回 · 総枠 1,520時間',
    },
    pendingTitle: { th: 'รายการรอยืนยันเดือนนี้', en: 'Pending This Month', ja: '今月の承認待ち' },
    pendingValue: { th: '40 รายการ', en: '40 items', ja: '40件' },
    pendingBadge: { th: 'สัปดาห์นี้ 26 รายการ', en: '26 this week', ja: '今週 26件' },
    pendingSub: {
      th: 'สัปดาห์หน้าขึ้นไป 14 รายการ',
      en: 'Next week & later: 14',
      ja: '来週以降 14件',
    },
  },
  manage: {
    label: { th: 'จัดการล่าม', en: 'Management', ja: '通訳管理' },
    bookingTitle: { th: 'ล่ามทั้งหมด', en: 'Total Interpreters', ja: '全通訳者' },
    bookingCount: { th: '10 คน', en: '10 staff', ja: '10名' },
    bookingBadge: { th: 'พร้อมปฏิบัติงาน 9 คน', en: '9 available', ja: '稼働可 9名' },
    bookingSub: {
      th: 'กะปกติ 6 · Flex 2 · OT 1 · ลางาน 1',
      en: 'Regular 6 · Flex 2 · OT 1 · Leave 1',
      ja: '通常 6 · フレックス 2 · OT 1 · 休暇 1',
    },
    utilTitle: { th: 'เวลาทำงานยืดหยุ่น (Flex)', en: 'Flexible Shift (Flex)', ja: 'フレックス勤務' },
    utilDisplay: { th: '2 คน', en: '2 staff', ja: '2名' },
    utilBadge: { th: '20% ของทีม', en: '20% of team', ja: 'チームの20%' },
    hoursTitle: { th: 'งานล่วงเวลา (OT) สัปดาห์นี้', en: 'Overtime (OT) This Week', ja: '今週の残業 (OT)' },
    totalHours: { th: '3 ชม.', en: '3 hrs', ja: '3時間' },
    hoursBadge: { th: 'อนุมัติ 1 · รอ 1', en: 'Approved 1 · Pending 1', ja: '承認済 1 · 待ち 1' },
    avgText: {
      th: 'วันนี้: Kai Morgan (17:00–18:00)',
      en: 'Today: Kai Morgan (17:00–18:00)',
      ja: '本日: Kai Morgan (17:00–18:00)',
    },
    pendingTitle: { th: 'คำขอรออนุมัติ', en: 'Pending Approvals', ja: '承認待ち申請' },
    pendingValue: { th: '3 รายการ', en: '3 items', ja: '3件' },
    pendingBadge: { th: 'ต้องตรวจสอบ', en: 'Needs review', ja: '要確認' },
    pendingSub: {
      th: 'OT 1 รายการ · วันลา 2 รายการ',
      en: '1 OT request · 2 leave requests',
      ja: 'OT 1件 · 休暇 2件',
    },
  },
}

const LOCALIZABLE_FIELDS = [
  'label',
  'bookingTitle',
  'bookingCount',
  'bookingBadge',
  'bookingSub',
  'utilTitle',
  'utilDisplay',
  'utilBadge',
  'hoursTitle',
  'totalHours',
  'hoursBadge',
  'avgText',
  'pendingTitle',
  'pendingValue',
  'pendingBadge',
  'pendingSub',
]

export function getLocalizedKpiPeriods(periods = defaultKpiPeriods, locale = customizeLocale.value) {
  return periods.map(item => {
    const dict = kpiPeriodTranslations[item.id]
    const localized = { ...item }
    for (const field of LOCALIZABLE_FIELDS) {
      const val = item[field]
      if (val && typeof val === 'object') {
        localized[field] = pickLocale(val, locale)
      } else if (dict?.[field] && val === dict[field].th) {
        localized[field] = pickLocale(dict[field], locale)
      }
    }
    return localized
  })
}
