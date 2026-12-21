import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { createTranslator, customizeLocale } from '../shared/customizeLocale'
import {
  addDays,
  dateKey,
  dayTitleFormat,
  formatRange,
  getLongMonths,
  getSpecialHolidayKeys,
  isWeekend,
  monthDayFormat,
  monthTitleFormat,
  parseDateKey,
  startOfWeek,
} from '../shared/dateUtils'
import { staff } from '../shared/scheduleData'
import {
  buildInitialEntries,
  defaultSlotDuration,
  firstMinute,
  lastMinute,
  lunchEnd,
  lunchStart,
} from './calendarSeedData'
import {
  availableWindowsFor,
  buildWeekCellData,
  effectiveStatus,
  hasScheduleConflict,
  localizeCalendarText,
  planAutoBalance,
  shiftBoundsFor,
  sumBookingHours,
} from './scheduleLayout'
import { useScheduleDrag } from './useScheduleDrag'

const t = createTranslator({
  weekNumberLabel: {
    th: 'สัปดาห์ที่ {index} · {range}',
    en: 'Week {index} · {range}',
    ja: '第{index}週 · {range}',
  },
  overviewDateTitle: {
    th: '{month} · ภาพรวมรายวัน',
    en: '{month} · Daily Overview',
    ja: '{month} · 日別一覧',
  },
  errReasonRequired: {
    th: 'กรุณาระบุเหตุผล',
    en: 'Please enter a reason.',
    ja: '理由を入力してください。',
  },
  errTopicNameRequired: {
    th: 'กรุณาระบุหัวข้อการประชุมและชื่อผู้จอง',
    en: 'Please enter both the meeting topic and requester name.',
    ja: '会議トピックと予約者名を入力してください。',
  },
  errEndAfterStart: {
    th: 'เวลาสิ้นสุดต้องมากกว่าเวลาเริ่มต้น',
    en: 'End time must be later than start time.',
    ja: '終了時刻は開始時刻より後に設定してください。',
  },
  errOnLeave: {
    th: 'ล่ามท่านนี้ลางานในวันที่เลือก ไม่สามารถลงคิวได้',
    en: 'This interpreter is on leave on the selected date.',
    ja: 'この通訳者は選択日に休暇中のため予約できません。',
  },
  errOutOfShift: {
    th: 'อยู่นอกเวลาปฏิบัติงานของล่าม ({range})',
    en: 'Outside the interpreter’s working hours ({range}).',
    ja: '通訳者の勤務時間外です（{range}）。',
  },
  errLunchOverlap: {
    th: 'ไม่สามารถจองทับช่วงพักเที่ยง (12:00 – 13:00) ได้',
    en: 'Cannot overlap the lunch break (12:00 – 13:00).',
    ja: '昼休憩（12:00 – 13:00）と重複する予約はできません。',
  },
  errConflict: {
    th: 'ล่ามท่านนี้มีตารางงานในช่วงเวลาดังกล่าวแล้ว',
    en: 'This interpreter already has a booking during that time.',
    ja: 'この通訳者はその時間帯に既に予定が入っています。',
  },
  toastEditSaved: {
    th: 'บันทึกการแก้ไขเรียบร้อยแล้ว',
    en: 'Changes saved',
    ja: '変更を保存しました',
  },
  toastBlockCreated: {
    th: 'บันทึกช่วงเวลาปิดรับจองแล้ว',
    en: 'Blocked time saved',
    ja: 'ブロック時間を保存しました',
  },
  toastBookingCreated: {
    th: 'บันทึกการจองล่ามเรียบร้อยแล้ว',
    en: 'Booking created',
    ja: '通訳予約を登録しました',
  },
  toastApproved: {
    th: 'อนุมัติคำขอจองล่ามแล้ว',
    en: 'Booking request approved',
    ja: '予約リクエストを承認しました',
  },
  toastRejected: {
    th: 'ปฏิเสธคำขอจองแล้ว',
    en: 'Booking request rejected',
    ja: '予約リクエストを却下しました',
  },
  toastBlockDeleted: {
    th: 'ลบช่วงไม่ว่างแล้ว',
    en: 'Blocked time removed',
    ja: 'ブロック時間を削除しました',
  },
  toastBookingDeleted: {
    th: 'ยกเลิกการจองเรียบร้อยแล้ว',
    en: 'Booking cancelled',
    ja: '予約をキャンセルしました',
  },
  toastBalanceSaved: {
    th: 'บันทึกตารางปรับสมดุลแล้ว',
    en: 'Balanced schedule saved',
    ja: '最適化スケジュールを保存しました',
  },
  toastBalanceMoved: {
    th: 'ย้ายงานทั้งหมด {count} รายการ · คำนวณชั่วโมงใหม่อัตโนมัติ',
    en: 'Moved {count} bookings · Hours recalculated automatically',
    ja: '{count}件の予約を移動 · 稼働時間を自動再計算しました',
  },
  toastBalanceNone: {
    th: 'ไม่พบรายการที่ต้องย้าย',
    en: 'No bookings needed to be moved',
    ja: '移動が必要な予約はありませんでした',
  },
  toastMovedToStaff: {
    th: 'ย้ายงานไปยัง {name} แล้ว',
    en: 'Moved booking to {name}',
    ja: '{name}へ予約を移動しました',
  },
  toastTimeUpdated: {
    th: 'อัปเดตเวลาการจองแล้ว',
    en: 'Booking time updated',
    ja: '予約時間を更新しました',
  },
  toastMoveSubtitle: {
    th: '{label} ({range}) · คำนวณชั่วโมงใหม่อัตโนมัติ',
    en: '{label} ({range}) · Hours recalculated automatically',
    ja: '{label}（{range}）· 稼働時間を自動再計算しました',
  },
})

function formatDateRangeLabel(firstDay, lastDay, locale) {
  if (locale === 'ja') {
    if (firstDay.getFullYear() !== lastDay.getFullYear()) {
      return `${firstDay.getFullYear()}年${firstDay.getMonth() + 1}月${firstDay.getDate()}日 – ${lastDay.getFullYear()}年${lastDay.getMonth() + 1}月${lastDay.getDate()}日`
    }
    if (firstDay.getMonth() !== lastDay.getMonth()) {
      return `${firstDay.getFullYear()}年${firstDay.getMonth() + 1}月${firstDay.getDate()}日 – ${lastDay.getMonth() + 1}月${lastDay.getDate()}日`
    }
    return `${lastDay.getFullYear()}年${lastDay.getMonth() + 1}月${firstDay.getDate()}日 – ${lastDay.getDate()}日`
  }
  if (locale === 'en') {
    if (firstDay.getFullYear() !== lastDay.getFullYear()) {
      return `${monthDayFormat.format(firstDay, 'en')}, ${firstDay.getFullYear()} – ${monthDayFormat.format(lastDay, 'en')}, ${lastDay.getFullYear()}`
    }
    return `${monthDayFormat.format(firstDay, 'en')} – ${monthDayFormat.format(lastDay, 'en')}, ${lastDay.getFullYear()}`
  }
  if (firstDay.getFullYear() !== lastDay.getFullYear()) {
    return `${firstDay.getDate()} ${monthTitleFormat.format(firstDay, 'th')} – ${lastDay.getDate()} ${monthTitleFormat.format(lastDay, 'th')}`
  }
  if (firstDay.getMonth() !== lastDay.getMonth()) {
    return `${firstDay.getDate()} ${getLongMonths('th')[firstDay.getMonth()]} – ${lastDay.getDate()} ${monthTitleFormat.format(lastDay, 'th')}`
  }
  return `${firstDay.getDate()} – ${lastDay.getDate()} ${monthTitleFormat.format(lastDay, 'th')}`
}

export function useCalendarSchedule({ initialRole = 'manager', initialView = 'day', filters = null } = {}) {
  // === สถานะหลักของปฏิทินและบทบาทผู้ใช้ ===
  const now = ref(new Date())
  const initialToday = new Date(now.value.getFullYear(), now.value.getMonth(), now.value.getDate())
  const selectedDate = ref(new Date(initialToday))
  const viewMode = ref(initialView)
  const roleMode = ref(initialRole)
  const currentCustomerName = 'Jordan Lee'

  const initialSeed = buildInitialEntries(
    initialToday,
    getSpecialHolidayKeys(initialToday.getFullYear(), initialToday.getMonth(), initialToday, {
      preferCurrentWeekThursday: true,
    }),
  )
  const entries = ref(initialSeed.list)
  let nextId = initialSeed.nextSeq

  const staffMap = Object.fromEntries(staff.map(person => [person.id, person]))
  const todayKey = computed(() => dateKey(now.value))
  const selectedDateKey = computed(() => dateKey(selectedDate.value))

  // === การแจ้งเตือน Toast และสถานะ Undo / Auto-Balance ===
  const toastMessage = ref(null)
  const lastMove = ref(null) // { entryId, previous, deltas }
  const balancePreview = ref(null)
  const previewStage = ref('after')
  let toastTimer = null

  function dismissToast() {
    toastMessage.value = null
    if (toastTimer) {
      clearTimeout(toastTimer)
      toastTimer = null
    }
  }

  function showToast(title, subtitle, { canUndo = false } = {}) {
    dismissToast()
    toastMessage.value = { title, subtitle, canUndo }
    toastTimer = setTimeout(() => {
      toastMessage.value = null
      toastTimer = null
    }, canUndo ? 7000 : 4500)
  }

  watch(roleMode, nextRole => {
    if (nextRole === 'customer') {
      balancePreview.value = null
      if (viewMode.value === 'overview') viewMode.value = 'day'
    }
  })

  watch(viewMode, nextMode => {
    if (nextMode !== 'day') balancePreview.value = null
  })

  let clock
  onMounted(() => {
    clock = setInterval(() => {
      now.value = new Date()
    }, 60_000)
  })
  onUnmounted(() => {
    clearInterval(clock)
    dismissToast()
  })

  const currentMinute = computed(() => {
    if (selectedDateKey.value !== todayKey.value) return null
    const minute = now.value.getHours() * 60 + now.value.getMinutes()
    return minute >= firstMinute && minute < lastMinute ? minute : null
  })

  // === ข้อมูลคำนวณตามมุมมอง (วัน / สัปดาห์ / เดือน / ภาพรวม) ===
  const specialHolidayKeys = computed(() =>
    getSpecialHolidayKeys(selectedDate.value.getFullYear(), selectedDate.value.getMonth(), initialToday, {
      preferCurrentWeekThursday: true,
    }),
  )

  function isSpecialHoliday(key) {
    return specialHolidayKeys.value.has(key)
  }

  const weekDays = computed(() => {
    const start = startOfWeek(selectedDate.value)
    return Array.from({ length: 5 }, (_, offset) => {
      const date = addDays(start, offset)
      return { date, key: dateKey(date) }
    })
  })

  const visibleStaff = computed(() => {
    const allowedIds = filters?.value?.selectedStaffIds
    if (!Array.isArray(allowedIds)) return staff
    const idSet = new Set(allowedIds)
    return staff.filter(person => idSet.has(person.id))
  })

  const filteredEntries = computed(() => {
    const current = filters?.value
    if (!current) return entries.value

    const staffSet = Array.isArray(current.selectedStaffIds) ? new Set(current.selectedStaffIds) : null
    const statusSet = Array.isArray(current.selectedStatuses) ? new Set(current.selectedStatuses) : null
    const query = (current.searchQuery || '').trim().toLowerCase()

    return entries.value.filter(entry => {
      if (staffSet && !staffSet.has(entry.staffId)) return false
      if (statusSet) {
        const statusKey = entry.status === 'blocked'
          ? 'blocked'
          : (entry.isOt ? (entry.status || 'confirmed') : effectiveStatus(entry, todayKey.value, now.value))
        if (!statusSet.has(statusKey)) return false
      }
      if (query) {
        const staffName = (staffMap[entry.staffId]?.name || '').toLowerCase()
        const hideDetails = roleMode.value === 'customer' && entry.isPrivate && entry.name !== currentCustomerName
        const entryName = hideDetails ? '' : `${entry.name || ''} ${localizeCalendarText(entry.name)}`.toLowerCase()
        const serviceName = hideDetails ? '' : `${entry.service || ''} ${localizeCalendarText(entry.service)}`.toLowerCase()
        if (!staffName.includes(query) && !entryName.includes(query) && !serviceName.includes(query)) {
          return false
        }
      }
      return true
    })
  })

  const activeEntries = computed(() => (
    balancePreview.value && previewStage.value === 'after'
      ? balancePreview.value.previewEntries
      : filteredEntries.value
  ))

  const dayEntries = computed(() => activeEntries.value.filter(entry => entry.date === selectedDateKey.value))

  const staffSchedule = computed(() =>
    visibleStaff.value.map(person => {
      const items = dayEntries.value
        .filter(entry => entry.staffId === person.id)
        .sort((first, second) => first.start - second.start)
      const isToday = selectedDateKey.value === todayKey.value
      const onLeave = isToday && person.status === 'leave'
      const queueCount = onLeave ? 0 : items.filter(entry => entry.status !== 'blocked').length
      const openWindowsCount = onLeave
        ? 0
        : availableWindowsFor(activeEntries.value, person.id, selectedDateKey.value, todayKey.value).length
      const totalHours = onLeave ? 0 : sumBookingHours(items)
      const hasOt = !onLeave && items.some(entry => entry.isOt)

      return {
        ...person,
        entries: onLeave ? [] : items,
        onLeave,
        isToday,
        queueCount,
        openWindowsCount,
        totalHours,
        hasOt,
      }
    }),
  )

  const weekSummary = computed(() => {
    const workingDays = weekDays.value.filter(day => !isSpecialHoliday(day.key))
    const basePerStaff = workingDays.length * 8
    const byStaff = Object.fromEntries(
      visibleStaff.value.map(person => {
        const items = filteredEntries.value.filter(entry =>
          entry.staffId === person.id && workingDays.some(day => day.key === entry.date),
        )
        const hours = sumBookingHours(items)
        const hasOt = items.some(entry => entry.isOt)
        return [person.id, { hours, hasOt, percent: basePerStaff ? Math.round((hours / basePerStaff) * 100) : 0 }]
      }),
    )
    const teamTotal = Math.round(Object.values(byStaff).reduce((sum, item) => sum + item.hours, 0) * 10) / 10
    return { byStaff, basePerStaff, teamTotal, teamBase: basePerStaff * visibleStaff.value.length }
  })

  const previewOverlay = computed(() => {
    if (!balancePreview.value || previewStage.value !== 'after') {
      return { active: false, ghosts: [], movedFrom: {}, deltas: lastMove.value?.deltas ?? {} }
    }
    const { moves, beforeHours, afterHours } = balancePreview.value
    const movedFrom = {}
    const ghosts = moves.map(move => {
      const fromFirst = staffMap[move.fromStaffId]?.name.split(' ')[0] ?? move.fromStaffId
      movedFrom[move.entryId] = fromFirst
      return {
        entryId: move.entryId,
        staffId: move.fromStaffId,
        start: move.start,
        end: move.end,
        label: `${fromFirst} · ${formatRange(move.start, move.end)}`,
      }
    })
    const deltas = {}
    for (const person of staff) {
      const diff = Math.round(((afterHours[person.id] ?? 0) - (beforeHours[person.id] ?? 0)) * 10) / 10
      if (diff !== 0) deltas[person.id] = diff
    }
    return { active: moves.length > 0, ghosts, movedFrom, deltas }
  })

  const monthCells = computed(() => {
    const year = selectedDate.value.getFullYear()
    const month = selectedDate.value.getMonth()
    const firstOfMonth = new Date(year, month, 1)
    const gridStart = startOfWeek(firstOfMonth)
    return Array.from({ length: 42 }, (_, index) => {
      const date = addDays(gridStart, index)
      const key = dateKey(date)
      const items = filteredEntries.value.filter(entry => entry.date === key)
      const bookings = items.filter(entry => entry.status !== 'blocked')
      const confirmed = bookings.filter(entry => effectiveStatus(entry, todayKey.value, now.value) === 'confirmed').length
      const pending = bookings.filter(entry => effectiveStatus(entry, todayKey.value, now.value) === 'pending').length
      const completed = bookings.filter(entry => effectiveStatus(entry, todayKey.value, now.value) === 'completed').length
      const blocked = items.filter(entry => entry.status === 'blocked').length
      const openWindows = !isWeekend(date) && !isSpecialHoliday(key) && key >= todayKey.value
        ? Math.max(0, 12 - Math.min(8, bookings.length))
        : 0

      return {
        date,
        key,
        inMonth: date.getMonth() === month,
        isWeekend: isWeekend(date),
        isHoliday: isSpecialHoliday(key),
        queueCount: bookings.length,
        confirmed,
        pending,
        completed,
        blocked,
        openWindows,
      }
    })
  })

  // === ข้อมูลมุมมองภาพรวมรายวันทั้งเดือน (จ.–ศ. แยกเป็นสัปดาห์) ===
  const overviewWeeks = computed(() => {
    const locale = customizeLocale.value
    const year = selectedDate.value.getFullYear()
    const month = selectedDate.value.getMonth()
    const firstOfMonth = new Date(year, month, 1)
    const lastOfMonth = new Date(year, month + 1, 0)
    const weeks = []
    let weekCursor = startOfWeek(firstOfMonth)
    let index = 1

    while (weekCursor <= lastOfMonth) {
      const days = Array.from({ length: 5 }, (_, offset) => {
        const date = addDays(weekCursor, offset)
        const key = dateKey(date)
        const inMonth = date.getMonth() === month
        const isHoliday = isSpecialHoliday(key)
        const items = filteredEntries.value
          .filter(entry => entry.date === key)
          .sort((first, second) => first.start - second.start)
        const bookings = items.filter(entry => entry.status !== 'blocked')
        const confirmedCount = bookings.filter(entry => effectiveStatus(entry, todayKey.value, now.value) === 'confirmed').length
        const completedCount = bookings.filter(entry => effectiveStatus(entry, todayKey.value, now.value) === 'completed').length
        const pendingCount = bookings.filter(entry => effectiveStatus(entry, todayKey.value, now.value) === 'pending').length

        return {
          date,
          key,
          inMonth,
          isPrevMonth: date < firstOfMonth,
          isNextMonth: date > lastOfMonth,
          isToday: key === todayKey.value,
          isHoliday,
          queueCount: bookings.length,
          confirmedCount,
          completedCount,
          pendingCount,
          staffEntries: visibleStaff.value.map(person => ({
            id: person.id,
            initials: person.initials,
            shortName: person.name.split(' ')[0],
            color: person.color,
            textColor: person.textColor,
            onLeave: key === todayKey.value && person.status === 'leave',
            entries: items
              .filter(item => item.staffId === person.id)
              .map(item => ({
                ...item,
                resolvedStatus: effectiveStatus(item, todayKey.value, now.value),
              })),
          })),
        }
      })

      if (days.some(day => day.inMonth)) {
        const firstDay = days[0].date
        const lastDay = days[4].date
        const rangeLabel = formatDateRangeLabel(firstDay, lastDay, locale)
        weeks.push({
          weekNumber: index,
          label: t('weekNumberLabel', { index, range: rangeLabel }, locale),
          days,
        })
        index += 1
      }
      weekCursor = addDays(weekCursor, 7)
    }

    return weeks
  })

  const dateLabel = computed(() => {
    const locale = customizeLocale.value
    if (viewMode.value === 'day') return dayTitleFormat.format(selectedDate.value, locale)
    if (viewMode.value === 'week') {
      const start = weekDays.value[0].date
      const end = weekDays.value[weekDays.value.length - 1].date
      return formatDateRangeLabel(start, end, locale)
    }
    if (viewMode.value === 'overview') {
      return t('overviewDateTitle', { month: monthTitleFormat.format(selectedDate.value, locale) }, locale)
    }
    return monthTitleFormat.format(selectedDate.value, locale)
  })

  function weekCellData(dayKey, staffId) {
    return buildWeekCellData(filteredEntries.value, dayKey, staffId, todayKey.value, now.value)
  }

  // === การนำทางและเปลี่ยนช่วงเวลา ===
  function selectDate(date) {
    if (date instanceof Date) {
      balancePreview.value = null
      lastMove.value = null
      selectedDate.value = new Date(date.getFullYear(), date.getMonth(), date.getDate())
    }
  }

  function movePeriod(offset) {
    const date = selectedDate.value
    if (viewMode.value === 'day') {
      selectDate(addDays(date, offset))
    } else if (viewMode.value === 'week') {
      selectDate(addDays(date, offset * 7))
    } else {
      selectDate(new Date(date.getFullYear(), date.getMonth() + offset, 1))
    }
  }

  function jumpToToday() {
    now.value = new Date()
    selectDate(new Date(now.value.getFullYear(), now.value.getMonth(), now.value.getDate()))
  }

  function openDayFromOverview(date) {
    selectDate(date)
    viewMode.value = 'day'
  }

  // === สร้าง แก้ไข อนุมัติ และลบรายการจอง ===
  function buildNewDraft(status, staffId = staff[0].id, start = 645, end = 705) {
    const targetStatus = roleMode.value === 'customer' ? 'pending' : status
    const bounds = shiftBoundsFor(staffId, selectedDateKey.value, todayKey.value)
    const safeStart = Math.max(bounds.start, start >= lunchStart && start < lunchEnd ? lunchEnd : start)
    const safeEnd = Math.min(safeStart < lunchStart ? lunchStart : bounds.end, Math.max(safeStart + 30, end))
    return {
      date: selectedDateKey.value,
      staffId,
      start: safeStart,
      end: safeEnd,
      name: roleMode.value === 'customer' ? currentCustomerName : '',
      service: targetStatus === 'blocked' ? '' : undefined,
      status: targetStatus,
      department: targetStatus === 'blocked' ? '' : 'Marketing',
      location: targetStatus === 'blocked' ? '' : 'ROOM101',
      phone: roleMode.value === 'customer' ? '089-412-8831' : '',
      note: '',
      isPrivate: false,
      isOt: false,
    }
  }

  function buildSlotDraft(staffId, slotStart) {
    const windows = availableWindowsFor(entries.value, staffId, selectedDateKey.value, todayKey.value)
    const containing = windows.find(window => slotStart >= window.start && slotStart < window.end)
    const maxEnd = containing ? containing.end : lastMinute
    return buildNewDraft('confirmed', staffId, slotStart, Math.min(maxEnd, slotStart + defaultSlotDuration))
  }

  function saveEntry(entry) {
    const isBlock = entry.status === 'blocked'
    if (!entry.name || (!isBlock && !entry.service)) {
      return { ok: false, error: isBlock ? t('errReasonRequired') : t('errTopicNameRequired') }
    }
    if (entry.end <= entry.start) {
      return { ok: false, error: t('errEndAfterStart') }
    }
    const bounds = shiftBoundsFor(entry.staffId, entry.date, todayKey.value)
    if (bounds.onLeave) {
      return { ok: false, error: t('errOnLeave') }
    }
    if (entry.start < bounds.start || entry.end > bounds.end) {
      return { ok: false, error: t('errOutOfShift', { range: formatRange(bounds.start, bounds.end) }) }
    }
    if (entry.start < lunchEnd && entry.end > lunchStart) {
      return { ok: false, error: t('errLunchOverlap') }
    }
    if (hasScheduleConflict(entries.value, entry)) {
      return { ok: false, error: t('errConflict') }
    }

    const person = staffMap[entry.staffId]
    const entryTitle = localizeCalendarText(isBlock ? entry.name : entry.service)
    if (entry.id) {
      const index = entries.value.findIndex(existing => existing.id === entry.id)
      entries.value[index] = entry
      showToast(t('toastEditSaved'), `${entryTitle} · ${person?.name} (${formatRange(entry.start, entry.end)})`)
    } else {
      const year = parseDateKey(entry.date).getFullYear()
      entries.value.push({
        ...entry,
        id: nextId,
        code: `#INT-${year}-${String(nextId).padStart(4, '0')}`,
      })
      nextId += 1
      showToast(
        isBlock ? t('toastBlockCreated') : t('toastBookingCreated'),
        `${entryTitle} · ${person?.name} (${formatRange(entry.start, entry.end)})`,
      )
    }
    return { ok: true, error: '' }
  }

  function approveEntry(id) {
    const index = entries.value.findIndex(entry => entry.id === id)
    if (index === -1) return
    const updated = { ...entries.value[index], status: 'confirmed' }
    entries.value[index] = updated
    const person = staffMap[updated.staffId]
    showToast(t('toastApproved'), `${localizeCalendarText(updated.service)} · ${person?.name} (${formatRange(updated.start, updated.end)})`)
  }

  function rejectEntry(id) {
    const target = entries.value.find(entry => entry.id === id)
    entries.value = entries.value.filter(entry => entry.id !== id)
    if (target) {
      showToast(t('toastRejected'), `${localizeCalendarText(target.service || target.name)} (${target.code})`)
    }
  }

  function deleteEntry(id) {
    const target = entries.value.find(entry => entry.id === id)
    entries.value = entries.value.filter(entry => entry.id !== id)
    if (target) {
      showToast(
        target.status === 'blocked' ? t('toastBlockDeleted') : t('toastBookingDeleted'),
        `${localizeCalendarText(target.service || target.name)} (${target.code})`,
      )
    }
  }

  function startAutoBalance() {
    lastMove.value = null
    const plan = planAutoBalance(entries.value, selectedDateKey.value, todayKey.value, now.value)
    balancePreview.value = plan
    previewStage.value = 'after'
  }

  function cancelAutoBalance() {
    balancePreview.value = null
    previewStage.value = 'after'
  }

  function applyAutoBalance() {
    if (!balancePreview.value) return
    const count = balancePreview.value.moves.length
    entries.value = balancePreview.value.previewEntries.map(entry => ({ ...entry }))
    balancePreview.value = null
    previewStage.value = 'after'
    showToast(
      t('toastBalanceSaved'),
      count ? t('toastBalanceMoved', { count }) : t('toastBalanceNone'),
    )
  }

  function undoLastMove() {
    if (!lastMove.value) return
    const { previous } = lastMove.value
    const idx = entries.value.findIndex(item => item.id === previous.id)
    if (idx !== -1) entries.value[idx] = previous
    lastMove.value = null
    dismissToast()
  }

  const drag = useScheduleDrag(entries, todayKey, (moved, previous) => {
    const person = staffMap[moved.staffId]
    const staffChanged = previous && previous.staffId !== moved.staffId
    const durationHrs = Math.round(((moved.end - moved.start) / 60) * 10) / 10
    const deltas = {}
    if (staffChanged && moved.status !== 'blocked') {
      deltas[previous.staffId] = -durationHrs
      deltas[moved.staffId] = durationHrs
    }
    lastMove.value = { entryId: moved.id, previous, deltas }
    const label = localizeCalendarText(moved.name || moved.service)
    showToast(
      staffChanged ? t('toastMovedToStaff', { name: person?.name }) : t('toastTimeUpdated'),
      t('toastMoveSubtitle', { label, range: formatRange(moved.start, moved.end) }),
      { canUndo: true },
    )
  })

  return {
    state: { selectedDate, viewMode, roleMode, currentCustomerName, todayKey, currentMinute, now, staffMap, toastMessage, lastMove, balancePreview, previewStage },
    views: { dateLabel, weekDays, visibleStaff, staffSchedule, weekSummary, previewOverlay, monthCells, overviewWeeks, isSpecialHoliday, weekCellData },
    drag,
    actions: {
      selectDate,
      movePeriod,
      jumpToToday,
      openDayFromOverview,
      buildNewDraft,
      buildSlotDraft,
      saveEntry,
      approveEntry,
      rejectEntry,
      deleteEntry,
      dismissToast,
      undoLastMove,
      startAutoBalance,
      cancelAutoBalance,
      applyAutoBalance,
    },
  }
}
