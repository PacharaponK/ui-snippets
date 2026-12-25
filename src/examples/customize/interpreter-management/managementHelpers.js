import { createTranslator, customizeLocale, pickLocale } from '../shared/customizeLocale.js'
import { addDays, dateKey, getShortMonths, parseDateKey, shortDateRange, startOfWeek } from '../shared/dateUtils.js'
import {
  getLocalizedLeaveLabel,
  getLocalizedMeetingService,
  getStatusLabel,
  sameId,
  toClock,
  toMinutes,
  withStaffDefaults,
} from '../shared/scheduleHelpers.js'

// === ตัวเลือกและการแปลงข้อมูลของหน้าจัดการล่าม (ไม่มี mock data) ===

const t = createTranslator('managementHelpers')

/** ข้อความจาก API เป็น string หรือ { th, en, ja } ก็ได้ */
export function resolveText(value, locale = customizeLocale.value) {
  if (value && typeof value === 'object') return pickLocale(value, locale)
  return value ?? ''
}

// === รูปแบบกะ และช่วงเวลาที่เลือกได้ในฟอร์ม ===
export const WORK_PATTERNS = [
  { value: 'regular', start: '08:00', end: '17:00', labelKey: 'patternRegular' },
  { value: 'flex-early', start: '07:00', end: '16:00', labelKey: 'patternFlexEarly' },
  { value: 'flex-late', start: '09:00', end: '18:00', labelKey: 'patternFlexLate' },
]

const SHIFT_RANGES = {
  ot: [
    { value: 'ot-1h', start: '17:00', end: '18:00' },
    { value: 'ot-2h', start: '17:00', end: '19:00' },
  ],
  flex: [
    { value: 'flex-early', start: '07:00', end: '16:00' },
    { value: 'flex-late', start: '09:00', end: '18:00' },
  ],
  leave: [
    { value: 'full', start: '08:00', end: '17:00', labelKey: 'leaveRangeFull' },
    { value: 'am', start: '08:00', end: '12:00', labelKey: 'leaveRangeAm' },
    { value: 'pm', start: '13:00', end: '17:00', labelKey: 'leaveRangePm' },
  ],
}

export function getShiftFilterOptions() {
  return [
    { value: 'all', label: t('shiftFilterAll') },
    { value: 'regular', label: t('regularShift') },
    { value: 'flex', label: t('flexShift') },
    { value: 'ot', label: getStatusLabel('ot') },
    { value: 'leave', label: getStatusLabel('leave') },
  ]
}

export function getStatusFilterOptions() {
  return [
    { value: 'all', label: t('statusFilterAll') },
    { value: 'available', label: getStatusLabel('available') },
    { value: 'leave', label: getStatusLabel('leave') },
  ]
}

export function getWorkPatternOptions() {
  return WORK_PATTERNS.map(item => ({
    value: item.value,
    start: item.start,
    end: item.end,
    label: t(item.labelKey, { range: `${item.start} – ${item.end}` }),
  }))
}

/** รูปแบบกะที่ตรงกับเวลาเข้า-ออก ('custom' = ไม่ตรงกับแบบมาตรฐาน) */
export function workPatternFor(start, end) {
  return WORK_PATTERNS.find(item => item.start === start && item.end === end)?.value ?? 'custom'
}

export function getShiftSettingTypes() {
  return [
    { id: 'ot', label: getStatusLabel('ot') },
    { id: 'flex', label: t('typeFlex') },
    { id: 'leave', label: t('typeLeave') },
  ]
}

export function getShiftRangeOptions(type) {
  return (SHIFT_RANGES[type] ?? SHIFT_RANGES.ot).map(item => ({
    ...item,
    hours: type === 'ot' ? hoursBetween(item.start, item.end) : 0,
    label: rangeLabelFor(type, item),
  }))
}

export function rangeLabelFor(type, { start, end, labelKey }) {
  if (labelKey) return t(labelKey, { range: `${start}–${end}` })
  if (type === 'ot') return t('otRange', { range: `${start} – ${end}`, hours: hoursBetween(start, end) })
  return `${start} – ${end}`
}

export function hoursBetween(start, end) {
  const minutes = toMinutes(end, 0) - toMinutes(start, 0)
  return Math.max(0, Math.round((minutes / 60) * 100) / 100)
}

// === แปลงรายการจาก API ให้มีรูปแบบเดียวกัน ===
/** OT / Flex 1 รายการ: { id, staffId, kind, dateKey, endDateKey?, start, end, hours?, note? } */
export function normalizeOtFlex(record) {
  const kind = record.kind === 'flex' ? 'flex' : 'ot'
  const start = toMinutes(record.start, kind === 'ot' ? 17 * 60 : 9 * 60)
  const end = toMinutes(record.end, 18 * 60)
  return {
    ...record,
    kind,
    endDateKey: record.endDateKey || record.dateKey,
    start,
    end,
    hours: kind === 'ot' ? Number(record.hours ?? hoursBetween(start, end)) : 0,
    note: record.note ?? '',
  }
}

/** วันลา 1 รายการ: { id, staffId, leaveType?, dateKey, endDateKey?, period?, note? } */
export function normalizeLeave(record) {
  return {
    ...record,
    leaveType: record.leaveType ?? '',
    endDateKey: record.endDateKey || record.dateKey,
    period: ['am', 'pm'].includes(record.period) ? record.period : 'full',
    note: record.note ?? '',
  }
}

export function isActiveOn(record, key) {
  return record.dateKey <= key && key <= record.endDateKey
}

export function overlapsRange(record, startKey, endKey) {
  return record.dateKey <= endKey && startKey <= record.endDateKey
}

export function weekRangeKeys(todayKey) {
  const monday = startOfWeek(parseDateKey(todayKey))
  return [dateKey(monday), dateKey(addDays(monday, 6))]
}

export function monthRangeKeys(todayKey) {
  const today = parseDateKey(todayKey)
  return [
    dateKey(new Date(today.getFullYear(), today.getMonth(), 1)),
    dateKey(new Date(today.getFullYear(), today.getMonth() + 1, 0)),
  ]
}

/** เติมข้อความที่ใช้แสดงผลของรายการ OT / Flex ตามภาษาปัจจุบัน */
export function describeOtFlex(record) {
  const start = toClock(record.start)
  const end = toClock(record.end)
  return {
    ...record,
    badgeLabel: record.kind === 'ot' ? getStatusLabel('ot') : t('flexShift'),
    dateLabel: shortDateRange(record.dateKey, record.endDateKey),
    rangeLabel: `${start}–${end}`,
    timeLabel: record.kind === 'ot' ? t('otRange', { range: `${start} – ${end}`, hours: record.hours }) : `${start} – ${end}`,
    note: resolveText(record.note),
  }
}

/** เติมข้อความที่ใช้แสดงผลของรายการวันลาตามภาษาปัจจุบัน */
export function describeLeave(record) {
  const start = parseDateKey(record.dateKey)
  return {
    ...record,
    leaveType: record.leaveType ? getLocalizedLeaveLabel(record.leaveType) : t('leaveRecorded'),
    dateLabel: shortDateRange(record.dateKey, record.endDateKey),
    shortDay: String(start.getDate()),
    shortMonth: getShortMonths()[start.getMonth()],
    scheduleStatus: t(`blocked_${record.period}`),
    note: resolveText(record.note),
  }
}

/**
 * รวมข้อมูลล่ามกับ OT / Flex / วันลาที่มีผลวันนี้ เป็นสถานะที่แสดงบนหน้าจอ
 * baseShift = กะประจำของล่าม (ก่อนปรับด้วย Flex ของวันนี้) ใช้ตอนเปิดฟอร์มแก้ไข
 */
export function buildInterpreter(person, { otFlex = [], leaves = [], queues = [], todayKey }) {
  const base = withStaffDefaults(person)
  if (!person.shiftType) {
    base.shiftType = workPatternFor(toClock(base.shiftStart), toClock(base.shiftEnd)) === 'regular' ? 'regular' : 'flex'
  }

  const isMine = record => sameId(record.staffId, person.id) && isActiveOn(record, todayKey)
  const leave = leaves.find(isMine)
  const flex = otFlex.find(record => record.kind === 'flex' && isMine(record))
  const ot = otFlex.find(record => record.kind === 'ot' && isMine(record))

  const result = {
    ...base,
    code: person.code ?? '',
    note: person.note ?? '',
    baseShift: { start: base.shiftStart, end: base.shiftEnd },
    count: person.count ?? queues.length,
    hoursToday: person.hoursToday ?? queues.reduce((sum, item) => sum + hoursBetween(item.start, item.end), 0),
  }
  if (flex) {
    Object.assign(result, {
      shiftType: 'flex',
      shiftStart: flex.start,
      shiftEnd: flex.end,
      shiftLabel: `${toClock(flex.start)} – ${toClock(flex.end)}`,
    })
  }
  if (ot) {
    Object.assign(result, {
      shiftType: 'ot',
      otInfo: { start: ot.start, end: ot.end, hours: ot.hours, note: ot.note },
    })
  }
  if (leave) {
    Object.assign(result, {
      shiftType: 'leave',
      status: 'leave',
      leaveLabel: leave.leaveType,
      leavePeriod: leave.period,
    })
  }
  return result
}

/** คิวงานวันนี้ 1 รายการ: { start, end, service, customer?, status? } → ข้อความและโทนสีที่ใช้แสดงผล */
export function describeQueue(queue) {
  const service = getLocalizedMeetingService(queue.service)
  const title = [service, resolveText(queue.customer)].filter(Boolean).join(' · ')
  const isPending = queue.status === 'pending'
  const isOt = Boolean(queue.isOt) || service.startsWith('OT')
  return {
    time: `${toClock(toMinutes(queue.start, 0))} – ${toClock(toMinutes(queue.end, 0))}`,
    title: isPending ? `${title} (${getStatusLabel('pending')})` : title,
    tone: isOt ? 'ot' : isPending ? 'pending' : queue.status === 'completed' ? 'completed' : 'confirmed',
  }
}
