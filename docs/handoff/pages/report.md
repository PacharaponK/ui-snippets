# หน้า Report (`interpreter-report`)

สถานะ: ✅ พร้อมย้าย (อัปเดต 2026-12-24)

รายงานชั่วโมงปฏิบัติงาน ส่งแค่ชั่วโมงดิบ หน้าจอคำนวณผลรวม ค่าเฉลี่ย WL% และสีให้เอง (ต้องติดตั้ง echarts)

> สร้างอัตโนมัติจาก `src/data/handoffPages.js` และ `docs/handoff/web/` ด้วยคำสั่ง `node scripts/build-handoff-pages.mjs`

## 1. ไฟล์ที่ต้องก็อป (21 ไฟล์ · ไม่มี mock data)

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
| `src/examples/customize/interpreter-report/reportChartOptions.js` | `src/components/interpreter-report/reportChartOptions.js` |
| `src/examples/customize/interpreter-report/reportHelpers.js` | `src/components/interpreter-report/reportHelpers.js` |
| `src/examples/customize/interpreter-report/reportLabels.js` | `src/components/interpreter-report/reportLabels.js` |
| `src/examples/customize/interpreter-report/reportMetrics.js` | `src/components/interpreter-report/reportMetrics.js` |
| `src/examples/customize/interpreter-report/useInterpreterReport.js` | `src/components/interpreter-report/useInterpreterReport.js` |
| `src/examples/customize/interpreter-report/InterpreterActionsDrawer.vue` | `src/components/interpreter-report/InterpreterActionsDrawer.vue` |
| `src/examples/customize/interpreter-report/ReportChart.vue` | `src/components/interpreter-report/ReportChart.vue` |
| `src/examples/customize/interpreter-report/ReportHoursTable.vue` | `src/components/interpreter-report/ReportHoursTable.vue` |
| `src/examples/customize/interpreter-report/ReportInsightPanel.vue` | `src/components/interpreter-report/ReportInsightPanel.vue` |
| `src/examples/customize/interpreter-report/ReportKpiCards.vue` | `src/components/interpreter-report/ReportKpiCards.vue` |
| `src/examples/customize/interpreter-report/ReportMarkLegend.vue` | `src/components/interpreter-report/ReportMarkLegend.vue` |
| `src/examples/customize/interpreter-report/ReportToolbar.vue` | `src/components/interpreter-report/ReportToolbar.vue` |
| `src/examples/customize/interpreter-report/InterpreterReport.vue` | `src/components/interpreter-report/InterpreterReport.vue` |

## 2. ข้อมูลที่ส่งเข้าและการบันทึก

### Props

| Prop | รูปแบบ (? = ไม่บังคับ) | หมายเหตุ |
|---|---|---|
| `reportData.weekly` | `{ days: string[], hours, queues, completedQueues?, ot?, leaves? }` | hours / queues = { [staffId]: ค่าเรียงตาม days } · ชั่วโมงเป็น null = ลาทั้งวัน · ใช้ทั้งรายวันและรายสัปดาห์ |
| `reportData.monthly` | `{ monthKey, workingDays, weeks: { start, end }[], hours, previousMonthHours? }` | hours เรียงตาม weeks |
| `reportData.allTime` | `{ workingDays, parts?, hours, monthlyTotals: { monthKey, hours }[], teamMonthlyTarget? }` | parts เช่น ['Q1', 'Q2'] · hours เรียงตาม parts |
| `staffList` | `{ id, name, shiftStart?, shiftEnd? }[]` | — |
| `movableQueues` | `{ id, staffId, dateKey, service, customer, start, end, status, candidates? }[]` | candidates = id ล่ามที่ว่างช่วงนั้น |
| `thresholds` | `{ dailyLow, dailyHigh, wlHigh, hoursPerDay, hoursPerWeek }` | ไม่ส่ง = 5 / 7 ชม., 80%, 8 และ 40 ชม. |

### ฟังก์ชันใน `actions`

| ฟังก์ชัน | ได้รับ | ควรคืนค่า |
|---|---|---|
| `reassignQueue` | `{ queueId, fromStaffId, toStaffId, hours }` | ไม่ต้องคืน |

### Events

| Event | ได้รับ | ใช้ทำอะไร |
|---|---|---|
| `@range-change` | `{ period: 'daily' \| 'weekly' \| 'monthly', startDateKey, endDateKey }` | โหลดสัปดาห์หรือเดือนที่เลือก (ต้องใส่ navigable) |
| `@open-shift` | `{ staffId }` | เปิดหน้าจัดการล่าม |
| `@open-schedule` | `{ dateKey, staffId }` | เปิดหน้าตารางนัดหมายของวันนั้น |

### ข้อควรรู้

- ใส่ navigable เมื่อหน้าเว็บรับ @range-change แล้วเท่านั้น ถ้าไม่ใส่ ปุ่มเลื่อนจะใช้ได้เฉพาะวันที่อยู่ในสัปดาห์ที่โหลดมา
- ระหว่างรอ async action ปุ่มจะแสดง loading และกดซ้ำไม่ได้ ถ้าฟังก์ชัน throw หน้าจอจะไม่เปลี่ยนค่า แสดงข้อความ "บันทึกไม่สำเร็จ" และส่ง @action-error
- หลังย้ายคิว ชั่วโมงรายวัน รายสัปดาห์ และรายเดือนเปลี่ยนทันที ส่วนแท็บ "ทั้งหมด" จะอัปเดตเมื่อโหลดหน้าใหม่
- หลังบ้านต้องตรวจซ้ำว่าล่ามใหม่ว่างจริงก่อนย้ายคิว ถ้าไม่ว่างให้ตอบ error
- รายชื่อล่ามส่งแค่ { id, name } ก็แสดงผลได้ ตัวย่อ สีอวาตาร์ และกะ 08:00–17:00 เติมให้เอง (id เป็นตัวเลขหรือข้อความก็ได้)

## 3. ตัวอย่างโค้ดฝั่งเว็บ

ปรับ endpoint และชื่อฟิลด์ให้ตรงกับ API จริง

### `src/services/mappers/reportMapper.js`

จัดแถวจาก API เป็นตารางล่าม × วัน / สัปดาห์ / ไตรมาส

```js
import { formatServerUtcThaiTime, fromServerUtcToThaiDateKey } from '@/components/shared/dateUtils.js'

// แถวรายวัน { interpreter_id, <ช่อง> } → { [id ล่าม]: ค่าเรียงตามวันหรือสัปดาห์ }
function toGrid(rows, keys, keyOf, valueOf) {
  const grid = {}
  for (const row of rows) {
    const index = keys.indexOf(keyOf(row))
    if (index === -1) continue
    grid[row.interpreter_id] ??= keys.map(() => 0)
    grid[row.interpreter_id][index] = valueOf(row)
  }
  return grid
}

// รายสัปดาห์ (หน้ารายวันใช้ชุดเดียวกัน)
export function toWeekly(days, data) {
  const dayOf = row => row.work_date   // 'YYYY-MM-DD' ตามเวลาไทย
  const weekly = {
    days,
    hours: toGrid(data.hours, days, dayOf, row => (row.on_leave ? null : row.hours)),   // null = ลางานทั้งวัน
    queues: toGrid(data.hours, days, dayOf, row => row.booking_count),
    completedQueues: toGrid(data.hours, days, dayOf, row => row.completed_count),
    ot: {},
    leaves: {},
  }
  for (const row of data.overtime) {
    weekly.ot[row.interpreter_id] ??= {}
    weekly.ot[row.interpreter_id][fromServerUtcToThaiDateKey(row.start_at)] = {
      start: formatServerUtcThaiTime(row.start_at),
      end: formatServerUtcThaiTime(row.end_at),
    }
  }
  for (const row of data.hours.filter(item => item.on_leave)) {
    weekly.leaves[row.interpreter_id] ??= {}
    weekly.leaves[row.interpreter_id][row.work_date] = row.leave_type ?? 'ลางาน'
  }
  return weekly
}

export function toMonthly(data) {
  const weeks = data.weeks.map(week => ({ start: week.start_date, end: week.end_date }))
  return {
    monthKey: data.month,   // 'YYYY-MM'
    workingDays: data.working_days,
    weeks,
    hours: toGrid(data.hours, weeks.map(week => week.start), row => row.week_start, row => row.hours),
    previousMonthHours: data.previous_month_hours,
  }
}

export function toAllTime(data) {
  const parts = data.quarters   // เช่น ['Q1', 'Q2', 'Q3', 'Q4']
  return {
    workingDays: data.working_days,
    parts,
    hours: toGrid(data.hours, parts, row => row.quarter, row => row.hours),
    monthlyTotals: data.monthly_totals.map(row => ({ monthKey: row.month, hours: row.hours })),
    teamMonthlyTarget: data.team_monthly_target ?? 0,
  }
}

// คิวที่ยังไม่เริ่ม ย้ายให้ล่ามคนอื่นได้
export function toMovableQueue(row) {
  return {
    id: row.id,
    staffId: row.interpreter_id,
    dateKey: fromServerUtcToThaiDateKey(row.start_at),
    service: row.topic_name,
    customer: row.requester_name,
    start: formatServerUtcThaiTime(row.start_at),
    end: formatServerUtcThaiTime(row.end_at),
    status: row.status,
    candidates: row.available_interpreter_ids,   // ล่ามที่ว่างช่วงนั้น (ไม่ส่ง = เลือกได้ทุกคนที่ไม่ลา)
  }
}
```

### `src/services/reportService.js`

ดึงรายงานแต่ละช่วง และย้ายคิว

```js
import api from '@/config/axios'   // เปลี่ยน path ให้ตรงกับไฟล์ axios config ของคุณ
import { addDays, dateKey, getThaiNow, parseDateKey, startOfWeek } from '@/components/shared/dateUtils.js'
import { toAllTime, toMonthly, toMovableQueue, toWeekly } from './mappers/reportMapper.js'

export function currentRange() {
  const { dateKey: todayKey } = getThaiNow()
  const monday = startOfWeek(parseDateKey(todayKey))
  return { startDateKey: dateKey(monday), endDateKey: dateKey(addDays(monday, 4)), month: todayKey.slice(0, 7) }
}

// ใช้ทั้งหน้ารายวันและรายสัปดาห์ (จันทร์–ศุกร์)
export async function fetchWeek({ startDateKey, endDateKey }) {
  const params = { from: startDateKey, to: endDateKey }
  const [report, movable] = await Promise.all([
    api.get('/reports/weekly', { params }),
    api.get('/bookings/movable', { params }),
  ])
  const monday = parseDateKey(startDateKey)
  const days = Array.from({ length: 7 }, (_, index) => dateKey(addDays(monday, index))).filter(key => key <= endDateKey)
  return { weekly: toWeekly(days, report.data), movableQueues: movable.data.map(toMovableQueue) }
}

export async function fetchMonth(month) {
  const res = await api.get('/reports/monthly', { params: { month } })
  return toMonthly(res.data)
}

export async function fetchReport() {
  const range = currentRange()
  const [staff, week, monthly, allTime] = await Promise.all([
    api.get('/interpreters'),
    fetchWeek(range),
    fetchMonth(range.month),
    api.get('/reports/all-time'),
  ])
  return {
    staff: staff.data.map(row => ({
      id: row.id,
      name: row.full_name,
      shiftStart: row.shift_start,
      shiftEnd: row.shift_end,
    })),
    weekly: week.weekly,
    movableQueues: week.movableQueues,
    monthly,
    allTime: toAllTime(allTime.data),
  }
}

export const reportActions = {
  async reassignQueue({ queueId, toStaffId }) {
    await api.put(`/bookings/${queueId}/interpreter`, { interpreter_id: toStaffId })
  },
}
```

### `src/views/ReportView.vue`

หน้า View ที่โหลดเฉพาะช่วงที่เลื่อนไป

```vue
<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import InterpreterReport from '@/components/interpreter-report/InterpreterReport.vue'
import { fetchMonth, fetchReport, fetchWeek, reportActions } from '@/services/reportService.js'

const router = useRouter()
const data = ref(null)
const isLoading = ref(true)
const loadError = ref(false)

const reportData = computed(() => data.value && {
  weekly: data.value.weekly,
  monthly: data.value.monthly,
  allTime: data.value.allTime,
})

let latest = 0
async function load(fetcher) {
  const request = ++latest   // กดเลื่อนเร็ว ๆ แล้วไม่ให้ผลของช่วงก่อนหน้ามาทับ
  isLoading.value = true
  loadError.value = false
  try {
    const next = await fetcher()
    if (request === latest) data.value = { ...data.value, ...next }
  } catch {
    if (request === latest) loadError.value = true
  } finally {
    if (request === latest) isLoading.value = false
  }
}

onMounted(() => load(fetchReport))

// กดเลื่อนสัปดาห์ / เดือน → โหลดเฉพาะช่วงนั้น
function changeRange({ period, startDateKey, endDateKey }) {
  load(period === 'monthly'
    ? async () => ({ monthly: await fetchMonth(startDateKey.slice(0, 7)) })
    : () => fetchWeek({ startDateKey, endDateKey }))
}

function open(name, query) {
  if (router.hasRoute(name)) router.push({ name, query })
}
</script>

<template>
  <!-- ระยะขอบมาจาก App Shell (ถ้าไม่ใช้ App Shell ให้ใส่ class="container-fluid py-3") -->
  <div>
    <p v-if="loadError" class="alert alert-danger">โหลดข้อมูลไม่สำเร็จ</p>
    <InterpreterReport
      navigable
      :loading="isLoading"
      :report-data="reportData"
      :staff-list="data?.staff"
      :movable-queues="data?.movableQueues"
      :actions="reportActions"
      @range-change="changeRange"
      @open-shift="open('manage')"
      @open-schedule="({ dateKey }) => open('schedule', { date: dateKey })"
    />
  </div>
</template>
```

### `src/router/index.js`

เพิ่ม route นี้ใน children ของ App Shell (ตั้งชื่อ route ให้ตรงกับรหัสเมนู)

```js
{ path: '/reports', name: 'reports', component: () => import('@/views/ReportView.vue') }
```

## 4. เช็กลิสต์หลังก็อป

- [ ] ติดตั้ง echarts แล้ว (npm install echarts)
- [ ] เปิด /reports แล้วชั่วโมงรวมของแต่ละแท็บตรงกับ DB
- [ ] กดเลื่อนวัน สัปดาห์ และเดือน → โหลดข้อมูลช่วงนั้น
- [ ] วันที่มีล่ามลาทั้งวัน → แสดงป้ายลา และไม่นับในค่าเฉลี่ย
- [ ] กด "จัดการ" → ย้ายคิวไปล่ามอื่น ชั่วโมงของทั้งสองคนเปลี่ยน และหน้าตารางนัดหมายตรงกัน
- [ ] ส่งออก CSV แล้วเปิดใน Excel ภาษาไทยไม่เพี้ยน
- [ ] ทดสอบกรณี API ล้มเหลว → เห็นข้อความ "บันทึกไม่สำเร็จ" และค่าบนหน้าจอไม่เปลี่ยน
- [ ] สลับภาษา TH / EN / JA และธีมสว่าง / มืดของเว็บ → เปลี่ยนตามครบทั้งหน้า
