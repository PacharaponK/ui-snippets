<script setup>
import { computed, onMounted, onUnmounted, ref, useId } from 'vue'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'

const staff = [
  { id: 'maya', name: 'เมย์ สุขใจ' },
  { id: 'leo', name: 'ลีโอ วัฒนา' },
  { id: 'nia', name: 'เนีย อรุณ' },
  { id: 'kai', name: 'ไค กิตติ' },
  { id: 'rosa', name: 'โรซา ศิริ' },
]

const statuses = {
  confirmed: 'ยืนยันแล้ว',
  pending: 'รอดำเนินการ',
  completed: 'เสร็จสิ้น',
  blocked: 'ปิดรับจอง',
}
const appointmentStatuses = ['confirmed', 'pending', 'completed']

// Time values are minutes after midnight in the viewer's local time.
const firstMinute = 9 * 60
const lastMinute = 15 * 60
const slotMinutes = 15
const slots = (lastMinute - firstMinute) / slotMinutes
const times = Array.from({ length: slots + 1 }, (_, index) => firstMinute + index * slotMinutes)
const hourMarks = times.filter(time => time % 60 === 0 && time < lastMinute)
const timeFormat = new Intl.DateTimeFormat('th-TH', { hour: '2-digit', minute: '2-digit', hour12: false })
const hourFormat = new Intl.DateTimeFormat('th-TH', { hour: '2-digit', minute: '2-digit', hour12: false })
const weekFormat = new Intl.DateTimeFormat('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })
const weekdayFormat = new Intl.DateTimeFormat('th-TH', { weekday: 'short' })
const dayFormat = new Intl.DateTimeFormat('th-TH', { day: 'numeric', month: 'short' })
const fullDateFormat = new Intl.DateTimeFormat('th-TH', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

function timeAt(minutes) {
  return new Date(2000, 0, 1, 0, minutes)
}

function formatTime(minutes, formatter = timeFormat) {
  return formatter.format(timeAt(minutes))
}

function dateKey(date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(part => String(part).padStart(2, '0'))
    .join('-')
}

function addDays(date, offset) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset)
}

function startOfWeek(date) {
  return addDays(date, -((date.getDay() + 6) % 7))
}

const now = ref(new Date())
const weekStart = ref(startOfWeek(now.value))
const selectedStaffId = ref(staff[0].id)
const entries = ref([
  ['maya', 0, 570, 630, 'จอร์แดน ลี', 'ตัดผมและจัดแต่งทรง', 'confirmed'],
  ['maya', 0, 660, 720, 'พักกลางวัน', '', 'blocked'],
  ['maya', 1, 540, 585, 'เอเวอรี ชอว์', 'ให้คำปรึกษา', 'completed'],
  ['maya', 2, 600, 645, 'เอเลนา รอสซี', 'ปรึกษาทำสีผม', 'pending'],
  ['maya', 3, 690, 735, 'มีอา ซิลวา', 'เติมสีผม', 'confirmed'],
  ['maya', 4, 555, 585, 'ปาร์คเกอร์ เบลค', 'ตัดผมด่วน', 'confirmed'],
  ['maya', 5, 615, 660, 'เทย์เลอร์ เอเวอรี', 'สระไดร์และจัดทรง', 'pending'],
  ['maya', 6, 765, 810, 'โนอาห์ แบงก์ส', 'ตัดผมและจัดแต่งทรง', 'confirmed'],
  ['leo', 0, 540, 570, 'ชาร์ลี คิม', 'ตัดผมด่วน', 'completed'],
  ['leo', 2, 585, 630, 'มอร์แกน เทต', 'ตัดแต่งหนวดเครา', 'confirmed'],
  ['leo', 2, 660, 720, 'พักกลางวัน', '', 'blocked'],
  ['leo', 4, 735, 780, 'เอลลิส กรีน', 'ตัดผมและจัดแต่งทรง', 'confirmed'],
  ['nia', 0, 540, 600, 'โรบิน เวลส์', 'ปรึกษาทำสีผม', 'confirmed'],
  ['nia', 1, 615, 660, 'ฮาร์เปอร์ เอลลิส', 'สระไดร์และจัดทรง', 'pending'],
  ['nia', 3, 720, 765, 'ซาชา โคล', 'สระไดร์และจัดทรง', 'confirmed'],
  ['nia', 5, 795, 855, 'อบรมทีมงาน', '', 'blocked'],
  ['kai', 0, 555, 585, 'ดรูว์ อดัมส์', 'ตัดแต่งหนวดเครา', 'completed'],
  ['kai', 2, 600, 660, 'คาเมรอน ไพรซ์', 'ตัดผมและจัดแต่งทรง', 'confirmed'],
  ['kai', 4, 675, 705, 'เตรียมสตูดิโอ', '', 'blocked'],
  ['kai', 6, 735, 795, 'เจมี ฮิลล์', 'เติมสีผม', 'pending'],
  ['rosa', 1, 540, 585, 'ไรลีย์ เจมส์', 'สระไดร์และจัดทรง', 'confirmed'],
  ['rosa', 3, 600, 645, 'เทสซา เฉิน', 'ตัดผมและจัดแต่งทรง', 'pending'],
  ['rosa', 4, 660, 675, 'แซม ตอร์เรส', 'ให้คำปรึกษา', 'confirmed'],
  ['rosa', 4, 720, 780, 'พักกลางวัน', '', 'blocked'],
  ['rosa', 6, 795, 840, 'แฟรงกี เบลล์', 'สระไดร์และจัดทรง', 'confirmed'],
].map(([staffId, dayOffset, start, end, name, service, status], index) => ({
  id: index + 1,
  date: dateKey(addDays(weekStart.value, dayOffset)),
  staffId,
  start,
  end,
  name,
  service,
  status,
})))
let nextId = entries.value.length + 1

const todayKey = computed(() => dateKey(now.value))
const weekLabel = computed(() => weekFormat.formatRange(weekStart.value, addDays(weekStart.value, 6)))
const weekDays = computed(() => Array.from({ length: 7 }, (_, offset) => {
  const date = addDays(weekStart.value, offset)
  return { date, key: dateKey(date), label: fullDateFormat.format(date) }
}))
const weekSchedule = computed(() => {
  const staffEntries = entries.value.filter(entry => entry.staffId === selectedStaffId.value)
  return weekDays.value.map(day => ({
    ...day,
    entries: staffEntries
      .filter(entry => entry.date === day.key)
      .sort((first, second) => first.start - second.start),
  }))
})
const weekEntries = computed(() => weekSchedule.value.flatMap(day => day.entries))
const appointmentCount = computed(() => weekEntries.value.filter(entry => entry.status !== 'blocked').length)

let clock
onMounted(() => {
  clock = setInterval(() => { now.value = new Date() }, 60_000)
})
onUnmounted(() => clearInterval(clock))

const currentMinute = computed(() => {
  if (!weekDays.value.some(day => day.key === todayKey.value)) return null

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

function showThisWeek() {
  now.value = new Date()
  weekStart.value = startOfWeek(now.value)
}

function moveWeek(offset) {
  weekStart.value = addDays(weekStart.value, offset * 7)
}

function rowAt(minutes) {
  return (minutes - firstMinute) / slotMinutes + 1
}

function entryLabel(entry) {
  return [entry.name, entry.service, `${formatTime(entry.start)} ถึง ${formatTime(entry.end)}`, statuses[entry.status]]
    .filter(Boolean)
    .join(', ')
}

const uid = useId()
const dialogPt = { root: { style: { fontFamily: `'Google Sans', system-ui, sans-serif` } } }
const editorVisible = ref(false)
const draft = ref(null)
const error = ref('')
const isBlock = computed(() => draft.value?.status === 'blocked')
const editorTitle = computed(() => {
  if (isBlock.value) return draft.value.id ? 'ช่วงเวลาปิดรับจอง' : 'ปิดรับจองเวลา'
  return draft.value?.id ? 'รายละเอียดนัดหมาย' : 'นัดหมายใหม่'
})
const saveLabel = computed(() => {
  if (draft.value?.id) return 'บันทึกการเปลี่ยนแปลง'
  return isBlock.value ? 'บันทึกการปิดรับจอง' : 'บันทึกนัดหมาย'
})

function editEntry(entry) {
  draft.value = { ...entry }
  error.value = ''
  editorVisible.value = true
}

function createEntry(status) {
  const day = weekDays.value.find(day => day.key === todayKey.value) ?? weekDays.value[0]
  editEntry({
    date: day.key,
    staffId: selectedStaffId.value,
    start: firstMinute,
    end: firstMinute + 30,
    name: '',
    service: '',
    status,
  })
}

function saveEntry() {
  const entry = { ...draft.value, name: draft.value.name.trim(), service: draft.value.service.trim() }
  if (!entry.name || (!isBlock.value && !entry.service)) {
    error.value = isBlock.value ? 'กรุณาระบุเหตุผล' : 'กรุณาระบุชื่อลูกค้าและบริการ'
    return
  }
  if (entry.end <= entry.start) {
    error.value = 'เวลาสิ้นสุดต้องมากกว่าเวลาเริ่มต้น'
    return
  }

  const conflict = entries.value.some(existing =>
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
  selectedStaffId.value = entry.staffId
  editorVisible.value = false
}
</script>

<template>
  <section class="appointment-calendar" :aria-labelledby="`${uid}-title`">
    <header class="schedule-header d-flex align-items-center justify-content-between flex-wrap gap-3">
      <div>
        <h2 :id="`${uid}-title`" class="schedule-title">ตารางงานพนักงานรายสัปดาห์</h2>
        <p class="schedule-location mb-0">สาขาสตูดิโอเหนือ</p>
      </div>
      <div class="d-flex flex-wrap gap-2">
        <Button unstyled class="schedule-button" label="ปิดรับจองเวลา" @click="createEntry('blocked')" />
        <Button
          unstyled
          class="schedule-button schedule-primary"
          label="นัดหมายใหม่"
          @click="createEntry('confirmed')"
        />
      </div>
    </header>

    <div class="schedule-toolbar d-flex align-items-center justify-content-between flex-wrap gap-2">
      <div class="d-flex align-items-center flex-wrap gap-3">
        <div class="d-flex align-items-center gap-1" role="group" aria-label="นำทางสัปดาห์">
          <Button unstyled class="schedule-button week-arrow" aria-label="สัปดาห์ก่อนหน้า" @click="moveWeek(-1)">
            <span class="chevron" aria-hidden="true"></span>
          </Button>
          <Button unstyled class="schedule-button" label="สัปดาห์นี้" @click="showThisWeek" />
          <Button unstyled class="schedule-button week-arrow" aria-label="สัปดาห์ถัดไป" @click="moveWeek(1)">
            <span class="chevron chevron-forward" aria-hidden="true"></span>
          </Button>
        </div>
        <span class="schedule-week" aria-live="polite">{{ weekLabel }}</span>
      </div>
      <div class="d-flex align-items-center flex-wrap gap-2">
        <label class="visually-hidden" :for="`${uid}-view-staff`">เลือกดูพนักงาน</label>
        <select :id="`${uid}-view-staff`" v-model="selectedStaffId" class="form-select schedule-staff">
          <option v-for="person in staff" :key="person.id" :value="person.id">{{ person.name }}</option>
        </select>
        <span class="schedule-count" aria-live="polite">
          {{ appointmentCount }} นัดหมาย
        </span>
      </div>
    </div>

    <div
      class="schedule-scroll"
      role="region"
      aria-label="ตารางนัดหมายรายสัปดาห์"
      tabindex="0"
    >
      <div class="schedule-grid" :style="{ '--slot-count': slots }">
        <div class="schedule-corner" aria-hidden="true">เวลา</div>
        <time
          v-for="day in weekDays"
          :key="day.key"
          class="day-heading"
          :datetime="day.key"
          :aria-current="day.key === todayKey ? 'date' : undefined"
        >
          <span class="day-weekday">{{ weekdayFormat.format(day.date) }}</span>
          <span class="day-date">{{ dayFormat.format(day.date) }}</span>
        </time>

        <div class="time-rail">
          <span
            v-for="time in hourMarks"
            :key="time"
            class="time-label"
            :style="{ gridRow: rowAt(time) }"
          >
            {{ formatTime(time, hourFormat) }}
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
          v-for="day in weekSchedule"
          :key="day.key"
          class="day-lane"
          role="group"
          :aria-label="day.label"
        >
          <span
            v-if="day.key === todayKey && currentMinute !== null"
            class="current-time-line"
            :style="{ '--time-row': rowAt(currentMinute) - 1 }"
            aria-hidden="true"
          ></span>
          <button
            v-for="entry in day.entries"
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
            @click="editEntry(entry)"
          >
            <span
              v-if="isElapsedPartial(entry)"
              class="elapsed-overlay"
              :style="{ height: `${elapsedRatio(entry) * 100}%` }"
              aria-hidden="true"
            ></span>
            <span class="appointment-name">{{ entry.name }}</span>
            <span v-if="entry.service" class="appointment-service">{{ entry.service }}</span>
            <span class="appointment-time">{{ timeFormat.formatRange(timeAt(entry.start), timeAt(entry.end)) }}</span>
          </button>
        </div>
      </div>
    </div>

    <footer class="schedule-footer d-flex align-items-center flex-wrap gap-3">
      <ul class="schedule-legend d-flex flex-wrap list-unstyled gap-3 mb-0" aria-label="สถานะนัดหมาย">
        <li v-for="(label, status) in statuses" :key="status" :data-status="status">{{ label }}</li>
        <li data-status="elapsed">เวลาที่ผ่านไปแล้ว</li>
      </ul>
      <p v-if="!weekEntries.length" class="schedule-empty ms-auto mb-0" role="status">
        ไม่มีนัดหมายหรือช่วงปิดรับจองในสัปดาห์นี้
      </p>
    </footer>

    <Dialog v-model:visible="editorVisible" modal :header="editorTitle" :style="{ width: 'min(29rem, 94vw)' }" :pt="dialogPt">
      <form v-if="draft" class="d-grid gap-3" @submit.prevent="saveEntry">
        <div>
          <label class="form-label" :for="`${uid}-name`">{{ isBlock ? 'เหตุผล' : 'ชื่อลูกค้า' }}</label>
          <input :id="`${uid}-name`" v-model="draft.name" class="form-control" required autofocus>
        </div>
        <div v-if="!isBlock">
          <label class="form-label" :for="`${uid}-service`">บริการ</label>
          <input :id="`${uid}-service`" v-model="draft.service" class="form-control" required>
        </div>
        <div>
          <label class="form-label" :for="`${uid}-entry-date`">วันที่</label>
          <select :id="`${uid}-entry-date`" v-model="draft.date" class="form-select">
            <option v-for="day in weekDays" :key="day.key" :value="day.key">{{ day.label }}</option>
          </select>
        </div>
        <div>
          <label class="form-label" :for="`${uid}-staff`">พนักงาน</label>
          <select :id="`${uid}-staff`" v-model="draft.staffId" class="form-select">
            <option v-for="person in staff" :key="person.id" :value="person.id">{{ person.name }}</option>
          </select>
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
        <div class="d-flex justify-content-end flex-wrap gap-2">
          <Button type="button" severity="secondary" outlined label="ยกเลิก" @click="editorVisible = false" />
          <Button type="submit" :label="saveLabel" />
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
  --schedule-now: #ef4444;
  --schedule-slot-height: 1.85rem;
  width: 100%;
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--schedule-line);
  border-radius: 0.8rem;
  background: #fff;
  color: var(--schedule-ink);
}

.schedule-header {
  padding: 1.05rem clamp(0.75rem, 2vw, 1.3rem);
  border-bottom: 1px solid var(--schedule-line);
  background: var(--schedule-surface-subtle);
}

.appointment-calendar .schedule-title {
  margin: 0;
  color: var(--schedule-ink);
  font-size: 1.15rem;
  font-weight: 750;
  letter-spacing: -0.035em;
  line-height: 1.2;
}

.schedule-location {
  margin-top: 0.2rem;
  color: var(--schedule-muted);
  font-size: 0.75rem;
}

.schedule-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 2.125rem;
  padding: 0.35rem 0.65rem;
  border: 1px solid var(--schedule-control-border);
  border-radius: 0.4rem;
  background: #fff;
  color: var(--schedule-text);
  font-size: 0.75rem;
  font-weight: 650;
  line-height: 1.2;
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

.schedule-toolbar {
  padding: 0.65rem clamp(0.75rem, 2vw, 1.3rem);
  border-bottom: 1px solid var(--schedule-line);
}

.schedule-week {
  font-size: 0.83rem;
  font-weight: 700;
}

.schedule-staff {
  width: auto;
  min-height: 2.125rem;
  padding-block: 0.35rem;
  border-color: var(--schedule-control-border);
  color: var(--schedule-ink);
  font-size: 0.75rem;
  font-weight: 650;
}

.week-arrow {
  width: 2.125rem;
  padding-inline: 0;
}

.chevron {
  width: 0.42rem;
  height: 0.42rem;
  border: solid var(--schedule-accent);
  border-width: 0 0 1.5px 1.5px;
  transform: translateX(1px) rotate(45deg);
}

.chevron-forward {
  transform: translateX(-1px) rotate(225deg);
}

.schedule-count,
.schedule-legend,
.schedule-empty {
  color: var(--schedule-muted);
  font-size: 0.72rem;
  font-weight: 550;
}

.schedule-scroll {
  max-height: var(--schedule-grid-max-height, 44rem);
  overflow: auto;
}

.schedule-grid {
  display: grid;
  grid-template-columns: 4.25rem repeat(7, minmax(8.5rem, 1fr));
  min-width: calc(4.25rem + 7 * 8.5rem);
}

.schedule-corner,
.day-heading {
  position: sticky;
  z-index: 2;
  top: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 3.05rem;
  padding: 0.5rem 0.6rem;
  border-right: 1px solid var(--schedule-line);
  border-bottom: 1px solid var(--schedule-line);
  background: var(--schedule-surface-alt);
  font-size: 0.75rem;
  font-weight: 700;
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

.day-heading {
  align-items: flex-start;
  flex-direction: column;
  justify-content: center;
  gap: 0.1rem;
}

.day-heading[aria-current='date'] {
  background: var(--schedule-tint);
  box-shadow: inset 0 -2px var(--schedule-accent);
}

.day-weekday {
  color: var(--schedule-muted);
  font-size: 0.68rem;
  font-weight: 600;
}

.day-date {
  font-variant-numeric: tabular-nums;
}

.time-rail,
.day-lane {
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
  padding: 0.23rem 0.45rem;
  border-top: 1px solid var(--schedule-line);
  color: var(--schedule-muted);
  text-align: right;
  white-space: nowrap;
  font-size: 0.68rem;
  font-variant-numeric: tabular-nums;
}

.day-lane {
  background:
    repeating-linear-gradient(to bottom, var(--schedule-line) 0 1px, transparent 1px calc(4 * var(--schedule-slot-height))),
    repeating-linear-gradient(to bottom, var(--schedule-surface-alt) 0 1px, transparent 1px var(--schedule-slot-height)),
    #fff;
}

.day-lane:nth-child(even) {
  background-color: var(--schedule-surface-subtle);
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
  right: 0;
  z-index: 4;
  padding: 0.13rem 0.28rem;
  transform: translateY(-50%);
  border-radius: 0.26rem 0 0 0.26rem;
  background: var(--schedule-now);
  color: #fff;
  font-size: 0.62rem;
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
  margin: 2px 0.32rem;
  padding: 0.18rem 0.35rem 0.12rem 0.56rem;
  overflow: hidden;
  border: 1px solid var(--status-border);
  border-radius: 0.34rem;
  background: var(--status-fill);
  box-shadow: inset 3px 0 0 var(--status-dot), 0 1px 2px #0f172a0f;
  color: var(--schedule-ink);
  text-align: left;
  line-height: 1.15;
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

.appointment-calendar :where(button, input, [tabindex]):focus-visible {
  outline: 2px solid var(--schedule-accent);
  outline-offset: -2px;
}

.appointment-entry::after {
  position: absolute;
  top: 0.4rem;
  right: 0.35rem;
  z-index: 1;
  width: 0.31rem;
  height: 0.31rem;
  border-radius: 50%;
  background: var(--status-dot);
  content: '';
}

.appointment-entry > span:not(.elapsed-overlay) {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.appointment-name {
  flex-shrink: 0;
  padding-right: 0.6rem;
  color: var(--status-title, var(--schedule-ink));
  font-size: 0.72rem;
  font-weight: 700;
}

.appointment-service,
.appointment-time {
  flex-shrink: 0;
  margin-top: 0.11rem;
  color: var(--schedule-muted);
  font-size: 0.64rem;
}

.appointment-time {
  font-variant-numeric: tabular-nums;
}

.appointment-compact .appointment-service,
.appointment-compact .appointment-time {
  display: none;
}

.schedule-footer {
  padding: 0.65rem clamp(0.75rem, 2vw, 1.3rem);
  border-top: 1px solid var(--schedule-line);
}

.schedule-legend li {
  display: inline-flex;
  align-items: center;
  gap: 0.33rem;
}

.schedule-legend li::before {
  width: 0.42rem;
  height: 0.42rem;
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
</style>
