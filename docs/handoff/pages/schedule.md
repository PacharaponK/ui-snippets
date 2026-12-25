# หน้า Schedule (`interpreter-schedule`)

สถานะ: ✅ พร้อมย้าย (อัปเดต 2026-12-25)

หน้าตารางนัดหมายครบชุด รวมปฏิทินย่อ ตัวกรอง KPI และตารางหลักไว้แล้ว ก็อปครั้งเดียวได้ทั้ง 5 โฟลเดอร์

> สร้างอัตโนมัติจาก `src/data/handoffPages.js` และ `docs/handoff/web/` ด้วยคำสั่ง `node scripts/build-handoff-pages.mjs`

## 1. ไฟล์ที่ต้องก็อป (26 ไฟล์ · ไม่มี mock data)

ไฟล์ที่ก็อปไปแล้วจากหน้าอื่นและยังไม่เปลี่ยน ไม่ต้องก็อปซ้ำ (แท็บ Setup จำให้)

| ต้นทาง (ui-snippets) | ปลายทาง (เว็บ) |
|---|---|
| `src/examples/customize/shared/customizeLocale.js` | `src/components/shared/customizeLocale.js` |
| `src/examples/customize/shared/dateUtils.js` | `src/components/shared/dateUtils.js` |
| `src/examples/customize/shared/scheduleHelpers.js` | `src/components/shared/scheduleHelpers.js` |
| `src/examples/customize/shared/usePageData.js` | `src/components/shared/usePageData.js` |
| `src/examples/customize/shared/tokens.css` | `src/components/shared/tokens.css` |
| `src/examples/customize/shared/locales/en.json` | `src/components/shared/locales/en.json` |
| `src/examples/customize/shared/locales/ja.json` | `src/components/shared/locales/ja.json` |
| `src/examples/customize/shared/locales/th.json` | `src/components/shared/locales/th.json` |
| `src/examples/customize/shared/ConfirmActionDialog.vue` | `src/components/shared/ConfirmActionDialog.vue` |
| `src/examples/customize/appointment-calendar/scheduleConstants.js` | `src/components/appointment-calendar/scheduleConstants.js` |
| `src/examples/customize/appointment-calendar/scheduleLayout.js` | `src/components/appointment-calendar/scheduleLayout.js` |
| `src/examples/customize/appointment-calendar/useCalendarSchedule.js` | `src/components/appointment-calendar/useCalendarSchedule.js` |
| `src/examples/customize/appointment-calendar/useScheduleDrag.js` | `src/components/appointment-calendar/useScheduleDrag.js` |
| `src/examples/customize/appointment-calendar/AppointmentCalendar.vue` | `src/components/appointment-calendar/AppointmentCalendar.vue` |
| `src/examples/customize/appointment-calendar/AppointmentDetailsDialog.vue` | `src/components/appointment-calendar/AppointmentDetailsDialog.vue` |
| `src/examples/customize/appointment-calendar/AppointmentEditorDialog.vue` | `src/components/appointment-calendar/AppointmentEditorDialog.vue` |
| `src/examples/customize/appointment-calendar/CalendarDayView.vue` | `src/components/appointment-calendar/CalendarDayView.vue` |
| `src/examples/customize/appointment-calendar/CalendarMonthView.vue` | `src/components/appointment-calendar/CalendarMonthView.vue` |
| `src/examples/customize/appointment-calendar/CalendarOverviewView.vue` | `src/components/appointment-calendar/CalendarOverviewView.vue` |
| `src/examples/customize/appointment-calendar/CalendarWeekView.vue` | `src/components/appointment-calendar/CalendarWeekView.vue` |
| `src/examples/customize/mini-calendar/MiniCalendar.vue` | `src/components/mini-calendar/MiniCalendar.vue` |
| `src/examples/customize/schedule-filter-panel/ScheduleFilterPanel.vue` | `src/components/schedule-filter-panel/ScheduleFilterPanel.vue` |
| `src/examples/customize/schedule-kpi-cards/ScheduleKpiCards.vue` | `src/components/schedule-kpi-cards/ScheduleKpiCards.vue` |
| `src/examples/customize/interpreter-schedule/scheduleStats.js` | `src/components/interpreter-schedule/scheduleStats.js` |
| `src/examples/customize/interpreter-schedule/useInterpreterSchedule.js` | `src/components/interpreter-schedule/useInterpreterSchedule.js` |
| `src/examples/customize/interpreter-schedule/InterpreterSchedule.vue` | `src/components/interpreter-schedule/InterpreterSchedule.vue` |

## 2. ข้อมูลที่ส่งเข้าและการบันทึก

### Props

| Prop | รูปแบบ (? = ไม่บังคับ) | หมายเหตุ |
|---|---|---|
| `entries` | `{ id, code, staffId, dateKey, start, end, status, name, service, department, location, phone, note, isPrivate, isOt, requesterId }[]` | status: 'confirmed' \| 'pending' \| 'completed' \| 'blocked' · blocked ใช้ name เป็นเหตุผล |
| `staffList` | `{ id, name, shiftStart?, shiftEnd?, dayShifts? }[]` | dayShifts['YYYY-MM-DD'] = { start, end, isOt? } หรือ { onLeave: true } |
| `holidays` | `{ dateKey, name }[]` | ชุดเดียวกับหน้า Settings |
| `lunchBreak` | `{ start: '12:00', end: '12:40' } \| null` | รอบพักที่เลือกในหน้า Settings |
| `topics` | `{ id, service }[]` | หัวข้อประชุมในฟอร์มจอง |
| `departments` | `{ id, name }[]` | — |
| `currentUser` | `{ id, name, phone, department }` | เติมฟอร์มจอง และใช้หาคิวของตัวเอง |
| `initialRole` | `'manager' \| 'customer'` | บทบาทของผู้ใช้ที่ล็อกอิน |
| `previousMonthHours` | `number` | ไม่บังคับ: ชั่วโมงรวมเดือนก่อน ใช้เทียบใน KPI รายเดือน |

### ฟังก์ชันใน `actions`

| ฟังก์ชัน | ได้รับ | ควรคืนค่า |
|---|---|---|
| `createEntry` | `{ id: null, staffId, dateKey, startTime, endTime, startAtUtc, endAtUtc, status, name, service, topicId, department, departmentId, location, phone, note, isPrivate, isOt }` | { id, code } จาก DB |
| `updateEntry` | `เหมือน createEntry แต่มี id` | ไม่ต้องคืน |
| `approveEntry` | `{ id }` | ไม่ต้องคืน |
| `rejectEntry` | `{ id }` | ไม่ต้องคืน |
| `deleteEntry` | `{ id }` | ไม่ต้องคืน |
| `saveMoves` | `{ moves: { id, fromStaffId, staffId, dateKey, startTime, endTime, startAtUtc, endAtUtc }[], source: 'drag' \| 'balance' }` | ไม่ต้องคืน |

### Events

| Event | ได้รับ | ใช้ทำอะไร |
|---|---|---|
| `@range-change` | `{ startDateKey, endDateKey }` | โหลดข้อมูล 6 สัปดาห์ของเดือนที่เปิด (ส่งตอนเปิดหน้าด้วย จึงไม่ต้องโหลดใน onMounted) |

### ข้อควรรู้

- วันเวลาจากหลังบ้านเป็น UTC แบบไม่มี offset (เช่น 2026-12-24T02:30:00) → mapper แปลงเป็นเวลาไทยด้วย fromServerUtcToThaiDateKey และ formatServerUtcThaiTime ส่วนตอนบันทึกใช้ startAtUtc / endAtUtc ที่แปลงให้แล้วได้ทันที
- ระหว่างรอ async action ปุ่มจะแสดง loading และกดซ้ำไม่ได้ ถ้าฟังก์ชัน throw หน้าจอจะไม่เปลี่ยนค่า แสดงข้อความ "บันทึกไม่สำเร็จ" และส่ง @action-error
- ส่ง :show-role-switch="false" เสมอในเว็บจริง บทบาทมาจากผู้ใช้ที่ล็อกอิน และหลังบ้านต้องตรวจสิทธิ์ซ้ำ
- ถ้าผู้ใช้เป็นลูกค้า หลังบ้านไม่ควรส่งชื่อ หัวข้อ เบอร์โทร และหมายเหตุของคิวคนอื่นมา ส่งแค่เวลา ล่าม และสถานะก็พอ (หน้าจอแสดงว่า "ไม่ว่าง" ให้)
- saveMoves ส่งหลายคิวพร้อมกัน หลังบ้านควรบันทึกใน transaction เดียว ถ้าคิวไหนชนกันให้ตอบ error ทั้งชุด
- ถ้าล่ามทำงานนอกช่วง 07:00–18:00 ให้แก้ firstMinute / lastMinute ที่ต้นฉบับ appointment-calendar/scheduleConstants.js แล้วก็อปไฟล์นั้นใหม่ ตารางจะขยายตามให้
- KPI และจำนวนในตัวกรองคำนวณจาก entries ให้ ไม่ต้องมี API แยก
- อย่าส่ง balancePastEntries ในเว็บจริง (ใช้เฉพาะพรีวิว)

## 3. ตัวอย่างโค้ดฝั่งเว็บ

ปรับ endpoint และชื่อฟิลด์ให้ตรงกับ API จริง

### `src/services/mappers/scheduleMapper.js`

แปลงรายการจองและกะรายวัน และแปลงฟอร์มกลับเป็นข้อมูลของ API

```js
import { addDays, dateKey, formatServerUtcThaiTime, fromServerUtcToThaiDateKey, parseDateKey } from '@/components/shared/dateUtils.js'

// รายการจอง 1 รายการ (start_at / end_at เป็น UTC ไม่มี offset)
export function toEntry(row) {
  return {
    id: row.id,
    code: row.code ?? '',
    staffId: row.interpreter_id,
    dateKey: fromServerUtcToThaiDateKey(row.start_at),
    start: formatServerUtcThaiTime(row.start_at),
    end: formatServerUtcThaiTime(row.end_at),
    status: row.status,   // 'confirmed' | 'pending' | 'completed' | 'blocked'
    name: row.requester_name ?? row.reason ?? '',   // ชื่อผู้จอง หรือเหตุผลที่ปิดช่วงเวลา
    service: row.topic_name ?? '',
    department: row.department_name ?? '',
    location: row.location ?? '',
    phone: row.phone ?? '',
    note: row.note ?? '',
    isPrivate: row.is_private,
    isOt: row.is_ot,
    requesterId: row.requester_id,   // ใช้หาคิวของตัวเองในมุมมองลูกค้า
  }
}

// ล่าม 1 คน พร้อมกะที่ต่างจากปกติรายวัน (Flex / OT / วันลา) ใน dayShifts
export function toScheduleStaff(row, adjustments, leaves) {
  const dayShifts = {}
  const setDays = (item, shiftFor) => {
    const lastKey = fromServerUtcToThaiDateKey(item.end_at)
    for (let day = parseDateKey(item.start_at); dateKey(day) <= lastKey; day = addDays(day, 1)) {
      const key = dateKey(day)
      dayShifts[key] = shiftFor(dayShifts[key])
    }
  }
  const mine = list => list.filter(item => item.interpreter_id === row.id)

  for (const item of mine(adjustments).filter(record => record.kind === 'flex')) {
    setDays(item, () => ({ start: formatServerUtcThaiTime(item.start_at), end: formatServerUtcThaiTime(item.end_at) }))
  }
  for (const item of mine(adjustments).filter(record => record.kind === 'ot')) {
    setDays(item, current => ({ start: row.shift_start, ...current, end: formatServerUtcThaiTime(item.end_at), isOt: true }))
  }
  for (const item of mine(leaves).filter(record => record.period === 'full')) {
    setDays(item, () => ({ onLeave: true }))
  }
  return { id: row.id, name: row.full_name, shiftStart: row.shift_start, shiftEnd: row.shift_end, dayShifts }
}

// ข้อมูลจากฟอร์ม → รูปแบบที่ API รับ
export function toBookingBody(entry) {
  const isBlock = entry.status === 'blocked'
  return {
    interpreter_id: entry.staffId,
    start_at: entry.startAtUtc,
    end_at: entry.endAtUtc,
    status: entry.status,
    topic_id: entry.topicId,
    topic_name: entry.topicId == null ? entry.service : undefined,   // หัวข้อที่พิมพ์เอง
    department_id: entry.departmentId,
    location: entry.location,
    phone: entry.phone,
    note: entry.note,
    is_private: entry.isPrivate,
    is_ot: entry.isOt,
    ...(isBlock ? { reason: entry.name } : { requester_name: entry.name }),
  }
}
```

### `src/services/scheduleService.js`

ดึงตัวเลือก ดึงข้อมูลตามช่วง และฟังก์ชันบันทึก 6 ตัว

```js
import api from '@/config/axios'   // เปลี่ยน path ให้ตรงกับไฟล์ axios config ของคุณ
import { fromServerUtcToThaiDateKey, thaiWallTimeToServerUtcNoOffset } from '@/components/shared/dateUtils.js'
import { toBookingBody, toEntry, toScheduleStaff } from './mappers/scheduleMapper.js'

// ข้อมูลที่ไม่เปลี่ยนตามเดือน (โหลดครั้งเดียว)
export async function fetchScheduleOptions() {
  const [me, holidays, settings, topics, departments] = await Promise.all([
    api.get('/me'),
    api.get('/holidays'),
    api.get('/settings'),
    api.get('/meeting-topics'),
    api.get('/departments'),
  ])
  const lunch = settings.data.lunch_slots.find(slot => slot.id === settings.data.active_lunch_slot_id)
  return {
    role: me.data.role,   // 'manager' หรือ 'customer'
    currentUser: {
      id: me.data.id,
      name: me.data.display_name,
      phone: me.data.phone ?? '',
      department: me.data.department_name ?? '',
    },
    holidays: holidays.data.map(row => ({ dateKey: fromServerUtcToThaiDateKey(row.holiday_date), name: row.name })),
    lunchBreak: lunch ? { start: lunch.start_time, end: lunch.end_time } : null,
    topics: topics.data.map(row => ({ id: row.id, service: row.name })),
    departments: departments.data.map(row => ({ id: row.id, name: row.name })),
  }
}

// ข้อมูลของช่วงที่ปฏิทินขอมา (6 สัปดาห์)
export async function fetchScheduleRange({ startDateKey, endDateKey }) {
  const params = {
    from: thaiWallTimeToServerUtcNoOffset(startDateKey, '00:00:00'),
    to: thaiWallTimeToServerUtcNoOffset(endDateKey, '23:59:59'),
  }
  const [bookings, interpreters, adjustments, leaves] = await Promise.all([
    api.get('/bookings', { params }),
    api.get('/interpreters'),
    api.get('/shift-adjustments', { params }),
    api.get('/leaves', { params }),
  ])
  return {
    entries: bookings.data.map(toEntry),
    staff: interpreters.data.map(row => toScheduleStaff(row, adjustments.data, leaves.data)),
  }
}

export const scheduleActions = {
  async createEntry(entry) {
    const res = await api.post('/bookings', toBookingBody(entry))
    return { id: res.data.id, code: res.data.code }
  },
  async updateEntry(entry) {
    await api.put(`/bookings/${entry.id}`, toBookingBody(entry))
  },
  async approveEntry({ id }) {
    await api.put(`/bookings/${id}/approve`)
  },
  async rejectEntry({ id }) {
    await api.put(`/bookings/${id}/reject`)
  },
  async deleteEntry({ id }) {
    await api.delete(`/bookings/${id}`)
  },
  // ลากวางหลายคิวหรือปรับสมดุล → บันทึกพร้อมกันครั้งเดียว (ควรทำใน transaction)
  async saveMoves({ moves }) {
    await api.put('/bookings/moves', {
      moves: moves.map(move => ({
        id: move.id,
        interpreter_id: move.staffId,
        start_at: move.startAtUtc,
        end_at: move.endAtUtc,
      })),
    })
  },
}
```

### `src/views/ScheduleView.vue`

หน้า View ที่โหลดใหม่เมื่อเปลี่ยนเดือน

```vue
<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import InterpreterSchedule from '@/components/interpreter-schedule/InterpreterSchedule.vue'
import { parseDateKey } from '@/components/shared/dateUtils.js'
import { fetchScheduleOptions, fetchScheduleRange, scheduleActions } from '@/services/scheduleService.js'

const route = useRoute()
// เปิดวันที่จากลิงก์ เช่น /schedule?date=2026-12-24
const initialDate = route.query.date ? parseDateKey(route.query.date) : null

const options = ref(null)
const data = ref(null)
const isLoading = ref(true)
const loadError = ref(false)

// ปฏิทินส่ง range-change ตอนเปิดหน้าและทุกครั้งที่เปลี่ยนเดือน จึงไม่ต้องโหลดใน onMounted
let latest = 0
async function loadRange(range) {
  const request = ++latest   // เลื่อนเดือนเร็ว ๆ แล้วไม่ให้ผลของเดือนก่อนหน้ามาทับ
  isLoading.value = true
  loadError.value = false
  try {
    options.value ??= await fetchScheduleOptions()
    const next = await fetchScheduleRange(range)
    if (request === latest) data.value = next
  } catch {
    if (request === latest) loadError.value = true
  } finally {
    if (request === latest) isLoading.value = false
  }
}
</script>

<template>
  <!-- ระยะขอบมาจาก App Shell (ถ้าไม่ใช้ App Shell ให้ใส่ class="container-fluid py-3") -->
  <div>
    <p v-if="loadError" class="alert alert-danger">โหลดข้อมูลไม่สำเร็จ</p>
    <InterpreterSchedule
      :loading="isLoading"
      :entries="data?.entries"
      :staff-list="data?.staff"
      :holidays="options?.holidays"
      :lunch-break="options?.lunchBreak"
      :topics="options?.topics"
      :departments="options?.departments"
      :current-user="options?.currentUser"
      :initial-role="options?.role ?? 'customer'"
      :initial-date="initialDate"
      :show-role-switch="false"
      :actions="scheduleActions"
      @range-change="loadRange"
    />
  </div>
</template>
```

### `src/router/index.js`

เพิ่ม route นี้ใน children ของ App Shell (ตั้งชื่อ route ให้ตรงกับรหัสเมนู)

```js
{ path: '/schedule', name: 'schedule', component: () => import('@/views/ScheduleView.vue') }
```

## 4. เช็กลิสต์หลังก็อป

- [ ] เปิด /schedule แล้วเห็นคิวของวันนี้ และ KPI ตรงกับ DB
- [ ] เปลี่ยนเดือนในปฏิทินย่อ → เห็น Skeleton แล้วแสดงคิวของเดือนนั้น โดยวันที่ มุมมอง และตัวกรองไม่หาย
- [ ] จองใหม่ แก้ไข ปิดช่วงเวลา และลบ → รีเฟรชแล้วตรงกับ DB
- [ ] อนุมัติและปฏิเสธคำขอที่รอยืนยัน
- [ ] ลากย้ายคิวแล้วกดบันทึก และลองปรับสมดุลอัตโนมัติ → รีเฟรชแล้วคิวอยู่ตำแหน่งใหม่
- [ ] ล็อกอินเป็นลูกค้า → เห็นรายละเอียดเฉพาะคิวของตัวเอง และจองใหม่แล้วขึ้นสถานะรอยืนยัน
- [ ] วันหยุดและเวลาพักกลางวันตรงกับหน้า Settings
- [ ] ทดสอบกรณี API ล้มเหลว → เห็นข้อความ "บันทึกไม่สำเร็จ" และค่าบนหน้าจอไม่เปลี่ยน
- [ ] สลับภาษา TH / EN / JA และธีมสว่าง / มืดของเว็บ → เปลี่ยนตามครบทั้งหน้า
