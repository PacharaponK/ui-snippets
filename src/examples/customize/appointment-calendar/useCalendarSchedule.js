import { computed, getCurrentInstance, onMounted, onUnmounted, ref, watch } from 'vue'
import { createTranslator, customizeLocale } from '../shared/customizeLocale.js'
import {
  addDays,
  dateKey,
  dayTitleFormat,
  formatRange,
  getLongMonths,
  getSpecialHolidayKeys,
  getThaiNow,
  isWeekend,
  monthDayFormat,
  monthTitleFormat,
  parseDateKey,
  startOfWeek,
} from '../shared/dateUtils.js'
import { staff } from '../shared/scheduleData.js'
import {
  buildInitialEntries,
  defaultSlotDuration,
  firstMinute,
  lastMinute,
  lunchEnd,
  lunchStart,
} from './calendarSeedData.js'
import {
  availableWindowsFor,
  buildWeekCellData,
  effectiveStatus,
  hasScheduleConflict,
  localizeCalendarText,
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

export function useCalendarSchedule({ initialRole = 'manager', initialView = 'day', filters = null } = {}) {
  // === สถานะหลักของปฏิทินและบทบาทผู้ใช้ (อ้างอิงเวลาไทย Asia/Bangkok +07:00 เสมอ) ===
  const now = ref(getThaiNow().date)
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

  // === การแจ้งเตือน Toast และสถานะ Undo / Auto-Balance / Drag Draft ===
  const toastMessage = ref(null)
  const lastMove = ref(null) // { entryId, previous, deltas }
  const balancePreview = ref(null)
  const previewStage = ref('after')
  const dragDraft = ref(null) // { movesById: { [entryId]: { staffId, start, end } }, history: Array<movesById> }
  let toastTimer = null

  const pendingDragCount = computed(() => Object.keys(dragDraft.value?.movesById ?? {}).length)
  const hasPendingDrag = computed(() => pendingDragCount.value > 0)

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
      dismissToast()
    })
  }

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

  const workingEntries = computed(() => {
    const moves = dragDraft.value?.movesById
    if (!moves || !Object.keys(moves).length) return entries.value
    return entries.value.map(entry => (moves[entry.id] ? { ...entry, ...moves[entry.id] } : entry))
  })

  function applyEntryFilters(list) {
    const current = filters?.value
    if (!current) return list

    const staffSet = Array.isArray(current.selectedStaffIds) ? new Set(current.selectedStaffIds) : null
    const statusSet = Array.isArray(current.selectedStatuses) ? new Set(current.selectedStatuses) : null
    const query = (current.searchQuery || '').trim().toLowerCase()

    return list.filter(entry => {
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
    if (balancePreview.value && previewStage.value === 'after') {
      const { moves, beforeHours, afterHours } = balancePreview.value
      const movedFrom = {}
      const ghosts = moves.map((move, idx) => {
        const fromFirst = staffMap[move.fromStaffId]?.name.split(' ')[0] ?? move.fromStaffId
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
      for (const person of staff) {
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
      const dayBase = entries.value.filter(entry => entry.date === dayKey)
      const dayDraft = workingEntries.value.filter(entry => entry.date === dayKey)
      const movedIds = {}
      const movedFrom = {}
      const ghosts = []

      for (const [idStr, patch] of Object.entries(moves)) {
        const orig = dayBase.find(entry => entry.id === Number(idStr))
        if (!orig) continue
        movedIds[orig.id] = true
        const fromFirst = staffMap[orig.staffId]?.name.split(' ')[0] ?? orig.staffId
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
      for (const person of staff) {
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
      deltas: lastMove.value?.deltas ?? {},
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
      dragDraft.value = null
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
    now.value = getThaiNow().date
    selectDate(new Date(now.value.getFullYear(), now.value.getMonth(), now.value.getDate()))
  }

  function openDayFromOverview(date) {
    selectDate(date)
    viewMode.value = 'day'
  }

  // === สร้าง แก้ไข อนุมัติ และลบรายการจอง ===
  function buildNewDraft(status, staffId = staff[0].id, start = 660, end = 720) {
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
      pruneDragDraftEntry(entry.id)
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

  function pruneDragDraftEntry(id) {
    if (!dragDraft.value?.movesById?.[id]) return
    const nextMoves = { ...dragDraft.value.movesById }
    delete nextMoves[id]
    dragDraft.value = Object.keys(nextMoves).length
      ? { movesById: nextMoves, history: dragDraft.value.history }
      : null
  }

  function rejectEntry(id) {
    const target = entries.value.find(entry => entry.id === id)
    entries.value = entries.value.filter(entry => entry.id !== id)
    pruneDragDraftEntry(id)
    if (target) {
      showToast(t('toastRejected'), `${localizeCalendarText(target.service || target.name)} (${target.code})`)
    }
  }

  function deleteEntry(id) {
    const target = entries.value.find(entry => entry.id === id)
    entries.value = entries.value.filter(entry => entry.id !== id)
    pruneDragDraftEntry(id)
    if (target) {
      showToast(
        target.status === 'blocked' ? t('toastBlockDeleted') : t('toastBookingDeleted'),
        `${localizeCalendarText(target.service || target.name)} (${target.code})`,
      )
    }
  }

  function startAutoBalance() {
    lastMove.value = null
    dragDraft.value = null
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

    lastMove.value = null
    dismissToast()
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

  function applyDragDraft() {
    if (!hasPendingDrag.value) return
    const moves = dragDraft.value.movesById
    const count = Object.keys(moves).length
    entries.value = entries.value.map(entry => (moves[entry.id] ? { ...entry, ...moves[entry.id] } : entry))
    dragDraft.value = null
    lastMove.value = null
    showToast(t('toastDragSaved'), t('toastDragSavedDetail', { count }))
  }

  function undoLastMove() {
    if (!lastMove.value) return
    const { previous } = lastMove.value
    const idx = entries.value.findIndex(item => item.id === previous.id)
    if (idx !== -1) entries.value[idx] = previous
    lastMove.value = null
    dismissToast()
  }

  const drag = useScheduleDrag(workingEntries, todayKey, stageDragMove)

  return {
    state: { selectedDate, viewMode, roleMode, currentCustomerName, todayKey, currentMinute, now, staffMap, toastMessage, lastMove, balancePreview, previewStage, dragDraft, hasPendingDrag, pendingDragCount },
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
      undoDragStep,
      discardDragDraft,
      applyDragDraft,
      startAutoBalance,
      cancelAutoBalance,
      applyAutoBalance,
    },
  }
}
