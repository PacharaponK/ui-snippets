import { computed, getCurrentInstance, onMounted, onUnmounted, ref, watch } from 'vue'
import { createTranslator, customizeLocale } from '../shared/customizeLocale.js'
import {
  addDays,
  dateKey,
  dayTitleFormat,
  formatRange,
  getLongMonths,
  getThaiNow,
  isWeekend,
  monthDayFormat,
  monthTitleFormat,
  parseDateKey,
  startOfWeek,
  thaiWallTimeToServerUtcNoOffset,
} from '../shared/dateUtils.js'
import { sameId, toClock, withStaffDefaults } from '../shared/scheduleHelpers.js'
import { useActionRunner, useHydrate } from '../shared/usePageData.js'
import { defaultSlotDuration, firstMinute, hoursPerDay, lastMinute, slotMinutes } from './scheduleConstants.js'
import {
  availableWindowsFor,
  buildWeekCellData,
  effectiveStatus,
  filterStatusFor,
  hasScheduleConflict,
  localizeCalendarText,
  normalizeEntry,
  normalizeLunch,
  overlapsLunch,
  planAutoBalance,
  shiftBoundsFor,
  sumBookingHours,
} from './scheduleLayout.js'
import { useScheduleDrag } from './useScheduleDrag.js'

const t = createTranslator('useCalendarSchedule')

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

const ACTION_NAMES = ['createEntry', 'updateEntry', 'approveEntry', 'rejectEntry', 'deleteEntry', 'saveMoves']

const firstNameOf = person => person?.name.split(' ')[0]

/**
 * State และการบันทึกของตารางนัดหมาย
 * @param {object} props  props ของ AppointmentCalendar.vue
 * @param {{ emit: Function, notify: (severity: 'success' | 'error', title: string, detail?: string) => void }} options
 */
export function useCalendarSchedule(props, { emit, notify }) {
  // === สถานะหลักของปฏิทินและบทบาทผู้ใช้ (อ้างอิงเวลาไทย Asia/Bangkok +07:00 เสมอ) ===
  const now = ref(getThaiNow().date)
  const startDate = props.date instanceof Date ? props.date : now.value
  const selectedDate = ref(new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate()))
  const viewMode = ref(props.initialView)
  const roleMode = ref(props.initialRole)

  // === ข้อมูลจาก API (คัดลอกเข้า state แล้วอัปเดตเมื่อบันทึกสำเร็จ) ===
  const people = computed(() => (props.staffList ?? []).map(withStaffDefaults))
  const staffMap = computed(() => Object.fromEntries(people.value.map(person => [person.id, person])))
  const currentUser = computed(() => props.currentUser ?? {})
  const lunch = computed(() => normalizeLunch(props.lunchBreak))
  const lunchRange = computed(() => formatRange(lunch.value.start, lunch.value.end))
  const entries = ref([])

  const toEntry = entry => normalizeEntry(entry, { staffMap: staffMap.value, currentUser: currentUser.value })

  function hydrate() {
    entries.value = (props.entries ?? []).map(toEntry)
    balancePreview.value = null
    // คิวที่ลากค้างไว้ยังอยู่ ถ้ารายการนั้นยังมีในข้อมูลชุดใหม่
    const ids = new Set(entries.value.map(entry => String(entry.id)))
    for (const id of Object.keys(dragDraft.value?.movesById ?? {})) {
      if (!ids.has(id)) pruneDragDraftEntry(id)
    }
  }

  /** อัปเดตรายการหลังบันทึกสำเร็จ และแจ้งหน้าแม่ (ใช้กับ v-model:entries) */
  function commit(next) {
    entries.value = next
    emit('update:entries', next)
  }

  const { pending, runAction } = useActionRunner(() => props.actions, ACTION_NAMES, detail => {
    notify('error', t('actionFailedNotice'))
    emit('action-error', detail)
  })

  const todayKey = computed(() => dateKey(now.value))
  const selectedDateKey = computed(() => dateKey(selectedDate.value))

  // === สถานะ Auto-Balance / Drag Draft ===
  const balancePreview = ref(null)
  const previewStage = ref('after')
  const dragDraft = ref(null) // { movesById: { [entryId]: { staffId, start, end } }, history: Array<movesById> }

  const pendingDragCount = computed(() => Object.keys(dragDraft.value?.movesById ?? {}).length)
  const hasPendingDrag = computed(() => pendingDragCount.value > 0)

  hydrate()
  useHydrate(props, ['entries', 'staffList', 'currentUser'], hydrate)

  watch(roleMode, nextRole => {
    if (nextRole === 'customer') {
      balancePreview.value = null
      dragDraft.value = null
      if (viewMode.value === 'overview') viewMode.value = 'day'
    }
  })

  watch(viewMode, nextMode => {
    if (nextMode !== 'day') {
      balancePreview.value = null
      dragDraft.value = null
    }
  })

  let clock
  if (getCurrentInstance()) {
    onMounted(() => {
      clock = setInterval(() => {
        now.value = getThaiNow().date
      }, 60_000)
    })
    onUnmounted(() => {
      clearInterval(clock)
    })
  }

  const currentMinute = computed(() => {
    if (selectedDateKey.value !== todayKey.value) return null
    const minute = now.value.getHours() * 60 + now.value.getMinutes()
    return minute >= firstMinute && minute < lastMinute ? minute : null
  })

  // === ข้อมูลคำนวณตามมุมมอง (วัน / สัปดาห์ / เดือน / ภาพรวม) ===
  const holidayMap = computed(() => new Map((props.holidays ?? []).map(item => (
    typeof item === 'string' ? [item, ''] : [item.dateKey, item.name ?? '']
  ))))

  function isSpecialHoliday(key) {
    return holidayMap.value.has(key)
  }

  /** ชื่อวันหยุด (ไม่มีชื่อ = "วันหยุดพิเศษ") */
  function holidayLabel(key) {
    return localizeCalendarText(holidayMap.value.get(key)) || t('specialHoliday')
  }

  const weekDays = computed(() => {
    const start = startOfWeek(selectedDate.value)
    return Array.from({ length: 5 }, (_, offset) => {
      const date = addDays(start, offset)
      return { date, key: dateKey(date) }
    })
  })

  const visibleStaff = computed(() => {
    const allowedIds = props.filters?.selectedStaffIds
    if (!Array.isArray(allowedIds)) return people.value
    const idSet = new Set(allowedIds)
    return people.value.filter(person => idSet.has(person.id))
  })

  const workingEntries = computed(() => {
    const moves = dragDraft.value?.movesById
    if (!moves || !Object.keys(moves).length) return entries.value
    return entries.value.map(entry => (moves[entry.id] ? { ...entry, ...moves[entry.id] } : entry))
  })

  function applyEntryFilters(list) {
    const current = props.filters
    if (!current) return list

    const staffSet = Array.isArray(current.selectedStaffIds) ? new Set(current.selectedStaffIds) : null
    const statusSet = Array.isArray(current.selectedStatuses) ? new Set(current.selectedStatuses) : null
    const query = (current.searchQuery || '').trim().toLowerCase()

    return list.filter(entry => {
      if (staffSet && !staffSet.has(entry.staffId)) return false
      if (statusSet && !statusSet.has(filterStatusFor(entry, todayKey.value, now.value))) return false
      if (query) {
        const staffName = (staffMap.value[entry.staffId]?.name || '').toLowerCase()
        const hideDetails = roleMode.value === 'customer' && entry.status !== 'blocked' && !entry.isMine
        const entryName = hideDetails ? '' : `${entry.name || ''} ${localizeCalendarText(entry.name)}`.toLowerCase()
        const serviceName = hideDetails ? '' : `${entry.service || ''} ${localizeCalendarText(entry.service)}`.toLowerCase()
        if (!staffName.includes(query) && !entryName.includes(query) && !serviceName.includes(query)) {
          return false
        }
      }
      return true
    })
  }

  const filteredEntries = computed(() => applyEntryFilters(entries.value))

  const activeEntries = computed(() => {
    if (balancePreview.value && previewStage.value === 'after') {
      return balancePreview.value.previewEntries
    }
    if (hasPendingDrag.value) {
      return applyEntryFilters(workingEntries.value)
    }
    return filteredEntries.value
  })

  const dayEntries = computed(() => activeEntries.value.filter(entry => entry.dateKey === selectedDateKey.value))

  const staffSchedule = computed(() =>
    visibleStaff.value.map(person => {
      const items = dayEntries.value
        .filter(entry => entry.staffId === person.id)
        .sort((first, second) => first.start - second.start)
      const isToday = selectedDateKey.value === todayKey.value
      const bounds = shiftBoundsFor(person, selectedDateKey.value, todayKey.value)
      const { onLeave } = bounds
      const queueCount = onLeave ? 0 : items.filter(entry => entry.status !== 'blocked').length
      const openWindowsCount = onLeave
        ? 0
        : availableWindowsFor(activeEntries.value, person, selectedDateKey.value, todayKey.value, lunch.value).length
      const totalHours = onLeave ? 0 : sumBookingHours(items)
      const hasOt = !onLeave && items.some(entry => entry.isOt)

      return {
        ...person,
        entries: onLeave ? [] : items,
        bounds,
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
    const basePerStaff = workingDays.length * hoursPerDay
    const byStaff = Object.fromEntries(
      visibleStaff.value.map(person => {
        const items = filteredEntries.value.filter(entry =>
          entry.staffId === person.id && workingDays.some(day => day.key === entry.dateKey),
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
    if (balancePreview.value && previewStage.value === 'after') {
      const { moves, beforeHours, afterHours } = balancePreview.value
      const movedFrom = {}
      const ghosts = moves.map((move, idx) => {
        const fromFirst = firstNameOf(staffMap.value[move.fromStaffId]) ?? move.fromStaffId
        movedFrom[move.entryId] = fromFirst
        return {
          entryId: move.entryId,
          index: idx + 1,
          staffId: move.fromStaffId,
          start: move.start,
          end: move.end,
          label: `${fromFirst} · ${formatRange(move.start, move.end)}`,
        }
      })
      const arrowMoves = moves.map((move, idx) => ({
        entryId: move.entryId,
        index: idx + 1,
        fromStaffId: move.fromStaffId,
        toStaffId: move.toStaffId,
        start: move.start,
        end: move.end,
      }))
      const deltas = {}
      for (const person of people.value) {
        const diff = Math.round(((afterHours[person.id] ?? 0) - (beforeHours[person.id] ?? 0)) * 10) / 10
        if (diff !== 0) deltas[person.id] = diff
      }
      return {
        active: moves.length > 0,
        mode: moves.length > 0 ? 'balance' : null,
        ghosts,
        moves: arrowMoves,
        movedFrom,
        movedIds: {},
        deltas,
      }
    }

    if (hasPendingDrag.value) {
      const moves = dragDraft.value.movesById
      const dayKey = selectedDateKey.value
      const dayBase = entries.value.filter(entry => entry.dateKey === dayKey)
      const dayDraft = workingEntries.value.filter(entry => entry.dateKey === dayKey)
      const movedIds = {}
      const movedFrom = {}
      const ghosts = []

      for (const [idStr, patch] of Object.entries(moves)) {
        const orig = dayBase.find(entry => sameId(entry.id, idStr))
        if (!orig) continue
        movedIds[orig.id] = true
        const fromFirst = firstNameOf(staffMap.value[orig.staffId]) ?? orig.staffId
        if (orig.staffId !== patch.staffId) {
          movedFrom[orig.id] = fromFirst
        }
        const slotOccupied = dayDraft.some(
          item => item.staffId === orig.staffId && item.start < orig.end && item.end > orig.start,
        )
        if (!slotOccupied) {
          ghosts.push({
            entryId: orig.id,
            staffId: orig.staffId,
            start: orig.start,
            end: orig.end,
            label: `${fromFirst} · ${formatRange(orig.start, orig.end)}`,
          })
        }
      }

      const deltas = {}
      for (const person of people.value) {
        const beforeHrs = sumBookingHours(dayBase.filter(entry => entry.staffId === person.id))
        const afterHrs = sumBookingHours(dayDraft.filter(entry => entry.staffId === person.id))
        const diff = Math.round((afterHrs - beforeHrs) * 10) / 10
        if (diff !== 0) deltas[person.id] = diff
      }

      return { active: false, mode: 'drag', ghosts, moves: [], movedFrom, movedIds, deltas }
    }

    return {
      active: false,
      mode: null,
      ghosts: [],
      moves: [],
      movedFrom: {},
      movedIds: {},
      deltas: {},
    }
  })

  const monthCells = computed(() => {
    const year = selectedDate.value.getFullYear()
    const month = selectedDate.value.getMonth()
    const firstOfMonth = new Date(year, month, 1)
    const gridStart = startOfWeek(firstOfMonth)
    return Array.from({ length: 42 }, (_, index) => {
      const date = addDays(gridStart, index)
      const key = dateKey(date)
      const items = filteredEntries.value.filter(entry => entry.dateKey === key)
      const bookings = items.filter(entry => entry.status !== 'blocked')
      const confirmed = bookings.filter(entry => effectiveStatus(entry, todayKey.value, now.value) === 'confirmed').length
      const pending = bookings.filter(entry => effectiveStatus(entry, todayKey.value, now.value) === 'pending').length
      const completed = bookings.filter(entry => effectiveStatus(entry, todayKey.value, now.value) === 'completed').length
      const blocked = items.filter(entry => entry.status === 'blocked').length
      // ช่วงว่างที่ยาวพอสำหรับการจอง 1 ครั้ง รวมทุกคนที่แสดงอยู่
      const openWindows = !isWeekend(date) && !isSpecialHoliday(key) && key >= todayKey.value
        ? visibleStaff.value.reduce((count, person) => count
          + availableWindowsFor(items, person, key, todayKey.value, lunch.value)
            .filter(window => window.end - window.start >= defaultSlotDuration).length, 0)
        : 0

      return {
        date,
        key,
        inMonth: date.getMonth() === month,
        isWeekend: isWeekend(date),
        isHoliday: isSpecialHoliday(key),
        holidayLabel: isSpecialHoliday(key) ? holidayLabel(key) : '',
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
          .filter(entry => entry.dateKey === key)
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
          holidayLabel: isHoliday ? holidayLabel(key) : '',
          queueCount: bookings.length,
          confirmedCount,
          completedCount,
          pendingCount,
          staffEntries: visibleStaff.value.map(person => ({
            id: person.id,
            initials: person.initials,
            shortName: firstNameOf(person),
            color: person.color,
            textColor: person.textColor,
            onLeave: shiftBoundsFor(person, key, todayKey.value).onLeave,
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

  const weekCells = computed(() => {
    const context = { todayKey: todayKey.value, nowDate: now.value, lunch: lunch.value }
    return Object.fromEntries(weekDays.value.flatMap(day => visibleStaff.value.map(person => [
      `${day.key}|${person.id}`,
      buildWeekCellData(filteredEntries.value, day.key, person, context),
    ])))
  })

  function weekCellData(dayKey, staffId) {
    return weekCells.value[`${dayKey}|${staffId}`]
  }

  // === การนำทางและเปลี่ยนช่วงเวลา ===
  function selectDate(date) {
    if (date instanceof Date) {
      balancePreview.value = null
      dragDraft.value = null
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
    now.value = getThaiNow().date
    selectDate(new Date(now.value.getFullYear(), now.value.getMonth(), now.value.getDate()))
  }

  function openDayFromOverview(date) {
    selectDate(date)
    viewMode.value = 'day'
  }

  // === ฟอร์มจองใหม่ ===
  function buildNewDraft(status, staffId = visibleStaff.value[0]?.id ?? people.value[0]?.id, start = 660, end = 720) {
    const isCustomer = roleMode.value === 'customer'
    const user = isCustomer ? currentUser.value : {}
    const { start: lunchStart, end: lunchEnd } = lunch.value
    const bounds = shiftBoundsFor(staffMap.value[staffId], selectedDateKey.value, todayKey.value)
    const safeStart = Math.max(bounds.start, start >= lunchStart && start < lunchEnd ? lunchEnd : start)
    const safeEnd = Math.min(safeStart < lunchStart ? lunchStart : bounds.end, Math.max(safeStart + slotMinutes, end))
    return {
      dateKey: selectedDateKey.value,
      staffId,
      start: safeStart,
      end: safeEnd,
      name: user.name ?? '',
      service: '',
      status: isCustomer ? 'pending' : status,
      department: user.department ?? '',
      location: '',
      phone: user.phone ?? '',
      note: '',
      isPrivate: false,
      isOt: false,
    }
  }

  function buildSlotDraft(staffId, slotStart) {
    const person = staffMap.value[staffId]
    const windows = availableWindowsFor(entries.value, person, selectedDateKey.value, todayKey.value, lunch.value)
    const containing = windows.find(window => slotStart >= window.start && slotStart < window.end)
    const maxEnd = containing ? containing.end : lastMinute
    return buildNewDraft('confirmed', staffId, slotStart, Math.min(maxEnd, slotStart + defaultSlotDuration))
  }

  // === สร้าง แก้ไข อนุมัติ และลบรายการจอง ===
  let localSeq = 0
  function localId() {
    localSeq += 1
    return `local-${localSeq}`
  }

  /** เวลาในรูปแบบที่ API ใช้ได้ทันที (เวลาไทย 'HH:mm' และ UTC) */
  function timePayload(entry) {
    const startTime = toClock(entry.start)
    const endTime = toClock(entry.end)
    return {
      dateKey: entry.dateKey,
      startTime,
      endTime,
      startAtUtc: thaiWallTimeToServerUtcNoOffset(entry.dateKey, startTime),
      endAtUtc: thaiWallTimeToServerUtcNoOffset(entry.dateKey, endTime),
    }
  }

  function entryPayload(entry) {
    const topic = (props.topics ?? []).find(item => item?.service === entry.service)
    const department = (props.departments ?? []).find(item => item?.name === entry.department)
    return {
      id: entry.id ?? null,
      staffId: entry.staffId,
      ...timePayload(entry),
      status: entry.status,
      name: entry.name,
      service: entry.service,
      topicId: topic?.id ?? null,
      department: entry.department,
      departmentId: department?.id ?? null,
      location: entry.location,
      phone: entry.phone,
      note: entry.note,
      isPrivate: entry.isPrivate,
      isOt: entry.isOt,
    }
  }

  const describe = entry => `${localizeCalendarText(entry.status === 'blocked' ? entry.name : entry.service)} · ${staffMap.value[entry.staffId]?.name ?? ''} (${formatRange(entry.start, entry.end)})`
  const describeRemoved = entry => [localizeCalendarText(entry.service || entry.name), entry.code && `(${entry.code})`].filter(Boolean).join(' ')

  function validateEntry(entry) {
    const isBlock = entry.status === 'blocked'
    if (!entry.name || (!isBlock && !entry.service)) return isBlock ? t('errReasonRequired') : t('errTopicNameRequired')
    const person = staffMap.value[entry.staffId]
    if (!person) return t('errStaffRequired')
    if (entry.end <= entry.start) return t('errEndAfterStart')
    const bounds = shiftBoundsFor(person, entry.dateKey, todayKey.value)
    if (bounds.onLeave) return t('errOnLeave')
    if (entry.start < bounds.start || entry.end > bounds.end) {
      return t('errOutOfShift', { range: formatRange(bounds.start, bounds.end) })
    }
    if (overlapsLunch(entry.start, entry.end, lunch.value)) return t('errLunchOverlap', { range: lunchRange.value })
    return hasScheduleConflict(entries.value, entry) ? t('errConflict') : ''
  }

  /** คืน { ok, error } — error ว่างเมื่อ action ล้มเหลว (แจ้งผ่าน Toast แล้ว) */
  async function saveEntry(entry) {
    const error = validateEntry(entry)
    if (error) return { ok: false, error }

    const isNew = entry.id == null
    const payload = entryPayload(entry)
    const { ok, result } = await runAction(isNew ? 'createEntry' : 'updateEntry', payload)
    if (!ok) return { ok: false, error: '' }

    const isMine = isNew ? roleMode.value === 'customer' || undefined : entry.isMine
    const saved = toEntry({ ...entry, isMine, ...result, id: result?.id ?? entry.id ?? localId() })
    if (isNew) {
      commit([...entries.value, saved])
    } else {
      pruneDragDraftEntry(entry.id)
      commit(entries.value.map(item => (item.id === entry.id ? saved : item)))
    }
    const createdKey = saved.status === 'blocked' ? 'toastBlockCreated' : 'toastBookingCreated'
    notify('success', t(isNew ? createdKey : 'toastEditSaved'), describe(saved))
    emit(isNew ? 'entry-created' : 'entry-updated', { ...payload, id: saved.id, code: saved.code })
    return { ok: true, error: '' }
  }

  async function approveEntry(id) {
    const target = entries.value.find(entry => entry.id === id)
    if (!target) return false
    const { ok } = await runAction('approveEntry', { id })
    if (!ok) return false
    commit(entries.value.map(entry => (entry.id === id ? { ...entry, status: 'confirmed' } : entry)))
    notify('success', t('toastApproved'), describe(target))
    emit('entry-approved', { id })
    return true
  }

  async function removeEntry(id, action, eventName, toastKeyFor) {
    const target = entries.value.find(entry => entry.id === id)
    if (!target) return false
    const { ok } = await runAction(action, { id })
    if (!ok) return false
    pruneDragDraftEntry(id)
    commit(entries.value.filter(entry => entry.id !== id))
    notify('success', t(toastKeyFor(target)), describeRemoved(target))
    emit(eventName, { id })
    return true
  }

  const rejectEntry = id => removeEntry(id, 'rejectEntry', 'entry-rejected', () => 'toastRejected')
  const deleteEntry = id => removeEntry(id, 'deleteEntry', 'entry-deleted', target => (
    target.status === 'blocked' ? 'toastBlockDeleted' : 'toastBookingDeleted'
  ))

  function pruneDragDraftEntry(id) {
    if (!dragDraft.value?.movesById?.[id]) return
    const nextMoves = { ...dragDraft.value.movesById }
    delete nextMoves[id]
    dragDraft.value = Object.keys(nextMoves).length
      ? { movesById: nextMoves, history: dragDraft.value.history }
      : null
  }

  // === ย้ายคิว (ลากวาง / ปรับสมดุลอัตโนมัติ) บันทึกพร้อมกันครั้งเดียว ===
  async function saveMoves(nextEntries, source) {
    const before = new Map(entries.value.map(entry => [entry.id, entry]))
    const moves = nextEntries.flatMap(entry => {
      const from = before.get(entry.id)
      const isMoved = from && (from.staffId !== entry.staffId || from.start !== entry.start || from.end !== entry.end)
      return isMoved ? [{ id: entry.id, fromStaffId: from.staffId, staffId: entry.staffId, ...timePayload(entry) }] : []
    })
    if (!moves.length) return { ok: true, count: 0 }
    const { ok } = await runAction('saveMoves', { moves, source })
    if (!ok) return { ok: false, count: 0 }
    commit(nextEntries.map(entry => ({ ...entry })))
    emit('moves-saved', { moves, source })
    return { ok: true, count: moves.length }
  }

  function startAutoBalance() {
    dragDraft.value = null
    balancePreview.value = planAutoBalance(entries.value, {
      staffList: people.value,
      dayKey: selectedDateKey.value,
      todayKey: todayKey.value,
      nowDate: now.value,
      lunch: lunch.value,
      includePast: props.balancePastEntries,
    })
    previewStage.value = 'after'
  }

  function cancelAutoBalance() {
    balancePreview.value = null
    previewStage.value = 'after'
  }

  async function applyAutoBalance() {
    if (!balancePreview.value) return
    const { ok, count } = await saveMoves(balancePreview.value.previewEntries, 'balance')
    if (!ok) return
    cancelAutoBalance()
    notify('success', t('toastBalanceSaved'), count ? t('toastBalanceMoved', { count }) : t('toastBalanceNone'))
  }

  function stageDragMove(moved) {
    const orig = entries.value.find(entry => entry.id === moved.id)
    if (!orig) return

    const prevMoves = dragDraft.value?.movesById ?? {}
    const prevHistory = dragDraft.value?.history ?? []
    const nextMoves = { ...prevMoves }

    if (moved.staffId === orig.staffId && moved.start === orig.start && moved.end === orig.end) {
      delete nextMoves[moved.id]
    } else {
      nextMoves[moved.id] = { staffId: moved.staffId, start: moved.start, end: moved.end }
    }

    dragDraft.value = Object.keys(nextMoves).length
      ? { movesById: nextMoves, history: [...prevHistory, { ...prevMoves }] }
      : null
  }

  function undoDragStep() {
    if (!dragDraft.value) return
    const nextHistory = [...dragDraft.value.history]
    const prevMoves = nextHistory.pop() ?? {}
    dragDraft.value = Object.keys(prevMoves).length
      ? { movesById: prevMoves, history: nextHistory }
      : null
  }

  function discardDragDraft() {
    dragDraft.value = null
  }

  async function applyDragDraft() {
    if (!hasPendingDrag.value) return
    const { ok, count } = await saveMoves(workingEntries.value, 'drag')
    if (!ok) return
    dragDraft.value = null
    notify('success', t('toastDragSaved'), t('toastDragSavedDetail', { count }))
  }

  const drag = useScheduleDrag(
    workingEntries,
    () => ({ staffMap: staffMap.value, todayKey: todayKey.value, lunch: lunch.value }),
    stageDragMove,
  )

  return {
    state: { selectedDate, viewMode, roleMode, todayKey, currentMinute, now, pending, balancePreview, previewStage, dragDraft, hasPendingDrag, pendingDragCount },
    views: { entries, people, staffMap, lunch, dateLabel, weekDays, visibleStaff, staffSchedule, weekSummary, previewOverlay, monthCells, overviewWeeks, isSpecialHoliday, holidayLabel, weekCellData },
    drag,
    commands: {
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
      undoDragStep,
      discardDragDraft,
      applyDragDraft,
      startAutoBalance,
      cancelAutoBalance,
      applyAutoBalance,
    },
  }
}
