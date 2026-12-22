<script setup>
import { computed, ref } from 'vue'
import Button from 'primevue/button'
import Message from 'primevue/message'
import Skeleton from 'primevue/skeleton'
import { createTranslator, pickLocale } from '../shared/customizeLocale.js'
import { staff } from '../shared/scheduleData.js'
import '../shared/tokens.css'
import FeedbackCommentsPanel from './FeedbackCommentsPanel.vue'
import FeedbackCriteriaPanel from './FeedbackCriteriaPanel.vue'
import FeedbackTable from './FeedbackTable.vue'
import { buildFeedbackCsv, scoreToneMeta } from './feedbackMetrics.js'
import {
  defaultFeedbackMonthIndex,
  feedbackLegend,
  feedbackMonths,
  localizeFeedbackMonthLabel,
} from './feedbackSeedData.js'

const props = defineProps({
  /** ชุดข้อมูลผลประเมินแยกตามเดือน */
  months: { type: Array, default: () => feedbackMonths },
  /** index ของเดือนเริ่มต้นที่แสดง */
  initialMonthIndex: { type: Number, default: defaultFeedbackMonthIndex },
  /** แสดงโครงร่าง Skeleton ระหว่างรอโหลดข้อมูลผลประเมินจาก API */
  loading: { type: Boolean, default: false },
})

const t = createTranslator('InterpreterFeedback')

// === สถานะเดือนที่เลือกและข้อความแจ้งเตือน ===
const staffById = Object.fromEntries(staff.map(person => [person.id, person]))
const monthIndex = ref(props.initialMonthIndex)
const lastExport = ref(null)

const currentMonth = computed(() => props.months[monthIndex.value] ?? props.months[0] ?? feedbackMonths[defaultFeedbackMonthIndex])
const currentMonthLabel = computed(() => localizeFeedbackMonthLabel(currentMonth.value))
const canPrev = computed(() => monthIndex.value > 0)
const canNext = computed(() => monthIndex.value < props.months.length - 1)

const noticeMessage = computed(() => (
  lastExport.value ? t('exportNotice', lastExport.value) : ''
))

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
  lastExport.value = { fileName, count: enrichedRows.value.length }
}
</script>

<template>
  <section class="interpreter-feedback indigo-theme w-100 d-grid gap-3" :aria-label="t('sectionAria', { month: currentMonthLabel })" :aria-busy="loading">
    <template v-if="loading">
      <div class="feedback-toolbar d-flex align-items-center justify-content-between flex-wrap gap-2 bg-white border rounded-3 p-2">
        <Skeleton width="12rem" height="2rem" border-radius="0.45rem" />
        <div class="d-flex align-items-center flex-wrap gap-2">
          <Skeleton v-for="n in 3" :key="n" width="6.2rem" height="1.55rem" border-radius="999px" />
          <Skeleton width="6.5rem" height="2rem" border-radius="0.45rem" />
        </div>
      </div>

      <div class="feedback-main-grid">
        <div class="feedback-skeleton-card rounded-3 border bg-white overflow-hidden min-w-0">
          <div class="p-3 border-bottom d-flex align-items-center justify-content-between">
            <Skeleton width="11.5rem" height="1.05rem" border-radius="0.35rem" />
            <Skeleton width="6rem" height="1.35rem" border-radius="999px" />
          </div>
          <div class="p-3 d-flex flex-column gap-3">
            <div v-for="r in 7" :key="r" class="d-flex align-items-center justify-content-between gap-3">
              <div class="d-flex align-items-center gap-2 flex-grow-1 min-w-0">
                <Skeleton shape="circle" size="2rem" class="flex-shrink-0" />
                <Skeleton width="52%" height="0.85rem" border-radius="0.35rem" />
              </div>
              <Skeleton width="3rem" height="0.85rem" border-radius="0.3rem" class="flex-shrink-0" />
              <Skeleton width="3.75rem" height="1.45rem" border-radius="999px" class="flex-shrink-0" />
              <Skeleton width="5.5rem" height="1.4rem" border-radius="999px" class="flex-shrink-0" />
            </div>
          </div>
        </div>

        <div class="feedback-side-col d-grid gap-3 align-content-start min-w-0">
          <div class="feedback-skeleton-card rounded-3 border bg-white p-3 d-flex flex-column gap-3">
            <div class="d-flex align-items-center justify-content-between">
              <Skeleton width="8.5rem" height="1rem" border-radius="0.35rem" />
              <Skeleton width="4rem" height="1.6rem" border-radius="0.4rem" />
            </div>
            <div v-for="c in 4" :key="c" class="d-flex flex-column gap-1">
              <div class="d-flex justify-content-between">
                <Skeleton width="5.5rem" height="0.75rem" border-radius="0.3rem" />
                <Skeleton width="2.5rem" height="0.75rem" border-radius="0.3rem" />
              </div>
              <Skeleton width="100%" height="0.55rem" border-radius="999px" />
            </div>
          </div>

          <div class="feedback-skeleton-card rounded-3 border bg-white p-3 d-flex flex-column gap-3">
            <div class="d-flex align-items-center justify-content-between">
              <Skeleton width="8rem" height="1rem" border-radius="0.35rem" />
              <Skeleton width="4.5rem" height="1.3rem" border-radius="999px" />
            </div>
            <div v-for="m in 3" :key="m" class="d-flex flex-column gap-2 pt-2 border-top">
              <div class="d-flex align-items-center justify-content-between gap-2">
                <div class="d-flex align-items-center gap-2">
                  <Skeleton shape="circle" size="1.75rem" />
                  <Skeleton width="6rem" height="0.8rem" border-radius="0.3rem" />
                </div>
                <Skeleton width="3.5rem" height="1.3rem" border-radius="999px" />
              </div>
              <Skeleton width="94%" height="0.75rem" border-radius="0.3rem" />
              <Skeleton width="72%" height="0.75rem" border-radius="0.3rem" />
            </div>
          </div>
        </div>
      </div>
    </template>

    <template v-else>
      <!-- Toolbar รายเดือน: ตัวเลื่อนเดือน, Legend เกณฑ์คะแนน และปุ่มส่งออก CSV -->
      <div class="feedback-toolbar d-flex align-items-center flex-wrap gap-2 bg-white border rounded-3 p-2">
        <div class="feedback-month-picker d-inline-flex align-items-center border rounded-2 bg-white" role="group" :aria-label="t('monthGroupAria')">
          <Button
            icon="bi bi-chevron-left"
            text
            severity="secondary"
            size="small"
            :disabled="!canPrev"
            :aria-label="t('prevMonth')"
            @click="shiftMonth(-1)"
          />
          <span class="feedback-month-label small fw-semibold text-body-emphasis text-center text-nowrap px-2 px-sm-3">
            {{ currentMonthLabel }}
          </span>
          <Button
            icon="bi bi-chevron-right"
            text
            severity="secondary"
            size="small"
            :disabled="!canNext"
            :aria-label="t('nextMonth')"
            @click="shiftMonth(1)"
          />
        </div>

        <ul class="d-flex flex-wrap align-items-center gap-2 list-unstyled mb-0 ms-lg-auto" :aria-label="t('legendAria')">
          <li
            v-for="item in feedbackLegend"
            :key="item.tone"
            class="d-inline-flex align-items-center gap-1 border rounded-pill px-3 py-1 fw-semibold"
            :class="scoreToneMeta[item.tone].className"
            style="font-size: 0.7rem"
          >
            <i class="bi bi-circle-fill" style="font-size: 0.42rem" aria-hidden="true"></i>
            {{ pickLocale(item.textI18n) }}
          </li>
        </ul>

        <Button severity="secondary" outlined size="small" :label="t('exportCsv')" @click="exportCsv">
          <template #icon><i class="bi bi-download me-1" aria-hidden="true"></i></template>
        </Button>
      </div>

      <Message v-if="noticeMessage" severity="success" closable @close="lastExport = null">
        {{ noticeMessage }}
      </Message>

      <!-- ตารางสรุปรายบุคคล + แผงคะแนนรายด้านและความคิดเห็นล่าสุด -->
      <div class="feedback-main-grid">
        <div class="min-w-0">
          <FeedbackTable :month="currentMonth" :rows="enrichedRows" />
        </div>
        <div class="feedback-side-col d-grid gap-3 align-content-start min-w-0">
          <FeedbackCriteriaPanel :month="currentMonth" />
          <FeedbackCommentsPanel :comments="enrichedComments" :total-reviews="currentMonth.totalReviews" />
        </div>
      </div>
    </template>
  </section>
</template>

<style scoped>
section.interpreter-feedback {
  display: grid;
  container-type: inline-size;
  grid-template-columns: minmax(0, 1fr);
  min-width: 0;
}

.feedback-main-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
  align-items: stretch;
}

.feedback-side-col {
  grid-template-columns: minmax(0, 1fr);
}

@container (min-width: 1020px) {
  .feedback-main-grid {
    grid-template-columns: minmax(0, 1fr) 23rem;
  }
}

@container (min-width: 1360px) {
  .feedback-main-grid {
    grid-template-columns: minmax(0, 1.56fr) minmax(0, 1fr);
  }
}

.feedback-month-label {
  min-width: 9rem;
}

.feedback-toolbar {
  border-color: var(--cz-border) !important;
  background: var(--cz-bg) !important;
}

.feedback-skeleton-card {
  border-color: var(--cz-border, #e2e8f0) !important;
  background: var(--cz-bg, #ffffff) !important;
}

.feedback-month-picker {
  border-color: var(--cz-border) !important;
  background: var(--cz-bg-subtle) !important;
}
</style>
