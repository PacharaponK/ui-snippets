<script setup>
import { computed, onMounted, onUnmounted, ref, useId } from 'vue'
import Button from 'primevue/button'
import DatePicker from 'primevue/datepicker'
import Dialog from 'primevue/dialog'

const staff = [
  { id: 'maya', name: 'เมย์ สุขใจ', initials: 'มส', color: '#dcfce7' },
  { id: 'leo', name: 'ลีโอ วัฒนา', initials: 'ลว', color: '#e0e7ff' },
  { id: 'nia', name: 'เนีย อรุณ', initials: 'นอ', color: '#fef3c7' },
  { id: 'kai', name: 'ไค กิตติ', initials: 'คก', color: '#ccfbf1' },
  { id: 'rosa', name: 'โรซา ศิริ', initials: 'รศ', color: '#ffe4e6' },
  { id: 'iris', name: 'ไอริส ชัย', initials: 'อช', color: '#e0f2fe' },
  { id: 'owen', name: 'โอเว่น ปกรณ์', initials: 'อป', color: '#f3e8ff' },
  { id: 'leah', name: 'ลีอา ธานี', initials: 'ลธ', color: '#ffedd5' },
  { id: 'theo', name: 'ธีโอ กานต์', initials: 'ธก', color: '#cffafe' },
  { id: 'zara', name: 'ซาร่า สิริ', initials: 'ซส', color: '#fae8ff' },
]

const departments = ['การตลาด', 'จัดแต่งทรง', 'ทำสีผม', 'ให้คำปรึกษา', 'สตูดิโอ']
const customerSwatches = ['#e0e7ff', '#dcfce7', '#fef3c7', '#f3e8ff', '#ffe4e6', '#ccfbf1']

const statuses = {
  confirmed: 'ยืนยันแล้ว',
  pending: 'รอดำเนินการ',
  completed: 'เสร็จสิ้น',
  blocked: 'ปิดรับจอง',
}
const appointmentStatuses = ['confirmed', 'pending', 'completed']
const viewModes = [
  { id: 'day', label: 'รายวัน' },
  { id: 'week', label: 'รายสัปดาห์' },
  { id: 'month', label: 'รายเดือน' },
]

// Time values are minutes after midnight in the viewer's local time (09:00 – 15:00).
const firstMinute = 9 * 60
const lastMinute = 15 * 60
const slotMinutes = 15
const slots = (lastMinute - firstMinute) / slotMinutes
const times = Array.from({ length: slots + 1 }, (_, index) => firstMinute + index * slotMinutes)
const hourMarks = times.filter(time => time % 60 === 0 && time < lastMinute)
const defaultSlotDuration = 30

const timeFormat = new Intl.DateTimeFormat('th-TH', { hour: '2-digit', minute: '2-digit', hour12: false })
const dayTitleFormat = new Intl.DateTimeFormat('th-TH', { weekday: 'long', day: 'numeric', month: 'long' })
const fullDateFormat = new Intl.DateTimeFormat('th-TH', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const shortDateFormat = new Intl.DateTimeFormat('th-TH', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
const monthTitleFormat = new Intl.DateTimeFormat('th-TH', { month: 'long', year: 'numeric' })
const monthDayFormat = new Intl.DateTimeFormat('th-TH', { day: 'numeric', month: 'short' })
const weekRangeFormat = new Intl.DateTimeFormat('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })
const weekdayShortFormat = new Intl.DateTimeFormat('th-TH', { weekday: 'short' })

function timeAt(minutes) {
  return new Date(2000, 0, 1, 0, minutes)
}

function formatTime(minutes) {
  return timeFormat.format(timeAt(minutes))
}

function formatRange(start, end) {
  return `${formatTime(start)} – ${formatTime(end)}`
}

function formatCompactRange(start, end) {
  return `${formatTime(start)}–${formatTime(end)}`
}

function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (hours && mins) return `${hours} ชม. ${mins} นาที`
  if (hours) return `${hours} ชั่วโมง`
  return `${mins} นาที`
}

function dateKey(date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(part => String(part).padStart(2, '0'))
    .join('-')
}

function parseDateKey(key) {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function addDays(date, offset) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset)
}

function startOfWeek(date) {
  return addDays(date, -((date.getDay() + 6) % 7))
}

function initialsFor(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => {
      const stripped = part.replace(/^[\u0E40-\u0E44]/, '')
      return (Array.from(stripped)[0] ?? Array.from(part)[0] ?? '').toUpperCase()
    })
    .join('')
}

function avatarColorFor(name) {
  let hash = 0
  for (let index = 0; index < name.length; index += 1) {
    hash = (hash * 31 + name.charCodeAt(index)) >>> 0
  }
  return customerSwatches[hash % customerSwatches.length]
}

const now = ref(new Date())
const selectedDate = ref(new Date(now.value.getFullYear(), now.value.getMonth(), now.value.getDate()))
const viewMode = ref('day')
const weekStaffFilter = ref('all')

const seedEntries = [
  ['maya', 570, 630, 'จอร์แดน ลี', 'ตัดผมและจัดแต่งทรง', 'confirmed', 'การตลาด', 'ห้อง 101'],
  ['maya', 630, 645, 'เอเวอรี ชอว์', 'ตัดผมด่วน', 'confirmed'],
  ['maya', 690, 735, 'เอเลนา รอสซี', 'ปรึกษาทำสีผม', 'pending'],
  ['maya', 765, 810, 'โนอาห์ แบงก์ส', 'ตัดผมและจัดแต่งทรง', 'confirmed'],
  ['leo', 540, 570, 'ชาร์ลี คิม', 'ตัดผมด่วน', 'confirmed'],
  ['leo', 585, 630, 'มอร์แกน เทต', 'ตัดแต่งหนวดเครา', 'confirmed'],
  ['leo', 660, 720, 'พักกลางวัน', '', 'blocked'],
  ['leo', 735, 780, 'เอลลิส กรีน', 'ตัดผมและจัดแต่งทรง', 'confirmed'],
  ['nia', 540, 600, 'โรบิน เวลส์', 'ปรึกษาทำสีผม', 'confirmed'],
  ['nia', 615, 660, 'ฮาร์เปอร์ เอลลิส', 'สระไดร์และจัดทรง', 'pending'],
  ['nia', 720, 765, 'ซาชา โคล', 'สระไดร์และจัดทรง', 'confirmed'],
  ['nia', 795, 855, 'อบรมทีมงาน', '', 'blocked'],
  ['kai', 555, 585, 'ดรูว์ อดัมส์', 'ตัดแต่งหนวดเครา', 'confirmed'],
  ['kai', 600, 660, 'คาเมรอน ไพรซ์', 'ตัดผมและจัดแต่งทรง', 'confirmed'],
  ['kai', 675, 705, 'เตรียมสตูดิโอ', '', 'blocked'],
  ['kai', 735, 795, 'เจมี ฮิลล์', 'เติมสีผม', 'pending'],
  ['rosa', 540, 585, 'ไรลีย์ เจมส์', 'สระไดร์และจัดทรง', 'confirmed'],
  ['rosa', 600, 645, 'เทสซา เฉิน', 'ตัดผมและจัดแต่งทรง', 'pending'],
  ['rosa', 660, 675, 'แซม ตอร์เรส', 'ตัดผมด่วน', 'confirmed'],
  ['rosa', 720, 780, 'พักกลางวัน', '', 'blocked'],
  ['rosa', 795, 840, 'แฟรงกี เบลล์', 'สระไดร์และจัดทรง', 'confirmed'],
  ['iris', 555, 615, 'จิน เมอร์เซอร์', 'ตัดผมและจัดแต่งทรง', 'confirmed'],
  ['iris', 615, 630, 'ลีนา ครูซ', 'ตัดผมด่วน', 'confirmed'],
  ['iris', 675, 720, 'จูน เอลลิส', 'ปรึกษาทำสีผม', 'pending'],
  ['iris', 750, 795, 'ฟินน์ เบเกอร์', 'ตัดผมและจัดแต่งทรง', 'confirmed'],
  ['owen', 555, 585, 'อีแวน เฮล', 'ตัดผมด่วน', 'confirmed'],
  ['owen', 600, 645, 'โอมาร์ คิง', 'ตัดแต่งหนวดเครา', 'confirmed'],
  ['owen', 675, 735, 'พักกลางวัน', '', 'blocked'],
  ['owen', 750, 795, 'อิเนซ สกอตต์', 'ตัดผมและจัดแต่งทรง', 'confirmed'],
  ['leah', 570, 630, 'เอดา ฟลินน์', 'ปรึกษาทำสีผม', 'pending'],
  ['leah', 645, 690, 'เลียม ชอว์', 'สระไดร์และจัดทรง', 'pending'],
  ['leah', 750, 795, 'รินา มัวร์', 'สระไดร์และจัดทรง', 'confirmed'],
  ['leah', 825, 885, 'อบรมทีมงาน', '', 'blocked'],
  ['theo', 540, 570, 'แม็กซ์ ริเวรา', 'ตัดแต่งหนวดเครา', 'confirmed'],
  ['theo', 585, 645, 'ฮานา โคล', 'ตัดผมและจัดแต่งทรง', 'confirmed'],
  ['theo', 660, 690, 'งานเอกสาร', '', 'blocked'],
  ['theo', 720, 780, 'ดีน ปาร์ค', 'เติมสีผม', 'pending'],
  ['zara', 585, 630, 'เอลล์ รีด', 'สระไดร์และจัดทรง', 'pending'],
  ['zara', 645, 690, 'สกาย เฮย์ส', 'ตัดผมและจัดแต่งทรง', 'pending'],
  ['zara', 705, 720, 'เอียน บรู๊คส์', 'ตัดผมด่วน', 'confirmed'],
  ['zara', 765, 825, 'พักกลางวัน', '', 'blocked'],
  ['zara', 840, 885, 'ลูกา เกรย์', 'สระไดร์และจัดทรง', 'confirmed'],
]

const entries = ref(
  seedEntries.map(([staffId, start, end, name, service, status, department = '', location = ''], index) => ({
    id: index + 1,
    date: dateKey(selectedDate.value),
    staffId,
    start,
    end,
    name,
    service,
    status,
    department,
    location,
  })),
)
let nextId = entries.value.length + 1

const todayKey = computed(() => dateKey(now.value))
const selectedDateKey = computed(() => dateKey(selectedDate.value))
const dayEntries = computed(() => entries.value.filter(entry => entry.date === selectedDateKey.value))

const staffMap = Object.fromEntries(staff.map(person => [person.id, person]))
const staffSchedule = computed(() =>
  staff.map(person => ({
    ...person,
    entries: dayEntries.value
      .filter(entry => entry.staffId === person.id)
      .sort((first, second) => first.start - second.start),
  })),
)

const appointmentCount = computed(() => dayEntries.value.filter(entry => entry.status !== 'blocked').length)

const dateLabel = computed(() => {
  if (viewMode.value === 'day') return dayTitleFormat.format(selectedDate.value)
  if (viewMode.value === 'week') {
    const start = startOfWeek(selectedDate.value)
    return weekRangeFormat.formatRange(start, addDays(start, 6))
  }
  return monthTitleFormat.format(selectedDate.value)
})

const summaryLabel = computed(() => {
  if (viewMode.value === 'day') {
    const count = appointmentCount.value
    return `พนักงาน ${staff.length} คน · ${count} นัดหมาย`
  }
  if (viewMode.value === 'week') return `พนักงาน ${staff.length} คน`
  const monthKey = `${selectedDate.value.getFullYear()}-${String(selectedDate.value.getMonth() + 1).padStart(2, '0')}`
  const monthCount = entries.value.filter(
    entry => entry.date.startsWith(monthKey) && entry.status !== 'blocked',
  ).length
  return `${monthCount} นัดหมาย`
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
  if (selectedDateKey.value < todayKey.value) return 1
  if (selectedDateKey.value > todayKey.value) return 0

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
    selectedDate.value = addDays(date, offset)
  } else if (viewMode.value === 'week') {
    selectedDate.value = addDays(date, offset * 7)
  } else {
    selectedDate.value = new Date(date.getFullYear(), date.getMonth() + offset, 1)
  }
}

function jumpToToday() {
  now.value = new Date()
  selectedDate.value = new Date(now.value.getFullYear(), now.value.getMonth(), now.value.getDate())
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
    : [entry.service, entry.name, formatRange(entry.start, entry.end), statuses[entry.status]]
  if (entry.department || entry.location) {
    parts.push([entry.department, entry.location].filter(Boolean).join(' · '))
  }
  return parts.filter(Boolean).join(', ')
}

function availableWindowsFor(staffId, dayKey = selectedDateKey.value) {
  const busy = entries.value
    .filter(entry => entry.date === dayKey && entry.staffId === staffId)
    .sort((first, second) => first.start - second.start)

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
  for (const item of person.entries) {
    for (let minute = item.start; minute < item.end; minute += slotMinutes) {
      taken.add(minute)
    }
  }
  return times.slice(0, -1).filter(minute => !taken.has(minute))
}

// Week & Month view computed data
const visibleWeekStaff = computed(() =>
  weekStaffFilter.value === 'all' ? staff : staff.filter(person => person.id === weekStaffFilter.value),
)

const weekDays = computed(() => {
  const start = startOfWeek(selectedDate.value)
  return Array.from({ length: 7 }, (_, offset) => {
    const date = addDays(start, offset)
    return { date, key: dateKey(date) }
  })
})

function weekSegments(dayKey, staffId) {
  const dayItems = entries.value
    .filter(entry => entry.date === dayKey && entry.staffId === staffId)
    .sort((first, second) => first.start - second.start)
  const windows = availableWindowsFor(staffId, dayKey)
  const segments = []
  let cursor = firstMinute
  for (const item of dayItems) {
    if (item.start > cursor) {
      segments.push({ kind: 'available', start: cursor, end: item.start })
    }
    segments.push({
      kind: item.status === 'blocked' ? 'blocked' : 'booked',
      start: Math.max(firstMinute, item.start),
      end: Math.min(lastMinute, item.end),
    })
    cursor = Math.max(cursor, item.end)
  }
  if (cursor < lastMinute) {
    segments.push({ kind: 'available', start: cursor, end: lastMinute })
  }
  return { segments, windows, hasData: dayItems.length > 0 }
}

const monthCells = computed(() => {
  const year = selectedDate.value.getFullYear()
  const month = selectedDate.value.getMonth()
  const firstOfMonth = new Date(year, month, 1)
  const gridStart = startOfWeek(firstOfMonth)
  return Array.from({ length: 42 }, (_, index) => {
    const date = addDays(gridStart, index)
    const key = dateKey(date)
    const items = entries.value.filter(entry => entry.date === key)
    return {
      date,
      key,
      inMonth: date.getMonth() === month,
      appointments: items.filter(entry => entry.status !== 'blocked').length,
      pending: items.filter(entry => entry.status === 'pending').length,
      blocked: items.filter(entry => entry.status === 'blocked').length,
    }
  })
})

const uid = useId()
const dialogPt = { root: { style: { fontFamily: `'Google Sans', system-ui, sans-serif` } } }

// Details dialog
const detailsVisible = ref(false)
const inspectedEntry = ref(null)
const inspectedIsBlock = computed(() => inspectedEntry.value?.status === 'blocked')
const inspectedStaff = computed(() => staffMap[inspectedEntry.value?.staffId])

function inspectEntry(entry) {
  inspectedEntry.value = entry
  detailsVisible.value = true
}

// Available times dialog
const availabilityVisible = ref(false)
const availabilityStaffId = ref(staff[0].id)
const availabilityStaff = computed(() => staffMap[availabilityStaffId.value])
const availabilityWindows = computed(() => {
  const nowMinutes = selectedDateKey.value === todayKey.value
    ? now.value.getHours() * 60 + now.value.getMinutes()
    : selectedDateKey.value < todayKey.value
      ? lastMinute + 1
      : -1

  return availableWindowsFor(availabilityStaffId.value)
    .map(window => ({
      ...window,
      isPast: window.end <= nowMinutes,
    }))
    .sort((first, second) => Number(first.isPast) - Number(second.isPast) || first.start - second.start)
})

function openAvailability(staffId = staff[0].id) {
  availabilityStaffId.value = staffId
  availabilityVisible.value = true
}

function bookWindow(window) {
  availabilityVisible.value = false
  createEntry('confirmed', availabilityStaffId.value, window.start, Math.min(window.end, window.start + defaultSlotDuration))
}

// Editor dialog (New / Edit Appointment & Block / Edit Blocked Time)
const editorVisible = ref(false)
const draft = ref(null)
const error = ref('')
const isBlock = computed(() => draft.value?.status === 'blocked')
const editorTitle = computed(() => {
  if (isBlock.value) return draft.value.id ? 'แก้ไขช่วงปิดรับจอง' : 'ปิดรับจองเวลา'
  return draft.value?.id ? 'แก้ไขนัดหมาย' : 'นัดหมายใหม่'
})
const saveLabel = computed(() => {
  if (draft.value?.id) return 'บันทึกการเปลี่ยนแปลง'
  return isBlock.value ? 'บันทึกการปิดรับจอง' : 'บันทึกนัดหมาย'
})
const canSaveDraft = computed(() => {
  if (!draft.value) return false
  if (!draft.value.name.trim()) return false
  if (!isBlock.value && !draft.value.service.trim()) return false
  return draft.value.end > draft.value.start
})

function openEditor(entry) {
  draft.value = { department: '', location: '', ...entry }
  error.value = ''
  editorVisible.value = true
}

function editFromDetails() {
  if (!inspectedEntry.value) return
  const target = inspectedEntry.value
  detailsVisible.value = false
  openEditor(target)
}

function createEntry(status, staffId = staff[0].id, start = firstMinute, end = firstMinute + defaultSlotDuration) {
  openEditor({
    date: selectedDateKey.value,
    staffId,
    start,
    end: Math.min(lastMinute, end),
    name: '',
    service: '',
    status,
    department: '',
    location: '',
  })
}

function clickOpenSlot(staffId, slotStart) {
  const windows = availableWindowsFor(staffId)
  const containing = windows.find(window => slotStart >= window.start && slotStart < window.end)
  const maxEnd = containing ? containing.end : lastMinute
  createEntry('confirmed', staffId, slotStart, Math.min(maxEnd, slotStart + defaultSlotDuration))
}

function saveEntry() {
  const entry = {
    ...draft.value,
    name: draft.value.name.trim(),
    service: draft.value.service.trim(),
    department: (draft.value.department ?? '').trim(),
    location: (draft.value.location ?? '').trim(),
  }
  if (!entry.name || (!isBlock.value && !entry.service)) {
    error.value = isBlock.value ? 'กรุณาระบุเหตุผล' : 'กรุณาระบุบริการและชื่อลูกค้า'
    return
  }
  if (entry.end <= entry.start) {
    error.value = 'เวลาสิ้นสุดต้องมากกว่าเวลาเริ่มต้น'
    return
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
    error.value = 'พนักงานท่านนี้มีตารางงานในช่วงเวลาดังกล่าวแล้ว'
    return
  }

  if (entry.id) {
    const index = entries.value.findIndex(existing => existing.id === entry.id)
    entries.value[index] = entry
  } else {
    entries.value.push({ ...entry, id: nextId++ })
  }
  editorVisible.value = false
}

function deleteInspectedEntry() {
  if (!inspectedEntry.value) return
  entries.value = entries.value.filter(entry => entry.id !== inspectedEntry.value.id)
  detailsVisible.value = false
  inspectedEntry.value = null
}
</script>

<template>
  <section class="appointment-calendar" :aria-label="`ตารางงานพนักงาน, ${dateLabel}`">
    <div class="schedule-toolbar d-flex align-items-center justify-content-between flex-wrap gap-2">
      <div class="d-flex align-items-center flex-wrap gap-2">
        <div class="date-picker-wrap">
          <label class="visually-hidden" :for="`${uid}-date`">วันที่ตารางงาน</label>
          <DatePicker
            :input-id="`${uid}-date`"
            :model-value="selectedDate"
            :manual-input="false"
            class="schedule-date"
            date-format="DD, MM d"
            show-icon
            icon-display="input"
            @update:model-value="selectDate"
          />
          <span class="date-overlay-label" aria-hidden="true">{{ dateLabel }}</span>
        </div>

        <div class="d-flex align-items-center gap-1" role="group" aria-label="นำทางวันที่">
          <Button unstyled class="schedule-button day-arrow" aria-label="ก่อนหน้า" @click="movePeriod(-1)">
            <i class="pi pi-chevron-left" aria-hidden="true"></i>
          </Button>
          <Button unstyled class="schedule-button" label="วันนี้" @click="jumpToToday" />
          <Button unstyled class="schedule-button day-arrow" aria-label="ถัดไป" @click="movePeriod(1)">
            <i class="pi pi-chevron-right" aria-hidden="true"></i>
          </Button>
        </div>
      </div>

      <div class="d-flex align-items-center flex-wrap gap-2">
        <Button unstyled class="schedule-button" label="ปิดรับจองเวลา" @click="createEntry('blocked')" />
        <Button
          unstyled
          class="schedule-button schedule-primary"
          label="+ นัดหมายใหม่"
          @click="openAvailability()"
        />

        <div class="view-switcher" role="group" aria-label="มุมมองปฏิทิน">
          <button
            v-for="mode in viewModes"
            :key="mode.id"
            type="button"
            class="view-tab"
            :class="{ 'is-active': viewMode === mode.id }"
            :aria-pressed="viewMode === mode.id"
            @click="viewMode = mode.id"
          >
            {{ mode.label }}
          </button>
        </div>

        <span class="schedule-count" aria-live="polite">{{ summaryLabel }}</span>
      </div>
    </div>

    <!-- DAY VIEW (Schedule · Day) -->
    <template v-if="viewMode === 'day'">
      <div class="schedule-scroll" role="region" aria-label="ตารางนัดหมายรายวัน" tabindex="0">
        <div class="schedule-grid" :style="{ '--staff-count': staff.length, '--slot-count': slots }">
          <div class="schedule-corner" aria-hidden="true">เวลา</div>
          <button
            v-for="person in staff"
            :key="person.id"
            type="button"
            class="staff-heading"
            :aria-label="`ดูเวลาว่างของ ${person.name}`"
            @click="openAvailability(person.id)"
          >
            <span class="staff-avatar" :style="{ backgroundColor: person.color }" aria-hidden="true">
              {{ person.initials }}
            </span>
            <span class="staff-name">{{ person.name }}</span>
          </button>

          <div class="time-rail">
            <span v-for="time in hourMarks" :key="time" class="time-label" :style="{ gridRow: rowAt(time) }">
              {{ formatTime(time) }}
            </span>
            <span
              v-if="currentMinute !== null"
              class="current-time-label"
              :style="{ '--time-row': rowAt(currentMinute) - 1 }"
            >
              {{ formatTime(currentMinute) }}
            </span>
          </div>

          <div
            v-for="person in staffSchedule"
            :key="person.id"
            class="staff-lane"
            role="group"
            :aria-label="person.name"
          >
            <button
              v-for="slotStart in openSlotsFor(person)"
              :key="slotStart"
              type="button"
              class="open-slot-target"
              :style="{ gridRow: `${rowAt(slotStart)} / ${rowAt(slotStart + slotMinutes)}` }"
              :aria-label="`จองคิว ${person.name} เวลา ${formatTime(slotStart)}`"
              @click="clickOpenSlot(person.id, slotStart)"
            />

            <span
              v-if="currentMinute !== null"
              class="current-time-line"
              :style="{ '--time-row': rowAt(currentMinute) - 1 }"
              aria-hidden="true"
            ></span>

            <button
              v-for="entry in person.entries"
              :key="entry.id"
              type="button"
              class="appointment-entry"
              :class="{
                'appointment-compact': entry.end - entry.start === slotMinutes,
                'is-elapsed-full': isElapsedFull(entry),
              }"
              :data-status="entry.status"
              :style="{ gridRow: `${rowAt(entry.start)} / ${rowAt(entry.end)}` }"
              :aria-label="entryLabel(entry)"
              @click="inspectEntry(entry)"
            >
              <span
                v-if="isElapsedPartial(entry)"
                class="elapsed-overlay"
                :style="{ height: `${elapsedRatio(entry) * 100}%` }"
                aria-hidden="true"
              ></span>

              <span class="appointment-title">{{ entry.status === 'blocked' ? entry.name : entry.service }}</span>

              <span v-if="entry.status !== 'blocked'" class="appointment-customer">
                <span
                  class="customer-avatar"
                  :style="{ backgroundColor: avatarColorFor(entry.name) }"
                  aria-hidden="true"
                >
                  {{ initialsFor(entry.name) }}
                </span>
                <span class="customer-name">{{ entry.name }}</span>
              </span>

              <span class="appointment-time">{{ formatRange(entry.start, entry.end) }}</span>
              <span v-if="entry.department || entry.location" class="appointment-meta">
                {{ [entry.department, entry.location].filter(Boolean).join(' · ') }}
              </span>
            </button>
          </div>
        </div>
      </div>

      <footer class="schedule-footer d-flex align-items-center flex-wrap gap-3">
        <ul class="schedule-legend d-flex flex-wrap list-unstyled gap-3 mb-0" aria-label="สถานะนัดหมาย">
          <li data-status="confirmed">ยืนยันแล้ว</li>
          <li data-status="pending">รอดำเนินการ</li>
          <li data-status="completed">เสร็จสิ้น</li>
          <li data-status="elapsed">เวลาที่ผ่านไปแล้ว</li>
          <li data-status="blocked">ปิดรับจอง</li>
        </ul>
        <p v-if="!dayEntries.length" class="schedule-empty ms-auto mb-0" role="status">
          ไม่มีนัดหมายหรือช่วงปิดรับจองในวันนี้
        </p>
      </footer>
    </template>

    <!-- WEEK VIEW (Schedule · Week · All Staff) -->
    <template v-else-if="viewMode === 'week'">
      <div class="week-filter-bar d-flex align-items-center flex-wrap gap-2">
        <span class="week-filter-label">พนักงาน</span>
        <button
          type="button"
          class="filter-pill"
          :class="{ 'is-active': weekStaffFilter === 'all' }"
          @click="weekStaffFilter = 'all'"
        >
          พนักงานทั้งหมด
        </button>
        <button
          v-for="person in staff"
          :key="person.id"
          type="button"
          class="filter-pill"
          :class="{ 'is-active': weekStaffFilter === person.id }"
          @click="weekStaffFilter = person.id"
        >
          {{ person.name }}
        </button>
      </div>

      <div class="schedule-scroll" role="region" aria-label="ภาพรวมตารางรายสัปดาห์" tabindex="0">
        <div class="week-grid" :style="{ '--staff-count': visibleWeekStaff.length }">
          <div class="week-corner">
            <span>วันที่</span>
            <span class="week-corner-sub">{{ monthTitleFormat.format(selectedDate) }}</span>
          </div>
          <div v-for="person in visibleWeekStaff" :key="person.id" class="week-staff-heading">
            <div class="d-flex align-items-center gap-2">
              <span class="staff-avatar" :style="{ backgroundColor: person.color }" aria-hidden="true">
                {{ person.initials }}
              </span>
              <span class="staff-name">{{ person.name }}</span>
            </div>
            <div class="week-axis-hours" aria-hidden="true">
              <span>09:00</span>
              <span>12:00</span>
              <span>15:00</span>
            </div>
          </div>

          <template v-for="day in weekDays" :key="day.key">
            <button
              type="button"
              class="week-day-label"
              :class="{ 'is-today': day.key === todayKey }"
              @click="openDayFromOverview(day.date)"
            >
              <span>{{ weekdayShortFormat.format(day.date) }} {{ day.date.getDate() }}</span>
              <span v-if="day.key === todayKey" class="week-today-tag">วันนี้</span>
            </button>
            <div
              v-for="person in visibleWeekStaff"
              :key="`${day.key}-${person.id}`"
              class="week-cell"
              :class="{ 'is-today': day.key === todayKey }"
            >
              <template v-if="weekSegments(day.key, person.id).hasData">
                <div class="week-timeline-bar" aria-hidden="true">
                  <span
                    v-for="(seg, index) in weekSegments(day.key, person.id).segments"
                    :key="index"
                    class="week-seg"
                    :class="`week-seg-${seg.kind}`"
                    :style="{ flexGrow: seg.end - seg.start }"
                  ></span>
                </div>
                <div class="week-window-list">
                  <button
                    v-for="win in weekSegments(day.key, person.id).windows.slice(0, 2)"
                    :key="win.start"
                    type="button"
                    class="week-window-link"
                    @click="openDayFromOverview(day.date)"
                  >
                    {{ formatRange(win.start, win.end) }}
                  </button>
                  <span
                    v-if="weekSegments(day.key, person.id).windows.length > 2"
                    class="week-more-slots"
                  >
                    +อีก {{ weekSegments(day.key, person.id).windows.length - 2 }} ช่วงเวลา
                  </span>
                </div>
              </template>
              <span v-else class="week-empty-cell">ไม่มีข้อมูลตาราง</span>
            </div>
          </template>
        </div>
      </div>

      <footer class="schedule-footer d-flex align-items-center justify-content-between flex-wrap gap-3">
        <ul class="schedule-legend d-flex flex-wrap list-unstyled gap-3 mb-0">
          <li data-week="available">ว่าง</li>
          <li data-week="booked">จองแล้ว</li>
          <li data-status="blocked">ปิดรับจอง</li>
        </ul>
        <span class="schedule-empty">ช่วงเวลาที่แสดงคือเวลาว่าง โดย "จองแล้ว" รวมรายการที่รอดำเนินการ</span>
      </footer>
    </template>

    <!-- MONTH VIEW (Schedule · Month) -->
    <template v-else>
      <div class="month-grid" role="grid" aria-label="สรุปนัดหมายรายเดือน">
        <div v-for="dayName in ['จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.', 'อา.']" :key="dayName" class="month-weekday">
          {{ dayName }}
        </div>
        <button
          v-for="cell in monthCells"
          :key="cell.key"
          type="button"
          class="month-cell"
          :class="{ 'is-muted': !cell.inMonth, 'is-selected': cell.key === selectedDateKey }"
          @click="openDayFromOverview(cell.date)"
        >
          <span class="month-day-num" :class="{ 'is-today': cell.key === todayKey }">
            {{ cell.date.getDate() === 1 ? monthDayFormat.format(cell.date) : cell.date.getDate() }}
          </span>
          <template v-if="cell.inMonth">
            <span v-if="cell.appointments" class="month-count">
              {{ cell.appointments }} นัดหมาย
            </span>
            <span v-else class="month-none">ไม่มีนัดหมาย</span>
            <span v-if="cell.pending" class="month-meta" data-status="pending">รอดำเนินการ {{ cell.pending }}</span>
            <span v-if="cell.blocked" class="month-meta" data-status="blocked">ปิดรับจอง {{ cell.blocked }}</span>
          </template>
        </button>
      </div>

      <footer class="schedule-footer d-flex align-items-center flex-wrap gap-3">
        <ul class="schedule-legend d-flex flex-wrap list-unstyled gap-3 mb-0">
          <li data-status="pending">รอดำเนินการ</li>
          <li data-status="blocked">ปิดรับจอง</li>
        </ul>
      </footer>
    </template>

    <!-- APPOINTMENT / BLOCKED DETAILS DIALOG -->
    <Dialog v-model:visible="detailsVisible" modal :style="{ width: 'min(29rem, 94vw)' }" :pt="dialogPt" class="schedule-dialog">
      <template #header>
        <div class="d-flex align-items-center gap-2">
          <i class="pi pi-info-circle dialog-title-icon" aria-hidden="true"></i>
          <span class="dialog-title-text">{{ inspectedIsBlock ? 'ช่วงเวลาปิดรับจอง' : 'รายละเอียดนัดหมาย' }}</span>
        </div>
      </template>

      <div v-if="inspectedEntry" class="d-grid gap-3">
        <div class="details-summary-card">
          <div class="d-flex align-items-start justify-content-between gap-2">
            <div>
              <h3 class="details-service mb-1">
                {{ inspectedIsBlock ? inspectedEntry.name : inspectedEntry.service }}
              </h3>
              <div v-if="!inspectedIsBlock" class="d-flex align-items-center gap-2">
                <span
                  class="customer-avatar customer-avatar-lg"
                  :style="{ backgroundColor: avatarColorFor(inspectedEntry.name) }"
                  aria-hidden="true"
                >
                  {{ initialsFor(inspectedEntry.name) }}
                </span>
                <span class="details-customer">{{ inspectedEntry.name }}</span>
              </div>
            </div>
            <span class="details-status-pill" :data-status="inspectedEntry.status">
              {{ statuses[inspectedEntry.status] }}
            </span>
          </div>
        </div>

        <div class="details-meta-grid">
          <div>
            <div class="details-meta-label">วันที่</div>
            <div class="details-meta-value">{{ fullDateFormat.format(parseDateKey(inspectedEntry.date)) }}</div>
          </div>
          <div>
            <div class="details-meta-label">เวลา</div>
            <div class="details-meta-value">{{ formatRange(inspectedEntry.start, inspectedEntry.end) }}</div>
          </div>
          <div>
            <div class="details-meta-label">พนักงาน</div>
            <div class="details-meta-value d-flex align-items-center gap-2">
              <span
                v-if="inspectedStaff"
                class="staff-avatar staff-avatar-sm"
                :style="{ backgroundColor: inspectedStaff.color }"
                aria-hidden="true"
              >
                {{ inspectedStaff.initials }}
              </span>
              <span>{{ inspectedStaff?.name }}</span>
            </div>
          </div>
          <div>
            <div class="details-meta-label">ระยะเวลา</div>
            <div class="details-meta-value">{{ formatDuration(inspectedEntry.end - inspectedEntry.start) }}</div>
          </div>
          <template v-if="!inspectedIsBlock">
            <div>
              <div class="details-meta-label">แผนก</div>
              <div class="details-meta-value">{{ inspectedEntry.department || '—' }}</div>
            </div>
            <div>
              <div class="details-meta-label">สถานที่</div>
              <div class="details-meta-value">{{ inspectedEntry.location || '—' }}</div>
            </div>
          </template>
        </div>

        <div class="dialog-footer-bar d-flex align-items-center justify-content-between flex-wrap gap-2">
          <Button
            unstyled
            type="button"
            class="schedule-button schedule-danger-text"
            label="ลบ"
            @click="deleteInspectedEntry"
          />
          <div class="d-flex flex-wrap gap-2">
            <Button
              unstyled
              type="button"
              class="schedule-button"
              :label="inspectedIsBlock ? 'แก้ไขช่วงปิดรับจอง' : 'แก้ไขนัดหมาย'"
              @click="editFromDetails"
            />
            <Button unstyled type="button" class="schedule-button schedule-primary" label="ปิด" @click="detailsVisible = false" />
          </div>
        </div>
      </div>
    </Dialog>

    <!-- AVAILABLE TIMES DIALOG -->
    <Dialog v-model:visible="availabilityVisible" modal :style="{ width: 'min(29rem, 94vw)' }" :pt="dialogPt" class="schedule-dialog">
      <template #header>
        <div>
          <div class="dialog-title-text">ช่วงเวลาว่าง</div>
          <div class="dialog-subtitle">{{ availabilityStaff?.name }} · {{ fullDateFormat.format(selectedDate) }}</div>
        </div>
      </template>

      <div class="d-grid gap-3">
        <div>
          <label class="form-label small fw-semibold mb-1" :for="`${uid}-avail-staff`">พนักงาน</label>
          <select :id="`${uid}-avail-staff`" v-model="availabilityStaffId" class="form-select form-select-sm">
            <option v-for="person in staff" :key="person.id" :value="person.id">{{ person.name }}</option>
          </select>
        </div>

        <div v-if="availabilityWindows.length" class="availability-list">
          <div
            v-for="window in availabilityWindows"
            :key="window.start"
            class="availability-row"
            :class="{ 'is-past': window.isPast, 'is-next': !window.isPast && window === availabilityWindows.find(w => !w.isPast) }"
          >
            <span class="availability-range">{{ formatCompactRange(window.start, window.end) }}</span>
            <span v-if="window.isPast" class="availability-past">ผ่านไปแล้ววันนี้</span>
            <Button
              v-else
              unstyled
              type="button"
              class="schedule-button schedule-primary availability-book"
              :label="`จอง ${formatTime(window.start)}`"
              @click="bookWindow(window)"
            />
          </div>
        </div>
        <p v-else class="text-muted small mb-0">ไม่มีช่วงเวลาว่างคงเหลือสำหรับพนักงานท่านนี้</p>

        <div class="dialog-footer-bar d-flex align-items-center justify-content-between flex-wrap gap-2">
          <span class="dialog-subtitle">ตัดผมด่วน · {{ defaultSlotDuration }} นาที</span>
          <Button
            unstyled
            type="button"
            class="schedule-button"
            label="กำหนดนัดหมายเอง"
            @click="availabilityVisible = false; createEntry('confirmed', availabilityStaffId)"
          />
        </div>
      </div>
    </Dialog>

    <!-- NEW / EDIT APPOINTMENT & BLOCK TIME DIALOG -->
    <Dialog v-model:visible="editorVisible" modal :style="{ width: 'min(29rem, 94vw)' }" :pt="dialogPt" class="schedule-dialog">
      <template #header>
        <div class="d-flex align-items-center justify-content-between gap-2 w-100 pe-2">
          <div class="d-flex align-items-center gap-2">
            <i
              class="pi dialog-title-icon"
              :class="isBlock ? 'pi-ban' : draft?.id ? 'pi-pencil' : 'pi-plus-circle'"
              aria-hidden="true"
            ></i>
            <span class="dialog-title-text">{{ editorTitle }}</span>
          </div>
          <div v-if="draft" class="dialog-date-chip">
            <span class="dialog-date-chip-label">วันที่</span>
            <span>{{ shortDateFormat.format(parseDateKey(draft.date)) }}</span>
          </div>
        </div>
      </template>

      <form v-if="draft" class="d-grid gap-3" @submit.prevent="saveEntry">
        <template v-if="isBlock">
          <div>
            <label class="form-label" :for="`${uid}-reason`">เหตุผล</label>
            <input
              :id="`${uid}-reason`"
              v-model="draft.name"
              class="form-control"
              placeholder="ระบุเหตุผลในการปิดรับจองเวลา"
              required
              autofocus
            >
          </div>
        </template>

        <template v-else>
          <div>
            <label class="form-label" :for="`${uid}-service`">บริการ</label>
            <input
              :id="`${uid}-service`"
              v-model="draft.service"
              class="form-control"
              placeholder="ระบุชื่อบริการ"
              required
              autofocus
            >
          </div>
          <div>
            <label class="form-label" :for="`${uid}-name`">ชื่อลูกค้า</label>
            <input
              :id="`${uid}-name`"
              v-model="draft.name"
              class="form-control"
              placeholder="ระบุชื่อลูกค้า"
              required
            >
          </div>
        </template>

        <div>
          <label class="form-label" :for="`${uid}-staff`">พนักงาน</label>
          <select :id="`${uid}-staff`" v-model="draft.staffId" class="form-select">
            <option v-for="person in staff" :key="person.id" :value="person.id">{{ person.name }}</option>
          </select>
        </div>

        <div v-if="!isBlock" class="row g-2">
          <div class="col">
            <label class="form-label" :for="`${uid}-department`">แผนก (ไม่บังคับ)</label>
            <select :id="`${uid}-department`" v-model="draft.department" class="form-select">
              <option value="">เลือกแผนก</option>
              <option v-for="dept in departments" :key="dept" :value="dept">{{ dept }}</option>
            </select>
          </div>
          <div class="col">
            <label class="form-label" :for="`${uid}-location`">สถานที่ (ไม่บังคับ)</label>
            <input
              :id="`${uid}-location`"
              v-model="draft.location"
              class="form-control"
              placeholder="ระบุสถานที่"
            >
          </div>
        </div>

        <div class="row g-2">
          <div class="col">
            <label class="form-label" :for="`${uid}-start`">เวลาเริ่ม</label>
            <select :id="`${uid}-start`" v-model="draft.start" class="form-select">
              <option v-for="time in times.slice(0, -1)" :key="time" :value="time">{{ formatTime(time) }}</option>
            </select>
          </div>
          <div class="col">
            <label class="form-label" :for="`${uid}-end`">เวลาสิ้นสุด</label>
            <select :id="`${uid}-end`" v-model="draft.end" class="form-select">
              <option v-for="time in times.slice(1)" :key="time" :value="time">{{ formatTime(time) }}</option>
            </select>
          </div>
        </div>

        <div v-if="!isBlock">
          <label class="form-label" :for="`${uid}-status`">สถานะ</label>
          <select :id="`${uid}-status`" v-model="draft.status" class="form-select">
            <option v-for="status in appointmentStatuses" :key="status" :value="status">{{ statuses[status] }}</option>
          </select>
        </div>

        <p v-if="error" role="alert" class="text-danger small mb-0">{{ error }}</p>

        <div class="dialog-footer-bar d-flex justify-content-end flex-wrap gap-2">
          <Button unstyled type="button" class="schedule-button" label="ยกเลิก" @click="editorVisible = false" />
          <Button
            unstyled
            type="submit"
            class="schedule-button"
            :class="canSaveDraft ? 'schedule-primary' : 'schedule-muted-submit'"
            :label="saveLabel"
          />
        </div>
      </form>
    </Dialog>
  </section>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Google+Sans:wght@400..700&display=swap');

.appointment-calendar {
  font-family: 'Google Sans', system-ui, sans-serif;
  --schedule-ink: #0f172a;
  --schedule-text: #334155;
  --schedule-muted: #64748b;
  --schedule-line: #e2e8f0;
  --schedule-control-border: #cbd5e1;
  --schedule-surface-subtle: #f8fafc;
  --schedule-surface-alt: #f1f5f9;
  --schedule-accent: #4f46e5;
  --schedule-accent-hover: #4338ca;
  --schedule-tint: #eef2ff;
  --schedule-tint-border: #c7d2fe;
  --schedule-now: #ef4444;
  --schedule-slot-height: 1.85rem;
  width: 100%;
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--schedule-line);
  border-radius: 0.75rem;
  background: #fff;
  color: var(--schedule-ink);
}

.schedule-toolbar {
  padding: 0.6875rem clamp(0.75rem, 2vw, 1.3125rem);
  border-bottom: 1px solid var(--schedule-line);
  background: var(--schedule-surface-subtle);
}

.date-picker-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.schedule-date {
  width: 16.5rem;
  max-width: 100%;
}

.schedule-date :deep(input) {
  width: 100%;
  min-width: 0;
  height: 2.125rem;
  padding-block: 0.35rem;
  border-color: var(--schedule-control-border);
  border-radius: 0.4rem;
  color: var(--schedule-ink);
  font-size: 0.83rem;
  font-weight: 700;
  cursor: pointer;
}

.schedule-date :deep(svg) {
  color: var(--schedule-accent);
}

.date-overlay-label {
  position: absolute;
  inset-block: 1px;
  left: 0.6rem;
  right: 2.1rem;
  display: flex;
  align-items: center;
  background: #fff;
  color: var(--schedule-ink);
  font-size: 0.83rem;
  font-weight: 700;
  pointer-events: none;
}

.schedule-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  min-height: 2.125rem;
  padding: 0.35rem 0.75rem;
  border: 1px solid var(--schedule-control-border);
  border-radius: 0.4rem;
  background: #fff;
  color: var(--schedule-text);
  font-size: 0.75rem;
  font-weight: 600;
  line-height: 1.2;
  cursor: pointer;
}

.schedule-button:hover {
  background: var(--schedule-surface-subtle);
}

.schedule-primary {
  border-color: var(--schedule-accent);
  background: var(--schedule-accent);
  color: #fff;
}

.schedule-primary:hover {
  border-color: var(--schedule-accent-hover);
  background: var(--schedule-accent-hover);
}

.schedule-muted-submit {
  border-color: var(--schedule-line);
  background: var(--schedule-surface-subtle);
  color: var(--schedule-muted);
}

.schedule-danger-text {
  border-color: transparent;
  color: #dc2626;
}

.schedule-danger-text:hover {
  background: #fef2f2;
}

.day-arrow {
  width: 2.125rem;
  padding-inline: 0;
  color: var(--schedule-accent);
}

.day-arrow .pi {
  font-size: 0.72rem;
}

.view-switcher {
  display: inline-flex;
  align-items: center;
  padding: 2px;
  border: 1px solid var(--schedule-line);
  border-radius: 0.4rem;
  background: var(--schedule-surface-alt);
}

.view-tab {
  min-width: 3.9rem;
  height: 1.75rem;
  padding: 0 0.65rem;
  border: 1px solid transparent;
  border-radius: 0.375rem;
  background: transparent;
  color: var(--schedule-muted);
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
}

.view-tab.is-active {
  border-color: var(--schedule-line);
  background: #fff;
  color: var(--schedule-accent);
  box-shadow: 0 1px 2px #0f172a0d;
  font-weight: 700;
}

.schedule-count,
.schedule-legend,
.schedule-empty {
  color: var(--schedule-muted);
  font-size: 0.72rem;
  font-weight: 500;
}

.schedule-scroll {
  max-height: var(--schedule-grid-max-height, 44rem);
  overflow: auto;
}

.schedule-grid {
  display: grid;
  grid-template-columns: 4.25rem repeat(var(--staff-count), minmax(9.75rem, 1fr));
  width: max(100%, calc(4.25rem + 9.75rem * var(--staff-count)));
}

.schedule-corner,
.staff-heading {
  position: sticky;
  z-index: 2;
  top: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 3.05rem;
  padding: 0.5rem 0.5625rem;
  border: 0;
  border-right: 1px solid var(--schedule-line);
  border-bottom: 1px solid var(--schedule-line);
  background: var(--schedule-surface-alt);
  color: var(--schedule-ink);
  font-size: 0.75rem;
  font-weight: 700;
  text-align: left;
}

.staff-heading {
  cursor: pointer;
}

.staff-heading:hover {
  background: var(--schedule-line);
}

.staff-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.schedule-corner,
.time-rail {
  left: 0;
  z-index: 2;
}

.schedule-corner {
  z-index: 3;
  color: var(--schedule-muted);
}

.staff-avatar {
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  width: 1.625rem;
  height: 1.625rem;
  border-radius: 0.45rem;
  color: var(--schedule-ink);
  font-size: 0.62rem;
  font-weight: 600;
}

.staff-avatar-sm {
  width: 1.375rem;
  height: 1.375rem;
  border-radius: 0.375rem;
  font-size: 0.6rem;
  font-weight: 700;
}

.time-rail,
.staff-lane {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: repeat(var(--slot-count), var(--schedule-slot-height));
  border-right: 1px solid var(--schedule-line);
}

.time-rail {
  position: sticky;
  background: var(--schedule-surface-subtle);
}

.time-label {
  grid-column: 1;
  padding: 0.23rem 0.5rem;
  border-top: 1px solid var(--schedule-line);
  color: var(--schedule-muted);
  text-align: right;
  white-space: nowrap;
  font-size: 0.68rem;
  font-variant-numeric: tabular-nums;
}

.staff-lane {
  background:
    repeating-linear-gradient(to bottom, var(--schedule-line) 0 1px, transparent 1px calc(4 * var(--schedule-slot-height))),
    repeating-linear-gradient(to bottom, var(--schedule-surface-alt) 0 1px, transparent 1px var(--schedule-slot-height)),
    #fff;
}

.open-slot-target {
  grid-column: 1;
  border: 0;
  padding: 0;
  background: transparent;
  cursor: pointer;
}

.open-slot-target:hover {
  background: #eef2ff99;
}

.current-time-label,
.current-time-line {
  position: absolute;
  top: calc(var(--time-row) * var(--schedule-slot-height));
  pointer-events: none;
}

.current-time-line {
  z-index: 3;
  inset-inline: 0;
  border-top: 2px solid var(--schedule-now);
}

.current-time-label {
  right: 0.375rem;
  z-index: 4;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 3rem;
  height: 1.25rem;
  padding: 0 0.35rem;
  transform: translateY(-50%);
  border-radius: 0.3125rem;
  background: var(--schedule-now);
  color: #fff;
  font-size: 0.6875rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

[data-status='confirmed'] {
  --status-dot: #059669;
  --status-fill: #ecfdf5;
  --status-border: #a7f3d0;
  --status-title: #064e3b;
}

[data-status='pending'] {
  --status-dot: #d97706;
  --status-fill: #fffbeb;
  --status-border: #fde68a;
  --status-title: #78350f;
}

[data-status='completed'],
.appointment-entry.is-elapsed-full {
  --status-dot: #9333ea;
  --status-fill: #f3e8ff;
  --status-border: #e9d5ff;
  --status-title: #581c87;
}

[data-status='elapsed'] {
  --status-dot: #9333ea;
  --status-fill: #f3e8ff;
}

[data-status='blocked'] {
  --status-dot: #64748b;
  --status-fill: repeating-linear-gradient(135deg, #f1f5f9 0 5px, #e2e8f0 5px 6px);
  --status-border: #cbd5e1;
  --status-title: #334155;
}

.appointment-entry {
  position: relative;
  z-index: 1;
  grid-column: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;
  margin: 2px 0.3125rem;
  padding: 0.1875rem 0.85rem 0.15rem 0.5625rem;
  overflow: hidden;
  border: 1px solid var(--status-border);
  border-radius: 0.34rem;
  background: var(--status-fill);
  box-shadow: inset 3px 0 0 var(--status-dot);
  color: var(--schedule-ink);
  text-align: left;
  line-height: 1.2;
  cursor: pointer;
}

.appointment-entry:hover,
.appointment-entry:focus-visible {
  z-index: 2;
  border-color: var(--status-dot);
}

.elapsed-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 0;
  border-bottom: 1px solid #d8b4fe;
  background: #f3e8ff;
  box-shadow: inset 3px 0 0 #9333ea;
  pointer-events: none;
}

.appointment-entry > :not(.elapsed-overlay) {
  position: relative;
  z-index: 1;
}

.appointment-entry::after {
  position: absolute;
  top: 0.375rem;
  right: 0.3125rem;
  z-index: 1;
  width: 0.3125rem;
  height: 0.3125rem;
  border-radius: 50%;
  background: var(--status-dot);
  content: '';
}

.appointment-title {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--status-title, var(--schedule-ink));
  font-size: 0.72rem;
  font-weight: 700;
}

.appointment-customer {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  max-width: 100%;
  margin-top: 0.125rem;
}

.customer-avatar {
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  width: 0.75rem;
  height: 0.75rem;
  border-radius: 50%;
  color: var(--schedule-ink);
  font-size: 0.44rem;
  font-weight: 700;
}

.customer-avatar-lg {
  width: 1.375rem;
  height: 1.375rem;
  font-size: 0.6rem;
}

.customer-name,
.appointment-time,
.appointment-meta {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--schedule-muted);
  font-size: 0.64rem;
}

.appointment-time,
.appointment-meta {
  margin-top: 0.1rem;
}

.appointment-time {
  font-variant-numeric: tabular-nums;
}

.appointment-compact {
  padding-top: 0;
  padding-bottom: 0;
  line-height: 1.05;
}

.appointment-compact .appointment-title {
  font-size: 0.54rem;
}

.appointment-compact .appointment-customer {
  margin-top: 0;
  gap: 0.2rem;
}

.appointment-compact .customer-avatar {
  width: 0.5625rem;
  height: 0.5625rem;
  font-size: 0.36rem;
}

.appointment-compact .customer-name {
  font-size: 0.5rem;
}

.appointment-compact .appointment-time,
.appointment-compact .appointment-meta {
  display: none;
}

.appointment-calendar :where(button, input, [tabindex]):focus-visible {
  outline: 2px solid var(--schedule-accent);
  outline-offset: -2px;
}

.schedule-footer {
  padding: 0.75rem clamp(0.75rem, 2vw, 1.3125rem);
  border-top: 1px solid var(--schedule-line);
  background: #fff;
}

.schedule-legend li {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}

.schedule-legend li::before {
  width: 0.4375rem;
  height: 0.4375rem;
  border-radius: 50%;
  background: var(--status-dot);
  content: '';
}

.schedule-legend li[data-status='elapsed']::before {
  width: 0.625rem;
  height: 0.5rem;
  border: 1px solid #d8b4fe;
  border-radius: 0.125rem;
  background: #f3e8ff;
}

.schedule-legend li[data-status='blocked']::before {
  border: 1px solid var(--status-dot);
  border-radius: 0.12rem;
  background: var(--status-fill);
}

.schedule-legend li[data-week='available']::before {
  border: 1px solid #818cf8;
  background: #c7d2fe;
}

.schedule-legend li[data-week='booked']::before {
  border: 1px solid #059669;
  background: #a7f3d0;
}

/* Week view */
.week-filter-bar {
  padding: 0.5rem clamp(0.75rem, 2vw, 1.3125rem);
  border-bottom: 1px solid var(--schedule-line);
  background: #fff;
}

.week-filter-label {
  color: var(--schedule-muted);
  font-size: 0.75rem;
  font-weight: 600;
}

.filter-pill {
  height: 1.75rem;
  padding: 0 0.65rem;
  border: 1px solid var(--schedule-control-border);
  border-radius: 0.4rem;
  background: #fff;
  color: var(--schedule-ink);
  font-size: 0.72rem;
  font-weight: 600;
  cursor: pointer;
}

.filter-pill.is-active {
  border-color: var(--schedule-tint-border);
  background: var(--schedule-tint);
  color: var(--schedule-accent);
  font-weight: 700;
}

.week-grid {
  display: grid;
  grid-template-columns: 7.25rem repeat(var(--staff-count), minmax(9.5rem, 1fr));
  width: max(100%, calc(7.25rem + 9.5rem * var(--staff-count)));
}

.week-corner,
.week-staff-heading {
  position: sticky;
  top: 0;
  z-index: 2;
  padding: 0.5rem 0.6rem;
  border-right: 1px solid var(--schedule-line);
  border-bottom: 1px solid var(--schedule-line);
  background: var(--schedule-surface-alt);
  font-size: 0.75rem;
  font-weight: 700;
}

.week-corner {
  left: 0;
  z-index: 3;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.week-corner-sub,
.week-axis-hours {
  color: var(--schedule-muted);
  font-size: 0.65rem;
  font-weight: 500;
}

.week-axis-hours {
  display: flex;
  justify-content: space-between;
  margin-top: 0.35rem;
  font-variant-numeric: tabular-nums;
}

.week-day-label {
  position: sticky;
  left: 0;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  padding: 0.75rem 0.75rem;
  border: 0;
  border-right: 1px solid var(--schedule-line);
  border-bottom: 1px solid var(--schedule-line);
  background: var(--schedule-surface-subtle);
  color: var(--schedule-ink);
  font-size: 0.78rem;
  font-weight: 700;
  text-align: left;
  cursor: pointer;
}

.week-day-label.is-today {
  background: var(--schedule-tint);
  color: var(--schedule-accent);
}

.week-today-tag {
  font-size: 0.65rem;
  font-weight: 600;
}

.week-cell {
  min-height: 5.5rem;
  padding: 0.65rem;
  border-right: 1px solid var(--schedule-line);
  border-bottom: 1px solid var(--schedule-line);
  background: #fff;
}

.week-cell.is-today {
  background: var(--schedule-surface-subtle);
}

.week-timeline-bar {
  display: flex;
  height: 0.5rem;
  overflow: hidden;
  border-radius: 0.25rem;
  background: var(--schedule-surface-alt);
}

.week-seg-available {
  background: #c7d2fe;
}

.week-seg-booked {
  background: #a7f3d0;
  border-inline: 1px solid #059669;
}

.week-seg-blocked {
  background: repeating-linear-gradient(135deg, #f1f5f9 0 3px, #e2e8f0 3px 4px);
}

.week-window-list {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.15rem;
  margin-top: 0.4rem;
}

.week-window-link {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--schedule-accent-hover);
  font-size: 0.68rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
}

.week-more-slots,
.week-empty-cell {
  color: var(--schedule-muted);
  font-size: 0.66rem;
}

/* Month view */
.month-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
}

.month-weekday {
  padding: 0.55rem 0.75rem;
  border-right: 1px solid var(--schedule-line);
  border-bottom: 1px solid var(--schedule-line);
  background: var(--schedule-surface-alt);
  color: var(--schedule-muted);
  font-size: 0.72rem;
  font-weight: 600;
}

.month-cell {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.25rem;
  min-height: 7.25rem;
  padding: 0.6rem 0.7rem;
  border: 0;
  border-right: 1px solid var(--schedule-line);
  border-bottom: 1px solid var(--schedule-line);
  background: #fff;
  color: var(--schedule-ink);
  text-align: left;
  cursor: pointer;
}

.month-cell:hover {
  background: var(--schedule-surface-subtle);
}

.month-cell.is-muted {
  background: var(--schedule-surface-subtle);
  color: var(--schedule-muted);
}

.month-cell.is-selected {
  background: var(--schedule-tint);
  box-shadow: inset 0 0 0 1px var(--schedule-accent);
}

.month-day-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.5rem;
  height: 1.5rem;
  padding: 0 0.35rem;
  border-radius: 0.35rem;
  font-size: 0.75rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.month-day-num.is-today {
  background: var(--schedule-accent);
  color: #fff;
}

.month-count {
  font-size: 0.72rem;
  font-weight: 600;
}

.month-none {
  color: var(--schedule-muted);
  font-size: 0.7rem;
}

.month-meta {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  color: var(--schedule-muted);
  font-size: 0.68rem;
}

.month-meta::before {
  width: 0.375rem;
  height: 0.375rem;
  border-radius: 50%;
  background: var(--status-dot);
  content: '';
}

/* Dialogs */
.dialog-title-icon {
  font-size: 1.25rem;
  color: var(--schedule-ink);
}

.dialog-title-text {
  color: var(--schedule-ink);
  font-size: 1.2rem;
  font-weight: 600;
}

.dialog-subtitle {
  color: var(--schedule-muted);
  font-size: 0.82rem;
}

.dialog-date-chip {
  display: flex;
  flex-direction: column;
  padding: 0.3rem 0.6rem;
  border-radius: 0.375rem;
  background: var(--schedule-surface-alt);
  color: var(--schedule-ink);
  font-size: 0.72rem;
  line-height: 1.25;
}

.dialog-date-chip-label {
  font-weight: 600;
}

.details-summary-card {
  padding: 0.85rem 0.95rem;
  border-radius: 0.45rem;
  background: var(--schedule-surface-subtle);
}

.details-service {
  color: var(--schedule-ink);
  font-size: 1.35rem;
  font-weight: 700;
  line-height: 1.2;
}

.details-customer {
  color: var(--schedule-muted);
  font-size: 0.875rem;
  font-weight: 500;
}

.details-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.25rem 0.6rem;
  border: 1px solid var(--schedule-control-border);
  border-radius: 0.45rem;
  background: var(--schedule-surface-alt);
  color: var(--schedule-ink);
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
}

.details-status-pill::before {
  width: 0.4rem;
  height: 0.4rem;
  border-radius: 50%;
  background: var(--status-dot);
  content: '';
}

.details-meta-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.85rem 1rem;
}

.details-meta-label {
  color: var(--schedule-muted);
  font-size: 0.75rem;
  font-weight: 600;
}

.details-meta-value {
  margin-top: 0.15rem;
  color: var(--schedule-ink);
  font-size: 0.875rem;
  font-weight: 600;
}

.availability-list {
  display: grid;
  border-top: 1px solid var(--schedule-line);
}

.availability-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.55rem 0.7rem;
  border-bottom: 1px solid var(--schedule-line);
}

.availability-row.is-next {
  border-radius: 0.375rem;
  background: var(--schedule-tint);
}

.availability-row.is-past {
  color: var(--schedule-muted);
}

.availability-range {
  font-size: 0.875rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.availability-past {
  font-size: 0.8rem;
}

.availability-book {
  min-width: 6.5rem;
}

.dialog-footer-bar {
  padding-top: 0.85rem;
  border-top: 1px solid var(--schedule-line);
}
</style>
