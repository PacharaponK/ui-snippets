import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import {
  addDays,
  dateKey,
  dayTitleFormat,
  formatRange,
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
  shiftBoundsFor,
} from './scheduleLayout'
import { useScheduleDrag } from './useScheduleDrag'

export function useCalendarSchedule() {
  // === สถานะหลักของปฏิทินและบทบาทผู้ใช้ ===
  const now = ref(new Date())
  const initialToday = new Date(now.value.getFullYear(), now.value.getMonth(), now.value.getDate())
  const selectedDate = ref(new Date(initialToday))
  const viewMode = ref('day')
  const roleMode = ref('manager')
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

  // === การแจ้งเตือน Toast เมื่อบันทึกหรืออนุมัติ ===
  const toastMessage = ref(null)
  let toastTimer = null

  function dismissToast() {
    toastMessage.value = null
    if (toastTimer) {
      clearTimeout(toastTimer)
      toastTimer = null
    }
  }

  function showToast(title, subtitle) {
    dismissToast()
    toastMessage.value = { title, subtitle }
    toastTimer = setTimeout(() => {
      toastMessage.value = null
      toastTimer = null
    }, 4500)
  }

  watch(roleMode, nextRole => {
    if (nextRole === 'customer' && viewMode.value === 'overview') {
      viewMode.value = 'day'
    }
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

  const dayEntries = computed(() => entries.value.filter(entry => entry.date === selectedDateKey.value))

  const staffSchedule = computed(() =>
    staff.map(person => {
      const items = dayEntries.value
        .filter(entry => entry.staffId === person.id)
        .sort((first, second) => first.start - second.start)
      const isToday = selectedDateKey.value === todayKey.value
      const onLeave = isToday && person.status === 'leave'
      const queueCount = onLeave ? 0 : items.filter(entry => entry.status !== 'blocked').length
      const openWindowsCount = onLeave
        ? 0
        : availableWindowsFor(entries.value, person.id, selectedDateKey.value, todayKey.value).length

      return {
        ...person,
        entries: onLeave ? [] : items,
        onLeave,
        isToday,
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

  // === ข้อมูลมุมมองภาพรวมรายวันทั้งเดือน (จ.–ศ. แยกเป็นสัปดาห์) ===
  const monthOnlyFormat = new Intl.DateTimeFormat('th-TH', { month: 'long' })

  const overviewWeeks = computed(() => {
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
        const items = entries.value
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
          staffEntries: staff.map(person => ({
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
        let rangeLabel
        if (firstDay.getFullYear() !== lastDay.getFullYear()) {
          rangeLabel = `${firstDay.getDate()} ${monthTitleFormat.format(firstDay)} – ${lastDay.getDate()} ${monthTitleFormat.format(lastDay)}`
        } else if (firstDay.getMonth() !== lastDay.getMonth()) {
          rangeLabel = `${firstDay.getDate()} ${monthOnlyFormat.format(firstDay)} – ${lastDay.getDate()} ${monthTitleFormat.format(lastDay)}`
        } else {
          rangeLabel = `${firstDay.getDate()} – ${lastDay.getDate()} ${monthTitleFormat.format(lastDay)}`
        }
        weeks.push({
          weekNumber: index,
          label: `สัปดาห์ที่ ${index} · ${rangeLabel}`,
          days,
        })
        index += 1
      }
      weekCursor = addDays(weekCursor, 7)
    }

    return weeks
  })

  const dateLabel = computed(() => {
    if (viewMode.value === 'day') return dayTitleFormat.format(selectedDate.value)
    if (viewMode.value === 'week') {
      const start = weekDays.value[0].date
      const end = weekDays.value[weekDays.value.length - 1].date
      return `${start.getDate()} – ${end.getDate()} ${monthTitleFormat.format(end)}`
    }
    if (viewMode.value === 'overview') return `${monthTitleFormat.format(selectedDate.value)} · ภาพรวมรายวัน`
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
      langPair: 'EN ↔ TH',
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
      return { ok: false, error: isBlock ? 'กรุณาระบุเหตุผล' : 'กรุณาระบุหัวข้อการประชุมและชื่อผู้จอง' }
    }
    if (entry.end <= entry.start) {
      return { ok: false, error: 'เวลาสิ้นสุดต้องมากกว่าเวลาเริ่มต้น' }
    }
    const bounds = shiftBoundsFor(entry.staffId, entry.date, todayKey.value)
    if (bounds.onLeave) {
      return { ok: false, error: 'ล่ามท่านนี้ลางานในวันที่เลือก ไม่สามารถลงคิวได้' }
    }
    if (entry.start < bounds.start || entry.end > bounds.end) {
      return { ok: false, error: `อยู่นอกเวลาปฏิบัติงานของล่าม (${formatRange(bounds.start, bounds.end)})` }
    }
    if (entry.start < lunchEnd && entry.end > lunchStart) {
      return { ok: false, error: 'ไม่สามารถจองทับช่วงพักเที่ยง (12:00 – 13:00) ได้' }
    }
    if (hasScheduleConflict(entries.value, entry)) {
      return { ok: false, error: 'ล่ามท่านนี้มีตารางงานในช่วงเวลาดังกล่าวแล้ว' }
    }

    const person = staffMap[entry.staffId]
    if (entry.id) {
      const index = entries.value.findIndex(existing => existing.id === entry.id)
      entries.value[index] = entry
      showToast('บันทึกการแก้ไขเรียบร้อยแล้ว', `${isBlock ? entry.name : entry.service} · ${person?.name} (${formatRange(entry.start, entry.end)})`)
    } else {
      const year = parseDateKey(entry.date).getFullYear()
      entries.value.push({
        ...entry,
        id: nextId,
        code: `#INT-${year}-${String(nextId).padStart(4, '0')}`,
      })
      nextId += 1
      showToast(
        isBlock ? 'บันทึกช่วงเวลาปิดรับจองแล้ว' : 'บันทึกการจองล่ามเรียบร้อยแล้ว',
        `${isBlock ? entry.name : entry.service} · ${person?.name} (${formatRange(entry.start, entry.end)})`,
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
    showToast('อนุมัติคำขอจองล่ามแล้ว', `${updated.service} · ${person?.name} (${formatRange(updated.start, updated.end)})`)
  }

  function rejectEntry(id) {
    const target = entries.value.find(entry => entry.id === id)
    entries.value = entries.value.filter(entry => entry.id !== id)
    if (target) {
      showToast('ปฏิเสธคำขอจองแล้ว', `${target.service || target.name} (${target.code})`)
    }
  }

  function deleteEntry(id) {
    const target = entries.value.find(entry => entry.id === id)
    entries.value = entries.value.filter(entry => entry.id !== id)
    if (target) {
      showToast(target.status === 'blocked' ? 'ลบช่วงไม่ว่างแล้ว' : 'ยกเลิกการจองเรียบร้อยแล้ว', `${target.service || target.name} (${target.code})`)
    }
  }

  const drag = useScheduleDrag(entries, todayKey, moved => {
    const person = staffMap[moved.staffId]
    showToast('อัปเดตเวลาการจองแล้ว', `${moved.service || moved.name} · ${person?.name} (${formatRange(moved.start, moved.end)})`)
  })

  return {
    state: { selectedDate, viewMode, roleMode, currentCustomerName, todayKey, currentMinute, now, staffMap, toastMessage },
    views: { dateLabel, weekDays, staffSchedule, monthCells, overviewWeeks, isSpecialHoliday, weekCellData },
    drag,
    actions: {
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
    },
  }
}
