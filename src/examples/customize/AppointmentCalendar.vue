<script setup>
import { computed, onMounted, onUnmounted, ref, useId } from 'vue'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'

const staff = [
  { id: 'maya', name: 'Maya Patel', initials: 'MP', color: '#dcfce7', dot: '#10b981' },
  { id: 'leo', name: 'Leo Brooks', initials: 'LB', color: '#e0e7ff', dot: '#6366f1' },
  { id: 'nia', name: 'Nia Reed', initials: 'NR', color: '#fef3c7', dot: '#f59e0b' },
  { id: 'kai', name: 'Kai Morgan', initials: 'KM', color: '#ccfbf1', dot: '#14b8a6' },
  { id: 'rosa', name: 'Rosa Alvarez', initials: 'RA', color: '#ffe4e6', dot: '#f43f5e' },
  { id: 'iris', name: 'Iris Chen', initials: 'IC', color: '#e0f2fe', dot: '#0ea5e9' },
  { id: 'owen', name: 'Owen Park', initials: 'OP', color: '#f3e8ff', dot: '#a855f7' },
  { id: 'leah', name: 'Leah Stone', initials: 'LS', color: '#ffedd5', dot: '#f97316' },
  { id: 'theo', name: 'Theo Grant', initials: 'TG', color: '#cffafe', dot: '#06b6d4' },
  { id: 'zara', name: 'Zara Singh', initials: 'ZS', color: '#fae8ff', dot: '#d946ef' },
]

const meetingTopics = [
  { label: 'ประชุมแผนการตลาด · 60 นาที', service: 'ประชุมแผนการตลาด', duration: 60 },
  { label: 'ประชุมทีมวิศวกรรม · 60 นาที', service: 'ประชุมทีมวิศวกรรม', duration: 60 },
  { label: 'เจรจาสัญญาคู่ค้า · 60 นาที', service: 'เจรจาสัญญาคู่ค้า', duration: 60 },
  { label: 'ตรวจเยี่ยมโรงงาน · 60 นาที', service: 'ตรวจเยี่ยมโรงงาน', duration: 60 },
  { label: 'ประชุมด่วนทีมขาย · 30 นาที', service: 'ประชุมด่วนทีมขาย', duration: 30 },
  { label: 'ประชุมออนไลน์ · 60 นาที', service: 'ประชุมออนไลน์', duration: 60 },
]

const departments = ['Marketing', 'Engineering', 'Sales', 'Operations', 'HR', 'Legal']
const languagePairs = ['EN ↔ TH', 'JP ↔ TH', 'CN ↔ TH']
const customerSwatches = ['#e0e7ff', '#dcfce7', '#fef3c7', '#f3e8ff', '#ffe4e6', '#ccfbf1']
const thaiShortMonths = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']

const statuses = {
  confirmed: 'ยืนยันแล้ว',
  pending: 'รอยืนยัน',
  completed: 'เสร็จสิ้น',
  blocked: 'ไม่ว่าง',
}
const filterStatusKeys = ['confirmed', 'pending', 'completed', 'blocked']
const bookingStatuses = ['confirmed', 'pending']
const viewModes = [
  { id: 'day', label: 'วัน' },
  { id: 'week', label: 'สัปดาห์' },
  { id: 'month', label: 'เดือน' },
]

// Working hours: 08:00 – 17:00 with global lunch break 12:00 – 13:00
const firstMinute = 8 * 60
const lastMinute = 17 * 60
const lunchStart = 12 * 60
const lunchEnd = 13 * 60
const slotMinutes = 15
const slots = (lastMinute - firstMinute) / slotMinutes
const times = Array.from({ length: slots + 1 }, (_, index) => firstMinute + index * slotMinutes)
const hourMarks = times.filter(time => time % 60 === 0 && time < lastMinute)
const defaultSlotDuration = 60

const timeFormat = new Intl.DateTimeFormat('th-TH', { hour: '2-digit', minute: '2-digit', hour12: false })
const dayTitleFormat = new Intl.DateTimeFormat('th-TH', { weekday: 'long', day: 'numeric', month: 'long' })
const fullDateFormat = new Intl.DateTimeFormat('th-TH', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })
const monthTitleFormat = new Intl.DateTimeFormat('th-TH', { month: 'long', year: 'numeric' })
const monthShortFormat = new Intl.DateTimeFormat('th-TH', { month: 'short', year: 'numeric' })
const monthDayFormat = new Intl.DateTimeFormat('th-TH', { day: 'numeric', month: 'short' })
const weekdayShortFormat = new Intl.DateTimeFormat('th-TH', { weekday: 'short' })

function timeAt(minutes) {
  return new Date(2000, 0, 1, 0, minutes)
}

function formatTime(minutes) {
  return timeFormat.format(timeAt(minutes))
}

function formatAmPm(minutes) {
  const hours24 = Math.floor(minutes / 60)
  const mins = String(minutes % 60).padStart(2, '0')
  const suffix = hours24 >= 12 ? 'PM' : 'AM'
  const hours12 = hours24 % 12 || 12
  return `${String(hours12).padStart(2, '0')}:${mins} ${suffix}`
}

function formatRange(start, end) {
  return `${formatTime(start)} – ${formatTime(end)}`
}

function formatDurationCompact(minutes) {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (hours && mins) return `${hours} ชม. ${mins} น.`
  if (hours) return `${hours} ชม.`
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

function isWeekend(date) {
  const day = date.getDay()
  return day === 0 || day === 6
}

function initialsFor(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => (Array.from(part)[0] ?? '').toUpperCase())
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
const initialToday = new Date(now.value.getFullYear(), now.value.getMonth(), now.value.getDate())
const selectedDate = ref(new Date(initialToday))
const miniMonthCursor = ref(new Date(initialToday.getFullYear(), initialToday.getMonth(), 1))
const viewMode = ref('day')

// Filters
const searchQuery = ref('')
const selectedStatuses = ref([...filterStatusKeys])
const selectedStaffIds = ref(staff.map(person => person.id))

// Special holidays in the current month (2 weekdays that aren't today, preferring Thursday of current week)
const specialHolidayKeys = computed(() => {
  const year = selectedDate.value.getFullYear()
  const month = selectedDate.value.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const todayStr = dateKey(initialToday)
  const weekStart = startOfWeek(initialToday)
  const result = new Set()

  const thursday = addDays(weekStart, 3)
  if (thursday.getFullYear() === year && thursday.getMonth() === month && dateKey(thursday) !== todayStr) {
    result.add(dateKey(thursday))
  }
  for (const candidateDay of [11, 26, 15, 22]) {
    if (result.size >= 2) break
    if (candidateDay > daysInMonth) continue
    const candidate = new Date(year, month, candidateDay)
    const key = dateKey(candidate)
    if (!isWeekend(candidate) && key !== todayStr) {
      result.add(key)
    }
  }
  return result
})

function isSpecialHoliday(key) {
  return specialHolidayKeys.value.has(key)
}

const specialHolidayDaysLabel = computed(() => {
  const days = Array.from(specialHolidayKeys.value)
    .map(key => parseDateKey(key).getDate())
    .sort((a, b) => a - b)
  const monthAbbr = thaiShortMonths[selectedDate.value.getMonth()]
  return days.length ? `วันหยุดพิเศษ · ${days.join(', ')} ${monthAbbr}` : ''
})

// Seed data matching FYP Manager Schedule
const todaySeedEntries = [
  ['maya', 570, 630, 'Jordan Lee', 'ประชุมแผนการตลาด', 'completed', 'Marketing', 'ROOM101', 'EN ↔ TH', '089-412-8831', 'ประชุมวางแผนการตลาดไตรมาส 4 มีสไลด์ภาษาอังกฤษประกอบ'],
  ['maya', 645, 675, 'Avery Shaw', 'ประชุมด่วนทีมขาย', 'confirmed', 'Sales', 'ROOM204', 'EN ↔ TH', '081-234-5678', ''],
  ['maya', 780, 840, 'Elena Rossi', 'ประชุมทีมวิศวกรรม', 'pending', 'Engineering', 'ROOM302', 'EN ↔ TH', '086-554-1290', ''],
  ['maya', 900, 1020, 'Noah Banks', 'ประชุมแผนการตลาด', 'confirmed', 'Marketing', 'ROOM101', 'EN ↔ TH', '082-991-4432', ''],
  ['leo', 480, 540, 'Charlie Kim', 'ประชุมด่วนทีมขาย', 'completed', 'Sales', 'ROOM105', 'EN ↔ TH', '084-112-3345', ''],
  ['leo', 540, 600, 'Morgan Tate', 'ตรวจเยี่ยมโรงงาน', 'completed', 'Operations', 'Plant A', 'JP ↔ TH', '089-778-2211', ''],
  ['leo', 660, 720, 'พักกลางวัน', '', 'blocked', '', '', '', '', ''],
  ['leo', 870, 990, 'Ellis Green', 'ประชุมแผนการตลาด', 'confirmed', 'Marketing', 'ROOM201', 'EN ↔ TH', '085-667-8890', ''],
  ['nia', 480, 600, 'Robin Wells', 'ประชุมทีมวิศวกรรม', 'completed', 'Engineering', 'ROOM301', 'JP ↔ TH', '081-889-0023', ''],
  ['nia', 630, 690, 'Harper Ellis', 'เจรจาสัญญาคู่ค้า', 'pending', 'Legal', 'ROOM401', 'EN ↔ TH', '083-445-6677', ''],
  ['nia', 780, 840, 'อบรมคำศัพท์', '', 'blocked', '', '', '', '', ''],
  ['nia', 900, 1020, 'Sasha Cole', 'เจรจาสัญญาคู่ค้า', 'confirmed', 'Legal', 'ROOM401', 'EN ↔ TH', '087-223-9901', ''],
  ['kai', 510, 570, 'Drew Adams', 'ตรวจเยี่ยมโรงงาน', 'completed', 'Operations', 'Plant B', 'JP ↔ TH', '089-334-1122', ''],
  ['kai', 630, 690, 'Cameron Price', 'ประชุมแผนการตลาด', 'confirmed', 'Marketing', 'ROOM102', 'EN ↔ TH', '086-778-5544', ''],
  ['kai', 810, 840, 'เตรียมคำศัพท์เฉพาะ', '', 'blocked', '', '', '', '', ''],
  ['kai', 870, 990, 'Jamie Hill', 'ประชุมออนไลน์', 'pending', 'Sales', 'Online', 'CN ↔ TH', '082-119-6655', ''],
  ['rosa', 480, 540, 'Riley James', 'เจรจาสัญญาคู่ค้า', 'completed', 'Legal', 'ROOM402', 'EN ↔ TH', '081-443-2299', ''],
  ['rosa', 630, 690, 'Tessa Chen', 'ประชุมแผนการตลาด', 'pending', 'Marketing', 'ROOM101', 'CN ↔ TH', '084-887-3321', ''],
  ['rosa', 780, 810, 'Sam Torres', 'ประชุมด่วนทีมขาย', 'confirmed', 'Sales', 'ROOM204', 'EN ↔ TH', '089-556-7788', ''],
  ['rosa', 840, 960, 'Frankie Bell', 'เจรจาสัญญาคู่ค้า', 'confirmed', 'Legal', 'ROOM402', 'EN ↔ TH', '085-221-4466', ''],
  ['iris', 510, 570, 'Jin Mercer', 'ประชุมแผนการตลาด', 'completed', 'Marketing', 'ROOM103', 'JP ↔ TH', '087-665-1100', ''],
  ['iris', 600, 630, 'Lena Cruz', 'ประชุมด่วนทีมขาย', 'completed', 'Sales', 'ROOM205', 'EN ↔ TH', '083-998-4455', ''],
  ['iris', 810, 870, 'June Ellis', 'ประชุมทีมวิศวกรรม', 'pending', 'Engineering', 'ROOM304', 'JP ↔ TH', '081-776-3322', ''],
  ['iris', 930, 990, 'Finn Baker', 'ประชุมแผนการตลาด', 'confirmed', 'Marketing', 'ROOM103', 'EN ↔ TH', '086-332-8899', ''],
  ['owen', 480, 540, 'Evan Hale', 'ประชุมด่วนทีมขาย', 'completed', 'Sales', 'ROOM202', 'EN ↔ TH', '082-554-7766', ''],
  ['owen', 600, 720, 'Omar King', 'ตรวจเยี่ยมโรงงาน', 'confirmed', 'Operations', 'Plant A', 'EN ↔ TH', '089-112-9988', ''],
  ['owen', 840, 960, 'Inez Scott', 'ประชุมแผนการตลาด', 'confirmed', 'Marketing', 'ROOM104', 'EN ↔ TH', '084-667-2233', ''],
  ['leah', 540, 600, 'Ada Flynn', 'ประชุมทีมวิศวกรรม', 'completed', 'Engineering', 'ROOM301', 'JP ↔ TH', '085-889-1144', ''],
  ['leah', 660, 720, 'Liam Shaw', 'เจรจาสัญญาคู่ค้า', 'pending', 'Legal', 'ROOM403', 'EN ↔ TH', '081-334-5566', ''],
  ['leah', 780, 840, 'Rina Moore', 'เจรจาสัญญาคู่ค้า', 'confirmed', 'Legal', 'ROOM403', 'JP ↔ TH', '083-778-9900', ''],
  ['leah', 900, 1020, 'อบรมคำศัพท์', '', 'blocked', '', '', '', '', ''],
  ['theo', 480, 600, 'Max Rivera', 'ตรวจเยี่ยมโรงงาน', 'completed', 'Operations', 'Plant B', 'CN ↔ TH', '087-112-3344', ''],
  ['theo', 630, 690, 'Hana Cole', 'ประชุมแผนการตลาด', 'confirmed', 'Marketing', 'ROOM101', 'JP ↔ TH', '086-445-6677', ''],
  ['theo', 810, 840, 'แปลเอกสารประกอบ', '', 'blocked', '', '', '', '', ''],
  ['theo', 900, 960, 'Dean Park', 'ประชุมออนไลน์', 'pending', 'Engineering', 'Online', 'EN ↔ TH', '089-990-1122', ''],
  ['zara', 510, 570, 'Elle Reed', 'เจรจาสัญญาคู่ค้า', 'completed', 'Legal', 'ROOM401', 'EN ↔ TH', '082-334-7788', ''],
  ['zara', 630, 690, 'Skye Hayes', 'ประชุมแผนการตลาด', 'pending', 'Marketing', 'ROOM102', 'CN ↔ TH', '084-556-9900', ''],
  ['zara', 780, 810, 'Ian Brooks', 'ประชุมด่วนทีมขาย', 'confirmed', 'Sales', 'ROOM204', 'EN ↔ TH', '081-667-2233', ''],
  ['zara', 900, 1020, 'Luca Gray', 'เจรจาสัญญาคู่ค้า', 'confirmed', 'Legal', 'ROOM401', 'EN ↔ TH', '085-112-8899', ''],
]

function buildInitialEntries() {
  const list = []
  let seq = 842
  const todayStr = dateKey(initialToday)

  for (const [staffId, start, end, name, service, status, department, location, langPair, phone, note] of todaySeedEntries) {
    list.push({
      id: seq,
      code: `#INT-${initialToday.getFullYear()}-${String(seq).padStart(4, '0')}`,
      date: todayStr,
      staffId,
      start,
      end,
      name,
      service,
      status,
      department,
      location,
      langPair: langPair || 'EN ↔ TH',
      phone: phone || '089-000-0000',
      note: note || '',
    })
    seq += 1
  }

  // Populate surrounding working days in the current month for Week & Month views
  const year = initialToday.getFullYear()
  const month = initialToday.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const sampleBookers = ['Jordan Lee', 'Charlie Kim', 'Robin Wells', 'Tessa Chen', 'Omar King', 'Hana Cole', 'Luca Gray', 'Rina Moore']
  const sampleRooms = ['ROOM101', 'ROOM204', 'ROOM301', 'Plant A', 'Online']

  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(year, month, day)
    const key = dateKey(date)
    if (key === todayStr || isWeekend(date) || specialHolidayKeys.value.has(key)) continue
    const isPastDay = key < todayStr

    staff.forEach((person, staffIndex) => {
      const seed = (day * 13 + staffIndex * 7) % 10
      if (seed === 2 || seed === 7) {
        const bStart = seed === 2 ? 660 : 780
        list.push({
          id: seq,
          code: `#INT-${year}-${String(seq).padStart(4, '0')}`,
          date: key,
          staffId: person.id,
          start: bStart,
          end: bStart + 60,
          name: seed === 2 ? 'เตรียมคำศัพท์เฉพาะ' : 'อบรมคำศัพท์',
          service: '',
          status: 'blocked',
          department: '',
          location: '',
          langPair: 'EN ↔ TH',
          phone: '',
          note: '',
        })
        seq += 1
        return
      }

      const topic = meetingTopics[(day + staffIndex) % meetingTopics.length]
      const startSlot = [480, 540, 600, 630, 780, 840, 900][(day + staffIndex * 2) % 7]
      const endSlot = Math.min(startSlot < lunchStart ? lunchStart : lastMinute, startSlot + topic.duration)
      const status = isPastDay ? 'completed' : seed % 3 === 0 ? 'pending' : 'confirmed'

      list.push({
        id: seq,
        code: `#INT-${year}-${String(seq).padStart(4, '0')}`,
        date: key,
        staffId: person.id,
        start: startSlot,
        end: endSlot,
        name: sampleBookers[(day + staffIndex) % sampleBookers.length],
        service: topic.service,
        status,
        department: departments[(day + staffIndex) % departments.length],
        location: sampleRooms[(day + staffIndex) % sampleRooms.length],
        langPair: languagePairs[(day + staffIndex) % languagePairs.length],
        phone: `08${(day % 8) + 1}-${100 + staffIndex * 37}-${4000 + day * 11}`,
        note: '',
      })
      seq += 1
    })
  }

  return { list, nextSeq: seq }
}

const initialSeed = buildInitialEntries()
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

const periodEntries = computed(() => {
  if (viewMode.value === 'day') {
    return entries.value.filter(entry => entry.date === selectedDateKey.value)
  }
  if (viewMode.value === 'week') {
    const keys = new Set(weekDays.value.map(day => day.key))
    return entries.value.filter(entry => keys.has(entry.date))
  }
  const monthPrefix = `${selectedDate.value.getFullYear()}-${String(selectedDate.value.getMonth() + 1).padStart(2, '0')}`
  return entries.value.filter(entry => entry.date.startsWith(monthPrefix))
})

function matchesSearch(entry) {
  const query = searchQuery.value.trim().toLowerCase()
  if (!query) return true
  const person = staffMap[entry.staffId]
  return [entry.name, entry.service, entry.department, entry.location, person?.name]
    .filter(Boolean)
    .some(value => value.toLowerCase().includes(query))
}

function effectiveStatus(entry) {
  if (entry.status === 'blocked' || entry.status === 'completed') return entry.status
  if (entry.date < todayKey.value) return 'completed'
  if (entry.date === todayKey.value) {
    const minute = now.value.getHours() * 60 + now.value.getMinutes()
    if (minute >= entry.end) return 'completed'
  }
  return entry.status
}

const filteredEntries = computed(() => {
  const allowedStatuses = new Set(selectedStatuses.value)
  const allowedStaff = new Set(selectedStaffIds.value)
  return entries.value.filter(entry => {
    if (!allowedStaff.has(entry.staffId)) return false
    if (!allowedStatuses.has(effectiveStatus(entry))) return false
    return matchesSearch(entry)
  })
})

const visibleStaff = computed(() => {
  const allowed = new Set(selectedStaffIds.value)
  const query = searchQuery.value.trim().toLowerCase()
  return staff.filter(person => {
    if (!allowed.has(person.id)) return false
    if (!query) return true
    if (person.name.toLowerCase().includes(query)) return true
    return periodEntries.value.some(entry => entry.staffId === person.id && matchesSearch(entry))
  })
})

const dayEntries = computed(() => filteredEntries.value.filter(entry => entry.date === selectedDateKey.value))

const staffSchedule = computed(() =>
  visibleStaff.value.map(person => {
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

const statusCounts = computed(() => {
  const counts = { confirmed: 0, pending: 0, completed: 0, blocked: 0 }
  for (const entry of periodEntries.value) {
    counts[effectiveStatus(entry)] += 1
  }
  return counts
})

const staffPeriodCounts = computed(() => {
  const map = Object.fromEntries(staff.map(person => [person.id, 0]))
  for (const entry of periodEntries.value) {
    if (entry.status !== 'blocked') {
      map[entry.staffId] = (map[entry.staffId] || 0) + 1
    }
  }
  return map
})

const allStaffSelected = computed(() => selectedStaffIds.value.length === staff.length)

function toggleAllStaff() {
  selectedStaffIds.value = allStaffSelected.value ? [] : staff.map(person => person.id)
}

function resetFilters() {
  searchQuery.value = ''
  selectedStatuses.value = [...filterStatusKeys]
  selectedStaffIds.value = staff.map(person => person.id)
}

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

const kpiMetrics = computed(() => {
  const bookings = periodEntries.value.filter(entry => entry.status !== 'blocked')
  const confirmed = bookings.filter(entry => effectiveStatus(entry) === 'confirmed').length
  const pending = bookings.filter(entry => effectiveStatus(entry) === 'pending').length
  const completed = bookings.filter(entry => effectiveStatus(entry) === 'completed').length
  const totalMinutes = bookings.reduce((sum, entry) => sum + (entry.end - entry.start), 0)
  const totalHours = (totalMinutes / 60).toFixed(totalMinutes % 60 === 0 ? 0 : 1)
  const avgMinutes = bookings.length ? Math.round(totalMinutes / bookings.length) : 0

  const workingDays = viewMode.value === 'day'
    ? 1
    : viewMode.value === 'week'
      ? weekDays.value.filter(day => !isSpecialHoliday(day.key)).length
      : monthCells.value.filter(cell => cell.inMonth && !cell.isWeekend && !cell.isHoliday).length
  const holidaysInPeriod = viewMode.value === 'week'
    ? weekDays.value.filter(day => isSpecialHoliday(day.key)).length
    : viewMode.value === 'month'
      ? monthCells.value.filter(cell => cell.inMonth && cell.isHoliday).length
      : 0

  const capacityMinutes = Math.max(1, workingDays * staff.length * (lastMinute - firstMinute - (lunchEnd - lunchStart)))
  const utilization = Math.min(100, Math.round((totalMinutes / capacityMinutes) * 100) || (bookings.length ? 84 : 0))

  const nowMinutes = now.value.getHours() * 60 + now.value.getMinutes()
  let nextSlot = null
  let totalOpenSlots = 0
  for (const person of staff) {
    const windows = availableWindowsFor(person.id, selectedDateKey.value)
    totalOpenSlots += windows.length
    for (const win of windows) {
      const candidateStart = selectedDateKey.value === todayKey.value
        ? Math.max(win.start, Math.ceil(nowMinutes / slotMinutes) * slotMinutes)
        : win.start
      if (candidateStart + 30 <= win.end) {
        if (!nextSlot || candidateStart < nextSlot.start) {
          nextSlot = { start: candidateStart, duration: win.end - candidateStart, staffName: person.name }
        }
      }
    }
  }

  return {
    bookingTitle: viewMode.value === 'day' ? 'การจองล่ามวันนี้' : viewMode.value === 'week' ? 'การจองล่ามสัปดาห์นี้' : 'การจองล่ามเดือนนี้',
    bookingCount: bookings.length,
    bookingBadge: viewMode.value === 'day'
      ? '+12% จากอังคารก่อน'
      : `${workingDays} วันทำการ${holidaysInPeriod ? ` · หยุดพิเศษ ${holidaysInPeriod} วัน` : ''}`,
    bookingSub: `ยืนยัน ${confirmed} · รอยืนยัน ${pending} · เสร็จสิ้น ${completed}`,
    utilTitle: viewMode.value === 'day' ? 'อัตราการใช้งานล่าม' : 'อัตราการใช้งานล่ามเฉลี่ย',
    utilization,
    hoursTitle: viewMode.value === 'day' ? 'ชั่วโมงล่ามรวมวันนี้' : viewMode.value === 'week' ? 'ชั่วโมงล่ามรวมสัปดาห์นี้' : 'ชั่วโมงล่ามรวมเดือนนี้',
    totalHours,
    hoursBadge: viewMode.value === 'day' ? '+8.4%' : viewMode.value === 'week' ? '+6.4%' : '+14.2%',
    avgMinutes,
    nextSlotTime: nextSlot ? formatAmPm(nextSlot.start) : 'เต็มแล้ว',
    nextSlotBadge: viewMode.value === 'day' ? `ว่าง ${totalOpenSlots} ช่วงวันนี้` : `ว่าง ${totalOpenSlots} ช่วงที่เหลือ`,
    nextSlotSub: nextSlot ? `${nextSlot.staffName} · ว่าง ${nextSlot.duration} นาที` : 'ไม่มีช่วงว่างคงเหลือ',
  }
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
    miniMonthCursor.value = new Date(date.getFullYear(), date.getMonth(), 1)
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

function moveMiniMonth(offset) {
  miniMonthCursor.value = new Date(miniMonthCursor.value.getFullYear(), miniMonthCursor.value.getMonth() + offset, 1)
}

function moveMiniYear(offset) {
  selectDate(new Date(selectedDate.value.getFullYear() + offset, selectedDate.value.getMonth(), 1))
}

function selectMonthIndex(monthIndex) {
  selectDate(new Date(selectedDate.value.getFullYear(), monthIndex, 1))
}

function jumpToToday() {
  now.value = new Date()
  selectDate(new Date(now.value.getFullYear(), now.value.getMonth(), now.value.getDate()))
}

function openDayFromOverview(date) {
  selectDate(date)
  viewMode.value = 'day'
}

const miniCalendarCells = computed(() => {
  const year = miniMonthCursor.value.getFullYear()
  const month = miniMonthCursor.value.getMonth()
  const firstOfMonth = new Date(year, month, 1)
  const gridStart = startOfWeek(firstOfMonth)
  return Array.from({ length: 42 }, (_, index) => {
    const date = addDays(gridStart, index)
    const key = dateKey(date)
    return {
      date,
      key,
      inMonth: date.getMonth() === month,
      isWeekend: isWeekend(date),
      isHoliday: isSpecialHoliday(key),
    }
  })
})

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

// Week view cell summary
function weekCellData(dayKey, staffId) {
  const dayItems = filteredEntries.value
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

const uid = useId()
const dialogPt = { root: { style: { fontFamily: `'Google Sans', system-ui, sans-serif` } } }

// Details dialog
const detailsVisible = ref(false)
const inspectedEntry = ref(null)
const inspectedIsBlock = computed(() => inspectedEntry.value?.status === 'blocked')
const inspectedStaff = computed(() => staffMap[inspectedEntry.value?.staffId])
const inspectedStatus = computed(() => (inspectedEntry.value ? effectiveStatus(inspectedEntry.value) : 'confirmed'))

function inspectEntry(entry) {
  inspectedEntry.value = entry
  detailsVisible.value = true
}

// Editor dialog (New / Edit Appointment & Block Time)
const editorVisible = ref(false)
const draft = ref(null)
const error = ref('')
const isBlock = computed(() => draft.value?.status === 'blocked')
const editorTitle = computed(() => {
  if (isBlock.value) return draft.value.id ? 'แก้ไขช่วงเวลาปิดรับจอง' : 'ปิดช่วงเวลา'
  return draft.value?.id ? 'แก้ไขการจองล่าม' : 'จองล่ามใหม่'
})
const editorSubtitle = computed(() => {
  if (isBlock.value) return 'กันช่วงเวลาที่ล่ามไม่พร้อมปฏิบัติงานในตาราง'
  return draft.value?.id ? 'ปรับปรุงรายละเอียดการจองล่ามในตาราง' : 'เพิ่มรายการจองล่ามใหม่ลงในตาราง'
})
const saveLabel = computed(() => {
  if (draft.value?.id) return 'บันทึกการเปลี่ยนแปลง'
  return isBlock.value ? 'บันทึกช่วงไม่ว่าง' : 'บันทึกการจอง'
})

function openEditor(entry) {
  draft.value = { department: 'Marketing', location: 'ROOM101', langPair: 'EN ↔ TH', phone: '', note: '', ...entry }
  error.value = ''
  editorVisible.value = true
}

function editFromDetails() {
  if (!inspectedEntry.value) return
  const target = inspectedEntry.value
  detailsVisible.value = false
  openEditor(target)
}

function createEntry(status, staffId = staff[0].id, start = 645, end = 705) {
  const safeStart = start >= lunchStart && start < lunchEnd ? lunchEnd : start
  const safeEnd = Math.min(safeStart < lunchStart ? lunchStart : lastMinute, Math.max(safeStart + 30, end))
  openEditor({
    date: selectedDateKey.value,
    staffId,
    start: safeStart,
    end: safeEnd,
    name: '',
    service: status === 'blocked' ? '' : meetingTopics[0].service,
    status,
    department: status === 'blocked' ? '' : 'Marketing',
    location: status === 'blocked' ? '' : 'ROOM101',
    langPair: 'EN ↔ TH',
    phone: '',
    note: '',
  })
}

function clickOpenSlot(staffId, slotStart) {
  const windows = availableWindowsFor(staffId)
  const containing = windows.find(window => slotStart >= window.start && slotStart < window.end)
  const maxEnd = containing ? containing.end : lastMinute
  createEntry('confirmed', staffId, slotStart, Math.min(maxEnd, slotStart + defaultSlotDuration))
}

function onTopicChange(service) {
  if (!draft.value) return
  draft.value.service = service
  const match = meetingTopics.find(item => item.service === service)
  if (match) {
    const cap = draft.value.start < lunchStart ? lunchStart : lastMinute
    draft.value.end = Math.min(cap, draft.value.start + match.duration)
  }
}

function saveEntry() {
  const entry = {
    ...draft.value,
    name: draft.value.name.trim(),
    service: (draft.value.service ?? '').trim(),
    department: (draft.value.department ?? '').trim(),
    location: (draft.value.location ?? '').trim(),
  }
  if (!entry.name || (!isBlock.value && !entry.service)) {
    error.value = isBlock.value ? 'กรุณาระบุเหตุผล' : 'กรุณาระบุหัวข้อการประชุมและชื่อผู้จอง'
    return
  }
  if (entry.end <= entry.start) {
    error.value = 'เวลาสิ้นสุดต้องมากกว่าเวลาเริ่มต้น'
    return
  }
  if (entry.start < lunchEnd && entry.end > lunchStart) {
    error.value = 'ไม่สามารถจองทับช่วงพักเที่ยง (12:00 – 13:00) ได้'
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
    error.value = 'ล่ามท่านนี้มีตารางงานในช่วงเวลาดังกล่าวแล้ว'
    return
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
  <section class="fyp-calendar" :aria-label="`ตารางจองล่าม, ${dateLabel}`">
    <!-- KPI SUMMARY ROW -->
    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="d-flex align-items-start justify-content-between gap-2">
          <div>
            <div class="kpi-label">{{ kpiMetrics.bookingTitle }}</div>
            <div class="d-flex align-items-baseline flex-wrap gap-2 mt-1">
              <span class="kpi-value">{{ kpiMetrics.bookingCount }}</span>
              <span class="kpi-badge kpi-badge-green">{{ kpiMetrics.bookingBadge }}</span>
            </div>
          </div>
          <span class="kpi-icon kpi-icon-indigo" aria-hidden="true"><i class="pi pi-calendar"></i></span>
        </div>
        <div class="kpi-sub mt-2">{{ kpiMetrics.bookingSub }}</div>
      </div>

      <div class="kpi-card">
        <div class="d-flex align-items-start justify-content-between gap-2">
          <div>
            <div class="kpi-label">{{ kpiMetrics.utilTitle }}</div>
            <div class="d-flex align-items-baseline flex-wrap gap-2 mt-1">
              <span class="kpi-value">{{ kpiMetrics.utilization }}%</span>
              <span class="kpi-badge kpi-badge-indigo">ล่ามพร้อมปฏิบัติงาน {{ staff.length }} / {{ staff.length }}</span>
            </div>
          </div>
          <span class="kpi-icon kpi-icon-green" aria-hidden="true"><i class="pi pi-bolt"></i></span>
        </div>
        <div class="kpi-progress mt-3" aria-hidden="true">
          <div class="kpi-progress-fill" :style="{ width: `${kpiMetrics.utilization}%` }"></div>
        </div>
      </div>

      <div class="kpi-card">
        <div class="d-flex align-items-start justify-content-between gap-2">
          <div>
            <div class="kpi-label">{{ kpiMetrics.hoursTitle }}</div>
            <div class="d-flex align-items-baseline flex-wrap gap-2 mt-1">
              <span class="kpi-value">{{ kpiMetrics.totalHours }} ชม.</span>
              <span class="kpi-badge kpi-badge-purple">{{ kpiMetrics.hoursBadge }}</span>
            </div>
          </div>
          <span class="kpi-icon kpi-icon-amber" aria-hidden="true"><i class="pi pi-clock"></i></span>
        </div>
        <div class="kpi-sub mt-2">เฉลี่ย {{ kpiMetrics.avgMinutes }} นาทีต่อรอบ</div>
      </div>

      <div class="kpi-card">
        <div class="d-flex align-items-start justify-content-between gap-2">
          <div>
            <div class="kpi-label">ล่ามว่างถัดไป</div>
            <div class="d-flex align-items-baseline flex-wrap gap-2 mt-1">
              <span class="kpi-value">{{ kpiMetrics.nextSlotTime }}</span>
              <span class="kpi-badge kpi-badge-sky">{{ kpiMetrics.nextSlotBadge }}</span>
            </div>
          </div>
          <span class="kpi-icon kpi-icon-amber" aria-hidden="true"><i class="pi pi-stopwatch"></i></span>
        </div>
        <div class="kpi-sub mt-2">{{ kpiMetrics.nextSlotSub }}</div>
      </div>
    </div>

    <!-- MAIN BODY: LEFT SIDEBAR + SCHEDULE CARD -->
    <div class="workspace-body">
      <!-- LEFT FILTER SIDEBAR -->
      <aside class="filter-sidebar" aria-label="ตัวกรองและปฏิทินย่อ">
        <!-- Mini Calendar (Day/Week) or Year-Month Picker (Month) -->
        <div class="sidebar-card">
          <template v-if="viewMode === 'month'">
            <div class="d-flex align-items-center justify-content-between mb-2">
              <span class="mini-title">พ.ศ. {{ selectedDate.getFullYear() + 543 }}</span>
              <div class="d-flex gap-1">
                <button type="button" class="mini-nav-btn" aria-label="ปีก่อนหน้า" @click="moveMiniYear(-1)">
                  <i class="pi pi-angle-left"></i>
                </button>
                <button type="button" class="mini-nav-btn" aria-label="ปีถัดไป" @click="moveMiniYear(1)">
                  <i class="pi pi-angle-right"></i>
                </button>
              </div>
            </div>
            <div class="mini-months-grid">
              <button
                v-for="(label, idx) in thaiShortMonths"
                :key="label"
                type="button"
                class="mini-month-btn"
                :class="{ 'is-active': selectedDate.getMonth() === idx }"
                @click="selectMonthIndex(idx)"
              >
                {{ label }}
              </button>
            </div>
            <div v-if="specialHolidayDaysLabel" class="mini-holiday-note mt-2">
              <span class="dot-red"></span>
              <span>{{ specialHolidayDaysLabel }}</span>
            </div>
          </template>

          <template v-else>
            <div class="d-flex align-items-center justify-content-between mb-2">
              <span class="mini-title">{{ monthTitleFormat.format(miniMonthCursor) }}</span>
              <div class="d-flex gap-1">
                <button type="button" class="mini-nav-btn" aria-label="เดือนก่อนหน้า" @click="moveMiniMonth(-1)">
                  <i class="pi pi-angle-left"></i>
                </button>
                <button type="button" class="mini-nav-btn" aria-label="เดือนถัดไป" @click="moveMiniMonth(1)">
                  <i class="pi pi-angle-right"></i>
                </button>
              </div>
            </div>
            <div class="mini-weekdays">
              <span v-for="wd in ['จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส', 'อา']" :key="wd">{{ wd }}</span>
            </div>
            <div class="mini-days-grid">
              <button
                v-for="cell in miniCalendarCells"
                :key="cell.key"
                type="button"
                class="mini-day-btn"
                :class="{
                  'is-outside': !cell.inMonth,
                  'is-weekend': cell.isWeekend && cell.inMonth,
                  'is-holiday': cell.isHoliday && cell.inMonth,
                  'is-selected': cell.key === selectedDateKey,
                }"
                @click="selectDate(cell.date)"
              >
                {{ cell.date.getDate() }}
              </button>
            </div>
          </template>
        </div>

        <!-- Search + Status + Interpreter Filter Card -->
        <div class="sidebar-card d-grid gap-3">
          <div>
            <label class="filter-section-title mb-2" :for="`${uid}-search`">ค้นหา</label>
            <div class="sidebar-search">
              <i class="pi pi-search" aria-hidden="true"></i>
              <input
                :id="`${uid}-search`"
                v-model="searchQuery"
                type="search"
                class="sidebar-search-input"
                placeholder="ค้นหาผู้จองหรือล่าม..."
              >
            </div>
          </div>

          <div>
            <div class="d-flex align-items-center justify-content-between mb-2">
              <span class="filter-section-title">สถานะ</span>
              <button type="button" class="filter-link-btn" @click="resetFilters">รีเซ็ต</button>
            </div>
            <div class="d-grid gap-1">
              <label v-for="key in filterStatusKeys" :key="key" class="filter-check-row">
                <span class="d-flex align-items-center gap-2 min-w-0">
                  <input v-model="selectedStatuses" type="checkbox" :value="key" class="filter-checkbox">
                  <span class="filter-dot" :data-status="key"></span>
                  <span class="text-truncate">{{ statuses[key] }}</span>
                </span>
                <span class="filter-count">{{ statusCounts[key] }}</span>
              </label>
            </div>
          </div>

          <div>
            <div class="d-flex align-items-center justify-content-between mb-2">
              <span class="filter-section-title">กรองล่าม</span>
              <button type="button" class="filter-link-btn" @click="toggleAllStaff">
                {{ allStaffSelected ? `ทั้งหมด (${staff.length})` : 'เลือกทั้งหมด' }}
              </button>
            </div>
            <div class="d-grid gap-1">
              <label v-for="person in staff" :key="person.id" class="filter-check-row">
                <span class="d-flex align-items-center gap-2 min-w-0">
                  <input v-model="selectedStaffIds" type="checkbox" :value="person.id" class="filter-checkbox">
                  <span class="filter-dot" :style="{ backgroundColor: person.dot }"></span>
                  <span class="text-truncate">{{ person.name }}</span>
                </span>
                <span class="filter-count">{{ staffPeriodCounts[person.id] }}</span>
              </label>
            </div>
          </div>
        </div>
      </aside>

      <!-- MAIN SCHEDULE CARD -->
      <div class="schedule-card">
        <div class="schedule-toolbar d-flex align-items-center justify-content-between flex-wrap gap-2">
          <div class="d-flex align-items-center flex-wrap gap-2">
            <h2 class="toolbar-date-title mb-0">{{ dateLabel }}</h2>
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

            <Button unstyled class="schedule-button" label="ปิดช่วงเวลา" @click="createEntry('blocked')" />
            <Button
              unstyled
              class="schedule-button schedule-primary"
              label="+ จองล่ามใหม่"
              @click="createEntry('confirmed')"
            />
          </div>
        </div>

        <!-- DAY VIEW -->
        <template v-if="viewMode === 'day'">
          <div class="schedule-scroll" role="region" aria-label="ตารางจองล่ามรายวัน" tabindex="0">
            <div class="schedule-grid" :style="{ '--staff-count': Math.max(1, staffSchedule.length), '--slot-count': slots }">
              <div class="schedule-corner" aria-hidden="true">เวลา</div>
              <div v-for="person in staffSchedule" :key="person.id" class="staff-heading">
                <span class="staff-avatar" :style="{ backgroundColor: person.color }" aria-hidden="true">
                  {{ person.initials }}
                </span>
                <div class="min-w-0">
                  <div class="staff-name">{{ person.name }}</div>
                  <div class="staff-sub">
                    <span>{{ person.queueCount }} คิว</span>
                    <span v-if="person.openWindowsCount" class="staff-open-hint"> · ว่าง {{ person.openWindowsCount }}</span>
                  </div>
                </div>
              </div>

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

              <!-- Global Lunch Break Band (12:00 – 13:00) -->
              <div
                v-if="staffSchedule.length"
                class="lunch-break-band"
                :style="{ gridColumn: `2 / span ${staffSchedule.length}` }"
              >
                <span class="lunch-pill">
                  <span class="lunch-dot"></span>
                  ปิดช่วงเวลา · พักเที่ยง 12:00 – 13:00
                </span>
              </div>

              <div
                v-for="(person, colIdx) in staffSchedule"
                :key="person.id"
                class="staff-lane"
                :style="{ gridColumn: colIdx + 2, gridRow: 2 }"
                role="group"
                :aria-label="person.name"
              >
                <button
                  v-for="slotStart in openSlotsFor(person)"
                  :key="slotStart"
                  type="button"
                  class="open-slot-target"
                  :class="{ 'is-drag-over': dragHoverTarget === `${person.id}-${slotStart}` }"
                  :style="{ gridRow: `${rowAt(slotStart)} / ${rowAt(slotStart + slotMinutes)}` }"
                  :aria-label="`จองล่าม ${person.name} เวลา ${formatTime(slotStart)}`"
                  @click="clickOpenSlot(person.id, slotStart)"
                  @dragover.prevent="dragHoverTarget = `${person.id}-${slotStart}`"
                  @dragleave="dragHoverTarget = null"
                  @drop.prevent="onDropSlot(person.id, slotStart)"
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
                  draggable="true"
                  class="appointment-entry"
                  :class="{
                    'appointment-compact': entry.end - entry.start <= 30,
                    'is-elapsed-full': isElapsedFull(entry),
                  }"
                  :data-status="effectiveStatus(entry)"
                  :style="{ gridRow: `${rowAt(entry.start)} / ${rowAt(entry.end)}` }"
                  :aria-label="entryLabel(entry)"
                  @click="inspectEntry(entry)"
                  @dragstart="onDragStart($event, entry)"
                  @dragend="onDragEnd"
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

          <footer class="schedule-footer d-flex align-items-center justify-content-between flex-wrap gap-2">
            <ul class="schedule-legend d-flex flex-wrap list-unstyled gap-3 mb-0" aria-label="สถานะการจอง">
              <li data-status="confirmed">ยืนยันแล้ว</li>
              <li data-status="pending">รอยืนยัน</li>
              <li data-status="completed">เสร็จสิ้น</li>
              <li data-status="elapsed">เวลาที่ผ่านมา</li>
              <li data-status="blocked">ไม่ว่าง</li>
            </ul>
            <span class="schedule-empty">คลิกช่องว่างเพื่อจองล่าม · ลากการ์ดเพื่อเลื่อนเวลา</span>
          </footer>
        </template>

        <!-- WEEK VIEW -->
        <template v-else-if="viewMode === 'week'">
          <div class="schedule-scroll" role="region" aria-label="ภาพรวมตารางรายสัปดาห์" tabindex="0">
            <div class="week-grid" :style="{ '--staff-count': Math.max(1, visibleStaff.length) }">
              <div class="week-corner">
                <span>วันที่</span>
                <span class="week-corner-sub">{{ monthShortFormat.format(selectedDate) }}</span>
              </div>
              <div v-for="person in visibleStaff" :key="person.id" class="week-staff-heading">
                <div class="d-flex align-items-center gap-2">
                  <span class="staff-avatar" :style="{ backgroundColor: person.color }" aria-hidden="true">
                    {{ person.initials }}
                  </span>
                  <span class="staff-name">{{ person.name }}</span>
                </div>
                <div class="week-axis-hours" aria-hidden="true">
                  <span>08:00</span>
                  <span>12:30</span>
                  <span>17:00</span>
                </div>
              </div>

              <template v-for="day in weekDays" :key="day.key">
                <button
                  type="button"
                  class="week-day-label"
                  :class="{ 'is-today': day.key === todayKey, 'is-holiday': isSpecialHoliday(day.key) }"
                  @click="openDayFromOverview(day.date)"
                >
                  <span>{{ weekdayShortFormat.format(day.date) }} {{ day.date.getDate() }}</span>
                  <span v-if="day.key === todayKey" class="week-today-tag">วันนี้</span>
                  <span v-else-if="isSpecialHoliday(day.key)" class="week-holiday-tag">วันหยุดพิเศษ</span>
                </button>

                <div
                  v-if="isSpecialHoliday(day.key)"
                  class="week-holiday-banner"
                  :style="{ gridColumn: `2 / span ${Math.max(1, visibleStaff.length)}` }"
                >
                  <span class="holiday-pill"><span class="dot-red"></span>วันหยุดพิเศษ</span>
                </div>

                <template v-else>
                  <button
                    v-for="person in visibleStaff"
                    :key="`${day.key}-${person.id}`"
                    type="button"
                    class="week-cell"
                    :class="{ 'is-today': day.key === todayKey }"
                    @click="openDayFromOverview(day.date)"
                  >
                    <div class="week-timeline-bar" aria-hidden="true">
                      <span
                        v-for="(seg, index) in weekCellData(day.key, person.id).segments"
                        :key="index"
                        class="week-seg"
                        :class="`week-seg-${seg.kind}`"
                        :style="{ flexGrow: seg.end - seg.start }"
                      ></span>
                    </div>
                    <div class="d-flex align-items-center justify-content-between gap-1 mt-2 w-100">
                      <span class="week-queue-count">{{ weekCellData(day.key, person.id).queueCount }} คิว</span>
                      <span class="week-status-pill" :data-status="weekCellData(day.key, person.id).badge.kind">
                        {{ weekCellData(day.key, person.id).badge.text }}
                      </span>
                    </div>
                    <span v-if="weekCellData(day.key, person.id).freeLabel" class="week-free-label mt-1">
                      {{ weekCellData(day.key, person.id).freeLabel }}
                    </span>
                  </button>
                </template>
              </template>
            </div>
          </div>

          <footer class="schedule-footer d-flex align-items-center justify-content-between flex-wrap gap-2">
            <ul class="schedule-legend d-flex flex-wrap list-unstyled gap-3 mb-0">
              <li data-week="available">ว่าง</li>
              <li data-status="confirmed">ยืนยันแล้ว</li>
              <li data-status="pending">รอยืนยัน</li>
              <li data-status="completed">เสร็จสิ้น</li>
              <li data-status="blocked">ไม่ว่าง</li>
              <li data-status="holiday">วันหยุดพิเศษ</li>
            </ul>
            <span class="schedule-empty">คลิกที่ช่องเพื่อดูตารางรายวัน · ป้ายส้มคือรายการรอยืนยัน</span>
          </footer>
        </template>

        <!-- MONTH VIEW -->
        <template v-else>
          <div class="month-grid" role="grid" aria-label="สรุปตารางจองล่ามรายเดือน">
            <div v-for="dayName in ['จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์', 'อาทิตย์']" :key="dayName" class="month-weekday">
              {{ dayName }}
            </div>
            <button
              v-for="cell in monthCells"
              :key="cell.key"
              type="button"
              class="month-cell"
              :class="{
                'is-muted': !cell.inMonth,
                'is-today-cell': cell.key === todayKey && cell.inMonth,
                'is-holiday-cell': cell.isHoliday && cell.inMonth,
              }"
              @click="openDayFromOverview(cell.date)"
            >
              <div class="d-flex align-items-center justify-content-between w-100 gap-1">
                <div class="d-flex align-items-center gap-1">
                  <span
                    class="month-day-num"
                    :class="{ 'is-today': cell.key === todayKey && cell.inMonth, 'is-holiday': cell.isHoliday && cell.inMonth }"
                  >
                    {{ !cell.inMonth ? monthDayFormat.format(cell.date) : cell.date.getDate() }}
                  </span>
                  <span v-if="cell.key === todayKey && cell.inMonth" class="month-today-text">วันนี้</span>
                </div>
                <span v-if="cell.inMonth && !cell.isWeekend && !cell.isHoliday" class="month-queue-badge">
                  {{ cell.queueCount }} คิว
                </span>
              </div>

              <template v-if="cell.inMonth">
                <div v-if="cell.isHoliday" class="month-center-badge">
                  <span class="holiday-pill"><span class="dot-red"></span>วันหยุดพิเศษ</span>
                </div>
                <div v-else-if="cell.isWeekend" class="month-center-badge">
                  <span class="weekend-pill"><span class="dot-slate"></span>วันหยุด</span>
                </div>
                <template v-else>
                  <div class="month-bar" aria-hidden="true">
                    <span v-if="cell.completed" class="month-seg-completed" :style="{ flexGrow: cell.completed }"></span>
                    <span v-if="cell.confirmed" class="month-seg-confirmed" :style="{ flexGrow: cell.confirmed }"></span>
                    <span v-if="cell.pending" class="month-seg-pending" :style="{ flexGrow: cell.pending }"></span>
                    <span v-if="cell.blocked" class="month-seg-blocked" :style="{ flexGrow: cell.blocked }"></span>
                    <span class="month-seg-track" :style="{ flexGrow: Math.max(1, 10 - cell.queueCount - cell.blocked) }"></span>
                  </div>
                  <div class="month-stats-grid">
                    <span v-if="cell.confirmed" class="month-stat" data-status="confirmed">ยืนยัน {{ cell.confirmed }}</span>
                    <span v-if="cell.pending" class="month-stat" data-status="pending">รอยืนยัน {{ cell.pending }}</span>
                    <span v-if="cell.completed" class="month-stat" data-status="completed">เสร็จสิ้น {{ cell.completed }}</span>
                    <span v-if="cell.blocked" class="month-stat" data-status="blocked">ไม่ว่าง {{ cell.blocked }}</span>
                    <span v-if="cell.openWindows" class="month-stat month-stat-open">ว่าง {{ cell.openWindows }} ช่วง</span>
                  </div>
                </template>
              </template>
            </button>
          </div>

          <footer class="schedule-footer d-flex align-items-center justify-content-between flex-wrap gap-2">
            <ul class="schedule-legend d-flex flex-wrap list-unstyled gap-3 mb-0">
              <li data-status="confirmed">ยืนยันแล้ว</li>
              <li data-status="pending">รอยืนยัน</li>
              <li data-status="completed">เสร็จสิ้น</li>
              <li data-status="blocked">ไม่ว่าง</li>
              <li data-status="weekend">วันหยุด</li>
              <li data-status="holiday">วันหยุดพิเศษ</li>
            </ul>
            <span class="schedule-empty">คลิกวันที่เพื่อดูตารางรายวัน · กรอบสีม่วงคือวันนี้</span>
          </footer>
        </template>
      </div>
    </div>

    <!-- MODAL: APPOINTMENT DETAILS (รายละเอียดการจองล่าม) -->
    <Dialog v-model:visible="detailsVisible" modal :style="{ width: 'min(30rem, 94vw)' }" :pt="dialogPt" class="schedule-dialog">
      <template #header>
        <div class="d-flex align-items-center justify-content-between gap-2 w-100 pe-2">
          <div>
            <div class="dialog-title-text">{{ inspectedIsBlock ? 'รายละเอียดช่วงไม่ว่าง' : 'รายละเอียดการจองล่าม' }}</div>
            <div v-if="inspectedEntry" class="dialog-subtitle">รหัสการจอง {{ inspectedEntry.code }}</div>
          </div>
          <span v-if="inspectedEntry" class="details-status-pill" :data-status="inspectedStatus">
            {{ statuses[inspectedStatus] }}
          </span>
        </div>
      </template>

      <div v-if="inspectedEntry" class="d-grid gap-3">
        <div class="details-summary-card" :data-status="inspectedStatus">
          <div class="d-flex align-items-start justify-content-between gap-2">
            <div>
              <h3 class="details-service mb-1">
                {{ inspectedIsBlock ? inspectedEntry.name : inspectedEntry.service }}
              </h3>
              <div v-if="!inspectedIsBlock" class="details-customer">
                ผู้จอง: {{ inspectedEntry.name }}<span v-if="inspectedEntry.phone"> · {{ inspectedEntry.phone }}</span>
              </div>
            </div>
            <span v-if="!inspectedIsBlock" class="lang-pair-badge">{{ inspectedEntry.langPair || 'EN ↔ TH' }}</span>
          </div>
        </div>

        <div class="details-meta-grid">
          <div>
            <div class="details-meta-label">วันที่</div>
            <div class="details-meta-value">{{ fullDateFormat.format(parseDateKey(inspectedEntry.date)) }}</div>
          </div>
          <div>
            <div class="details-meta-label">เวลา &amp; ระยะเวลา</div>
            <div class="details-meta-value">
              {{ formatRange(inspectedEntry.start, inspectedEntry.end) }} ({{ inspectedEntry.end - inspectedEntry.start }} นาที)
            </div>
          </div>
          <div>
            <div class="details-meta-label">ล่ามผู้ปฏิบัติงาน</div>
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
          <div v-if="!inspectedIsBlock">
            <div class="details-meta-label">แผนก · ห้อง</div>
            <div class="details-meta-value">
              {{ [inspectedEntry.department, inspectedEntry.location].filter(Boolean).join(' · ') || '—' }}
            </div>
          </div>
        </div>

        <div v-if="inspectedEntry.note" class="details-note">
          หมายเหตุ: {{ inspectedEntry.note }}
        </div>

        <div class="dialog-footer-bar d-flex align-items-center justify-content-between flex-wrap gap-2">
          <Button
            unstyled
            type="button"
            class="schedule-button schedule-danger-soft"
            :label="inspectedIsBlock ? 'ลบช่วงไม่ว่าง' : 'ยกเลิกการจอง'"
            @click="deleteInspectedEntry"
          />
          <div class="d-flex flex-wrap gap-2">
            <Button unstyled type="button" class="schedule-button" label="ปิด" @click="detailsVisible = false" />
            <Button
              unstyled
              type="button"
              class="schedule-button schedule-primary"
              :label="inspectedIsBlock ? 'แก้ไขช่วงไม่ว่าง' : 'แก้ไขการจอง'"
              @click="editFromDetails"
            />
          </div>
        </div>
      </div>
    </Dialog>

    <!-- MODAL: NEW / EDIT APPOINTMENT & BLOCK TIME -->
    <Dialog v-model:visible="editorVisible" modal :style="{ width: 'min(30rem, 94vw)' }" :pt="dialogPt" class="schedule-dialog">
      <template #header>
        <div>
          <div class="dialog-title-text">{{ editorTitle }}</div>
          <div class="dialog-subtitle">{{ editorSubtitle }}</div>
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
              placeholder="พักกลางวัน / เตรียมคำศัพท์ / แปลเอกสาร..."
              required
              autofocus
            >
          </div>
        </template>

        <template v-else>
          <div>
            <label class="form-label" :for="`${uid}-topic`">หัวข้อการประชุม / กิจกรรม</label>
            <select
              :id="`${uid}-topic`"
              :value="draft.service"
              class="form-select"
              @change="onTopicChange($event.target.value)"
            >
              <option v-for="topic in meetingTopics" :key="topic.service" :value="topic.service">
                {{ topic.label }}
              </option>
            </select>
          </div>
          <div>
            <label class="form-label" :for="`${uid}-name`">ชื่อผู้จอง</label>
            <input
              :id="`${uid}-name`"
              v-model="draft.name"
              class="form-control"
              placeholder="กรอกชื่อผู้จองหรือเบอร์ภายใน..."
              required
            >
          </div>
        </template>

        <div class="row g-2">
          <div class="col">
            <label class="form-label" :for="`${uid}-date`">วันที่</label>
            <input :id="`${uid}-date`" v-model="draft.date" type="date" class="form-control" required>
          </div>
          <div class="col">
            <label class="form-label" :for="`${uid}-staff`">ล่าม</label>
            <select :id="`${uid}-staff`" v-model="draft.staffId" class="form-select">
              <option v-for="person in staff" :key="person.id" :value="person.id">{{ person.name }}</option>
            </select>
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

        <template v-if="!isBlock">
          <div class="row g-2">
            <div class="col">
              <label class="form-label" :for="`${uid}-department`">แผนก</label>
              <select :id="`${uid}-department`" v-model="draft.department" class="form-select">
                <option v-for="dept in departments" :key="dept" :value="dept">{{ dept }}</option>
              </select>
            </div>
            <div class="col">
              <label class="form-label" :for="`${uid}-location`">ห้อง / สถานที่</label>
              <input :id="`${uid}-location`" v-model="draft.location" class="form-control" placeholder="ROOM101">
            </div>
          </div>

          <div>
            <span class="form-label d-block">สถานะการจอง</span>
            <div class="d-flex flex-wrap gap-2">
              <button
                v-for="status in bookingStatuses"
                :key="status"
                type="button"
                class="status-toggle-pill"
                :class="{ 'is-selected': draft.status === status }"
                :data-status="status"
                @click="draft.status = status"
              >
                <span class="status-toggle-dot"></span>
                <span>{{ statuses[status] }}</span>
              </button>
            </div>
          </div>
        </template>

        <p v-else class="dialog-helper-text mb-0">
          ช่วงเวลาที่ปิดจะแสดงเป็นแถบสีเทาและไม่สามารถจองซ้อนได้
        </p>

        <p v-if="error" role="alert" class="text-danger small mb-0">{{ error }}</p>

        <div class="dialog-footer-bar d-flex justify-content-end flex-wrap gap-2">
          <Button unstyled type="button" class="schedule-button" label="ยกเลิก" @click="editorVisible = false" />
          <Button unstyled type="submit" class="schedule-button schedule-primary" :label="saveLabel" />
        </div>
      </form>
    </Dialog>
  </section>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Google+Sans:wght@400..700&display=swap');

.fyp-calendar {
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
  --schedule-slot-height: 1.45rem;
  display: grid;
  gap: 0.875rem;
  width: 100%;
  min-width: 0;
  color: var(--schedule-ink);
}

/* KPI Row */
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.75rem;
}

@media (max-width: 991px) {
  .kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 575px) {
  .kpi-grid {
    grid-template-columns: 1fr;
  }
}

.kpi-card {
  padding: 0.9rem 1rem;
  border: 1px solid var(--schedule-line);
  border-radius: 0.75rem;
  background: #fff;
}

.kpi-label {
  color: var(--schedule-muted);
  font-size: 0.75rem;
  font-weight: 500;
}

.kpi-value {
  color: var(--schedule-ink);
  font-size: 1.35rem;
  font-weight: 700;
  line-height: 1.15;
  font-variant-numeric: tabular-nums;
}

.kpi-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.125rem 0.45rem;
  border-radius: 999px;
  font-size: 0.68rem;
  font-weight: 600;
}

.kpi-badge-green { background: #ecfdf5; color: #059669; }
.kpi-badge-indigo { background: #eef2ff; color: #4f46e5; }
.kpi-badge-purple { background: #f3e8ff; color: #9333ea; }
.kpi-badge-sky { background: #e0f2fe; color: #0284c7; }

.kpi-icon {
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  width: 2rem;
  height: 2rem;
  border-radius: 0.5rem;
  font-size: 0.9rem;
}

.kpi-icon-indigo { background: #eef2ff; color: #4f46e5; }
.kpi-icon-green { background: #ecfdf5; color: #059669; }
.kpi-icon-amber { background: #fffbeb; color: #d97706; }

.kpi-sub {
  color: var(--schedule-muted);
  font-size: 0.7rem;
}

.kpi-progress {
  height: 0.375rem;
  overflow: hidden;
  border-radius: 999px;
  background: var(--schedule-surface-alt);
}

.kpi-progress-fill {
  height: 100%;
  border-radius: 999px;
  background: var(--schedule-accent);
}

/* Workspace Body */
.workspace-body {
  display: grid;
  grid-template-columns: 13.75rem minmax(0, 1fr);
  gap: 0.875rem;
  align-items: start;
}

@media (max-width: 991px) {
  .workspace-body {
    grid-template-columns: minmax(0, 1fr);
  }
}

.filter-sidebar {
  display: grid;
  gap: 0.75rem;
}

.sidebar-card {
  padding: 0.85rem;
  border: 1px solid var(--schedule-line);
  border-radius: 0.75rem;
  background: #fff;
}

.mini-title {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--schedule-ink);
}

.mini-nav-btn {
  display: grid;
  place-items: center;
  width: 1.4rem;
  height: 1.4rem;
  border: 0;
  border-radius: 0.35rem;
  background: transparent;
  color: var(--schedule-muted);
  font-size: 0.72rem;
  cursor: pointer;
}

.mini-nav-btn:hover {
  background: var(--schedule-surface-alt);
  color: var(--schedule-ink);
}

.mini-weekdays,
.mini-days-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  text-align: center;
}

.mini-weekdays span {
  padding-bottom: 0.25rem;
  color: var(--schedule-muted);
  font-size: 0.64rem;
  font-weight: 600;
}

.mini-day-btn {
  display: grid;
  place-items: center;
  height: 1.6rem;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--schedule-text);
  font-size: 0.68rem;
  font-weight: 500;
  cursor: pointer;
}

.mini-day-btn:hover {
  background: var(--schedule-surface-alt);
}

.mini-day-btn.is-outside {
  color: #cbd5e1;
}

.mini-day-btn.is-weekend {
  color: #ef4444;
}

.mini-day-btn.is-holiday {
  border: 1px solid #fca5a5;
  background: #fef2f2;
  color: #dc2626;
  font-weight: 700;
}

.mini-day-btn.is-selected {
  border: 0;
  background: var(--schedule-accent);
  color: #fff;
  font-weight: 700;
}

.mini-months-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.35rem;
}

.mini-month-btn {
  height: 1.85rem;
  border: 1px solid var(--schedule-line);
  border-radius: 0.4rem;
  background: #fff;
  color: var(--schedule-text);
  font-size: 0.7rem;
  font-weight: 600;
  cursor: pointer;
}

.mini-month-btn.is-active {
  border-color: var(--schedule-accent);
  background: var(--schedule-accent);
  color: #fff;
}

.mini-holiday-note {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  color: #dc2626;
  font-size: 0.66rem;
  font-weight: 600;
}

.dot-red,
.dot-slate {
  display: inline-block;
  width: 0.38rem;
  height: 0.38rem;
  border-radius: 50%;
}

.dot-red { background: #ef4444; }
.dot-slate { background: #94a3b8; }

.filter-section-title {
  display: block;
  color: var(--schedule-text);
  font-size: 0.72rem;
  font-weight: 700;
}

.filter-link-btn {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--schedule-accent);
  font-size: 0.68rem;
  font-weight: 600;
  cursor: pointer;
}

.sidebar-search {
  position: relative;
  display: flex;
  align-items: center;
}

.sidebar-search .pi {
  position: absolute;
  left: 0.6rem;
  color: var(--schedule-muted);
  font-size: 0.72rem;
  pointer-events: none;
}

.sidebar-search-input {
  width: 100%;
  height: 2rem;
  padding: 0.25rem 0.6rem 0.25rem 1.85rem;
  border: 1px solid var(--schedule-line);
  border-radius: 0.45rem;
  background: var(--schedule-surface-subtle);
  color: var(--schedule-ink);
  font-size: 0.72rem;
}

.filter-check-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem;
  padding: 0.15rem 0;
  color: var(--schedule-text);
  font-size: 0.72rem;
  cursor: pointer;
}

.filter-checkbox {
  width: 0.85rem;
  height: 0.85rem;
  accent-color: var(--schedule-accent);
  cursor: pointer;
}

.filter-dot {
  flex: 0 0 auto;
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 50%;
  background: var(--status-dot);
}

.filter-count {
  color: var(--schedule-muted);
  font-size: 0.68rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

/* Main Schedule Card */
.schedule-card {
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--schedule-line);
  border-radius: 0.75rem;
  background: #fff;
}

.schedule-toolbar {
  padding: 0.75rem clamp(0.75rem, 2vw, 1.25rem);
  border-bottom: 1px solid var(--schedule-line);
  background: #fff;
}

.toolbar-date-title {
  color: var(--schedule-ink);
  font-size: 1rem;
  font-weight: 700;
}

.schedule-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  min-height: 2.05rem;
  padding: 0.35rem 0.8rem;
  border: 1px solid var(--schedule-control-border);
  border-radius: 0.5rem;
  background: #fff;
  color: var(--schedule-text);
  font-size: 0.76rem;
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

.schedule-danger-soft {
  border-color: transparent;
  background: #fef2f2;
  color: #dc2626;
}

.schedule-danger-soft:hover {
  background: #fee2e2;
}

.day-arrow {
  width: 2.05rem;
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
  border-radius: 0.5rem;
  background: var(--schedule-surface-alt);
}

.view-tab {
  min-width: 3.6rem;
  height: 1.75rem;
  padding: 0 0.65rem;
  border: 1px solid transparent;
  border-radius: 0.4rem;
  background: transparent;
  color: var(--schedule-muted);
  font-size: 0.74rem;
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

.schedule-legend,
.schedule-empty {
  color: var(--schedule-muted);
  font-size: 0.7rem;
  font-weight: 500;
}

.schedule-scroll {
  max-height: var(--schedule-grid-max-height, 45rem);
  overflow: auto;
}

/* Day View Grid */
.schedule-grid {
  display: grid;
  grid-template-columns: 3.75rem repeat(var(--staff-count), minmax(8.75rem, 1fr));
  grid-template-rows: auto 1fr;
  width: max(100%, calc(3.75rem + 8.75rem * var(--staff-count)));
}

.schedule-corner,
.staff-heading {
  position: sticky;
  z-index: 4;
  top: 0;
  display: flex;
  align-items: center;
  gap: 0.45rem;
  min-height: 3.15rem;
  padding: 0.45rem 0.55rem;
  border-right: 1px solid var(--schedule-line);
  border-bottom: 1px solid var(--schedule-line);
  background: var(--schedule-surface-subtle);
  color: var(--schedule-ink);
  font-size: 0.74rem;
  font-weight: 700;
}

.schedule-corner {
  left: 0;
  z-index: 5;
  justify-content: center;
  color: var(--schedule-muted);
  font-weight: 600;
}

.staff-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.74rem;
  font-weight: 700;
}

.staff-sub {
  color: var(--schedule-muted);
  font-size: 0.64rem;
  font-weight: 500;
}

.staff-open-hint {
  color: var(--schedule-accent);
  font-weight: 600;
}

.staff-avatar {
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  width: 1.7rem;
  height: 1.7rem;
  border-radius: 50%;
  color: var(--schedule-ink);
  font-size: 0.62rem;
  font-weight: 700;
}

.staff-avatar-sm {
  width: 1.45rem;
  height: 1.45rem;
  font-size: 0.6rem;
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
  left: 0;
  z-index: 3;
  grid-column: 1;
  grid-row: 2;
  background: var(--schedule-surface-subtle);
}

.time-label {
  grid-column: 1;
  padding: 0.2rem 0.45rem;
  border-top: 1px solid var(--schedule-line);
  color: var(--schedule-muted);
  text-align: right;
  white-space: nowrap;
  font-size: 0.66rem;
  font-variant-numeric: tabular-nums;
}

.staff-lane {
  background:
    repeating-linear-gradient(to bottom, var(--schedule-line) 0 1px, transparent 1px calc(4 * var(--schedule-slot-height))),
    repeating-linear-gradient(to bottom, var(--schedule-surface-alt) 0 1px, transparent 1px var(--schedule-slot-height)),
    #fff;
}

.lunch-break-band {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: calc(16 * var(--schedule-slot-height));
  height: calc(4 * var(--schedule-slot-height));
  border-block: 1px solid var(--schedule-control-border);
  border-left: 3px solid #64748b;
  background: repeating-linear-gradient(135deg, #f1f5f9 0 6px, #e2e8f0 6px 7px);
  pointer-events: none;
  grid-row: 2;
  align-self: start;
}

.lunch-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.3rem 0.85rem;
  border: 1px solid var(--schedule-line);
  border-radius: 999px;
  background: #fff;
  box-shadow: 0 1px 3px #0f172a14;
  color: var(--schedule-text);
  font-size: 0.72rem;
  font-weight: 600;
}

.lunch-dot {
  width: 0.4rem;
  height: 0.4rem;
  border-radius: 50%;
  background: #64748b;
}

.open-slot-target {
  grid-column: 1;
  border: 0;
  padding: 0;
  background: transparent;
  cursor: pointer;
}

.open-slot-target:hover,
.open-slot-target.is-drag-over {
  background: #eef2ffbf;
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
  right: 0.25rem;
  z-index: 5;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2.9rem;
  height: 1.2rem;
  padding: 0 0.3rem;
  transform: translateY(-50%);
  border-radius: 0.3rem;
  background: var(--schedule-now);
  color: #fff;
  font-size: 0.65rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

/* Status Tokens */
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
  --status-fill: #faf5ff;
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

[data-status='holiday'] {
  --status-dot: #ef4444;
}

[data-status='weekend'] {
  --status-dot: #cbd5e1;
}

.appointment-entry {
  position: relative;
  z-index: 1;
  grid-column: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;
  margin: 2px 0.25rem;
  padding: 0.25rem 0.8rem 0.2rem 0.5rem;
  overflow: hidden;
  border: 1px solid var(--status-border);
  border-radius: 0.45rem;
  background: var(--status-fill);
  box-shadow: inset 3px 0 0 var(--status-dot);
  color: var(--schedule-ink);
  text-align: left;
  line-height: 1.22;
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
  background: #faf5ff;
  box-shadow: inset 3px 0 0 #9333ea;
  pointer-events: none;
}

.appointment-entry > :not(.elapsed-overlay) {
  position: relative;
  z-index: 1;
}

.appointment-entry::after {
  position: absolute;
  top: 0.35rem;
  right: 0.32rem;
  z-index: 1;
  width: 0.32rem;
  height: 0.32rem;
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
  font-size: 0.7rem;
  font-weight: 700;
}

.appointment-customer {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  max-width: 100%;
  margin-top: 0.12rem;
}

.customer-avatar {
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  width: 0.8rem;
  height: 0.8rem;
  border-radius: 50%;
  color: var(--schedule-ink);
  font-size: 0.42rem;
  font-weight: 700;
}

.customer-name,
.appointment-time,
.appointment-meta {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--schedule-muted);
  font-size: 0.62rem;
}

.appointment-time,
.appointment-meta {
  margin-top: 0.08rem;
}

.appointment-time {
  font-variant-numeric: tabular-nums;
}

.appointment-compact .appointment-time,
.appointment-compact .appointment-meta {
  display: none;
}

/* Footer & Legend */
.schedule-footer {
  padding: 0.7rem clamp(0.75rem, 2vw, 1.25rem);
  border-top: 1px solid var(--schedule-line);
  background: #fff;
}

.schedule-legend li {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}

.schedule-legend li::before {
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 50%;
  background: var(--status-dot);
  content: '';
}

.schedule-legend li[data-status='elapsed']::before {
  width: 0.6rem;
  height: 0.5rem;
  border: 1px solid #d8b4fe;
  border-radius: 0.15rem;
  background: #faf5ff;
}

.schedule-legend li[data-status='blocked']::before {
  border: 1px solid #cbd5e1;
  border-radius: 0.15rem;
  background: var(--status-fill);
}

.schedule-legend li[data-week='available']::before {
  border: 1px solid #cbd5e1;
  border-radius: 0.15rem;
  background: #f1f5f9;
}

/* Week View */
.week-grid {
  display: grid;
  grid-template-columns: 6.5rem repeat(var(--staff-count), minmax(8.5rem, 1fr));
  width: max(100%, calc(6.5rem + 8.5rem * var(--staff-count)));
}

.week-corner,
.week-staff-heading {
  position: sticky;
  top: 0;
  z-index: 2;
  padding: 0.55rem 0.6rem;
  border-right: 1px solid var(--schedule-line);
  border-bottom: 1px solid var(--schedule-line);
  background: var(--schedule-surface-subtle);
  font-size: 0.74rem;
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
  font-size: 0.62rem;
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
  padding: 0.85rem 0.75rem;
  border: 0;
  border-right: 1px solid var(--schedule-line);
  border-bottom: 1px solid var(--schedule-line);
  background: var(--schedule-surface-subtle);
  color: var(--schedule-ink);
  font-size: 0.76rem;
  font-weight: 700;
  text-align: left;
  cursor: pointer;
}

.week-day-label.is-today {
  border-left: 3px solid var(--schedule-accent);
  background: var(--schedule-tint);
  color: var(--schedule-accent);
}

.week-day-label.is-holiday {
  background: #fef2f2;
  color: #dc2626;
}

.week-today-tag {
  font-size: 0.64rem;
  font-weight: 600;
}

.week-holiday-tag {
  color: #dc2626;
  font-size: 0.64rem;
  font-weight: 600;
}

.week-holiday-banner {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 5.5rem;
  border-bottom: 1px solid var(--schedule-line);
  background: #fef2f2;
}

.holiday-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.28rem 0.75rem;
  border-radius: 999px;
  background: #fee2e2;
  color: #dc2626;
  font-size: 0.7rem;
  font-weight: 700;
}

.weekend-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.24rem 0.7rem;
  border-radius: 999px;
  background: var(--schedule-surface-alt);
  color: var(--schedule-muted);
  font-size: 0.68rem;
  font-weight: 600;
}

.week-cell {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  min-height: 5.75rem;
  padding: 0.65rem;
  border: 0;
  border-right: 1px solid var(--schedule-line);
  border-bottom: 1px solid var(--schedule-line);
  background: #fff;
  text-align: left;
  cursor: pointer;
}

.week-cell:hover {
  background: var(--schedule-surface-subtle);
}

.week-cell.is-today {
  background: #f5f7ff;
}

.week-timeline-bar {
  display: flex;
  width: 100%;
  height: 0.55rem;
  overflow: hidden;
  border-radius: 0.25rem;
  background: var(--schedule-surface-alt);
}

.week-seg-available { background: #e2e8f0; }
.week-seg-confirmed { background: #10b981; }
.week-seg-pending { background: #f59e0b; }
.week-seg-completed { background: #a855f7; }
.week-seg-blocked { background: repeating-linear-gradient(135deg, #cbd5e1 0 3px, #f1f5f9 3px 5px); }

.week-queue-count {
  color: var(--schedule-ink);
  font-size: 0.7rem;
  font-weight: 700;
}

.week-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.1rem 0.45rem;
  border-radius: 999px;
  background: var(--status-fill, var(--schedule-surface-alt));
  color: var(--status-title, var(--schedule-muted));
  font-size: 0.62rem;
  font-weight: 600;
}

.week-status-pill::before {
  width: 0.32rem;
  height: 0.32rem;
  border-radius: 50%;
  background: var(--status-dot, #94a3b8);
  content: '';
}

.week-free-label {
  color: var(--schedule-muted);
  font-size: 0.64rem;
}

/* Month View */
.month-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
}

.month-weekday {
  padding: 0.55rem 0.75rem;
  border-right: 1px solid var(--schedule-line);
  border-bottom: 1px solid var(--schedule-line);
  background: var(--schedule-surface-subtle);
  color: var(--schedule-muted);
  font-size: 0.72rem;
  font-weight: 600;
}

.month-cell {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.35rem;
  min-height: 7.25rem;
  padding: 0.55rem 0.65rem;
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

.month-cell.is-today-cell {
  background: #f5f7ff;
  box-shadow: inset 0 0 0 2px var(--schedule-accent);
}

.month-cell.is-holiday-cell {
  border-top: 2px solid #ef4444;
  background: #fef2f2;
}

.month-day-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.45rem;
  height: 1.45rem;
  padding: 0 0.25rem;
  border-radius: 0.35rem;
  font-size: 0.74rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.month-day-num.is-today {
  background: var(--schedule-accent);
  color: #fff;
}

.month-day-num.is-holiday {
  color: #dc2626;
}

.month-today-text {
  color: var(--schedule-accent);
  font-size: 0.68rem;
  font-weight: 700;
}

.month-queue-badge {
  padding: 0.1rem 0.45rem;
  border-radius: 999px;
  background: var(--schedule-surface-alt);
  color: var(--schedule-text);
  font-size: 0.64rem;
  font-weight: 700;
}

.month-center-badge {
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  justify-content: center;
  width: 100%;
}

.month-bar {
  display: flex;
  width: 100%;
  height: 0.32rem;
  overflow: hidden;
  border-radius: 999px;
  background: var(--schedule-surface-alt);
}

.month-seg-completed { background: #a855f7; }
.month-seg-confirmed { background: #10b981; }
.month-seg-pending { background: #f59e0b; }
.month-seg-blocked { background: #94a3b8; }
.month-seg-track { background: #e2e8f0; }

.month-stats-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.15rem 0.35rem;
  width: 100%;
}

.month-stat {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  color: var(--schedule-muted);
  font-size: 0.62rem;
  white-space: nowrap;
}

.month-stat::before {
  width: 0.34rem;
  height: 0.34rem;
  border-radius: 50%;
  background: var(--status-dot, var(--schedule-accent));
  content: '';
}

.month-stat-open {
  color: var(--schedule-accent);
  font-weight: 600;
}

/* Dialogs */
.dialog-title-text {
  color: var(--schedule-ink);
  font-size: 1.15rem;
  font-weight: 700;
}

.dialog-subtitle {
  color: var(--schedule-muted);
  font-size: 0.78rem;
}

.details-summary-card {
  padding: 0.85rem 0.95rem;
  border: 1px solid var(--schedule-line);
  border-left: 4px solid var(--status-dot);
  border-radius: 0.65rem;
  background: var(--schedule-surface-subtle);
}

.details-service {
  color: var(--schedule-ink);
  font-size: 1.1rem;
  font-weight: 700;
  line-height: 1.25;
}

.details-customer {
  color: var(--schedule-muted);
  font-size: 0.82rem;
}

.lang-pair-badge {
  padding: 0.25rem 0.6rem;
  border-radius: 0.45rem;
  background: var(--schedule-tint);
  color: var(--schedule-accent);
  font-size: 0.74rem;
  font-weight: 700;
  white-space: nowrap;
}

.details-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.24rem 0.7rem;
  border: 1px solid var(--status-border);
  border-radius: 999px;
  background: var(--status-fill);
  color: var(--status-title);
  font-size: 0.74rem;
  font-weight: 700;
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
  font-size: 0.72rem;
  font-weight: 600;
}

.details-meta-value {
  margin-top: 0.15rem;
  color: var(--schedule-ink);
  font-size: 0.86rem;
  font-weight: 600;
}

.details-note {
  padding-top: 0.75rem;
  border-top: 1px solid var(--schedule-line);
  color: var(--schedule-muted);
  font-size: 0.78rem;
}

.status-toggle-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.35rem 0.9rem;
  border: 1px solid var(--schedule-control-border);
  border-radius: 999px;
  background: #fff;
  color: var(--schedule-text);
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
}

.status-toggle-pill.is-selected {
  border-color: var(--status-dot);
  background: var(--status-fill);
  color: var(--status-title);
}

.status-toggle-dot {
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 50%;
  background: var(--status-dot);
}

.dialog-helper-text {
  color: var(--schedule-muted);
  font-size: 0.74rem;
}

.dialog-footer-bar {
  padding-top: 0.85rem;
  border-top: 1px solid var(--schedule-line);
}
</style>
