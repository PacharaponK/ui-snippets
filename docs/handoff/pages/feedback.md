# หน้า Feedback (`interpreter-feedback`)

สถานะ: ✅ พร้อมย้าย (อัปเดต 2026-12-25)

หน้าสรุปผลประเมินของผู้จัดการ อ่านอย่างเดียว ไม่มีการบันทึก (ต้องติดตั้ง echarts)

> สร้างอัตโนมัติจาก `src/data/handoffPages.js` และ `docs/handoff/web/` ด้วยคำสั่ง `node scripts/build-handoff-pages.mjs`

## 1. ไฟล์ที่ต้องก็อป (16 ไฟล์ · ไม่มี mock data)

ไฟล์ที่ก็อปไปแล้วจากหน้าอื่นและยังไม่เปลี่ยน ไม่ต้องก็อปซ้ำ (แท็บ Setup จำให้)

| ต้นทาง (ui-snippets) | ปลายทาง (เว็บ) |
|---|---|
| `src/examples/customize/shared/customizeLocale.js` | `src/components/shared/customizeLocale.js` |
| `src/examples/customize/shared/dateUtils.js` | `src/components/shared/dateUtils.js` |
| `src/examples/customize/shared/scheduleHelpers.js` | `src/components/shared/scheduleHelpers.js` |
| `src/examples/customize/shared/tokens.css` | `src/components/shared/tokens.css` |
| `src/examples/customize/shared/locales/en.json` | `src/components/shared/locales/en.json` |
| `src/examples/customize/shared/locales/ja.json` | `src/components/shared/locales/ja.json` |
| `src/examples/customize/shared/locales/th.json` | `src/components/shared/locales/th.json` |
| `src/examples/customize/interpreter-report/reportChartOptions.js` | `src/components/interpreter-report/reportChartOptions.js` |
| `src/examples/customize/interpreter-report/ReportChart.vue` | `src/components/interpreter-report/ReportChart.vue` |
| `src/examples/customize/interpreter-feedback/feedbackChartOptions.js` | `src/components/interpreter-feedback/feedbackChartOptions.js` |
| `src/examples/customize/interpreter-feedback/feedbackMetrics.js` | `src/components/interpreter-feedback/feedbackMetrics.js` |
| `src/examples/customize/interpreter-feedback/useInterpreterFeedback.js` | `src/components/interpreter-feedback/useInterpreterFeedback.js` |
| `src/examples/customize/interpreter-feedback/FeedbackCommentsPanel.vue` | `src/components/interpreter-feedback/FeedbackCommentsPanel.vue` |
| `src/examples/customize/interpreter-feedback/FeedbackTable.vue` | `src/components/interpreter-feedback/FeedbackTable.vue` |
| `src/examples/customize/interpreter-feedback/FeedbackTrendPanel.vue` | `src/components/interpreter-feedback/FeedbackTrendPanel.vue` |
| `src/examples/customize/interpreter-feedback/InterpreterFeedback.vue` | `src/components/interpreter-feedback/InterpreterFeedback.vue` |

## 2. ข้อมูลที่ส่งเข้าและการบันทึก

### Props

| Prop | รูปแบบ (? = ไม่บังคับ) | หมายเหตุ |
|---|---|---|
| `periods` | `{ months: string[], rows, comments, monthlyAvg, improvements }[]` | เรียงเก่าไปใหม่ · months เป็น 'YYYY-MM' · ช่วงที่ยังไม่โหลดส่งแค่ { months } ได้ |
| `periods[].rows` | `{ staffId, reviews, avg?, accuracy, fluency, terminology, punctuality, improvements: { label, count }[], monthly }[]` | monthly = { avg, accuracy, fluency, terminology, punctuality } แต่ละค่าเป็น array เรียงตาม months |
| `periods[].comments` | `{ id, staffId, service, code, score, text, anonymous, evaluator, department, date, improvement }[]` | เรียงใหม่ไปเก่า · date เป็น 'YYYY-MM-DD' |
| `staffList` | `{ id, name }[]` | — |

### Events

| Event | ได้รับ | ใช้ทำอะไร |
|---|---|---|
| `@period-change` | `{ index, key, months }` | โหลดข้อมูลของช่วงที่เปิดดู |

### ข้อควรรู้

- ตารางและกราฟใช้ 4 ด้านตายตัว: accuracy, fluency, terminology, punctuality → จับคู่กับ id หัวข้อใน DB ที่ตัวแปร ASPECTS ใน feedbackMapper.js (หัวข้อที่เพิ่มเองในหน้า Settings จะรวมในคะแนนเฉลี่ย avg แต่ไม่มีคอลัมน์แยก)
- ยอดรวมทีม (totalReviews, summary) ไม่ส่งก็ได้ หน้าจอคำนวณแบบถ่วงน้ำหนักตามจำนวนรีวิวให้
- เดือนที่ไม่มีแบบประเมินให้ใส่ null กราฟจะเว้นช่องให้
- ความคิดเห็นแบบไม่ระบุตัวตน: หลังบ้านไม่ควรส่งชื่อและรหัสงานมาตั้งแต่แรก (หน้าจอซ่อนให้อีกชั้น)
- ใช้ ReportChart.vue และ reportChartOptions.js จากโฟลเดอร์ interpreter-report/ ร่วมกัน (อยู่ในรายการไฟล์แล้ว)

## 3. ตัวอย่างโค้ดฝั่งเว็บ

ปรับ endpoint และชื่อฟิลด์ให้ตรงกับ API จริง

### `src/services/mappers/feedbackMapper.js`

แปลงผลสรุปรายช่วงเป็นตาราง กราฟ และความคิดเห็น

```js
import { fromServerUtcToThaiDateKey } from '@/components/shared/dateUtils.js'

// กราฟและตารางใช้ 4 ด้านนี้เสมอ: จับคู่กับ id หัวข้อประเมินใน DB ของคุณ
const ASPECTS = { accuracy: 1, fluency: 2, terminology: 3, punctuality: 4 }

function toAspectScores(scores) {
  return Object.fromEntries(
    Object.entries(ASPECTS).map(([key, criterionId]) => [key, scores.find(item => item.criterion_id === criterionId)?.avg ?? 0]),
  )
}

// คะแนนรายเดือนเรียงตาม months (เดือนที่ไม่มีแบบประเมิน = null)
function toMonthly(months, rows) {
  const byMonth = Object.fromEntries(rows.map(row => [row.month, { avg: row.avg, ...toAspectScores(row.scores) }]))
  return Object.fromEntries(
    ['avg', ...Object.keys(ASPECTS)].map(key => [key, months.map(month => byMonth[month]?.[key] ?? null)]),
  )
}

export function toFeedbackPeriod(months, data) {
  return {
    months,   // ['2026-07', …, '2026-12']
    monthlyAvg: months.map(month => data.team_monthly.find(row => row.month === month)?.avg ?? null),
    improvements: data.improvements,   // [{ label, count }]
    rows: data.interpreters.map(row => ({
      staffId: row.interpreter_id,
      staffName: row.full_name,
      reviews: row.review_count,
      avg: row.avg,
      ...toAspectScores(row.scores),
      improvements: row.improvements,
      monthly: toMonthly(months, row.monthly),
    })),
    comments: data.comments.map(row => ({   // เรียงใหม่ไปเก่า
      id: row.id,
      staffId: row.interpreter_id,
      service: row.topic_name,
      code: row.booking_code,
      score: row.avg,
      text: row.comment,
      anonymous: row.is_anonymous,
      evaluator: row.is_anonymous ? null : row.evaluator_name,
      department: row.department_name ?? '',
      date: fromServerUtcToThaiDateKey(row.created_at),
      improvement: row.improvement_label ?? null,
    })),
  }
}
```

### `src/services/feedbackService.js`

สร้างช่วงละ 6 เดือน และดึงข้อมูลทีละช่วง

```js
import api from '@/config/axios'   // เปลี่ยน path ให้ตรงกับไฟล์ axios config ของคุณ
import { getThaiNow } from '@/components/shared/dateUtils.js'
import { toFeedbackPeriod } from './mappers/feedbackMapper.js'

// ช่วงละ 6 เดือน เรียงเก่าไปใหม่ (ยังไม่มีข้อมูล จะโหลดเมื่อเปิดดูช่วงนั้น)
export function buildPeriods(count = 4) {
  const now = getThaiNow()
  return Array.from({ length: count }, (_, index) => ({
    months: Array.from({ length: 6 }, (_, month) => {
      const offset = (count - 1 - index) * 6 + (5 - month)
      const date = new Date(now.year, now.month - 1 - offset, 1)
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    }),
  }))
}

export async function fetchStaff() {
  const res = await api.get('/interpreters')
  return res.data.map(row => ({ id: row.id, name: row.full_name }))
}

export async function fetchFeedbackPeriod(months) {
  const res = await api.get('/feedback/summary', { params: { from: months[0], to: months.at(-1) } })
  return toFeedbackPeriod(months, res.data)
}
```

### `src/views/FeedbackView.vue`

หน้า View ที่โหลดเพิ่มเมื่อเลื่อนดูช่วงก่อนหน้า

```vue
<script setup>
import { computed, onMounted, ref } from 'vue'
import InterpreterFeedback from '@/components/interpreter-feedback/InterpreterFeedback.vue'
import { buildPeriods, fetchFeedbackPeriod, fetchStaff } from '@/services/feedbackService.js'

const periods = ref(buildPeriods())
const staff = ref([])
const current = ref(periods.value.length - 1)
const loadError = ref(false)
const isLoading = computed(() => !periods.value[current.value].rows && !loadError.value)

// โหลดช่วงที่เปิดดู (ช่วงที่โหลดแล้วไม่โหลดซ้ำ)
async function loadPeriod(index) {
  current.value = index
  loadError.value = false
  if (periods.value[index].rows) return
  try {
    periods.value[index] = await fetchFeedbackPeriod(periods.value[index].months)
  } catch {
    if (index === current.value) loadError.value = true
  }
}

onMounted(async () => {
  staff.value = await fetchStaff().catch(() => [])
  await loadPeriod(current.value)
})
</script>

<template>
  <!-- ระยะขอบมาจาก App Shell (ถ้าไม่ใช้ App Shell ให้ใส่ class="container-fluid py-3") -->
  <div>
    <p v-if="loadError" class="alert alert-danger">โหลดข้อมูลไม่สำเร็จ</p>
    <InterpreterFeedback
      :loading="isLoading"
      :periods="periods"
      :staff-list="staff"
      @period-change="({ index }) => loadPeriod(index)"
    />
  </div>
</template>
```

### `src/router/index.js`

เพิ่ม route นี้ใน children ของ App Shell (ตั้งชื่อ route ให้ตรงกับรหัสเมนู)

```js
{ path: '/feedback', name: 'feedback', component: () => import('@/views/FeedbackView.vue') }
```

## 4. เช็กลิสต์หลังก็อป

- [ ] ติดตั้ง echarts แล้ว (npm install echarts)
- [ ] เปิด /feedback แล้วเห็นช่วง 6 เดือนล่าสุด คะแนนตรงกับ DB
- [ ] กดเลื่อนไปช่วงก่อนหน้า → เห็น Skeleton แล้วแสดงข้อมูลช่วงนั้น
- [ ] คลิกชื่อล่าม → กราฟและความคิดเห็นเปลี่ยนเป็นของคนนั้น
- [ ] ความคิดเห็นแบบไม่ระบุตัวตนไม่แสดงชื่อและรหัสงาน
- [ ] ส่งออก CSV แล้วเปิดใน Excel ภาษาไทยไม่เพี้ยน
- [ ] สลับภาษา TH / EN / JA และธีมสว่าง / มืดของเว็บ → เปลี่ยนตามครบทั้งหน้า
