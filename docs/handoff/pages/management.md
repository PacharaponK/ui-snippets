# หน้า Management (`interpreter-management`)

สถานะ: ✅ พร้อมย้าย (อัปเดต 2026-12-24)

จัดการรายชื่อล่าม OT / Flex และวันลา บันทึกผ่าน 3 ฟังก์ชัน

> สร้างอัตโนมัติจาก `src/data/handoffPages.js` และ `docs/handoff/web/` ด้วยคำสั่ง `node scripts/build-handoff-pages.mjs`

## 1. ไฟล์ที่ต้องก็อป (19 ไฟล์ · ไม่มี mock data)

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
| `src/examples/customize/interpreter-management/managementHelpers.js` | `src/components/interpreter-management/managementHelpers.js` |
| `src/examples/customize/interpreter-management/useInterpreterManagement.js` | `src/components/interpreter-management/useInterpreterManagement.js` |
| `src/examples/customize/interpreter-management/DeleteInterpreterDialog.vue` | `src/components/interpreter-management/DeleteInterpreterDialog.vue` |
| `src/examples/customize/interpreter-management/DirectoryTabPanel.vue` | `src/components/interpreter-management/DirectoryTabPanel.vue` |
| `src/examples/customize/interpreter-management/InterpreterFormDialog.vue` | `src/components/interpreter-management/InterpreterFormDialog.vue` |
| `src/examples/customize/interpreter-management/LeaveTabPanel.vue` | `src/components/interpreter-management/LeaveTabPanel.vue` |
| `src/examples/customize/interpreter-management/ManagementKpiCards.vue` | `src/components/interpreter-management/ManagementKpiCards.vue` |
| `src/examples/customize/interpreter-management/ManagementTabs.vue` | `src/components/interpreter-management/ManagementTabs.vue` |
| `src/examples/customize/interpreter-management/OtFlexTabPanel.vue` | `src/components/interpreter-management/OtFlexTabPanel.vue` |
| `src/examples/customize/interpreter-management/ShiftLeaveDialog.vue` | `src/components/interpreter-management/ShiftLeaveDialog.vue` |
| `src/examples/customize/interpreter-management/InterpreterManagement.vue` | `src/components/interpreter-management/InterpreterManagement.vue` |

## 2. ข้อมูลที่ส่งเข้าและการบันทึก

### Props

| Prop | รูปแบบ (? = ไม่บังคับ) | หมายเหตุ |
|---|---|---|
| `initialInterpreters` | `{ id, name, code?, shiftStart?, shiftEnd?, annualLeave?, personalLeave?, note? }[]` | เวลากะเป็น '08:00' · โควต้าลาเป็น { left, total } |
| `initialOtFlex` | `{ id, staffId, kind: 'ot' \| 'flex', dateKey, endDateKey?, start, end, note? }[]` | ชั่วโมง OT คำนวณจาก start / end ให้ |
| `initialLeaves` | `{ id, staffId, leaveType?, dateKey, endDateKey?, period: 'full' \| 'am' \| 'pm', note? }[]` | — |
| `todayQueues` | `{ [staffId]: { start, end, service, customer, status }[] }` | คิววันนี้ของแต่ละคน ใช้คำนวณภาระงานวันนี้ |
| `weeklyOtLimit` | `number` | โควต้า OT ทีมต่อสัปดาห์ (ค่าเริ่มต้น 20 ชม.) |

### ฟังก์ชันใน `actions`

| ฟังก์ชัน | ได้รับ | ควรคืนค่า |
|---|---|---|
| `saveInterpreter` | `{ id \| null, name, pattern, shiftType, startTime, endTime, note }` | { id, code } จาก DB (id เป็น null = เพิ่มใหม่) |
| `deleteInterpreter` | `{ id, name }` | ไม่ต้องคืน |
| `saveShift` | `{ id \| null, type: 'ot' \| 'flex' \| 'leave', staffId, dateKey, endDateKey, startTime, endTime, hours, period, reason, startAtUtc, endAtUtc }` | { id } จาก DB |

### Events

| Event | ได้รับ | ใช้ทำอะไร |
|---|---|---|
| `@view-schedule` | `{ dateKey? }` | เปิดหน้าตารางนัดหมาย |

### ข้อควรรู้

- ระหว่างรอ async action ปุ่มจะแสดง loading และกดซ้ำไม่ได้ ถ้าฟังก์ชัน throw หน้าจอจะไม่เปลี่ยนค่า แสดงข้อความ "บันทึกไม่สำเร็จ" และส่ง @action-error
- วันเวลาจากหลังบ้านเป็น UTC แบบไม่มี offset (เช่น 2026-12-24T02:30:00) → mapper แปลงเป็นเวลาไทยด้วย fromServerUtcToThaiDateKey และ formatServerUtcThaiTime ส่วนตอนบันทึกใช้ startAtUtc / endAtUtc ที่แปลงให้แล้วได้ทันที
- รายชื่อล่ามส่งแค่ { id, name } ก็แสดงผลได้ ตัวย่อ สีอวาตาร์ และกะ 08:00–17:00 เติมให้เอง (id เป็นตัวเลขหรือข้อความก็ได้)
- สถานะวันนี้ของล่าม (OT / Flex / ลา) คำนวณจาก initialOtFlex และ initialLeaves ไม่ต้องส่งแยก
- ลบล่ามแล้ว OT / Flex / วันลาของคนนั้นจะหายจากหน้าจอด้วย หลังบ้านควรจัดการข้อมูลที่ผูกกันให้ตรงกัน

## 3. ตัวอย่างโค้ดฝั่งเว็บ

ปรับ endpoint และชื่อฟิลด์ให้ตรงกับ API จริง

### `src/services/mappers/managementMapper.js`

แปลงล่าม OT / Flex วันลา และคิววันนี้

```js
import { formatServerUtcThaiTime, fromServerUtcToThaiDateKey } from '@/components/shared/dateUtils.js'

export function toInterpreter(row) {
  return {
    id: row.id,
    code: row.code,
    name: row.full_name,
    shiftStart: row.shift_start,   // เวลาไทย '08:00' หรือ '08:00:00'
    shiftEnd: row.shift_end,
    note: row.note ?? '',
    // โควต้าวันลา (ไม่ส่งทั้งสองค่า = ไม่แสดงกล่องโควต้า)
    annualLeave: { left: row.annual_leave_left, total: row.annual_leave_total },
    personalLeave: { left: row.personal_leave_left, total: row.personal_leave_total },
  }
}

// OT / Flex 1 รายการ (start_at / end_at เป็น UTC ไม่มี offset)
export function toOtFlex(row) {
  return {
    id: row.id,
    staffId: row.interpreter_id,
    kind: row.kind,   // 'ot' หรือ 'flex'
    dateKey: fromServerUtcToThaiDateKey(row.start_at),
    endDateKey: fromServerUtcToThaiDateKey(row.end_at),
    start: formatServerUtcThaiTime(row.start_at),
    end: formatServerUtcThaiTime(row.end_at),
    note: row.reason ?? '',
  }
}

export function toLeave(row) {
  return {
    id: row.id,
    staffId: row.interpreter_id,
    leaveType: row.leave_type ?? '',   // เช่น 'ลาพักร้อน'
    dateKey: fromServerUtcToThaiDateKey(row.start_at),
    endDateKey: fromServerUtcToThaiDateKey(row.end_at),
    period: row.period,   // 'full' | 'am' | 'pm'
    note: row.reason ?? '',
  }
}

// คิวงานวันนี้ → { [id ล่าม]: คิวเรียงตามเวลา }
export function toTodayQueues(rows) {
  const queues = {}
  for (const row of [...rows].sort((a, b) => a.start_at.localeCompare(b.start_at))) {
    queues[row.interpreter_id] ??= []
    queues[row.interpreter_id].push({
      start: formatServerUtcThaiTime(row.start_at),
      end: formatServerUtcThaiTime(row.end_at),
      service: row.topic_name,
      customer: row.requester_name,
      status: row.status,   // 'confirmed' | 'pending' | 'completed'
      isOt: row.is_ot,
    })
  }
  return queues
}
```

### `src/services/managementService.js`

ดึงข้อมูล 5 ชุดพร้อมกัน และฟังก์ชันบันทึก 3 ตัว

```js
import api from '@/config/axios'   // เปลี่ยน path ให้ตรงกับไฟล์ axios config ของคุณ
import { getThaiNow, thaiWallTimeToServerUtcNoOffset } from '@/components/shared/dateUtils.js'
import { toInterpreter, toLeave, toOtFlex, toTodayQueues } from './mappers/managementMapper.js'

export async function fetchManagement() {
  // ช่วงเวลาของ "วันนี้" ตามเวลาไทย ส่งเป็น UTC ไม่มี offset
  const today = getThaiNow().dateKey
  const from = thaiWallTimeToServerUtcNoOffset(today, '00:00:00')
  const to = thaiWallTimeToServerUtcNoOffset(today, '23:59:59')

  const [interpreters, adjustments, leaves, bookings, settings] = await Promise.all([
    api.get('/interpreters'),
    api.get('/shift-adjustments'),
    api.get('/leaves'),
    api.get('/bookings', { params: { from, to } }),
    api.get('/settings'),
  ])
  return {
    interpreters: interpreters.data.map(toInterpreter),
    otFlex: adjustments.data.map(toOtFlex),
    leaves: leaves.data.map(toLeave),
    todayQueues: toTodayQueues(bookings.data.filter(row => row.status !== 'blocked')),
    weeklyOtLimit: settings.data.weekly_ot_limit ?? 20,
  }
}

export const managementActions = {
  async saveInterpreter({ id, name, startTime, endTime, note }) {
    const body = { full_name: name, shift_start: startTime, shift_end: endTime, note }
    const res = id == null
      ? await api.post('/interpreters', body)
      : await api.put(`/interpreters/${id}`, body)
    return { id: res.data.id, code: res.data.code }
  },
  async deleteInterpreter({ id }) {
    await api.delete(`/interpreters/${id}`)
  },
  // type = 'ot' | 'flex' | 'leave' (id เป็น null เมื่อเพิ่มรายการใหม่)
  async saveShift({ id, type, staffId, startAtUtc, endAtUtc, period, reason }) {
    const path = type === 'leave' ? '/leaves' : '/shift-adjustments'
    const body = {
      interpreter_id: staffId,
      start_at: startAtUtc,
      end_at: endAtUtc,
      reason,
      ...(type === 'leave' ? { period } : { kind: type }),
    }
    const res = id == null ? await api.post(path, body) : await api.put(`${path}/${id}`, body)
    return { id: res.data.id }
  },
}
```

### `src/views/ManagementView.vue`

หน้า View ที่ส่งข้อมูลเข้า InterpreterManagement

```vue
<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import InterpreterManagement from '@/components/interpreter-management/InterpreterManagement.vue'
import { fetchManagement, managementActions } from '@/services/managementService.js'

const router = useRouter()
const data = ref(null)
const isLoading = ref(true)
const loadError = ref(false)

onMounted(async () => {
  try {
    data.value = await fetchManagement()
  } catch {
    loadError.value = true
  } finally {
    isLoading.value = false
  }
})

// ปุ่ม "ดูตารางจองล่าม" → เปิดหน้าตารางนัดหมาย (ย้ายหน้านั้นมาแล้วจึงจะเปิดได้)
function openSchedule({ dateKey }) {
  if (router.hasRoute('schedule')) router.push({ name: 'schedule', query: dateKey ? { date: dateKey } : {} })
}
</script>

<template>
  <!-- ระยะขอบมาจาก App Shell (ถ้าไม่ใช้ App Shell ให้ใส่ class="container-fluid py-3") -->
  <div>
    <p v-if="loadError" class="alert alert-danger">โหลดข้อมูลไม่สำเร็จ</p>
    <InterpreterManagement
      v-else
      :loading="isLoading"
      :initial-interpreters="data?.interpreters"
      :initial-ot-flex="data?.otFlex"
      :initial-leaves="data?.leaves"
      :today-queues="data?.todayQueues"
      :weekly-ot-limit="data?.weeklyOtLimit"
      :actions="managementActions"
      @view-schedule="openSchedule"
    />
  </div>
</template>
```

### `src/router/index.js`

เพิ่ม route นี้ใน children ของ App Shell (ตั้งชื่อ route ให้ตรงกับรหัสเมนู)

```js
{ path: '/manage', name: 'manage', component: () => import('@/views/ManagementView.vue') }
```

## 4. เช็กลิสต์หลังก็อป

- [ ] เปิด /manage แล้วเห็น Skeleton ก่อน แล้วแสดงรายชื่อล่ามจาก DB
- [ ] เพิ่ม แก้ไข และลบล่าม → รีเฟรชแล้วตรงกับ DB
- [ ] บันทึก OT, Flex และวันลาของวันนี้ → สถานะในตารางและการ์ดด้านบนเปลี่ยนทันที รีเฟรชแล้วยังอยู่
- [ ] ตรวจเวลาใน DB: OT 17:00–18:00 ต้องเก็บเป็น 10:00–11:00 UTC
- [ ] ทดสอบกรณี API ล้มเหลว → เห็นข้อความ "บันทึกไม่สำเร็จ" และค่าบนหน้าจอไม่เปลี่ยน
- [ ] สลับภาษา TH / EN / JA และธีมสว่าง / มืดของเว็บ → เปลี่ยนตามครบทั้งหน้า
