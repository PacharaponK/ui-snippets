<script setup>
import { computed, ref } from 'vue'
import Button from 'primevue/button'
import Message from 'primevue/message'
import { staff } from '../shared/scheduleData'
import '../shared/tokens.css'
import FeedbackCommentsPanel from './FeedbackCommentsPanel.vue'
import FeedbackCriteriaPanel from './FeedbackCriteriaPanel.vue'
import FeedbackTable from './FeedbackTable.vue'
import { buildFeedbackCsv, scoreToneMeta } from './feedbackMetrics'
import { defaultFeedbackMonthIndex, feedbackLegend, feedbackMonths } from './feedbackSeedData'

const props = defineProps({
  /** ชุดข้อมูลผลประเมินแยกตามเดือน */
  months: { type: Array, default: () => feedbackMonths },
  /** index ของเดือนเริ่มต้นที่แสดง */
  initialMonthIndex: { type: Number, default: defaultFeedbackMonthIndex },
})

// === สถานะเดือนที่เลือกและข้อความแจ้งเตือน ===
const staffById = Object.fromEntries(staff.map(person => [person.id, person]))
const monthIndex = ref(props.initialMonthIndex)
const noticeMessage = ref('')

const currentMonth = computed(() => props.months[monthIndex.value] ?? props.months[0] ?? feedbackMonths[defaultFeedbackMonthIndex])
const canPrev = computed(() => monthIndex.value > 0)
const canNext = computed(() => monthIndex.value < props.months.length - 1)

const enrichedRows = computed(() =>
  currentMonth.value.rows
    .map(row => ({ ...row, person: staffById[row.staffId] }))
    .filter(row => row.person),
)

const enrichedComments = computed(() =>
  currentMonth.value.comments
    .map(item => ({ ...item, person: staffById[item.staffId] }))
    .filter(item => item.person),
)

function shiftMonth(step) {
  monthIndex.value = Math.min(Math.max(monthIndex.value + step, 0), props.months.length - 1)
}

function exportCsv() {
  const csv = buildFeedbackCsv(currentMonth.value, staffById)
  const fileName = `interpreter-feedback-${currentMonth.value.key}.csv`
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  URL.revokeObjectURL(url)
  noticeMessage.value = `ส่งออก ${fileName} แล้ว (${enrichedRows.value.length} แถว)`
}
</script>

<template>
  <section class="interpreter-feedback indigo-theme w-100 d-grid gap-3" :aria-label="`สรุปผลประเมินและ Feedback ล่าม (${currentMonth.label})`">
    <!-- Toolbar รายเดือน: ตัวเลื่อนเดือน, Legend เกณฑ์คะแนน และปุ่มส่งออก CSV -->
    <div class="feedback-toolbar d-flex align-items-center flex-wrap gap-2 bg-white border rounded-3 p-2">
      <div class="d-inline-flex align-items-center border rounded-2 bg-white" role="group" aria-label="เลือกเดือน">
        <Button
          icon="bi bi-chevron-left"
          text
          severity="secondary"
          size="small"
          :disabled="!canPrev"
          aria-label="เดือนก่อนหน้า"
          @click="shiftMonth(-1)"
        />
        <span class="feedback-month-label small fw-semibold text-body-emphasis text-center text-nowrap px-2 px-sm-3">
          {{ currentMonth.label }}
        </span>
        <Button
          icon="bi bi-chevron-right"
          text
          severity="secondary"
          size="small"
          :disabled="!canNext"
          aria-label="เดือนถัดไป"
          @click="shiftMonth(1)"
        />
      </div>

      <ul class="d-flex flex-wrap align-items-center gap-2 list-unstyled mb-0 ms-lg-auto" aria-label="เกณฑ์สีคะแนนประเมิน">
        <li
          v-for="item in feedbackLegend"
          :key="item.text"
          class="d-inline-flex align-items-center gap-1 border rounded-pill px-3 py-1 fw-semibold"
          :class="scoreToneMeta[item.tone].className"
          style="font-size: 0.7rem"
        >
          <i class="bi bi-circle-fill" style="font-size: 0.42rem" aria-hidden="true"></i>
          {{ item.text }}
        </li>
      </ul>

      <Button severity="secondary" outlined size="small" label="ส่งออก CSV" @click="exportCsv">
        <template #icon><i class="bi bi-download me-1" aria-hidden="true"></i></template>
      </Button>
    </div>

    <Message v-if="noticeMessage" severity="success" closable @close="noticeMessage = ''">
      {{ noticeMessage }}
    </Message>

    <!-- ตารางสรุปรายบุคคล + แผงคะแนนรายด้านและความคิดเห็นล่าสุด -->
    <div class="row g-3 align-items-start">
      <div class="col-xl-7">
        <FeedbackTable :month="currentMonth" :rows="enrichedRows" />
      </div>
      <div class="col-xl-5 d-grid gap-3 align-content-start">
        <FeedbackCriteriaPanel :month="currentMonth" />
        <FeedbackCommentsPanel :comments="enrichedComments" :total-reviews="currentMonth.totalReviews" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.interpreter-feedback,
.interpreter-feedback .col-xl-5 {
  grid-template-columns: minmax(0, 1fr);
  min-width: 0;
}

.interpreter-feedback .col-xl-7 {
  min-width: 0;
}

.feedback-month-label {
  min-width: 9rem;
}
</style>
