import { computed, onMounted, onUnmounted, ref } from 'vue'
import {
  addDays,
  dateKey,
  dayTitleFormat,
  getSpecialHolidayKeys,
  isWeekend,
  monthTitleFormat,
  parseDateKey,
  startOfWeek,
} from '../shared/dateUtils'
import { staff } from '../shared/scheduleData'
import {
  buildInitialEntries,
  defaultSlotDuration,
  lastMinute,
  lunchEnd,
  lunchStart,
} from './calendarSeedData'
import {
  availableWindowsFor,
  buildWeekCellData,
  effectiveStatus,
  hasScheduleConflict,
} from './scheduleLayout'
import { useScheduleDrag } from './useScheduleDrag'

export function useCalendarSchedule() {
  // === สถานะหลักของปฏิทิน ===
  const now = ref(new Date())
  const initialToday = new Date(now.value.getFullYear(), now.value.getMonth(), now.value.getDate())
  const selectedDate = ref(new Date(initialToday))
  const viewMode = ref('day')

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
    return minute >= 8 * 60 && minute < lastMinute ? minute : null
  })

  // === ข้อมูลคำนวณตามมุมมอง (วัน / สัปดาห์ / เดือน) ===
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

  const dayEntries = computed(() => entries.value.filter(entry => entry.date === selectedDateKey.value))

  const staffSchedule = computed(() =>
    staff.map(person => {
      const items = dayEntries.value
        .filter(entry => entry.staffId === person.id)
        .sort((first, second) => first.start - second.start)
      const queueCount = items.filter(entry => entry.status !== 'blocked').length
      const openWindowsCount = availableWindowsFor(entries.value, person.id, selectedDateKey.value).length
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

  const dateLabel = computed(() => {
    if (viewMode.value === 'day') return dayTitleFormat.format(selectedDate.value)
    if (viewMode.value === 'week') {
      const start = weekDays.value[0].date
      const end = weekDays.value[weekDays.value.length - 1].date
      return `${start.getDate()} – ${end.getDate()} ${monthTitleFormat.format(end)}`
    }
    return monthTitleFormat.format(selectedDate.value)
  })

  function weekCellData(dayKey, staffId) {
    return buildWeekCellData(entries.value, dayKey, staffId, todayKey.value, now.value)
  }

  // === การนำทางและเปลี่ยนช่วงเวลา ===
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

  // === สร้าง แก้ไข และลบรายการจอง ===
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
    const windows = availableWindowsFor(entries.value, staffId, selectedDateKey.value)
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
    if (hasScheduleConflict(entries.value, entry)) {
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
    state: { selectedDate, viewMode, todayKey, currentMinute, now, staffMap },
    views: { dateLabel, weekDays, staffSchedule, monthCells, isSpecialHoliday, weekCellData },
    drag: useScheduleDrag(entries),
    actions: { movePeriod, jumpToToday, openDayFromOverview, buildNewDraft, buildSlotDraft, saveEntry, deleteEntry },
  }
}
