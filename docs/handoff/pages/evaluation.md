# หน้า Evaluation (`interpreter-evaluation`)

สถานะ: ✅ พร้อมย้าย (อัปเดต 2026-12-25)

หน้าประเมินล่ามของลูกค้า ใช้คำถามชุดเดียวกับที่บันทึกในหน้า Settings

> สร้างอัตโนมัติจาก `src/data/handoffPages.js` และ `docs/handoff/web/` ด้วยคำสั่ง `node scripts/build-handoff-pages.mjs`

## 1. ไฟล์ที่ต้องก็อป (13 ไฟล์ · ไม่มี mock data)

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
| `src/examples/customize/interpreter-evaluation/evaluationHelpers.js` | `src/components/interpreter-evaluation/evaluationHelpers.js` |
| `src/examples/customize/interpreter-evaluation/useInterpreterEvaluation.js` | `src/components/interpreter-evaluation/useInterpreterEvaluation.js` |
| `src/examples/customize/interpreter-evaluation/EvaluationFormCard.vue` | `src/components/interpreter-evaluation/EvaluationFormCard.vue` |
| `src/examples/customize/interpreter-evaluation/MeetingQueuePanel.vue` | `src/components/interpreter-evaluation/MeetingQueuePanel.vue` |
| `src/examples/customize/interpreter-evaluation/InterpreterEvaluation.vue` | `src/components/interpreter-evaluation/InterpreterEvaluation.vue` |

## 2. ข้อมูลที่ส่งเข้าและการบันทึก

### Props

| Prop | รูปแบบ (? = ไม่บังคับ) | หมายเหตุ |
|---|---|---|
| `initialSessions` | `{ id, code, staff: { id, name }, service, department, room, dateKey, startTime, endTime, evaluated, scores?, improvements?, comment?, anonymous? }[]` | เฉพาะการประชุมที่จบแล้วของผู้ใช้ที่ล็อกอิน |
| `criteria` | `{ id, title, description? }[]` | จากหน้า Settings |
| `improvementOptions` | `{ id, label }[]` | จากหน้า Settings |

### ฟังก์ชันใน `actions`

| ฟังก์ชัน | ได้รับ | ควรคืนค่า |
|---|---|---|
| `submitEvaluation` | `{ id, isUpdate, scores: { [criterionId]: 1–5 }, improvements: id[], comment, anonymous }` | ไม่ต้องคืน |

### ข้อควรรู้

- ระหว่างรอ async action ปุ่มจะแสดง loading และกดซ้ำไม่ได้ ถ้าฟังก์ชัน throw หน้าจอจะไม่เปลี่ยนค่า แสดงข้อความ "บันทึกไม่สำเร็จ" และส่ง @action-error
- วันเวลาจากหลังบ้านเป็น UTC แบบไม่มี offset (เช่น 2026-12-24T02:30:00) → mapper แปลงเป็นเวลาไทยด้วย fromServerUtcToThaiDateKey และ formatServerUtcThaiTime ส่วนตอนบันทึกใช้ startAtUtc / endAtUtc ที่แปลงให้แล้วได้ทันที
- isUpdate เป็น true เมื่อผู้ใช้แก้ไขแบบประเมินที่ส่งไปแล้ว
- ถ้า anonymous เป็น true หลังบ้านต้องไม่ส่งชื่อผู้ประเมินและรหัสงานกลับไปที่หน้าสรุปผลของผู้จัดการ
- ต้องมี src/services/mappers/settingsMapper.js จากหน้า Settings (ใช้ toEvaluationForm ร่วมกัน)

## 3. ตัวอย่างโค้ดฝั่งเว็บ

ปรับ endpoint และชื่อฟิลด์ให้ตรงกับ API จริง

### `src/services/mappers/evaluationMapper.js`

แปลงการประชุมและแบบประเมินที่เคยส่ง

```js
import { formatServerUtcThaiTime, fromServerUtcToThaiDateKey } from '@/components/shared/dateUtils.js'

// การประชุมที่จบแล้ว 1 รายการ (evaluation เป็น null = ยังไม่ได้ประเมิน)
export function toEvaluationSession(row) {
  const evaluation = row.evaluation
  return {
    id: row.id,
    code: row.code,
    staff: { id: row.interpreter_id, name: row.interpreter_name },
    service: row.topic_name,
    department: row.department_name ?? '',
    room: row.location ?? '',
    dateKey: fromServerUtcToThaiDateKey(row.start_at),
    startTime: formatServerUtcThaiTime(row.start_at),
    endTime: formatServerUtcThaiTime(row.end_at),
    evaluated: Boolean(evaluation),
    // scores ใช้ id ของหัวข้อประเมินเป็น key เช่น { '1': 5, '2': 4 }
    scores: Object.fromEntries((evaluation?.scores ?? []).map(item => [String(item.criterion_id), item.score])),
    improvements: (evaluation?.improvement_ids ?? []).map(String),
    comment: evaluation?.comment ?? '',
    anonymous: evaluation?.is_anonymous ?? true,
  }
}
```

### `src/services/evaluationService.js`

ดึงการประชุมกับคำถาม และส่งแบบประเมิน

```js
import api from '@/config/axios'   // เปลี่ยน path ให้ตรงกับไฟล์ axios config ของคุณ
import { toEvaluationSession } from './mappers/evaluationMapper.js'
import { toEvaluationForm } from './mappers/settingsMapper.js'   // ชุดเดียวกับหน้า Settings

export async function fetchEvaluation() {
  const [meetings, form] = await Promise.all([
    api.get('/my-meetings', { params: { status: 'completed' } }),
    api.get('/evaluation-form'),
  ])
  return {
    sessions: meetings.data.map(toEvaluationSession),
    ...toEvaluationForm(form.data),   // { criteria, improvements }
  }
}

export const evaluationActions = {
  async submitEvaluation({ id, isUpdate, scores, improvements, comment, anonymous }) {
    const body = {
      scores: Object.entries(scores).map(([criterionId, score]) => ({ criterion_id: Number(criterionId), score })),
      improvement_ids: improvements.map(Number),
      comment,
      is_anonymous: anonymous,
    }
    if (isUpdate) await api.put(`/bookings/${id}/evaluation`, body)
    else await api.post(`/bookings/${id}/evaluation`, body)
  },
}
```

### `src/views/EvaluationView.vue`

หน้า View ที่ส่งข้อมูลเข้า InterpreterEvaluation

```vue
<script setup>
import { onMounted, ref } from 'vue'
import InterpreterEvaluation from '@/components/interpreter-evaluation/InterpreterEvaluation.vue'
import { evaluationActions, fetchEvaluation } from '@/services/evaluationService.js'

const data = ref(null)
const isLoading = ref(true)
const loadError = ref(false)

onMounted(async () => {
  try {
    data.value = await fetchEvaluation()
  } catch {
    loadError.value = true
  } finally {
    isLoading.value = false
  }
})
</script>

<template>
  <!-- ระยะขอบมาจาก App Shell (ถ้าไม่ใช้ App Shell ให้ใส่ class="container-fluid py-3") -->
  <div>
    <p v-if="loadError" class="alert alert-danger">โหลดข้อมูลไม่สำเร็จ</p>
    <InterpreterEvaluation
      v-else
      :loading="isLoading"
      :initial-sessions="data?.sessions"
      :criteria="data?.criteria"
      :improvement-options="data?.improvements"
      :actions="evaluationActions"
    />
  </div>
</template>
```

### `src/router/index.js`

เพิ่ม route นี้ใน children ของ App Shell (ตั้งชื่อ route ให้ตรงกับรหัสเมนู)

```js
{ path: '/evaluate', name: 'evaluate', component: () => import('@/views/EvaluationView.vue') }
```

## 4. เช็กลิสต์หลังก็อป

- [ ] เปิด /evaluate แล้วเห็นเฉพาะการประชุมที่จบแล้วของผู้ใช้คนนั้น
- [ ] ให้ดาวครบทุกข้อแล้วส่ง → รายการย้ายไปแท็บ "ประเมินแล้ว" รีเฟรชแล้วยังอยู่
- [ ] แก้ไขแบบประเมินที่ส่งแล้ว → บันทึกทับรายการเดิม ไม่สร้างซ้ำ
- [ ] เปลี่ยนคำถามในหน้า Settings → หน้านี้แสดงชุดใหม่
- [ ] ทดสอบกรณี API ล้มเหลว → เห็นข้อความ "บันทึกไม่สำเร็จ" และค่าบนหน้าจอไม่เปลี่ยน
- [ ] สลับภาษา TH / EN / JA และธีมสว่าง / มืดของเว็บ → เปลี่ยนตามครบทั้งหน้า
