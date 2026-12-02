import { computed, onMounted, onUnmounted, ref } from 'vue'
import {
  addDays,
  dateKey,
  dayTitleFormat,
  formatDurationCompact,
  formatRange,
  getSpecialHolidayKeys,
  isWeekend,
  monthTitleFormat,
  parseDateKey,
  startOfWeek,
} from '../shared/dateUtils'
import { staff, statuses } from '../shared/scheduleData'
import {
  buildInitialEntries,
  defaultSlotDuration,
  firstMinute,
  lastMinute,
  lunchEnd,
  lunchStart,
  slotMinutes,
  times,
} from './calendarSeedData'

export function useCalendarSchedule() {
  const now = ref(new Date())
  const initialToday = new Date(now.value.getFullYear(), now.value.getMonth(), now.value.getDate())
  const selectedDate = ref(new Date(initialToday))
  const viewMode = ref('day')

  const specialHolidayKeys = computed(() =>
    getSpecialHolidayKeys(selectedDate.value.getFullYear(), selectedDate.value.getMonth(), initialToday, {
      preferCurrentWeekThursday: true,
    }),
  )

  function isSpecialHoliday(key) {
    return specialHolidayKeys.value.has(key)
  }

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

  const weekDays = computed(() => {
    const start = startOfWeek(selectedDate.value)
    return Array.from({ length: 5 }, (_, offset) => {
      const date = addDays(start, offset)
      return { date, key: dateKey(date) }
    })
  })

  function effectiveStatus(entry) {
    if (entry.status === 'blocked' || entry.status === 'completed') return entry.status
    if (entry.date < todayKey.value) return 'completed'
    if (entry.date === todayKey.value) {
      const minute = now.value.getHours() * 60 + now.value.getMinutes()
      if (minute >= entry.end) return 'completed'
    }
    return entry.status
  }

  function availableWindowsFor(staffId, dayKey = selectedDateKey.value) {
    const busy = entries.value
      .filter(entry => entry.date === dayKey && entry.staffId === staffId)
      .map(entry => ({ start: entry.start, end: entry.end }))
    busy.push({ start: lunchStart, end: lunchEnd })
    busy.sort((first, second) => first.start - second.start)

    const windows = []
    let cursor = firstMinute
    for (const item of busy) {
      if (item.start > cursor) windows.push({ start: cursor, end: item.start })
      if (item.end > cursor) cursor = item.end
    }
    if (cursor < lastMinute) windows.push({ start: cursor, end: lastMinute })
    return windows
  }

  function openSlotsFor(person) {
    const taken = new Set()
    for (let minute = lunchStart; minute < lunchEnd; minute += slotMinutes) {
      taken.add(minute)
    }
    for (const item of person.entries) {
      for (let minute = item.start; minute < item.end; minute += slotMinutes) {
        taken.add(minute)
      }
    }
    return times.slice(0, -1).filter(minute => !taken.has(minute))
  }

  const dayEntries = computed(() => entries.value.filter(entry => entry.date === selectedDateKey.value))

  const staffSchedule = computed(() =>
    staff.map(person => {
      const items = dayEntries.value
        .filter(entry => entry.staffId === person.id)
        .sort((first, second) => first.start - second.start)
      const queueCount = items.filter(entry => entry.status !== 'blocked').length
      const openWindowsCount = availableWindowsFor(person.id, selectedDateKey.value).length
      return {
        ...person,
        entries: items,
        queueCount,
        openWindowsCount,
      }
    }),
  )

  const monthCells = computed(() => {
    const year = selectedDate.value.getFullYear()
    const month = selectedDate.value.getMonth()
    const firstOfMonth = new Date(year, month, 1)
    const gridStart = startOfWeek(firstOfMonth)
    return Array.from({ length: 42 }, (_, index) => {
      const date = addDays(gridStart, index)
      const key = dateKey(date)
      const items = entries.value.filter(entry => entry.date === key)
      const bookings = items.filter(entry => entry.status !== 'blocked')
      const confirmed = bookings.filter(entry => effectiveStatus(entry) === 'confirmed').length
      const pending = bookings.filter(entry => effectiveStatus(entry) === 'pending').length
      const completed = bookings.filter(entry => effectiveStatus(entry) === 'completed').length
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

  const dateLabel = computed(() => {
    if (viewMode.value === 'day') return dayTitleFormat.format(selectedDate.value)
    if (viewMode.value === 'week') {
      const start = weekDays.value[0].date
      const end = weekDays.value[weekDays.value.length - 1].date
      return `${start.getDate()} – ${end.getDate()} ${monthTitleFormat.format(end)}`
    }
    return monthTitleFormat.format(selectedDate.value)
  })

  let clock
  onMounted(() => {
    clock = setInterval(() => {
      now.value = new Date()
    }, 60_000)
  })
  onUnmounted(() => clearInterval(clock))

  const currentMinute = computed(() => {
    if (selectedDateKey.value !== todayKey.value) return null
    const minute = now.value.getHours() * 60 + now.value.getMinutes()
    return minute >= firstMinute && minute < lastMinute ? minute : null
  })

  function elapsedRatio(entry) {
    if (entry.status === 'blocked' || entry.status === 'completed') return 0
    if (entry.date < todayKey.value) return 1
    if (entry.date > todayKey.value) return 0

    const minute = now.value.getHours() * 60 + now.value.getMinutes()
    if (minute <= entry.start) return 0
    if (minute >= entry.end) return 1
    return (minute - entry.start) / (entry.end - entry.start)
  }

  function isElapsedFull(entry) {
    return entry.status !== 'blocked' && elapsedRatio(entry) >= 1
  }

  function isElapsedPartial(entry) {
    const ratio = elapsedRatio(entry)
    return ratio > 0 && ratio < 1
  }

  function selectDate(date) {
    if (date instanceof Date) {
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

  function rowAt(minutes) {
    return (minutes - firstMinute) / slotMinutes + 1
  }

  function entryLabel(entry) {
    const parts = entry.status === 'blocked'
      ? [entry.name, formatRange(entry.start, entry.end), statuses[entry.status]]
      : [entry.service, entry.name, formatRange(entry.start, entry.end), statuses[effectiveStatus(entry)]]
    if (entry.department || entry.location) {
      parts.push([entry.department, entry.location].filter(Boolean).join(' · '))
    }
    return parts.filter(Boolean).join(', ')
  }

  // Drag & Drop rescheduling in Day view
  const draggingEntryId = ref(null)
  const dragHoverTarget = ref(null)

  function onDragStart(event, entry) {
    draggingEntryId.value = entry.id
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', String(entry.id))
  }

  function onDragEnd() {
    draggingEntryId.value = null
    dragHoverTarget.value = null
  }

  function onDropSlot(staffId, slotStart) {
    const id = draggingEntryId.value
    draggingEntryId.value = null
    dragHoverTarget.value = null
    if (!id) return

    const targetIndex = entries.value.findIndex(item => item.id === id)
    if (targetIndex === -1) return
    const item = entries.value[targetIndex]
    const duration = item.end - item.start
    const newEnd = slotStart + duration
    if (newEnd > lastMinute) return
    if (slotStart < lunchEnd && newEnd > lunchStart) return

    const conflict = entries.value.some(
      existing =>
        existing.id !== item.id &&
        existing.date === item.date &&
        existing.staffId === staffId &&
        existing.start < newEnd &&
        existing.end > slotStart,
    )
    if (conflict) return

    entries.value[targetIndex] = { ...item, staffId, start: slotStart, end: newEnd }
  }

  function weekCellData(dayKey, staffId) {
    const dayItems = entries.value
      .filter(entry => entry.date === dayKey && entry.staffId === staffId)
      .sort((first, second) => first.start - second.start)

    const segments = []
    let cursor = firstMinute
    for (const item of dayItems) {
      if (item.start > cursor) {
        segments.push({ kind: 'available', start: cursor, end: item.start })
      }
      segments.push({
        kind: effectiveStatus(item),
        start: Math.max(firstMinute, item.start),
        end: Math.min(lastMinute, item.end),
      })
      cursor = Math.max(cursor, item.end)
    }
    if (cursor < lastMinute) {
      segments.push({ kind: 'available', start: cursor, end: lastMinute })
    }

    const bookings = dayItems.filter(item => item.status !== 'blocked')
    const pendingCount = bookings.filter(item => effectiveStatus(item) === 'pending').length
    const confirmedCount = bookings.filter(item => effectiveStatus(item) === 'confirmed').length
    const completedCount = bookings.filter(item => effectiveStatus(item) === 'completed').length
    const blockedCount = dayItems.filter(item => item.status === 'blocked').length

    let badge = { kind: 'available', text: 'ว่าง' }
    if (pendingCount > 0) badge = { kind: 'pending', text: `รอ ${pendingCount}` }
    else if (confirmedCount > 0) badge = { kind: 'confirmed', text: 'ยืนยันแล้ว' }
    else if (completedCount > 0) badge = { kind: 'completed', text: 'เสร็จสิ้น' }
    else if (blockedCount > 0) badge = { kind: 'blocked', text: `ไม่ว่าง ${blockedCount}` }

    const freeMinutes = availableWindowsFor(staffId, dayKey).reduce((sum, win) => sum + (win.end - win.start), 0)

    return {
      segments,
      queueCount: bookings.length,
      badge,
      freeLabel: dayKey < todayKey.value ? '' : `ว่าง ${formatDurationCompact(freeMinutes)}`,
    }
  }

  function buildNewDraft(status, staffId = staff[0].id, start = 645, end = 705) {
    const safeStart = start >= lunchStart && start < lunchEnd ? lunchEnd : start
    const safeEnd = Math.min(safeStart < lunchStart ? lunchStart : lastMinute, Math.max(safeStart + 30, end))
    return {
      date: selectedDateKey.value,
      staffId,
      start: safeStart,
      end: safeEnd,
      name: '',
      service: status === 'blocked' ? '' : undefined,
      status,
      department: status === 'blocked' ? '' : 'Marketing',
      location: status === 'blocked' ? '' : 'ROOM101',
      langPair: 'EN ↔ TH',
      phone: '',
      note: '',
    }
  }

  function buildSlotDraft(staffId, slotStart) {
    const windows = availableWindowsFor(staffId)
    const containing = windows.find(window => slotStart >= window.start && slotStart < window.end)
    const maxEnd = containing ? containing.end : lastMinute
    return buildNewDraft('confirmed', staffId, slotStart, Math.min(maxEnd, slotStart + defaultSlotDuration))
  }

  function saveEntry(entry) {
    const isBlock = entry.status === 'blocked'
    if (!entry.name || (!isBlock && !entry.service)) {
      return { ok: false, error: isBlock ? 'กรุณาระบุเหตุผล' : 'กรุณาระบุหัวข้อการประชุมและชื่อผู้จอง' }
    }
    if (entry.end <= entry.start) {
      return { ok: false, error: 'เวลาสิ้นสุดต้องมากกว่าเวลาเริ่มต้น' }
    }
    if (entry.start < lunchEnd && entry.end > lunchStart) {
      return { ok: false, error: 'ไม่สามารถจองทับช่วงพักเที่ยง (12:00 – 13:00) ได้' }
    }

    const conflict = entries.value.some(
      existing =>
        existing.id !== entry.id &&
        existing.date === entry.date &&
        existing.staffId === entry.staffId &&
        existing.start < entry.end &&
        existing.end > entry.start,
    )
    if (conflict) {
      return { ok: false, error: 'ล่ามท่านนี้มีตารางงานในช่วงเวลาดังกล่าวแล้ว' }
    }

    if (entry.id) {
      const index = entries.value.findIndex(existing => existing.id === entry.id)
      entries.value[index] = entry
    } else {
      const year = parseDateKey(entry.date).getFullYear()
      entries.value.push({
        ...entry,
        id: nextId,
        code: `#INT-${year}-${String(nextId).padStart(4, '0')}`,
      })
      nextId += 1
    }
    return { ok: true, error: '' }
  }

  function deleteEntry(id) {
    entries.value = entries.value.filter(entry => entry.id !== id)
  }

  return {
    selectedDate,
    viewMode,
    staffMap,
    todayKey,
    weekDays,
    staffSchedule,
    monthCells,
    dateLabel,
    currentMinute,
    isSpecialHoliday,
    effectiveStatus,
    elapsedRatio,
    isElapsedFull,
    isElapsedPartial,
    openSlotsFor,
    weekCellData,
    rowAt,
    entryLabel,
    movePeriod,
    jumpToToday,
    openDayFromOverview,
    dragHoverTarget,
    onDragStart,
    onDragEnd,
    onDropSlot,
    buildNewDraft,
    buildSlotDraft,
    saveEntry,
    deleteEntry,
  }
}
