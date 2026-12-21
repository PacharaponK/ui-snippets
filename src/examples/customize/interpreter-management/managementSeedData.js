import { customizeLocale, pickLocale } from '../shared/customizeLocale'
import { staff } from '../shared/scheduleData'

export function resolveText(value, locale = customizeLocale.value) {
  if (value && typeof value === 'object') return pickLocale(value, locale)
  return value ?? ''
}

const SHIFT_FILTER_DEFS = [
  { value: 'all', label: { th: 'กะงาน: ทั้งหมด', en: 'Shift: All', ja: 'シフト：すべて' } },
  { value: 'regular', label: { th: 'กะปกติ', en: 'Regular Shift', ja: '通常シフト' } },
  { value: 'flex', label: { th: 'Flex Shift', en: 'Flex Shift', ja: 'フレックス' } },
  { value: 'ot', label: { th: 'OT ล่วงเวลา', en: 'Overtime (OT)', ja: '残業 (OT)' } },
  { value: 'leave', label: { th: 'ลางาน', en: 'On Leave', ja: '休暇中' } },
]

const STATUS_FILTER_DEFS = [
  { value: 'all', label: { th: 'สถานะ: ทั้งหมด', en: 'Status: All', ja: 'ステータス：すべて' } },
  { value: 'available', label: { th: 'พร้อมปฏิบัติงาน', en: 'Available', ja: '対応可能' } },
  { value: 'leave', label: { th: 'ลางาน', en: 'On Leave', ja: '休暇中' } },
]

const WORK_PATTERN_DEFS = [
  { value: 'regular', start: '08:00', end: '17:00', label: { th: 'ปกติ (08:00 – 17:00)', en: 'Regular (08:00 – 17:00)', ja: '通常 (08:00 – 17:00)' } },
  { value: 'flex-early', start: '07:00', end: '16:00', label: { th: 'Flex เช้า (07:00 – 16:00)', en: 'Early Flex (07:00 – 16:00)', ja: '早番フレックス (07:00 – 16:00)' } },
  { value: 'flex-late', start: '09:00', end: '18:00', label: { th: 'Flex บ่าย (09:00 – 18:00)', en: 'Late Flex (09:00 – 18:00)', ja: '遅番フレックス (09:00 – 18:00)' } },
]

const SHIFT_SETTING_TYPE_DEFS = [
  { id: 'ot', label: { th: 'OT ล่วงเวลา', en: 'Overtime (OT)', ja: '残業 (OT)' } },
  { id: 'flex', label: { th: 'เวลา Flex', en: 'Flex Time', ja: 'フレックス' } },
  { id: 'leave', label: { th: 'ลางาน (Leave)', en: 'Leave', ja: '休暇' } },
]

export function getShiftFilterOptions(locale = customizeLocale.value) {
  return SHIFT_FILTER_DEFS.map(item => ({ value: item.value, label: pickLocale(item.label, locale) }))
}

export function getStatusFilterOptions(locale = customizeLocale.value) {
  return STATUS_FILTER_DEFS.map(item => ({ value: item.value, label: pickLocale(item.label, locale) }))
}

export function getWorkPatternOptions(locale = customizeLocale.value) {
  return WORK_PATTERN_DEFS.map(item => ({
    value: item.value,
    start: item.start,
    end: item.end,
    label: pickLocale(item.label, locale),
  }))
}

export function getShiftSettingTypes(locale = customizeLocale.value) {
  return SHIFT_SETTING_TYPE_DEFS.map(item => ({ id: item.id, label: pickLocale(item.label, locale) }))
}

export const shiftFilterOptions = getShiftFilterOptions('th')
export const statusFilterOptions = getStatusFilterOptions('th')
export const workPatternOptions = getWorkPatternOptions('th')
export const shiftSettingTypes = getShiftSettingTypes('th')

export const initialActiveOtFlex = [
  {
    id: 'active-1',
    staffId: 'kai',
    kind: 'ot',
    badgeLabel: { th: 'OT ล่วงเวลา', en: 'Overtime (OT)', ja: '残業 (OT)' },
    dateKey: '2026-11-24',
    dateLabel: { th: 'อ. 24 พ.ย. 2569', en: 'Tue, Nov 24, 2026', ja: '2026年11月24日(火)' },
    timeLabel: { th: '17:00 – 18:00 (+1 ชม.)', en: '17:00 – 18:00 (+1 hr)', ja: '17:00 – 18:00 (+1時間)' },
    note: { th: 'ประชุมคู่ค้าต่างประเทศรอบเย็น', en: 'Evening meeting with international partners', ja: '夕方の海外パートナー商談' },
    hours: 1,
  },
  {
    id: 'active-2',
    staffId: 'iris',
    kind: 'flex',
    badgeLabel: { th: 'Flex Shift', en: 'Flex Shift', ja: 'フレックス' },
    dateLabel: { th: 'จ. 23 – ศ. 27 พ.ย.', en: 'Mon 23 – Fri 27 Nov', ja: '11月23日(月) – 27日(金)' },
    timeLabel: '09:00 – 18:00',
    note: { th: 'ปรับเวลางานรับลูกค้าต่างประเทศรอบเย็น', en: 'Adjusted shift for evening international clients', ja: '夕方の海外顧客対応に合わせたシフト調整' },
    hours: 0,
  },
  {
    id: 'active-3',
    staffId: 'theo',
    kind: 'flex',
    badgeLabel: { th: 'Flex Shift', en: 'Flex Shift', ja: 'フレックス' },
    dateLabel: { th: 'จ. 23 – ศ. 27 พ.ย.', en: 'Mon 23 – Fri 27 Nov', ja: '11月23日(月) – 27日(金)' },
    timeLabel: '07:00 – 16:00',
    note: { th: 'ตรวจเยี่ยมโรงงานรอบเช้า', en: 'Early-morning factory site visit', ja: '早朝の工場視察アテンド' },
    hours: 0,
  },
]

export const initialApprovedLeaves = [
  {
    id: 'leave-app-1',
    staffId: 'zara',
    leaveType: { th: 'ลากิจเต็มวัน', en: 'Full-day Personal Leave', ja: '終日私用休暇' },
    dateKey: '2026-11-24',
    dateLabel: { th: 'อ. 24 พ.ย. 2569', en: 'Tue, Nov 24, 2026', ja: '2026年11月24日(火)' },
    shortDay: '24',
    shortMonth: { th: 'พ.ย.', en: 'Nov', ja: '11月' },
    scheduleStatus: { th: 'บล็อกตารางทั้งวันแล้ว', en: 'Full day blocked', ja: '終日ブロック済み' },
    note: { th: 'แจ้งล่วงหน้า 3 วัน', en: '3 days advance notice', ja: '3日前に事前申請' },
  },
]

export const staffTodayQueues = {
  kai: [
    {
      time: '08:30 – 09:30',
      title: {
        th: 'ตรวจเยี่ยมโรงงาน · Drew Adams',
        en: 'Factory Site Visit · Drew Adams',
        ja: '工場視察アテンド · Drew Adams',
      },
      done: true,
    },
    {
      time: '10:30 – 11:30',
      title: {
        th: 'ประชุมแผนการตลาด · Cameron Price',
        en: 'Marketing Strategy Meeting · Cameron Price',
        ja: 'マーケティング戦略会議 · Cameron Price',
      },
    },
    {
      time: '14:30 – 16:30',
      title: {
        th: 'ประชุมออนไลน์ · Jamie Hill (รอยืนยัน)',
        en: 'Online Conference · Jamie Hill (Pending)',
        ja: 'オンライン会議 · Jamie Hill (承認待ち)',
      },
      pending: true,
    },
    {
      time: '17:00 – 18:00',
      title: {
        th: 'OT · ประชุมคู่ค้าต่างประเทศ',
        en: 'OT · International Partner Meeting',
        ja: 'OT · 海外パートナー商談',
      },
      isOt: true,
    },
  ],
  maya: [
    {
      time: '09:30 – 10:30',
      title: {
        th: 'ประชุมแผนการตลาด · Jordan Lee',
        en: 'Marketing Strategy Meeting · Jordan Lee',
        ja: 'マーケティング戦略会議 · Jordan Lee',
      },
      done: true,
    },
    {
      time: '10:45 – 11:15',
      title: {
        th: 'ประชุมด่วนทีมขาย · Avery Shaw',
        en: 'Urgent Sales Huddle · Avery Shaw',
        ja: '営業緊急ミーティング · Avery Shaw',
      },
    },
    {
      time: '13:00 – 14:00',
      title: {
        th: 'นำเที่ยวชมเมือง · Elena Rossi (รอยืนยัน)',
        en: 'City Tour Briefing · Elena Rossi (Pending)',
        ja: '市内視察ガイド · Elena Rossi (承認待ち)',
      },
      pending: true,
    },
    {
      time: '15:00 – 17:00',
      title: {
        th: 'ประชุมแผนการตลาด · Noah Banks',
        en: 'Marketing Strategy Meeting · Noah Banks',
        ja: 'マーケティング戦略会議 · Noah Banks',
      },
    },
  ],
}

const SEED_OT_NOTES = {
  'อนุมัติแล้ว · ประชุมคู่ค้าต่างประเทศรอบเย็น': {
    th: 'อนุมัติแล้ว · ประชุมคู่ค้าต่างประเทศรอบเย็น',
    en: 'Approved · Evening international partner meeting',
    ja: '承認済み · 夕方の海外パートナー商談',
  },
}

const SEED_OT_TITLES = {
  'OT · ประชุมคู่ค้า': {
    th: 'OT · ประชุมคู่ค้า',
    en: 'OT · Partner Meeting',
    ja: 'OT · パートナー商談',
  },
}

export function buildInitialInterpreters() {
  return staff.map(person => ({
    ...person,
    otInfo: person.otInfo
      ? {
          ...person.otInfo,
          title: SEED_OT_TITLES[person.otInfo.title] ?? person.otInfo.title,
          note: SEED_OT_NOTES[person.otInfo.note] ?? person.otInfo.note,
        }
      : undefined,
    note: person.otInfo?.note ? (SEED_OT_NOTES[person.otInfo.note] ?? person.otInfo.note) : '',
  }))
}
