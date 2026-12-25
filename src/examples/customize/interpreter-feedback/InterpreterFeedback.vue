<script setup>
import { computed, ref } from 'vue'
import Button from 'primevue/button'
import Skeleton from 'primevue/skeleton'
import { useToast } from 'primevue/usetoast'
import { createTranslator, customizeLocale } from '../shared/customizeLocale.js'
import { withStaffDefaults } from '../shared/scheduleHelpers.js'
import '../shared/tokens.css'
import FeedbackCommentsPanel from './FeedbackCommentsPanel.vue'
import FeedbackTable from './FeedbackTable.vue'
import FeedbackTrendPanel from './FeedbackTrendPanel.vue'
import {
  belongsTo,
  buildFeedbackCsv,
  formatPeriodRange,
  getScoreLegend,
  normalizePeriod,
  personFor,
  scoreToneMeta,
} from './feedbackMetrics.js'

const props = defineProps({
  /** ผลประเมินแยกตามช่วง เรียงเก่าไปใหม่ ({ months, rows, comments, monthlyAvg, improvements, … }[]) */
  periods: { type: Array, default: () => [] },
  /** รายชื่อล่าม ({ id, name }[]) ใช้แสดงชื่อและอวาตาร์ของแต่ละแถว */
  staffList: { type: Array, default: () => [] },
  /** index ของช่วงเริ่มต้นที่แสดง (-1 = ช่วงล่าสุด) */
  initialPeriodIndex: { type: Number, default: -1 },
  /** แสดงโครงร่าง Skeleton ระหว่างรอโหลดข้อมูลผลประเมินจาก API */
  loading: { type: Boolean, default: false },
})

const emit = defineEmits(['period-change'])

const t = createTranslator('InterpreterFeedback')
const toast = useToast()

// === ช่วงเวลาที่เลือกและข้อมูลล่าม ===
const staffById = computed(() =>
  Object.fromEntries(props.staffList.map(person => [person.id, withStaffDefaults(person)])),
)
const periodStep = ref(props.initialPeriodIndex)

const lastPeriodIndex = computed(() => props.periods.length - 1)
const periodIndex = computed(() => (
  periodStep.value < 0 ? lastPeriodIndex.value : Math.min(periodStep.value, lastPeriodIndex.value)
))
const currentPeriod = computed(() => normalizePeriod(props.periods[periodIndex.value]))
const periodLabel = computed(() => {
  const { months } = currentPeriod.value
  return months.length
    ? t('periodLabel', { range: formatPeriodRange(months, customizeLocale.value), count: months.length })
    : '–'
})
const canPrev = computed(() => periodIndex.value > 0)
const canNext = computed(() => periodIndex.value < lastPeriodIndex.value)
const scoreLegend = computed(() => getScoreLegend(customizeLocale.value))

const enrichedRows = computed(() =>
  currentPeriod.value.rows.map(row => ({ ...row, person: personFor(row, staffById.value) })),
)

// === ล่ามที่เลือกจากตาราง (null = ภาพรวมทั้งทีม) ===
const selectedStaffId = ref(null)
const selectedRow = computed(() => enrichedRows.value.find(row => belongsTo(row, selectedStaffId.value)) ?? null)

// ภาพรวมแสดงความคิดเห็นล่าสุด 4 รายการ ส่วนรายบุคคลแสดงทั้งหมดของคนนั้น
const latestCommentCount = 4
const visibleComments = computed(() => {
  const comments = currentPeriod.value.comments.map(item => ({ ...item, person: personFor(item, staffById.value) }))
  return selectedRow.value
    ? comments.filter(item => belongsTo(item, selectedRow.value.staffId))
    : comments.slice(0, latestCommentCount)
})

function shiftPeriod(step) {
  periodStep.value = Math.min(Math.max(periodIndex.value + step, 0), lastPeriodIndex.value)
  emit('period-change', { index: periodIndex.value, key: currentPeriod.value.key, months: currentPeriod.value.months })
}

function exportCsv() {
  const csv = buildFeedbackCsv(currentPeriod.value, staffById.value)
  const fileName = `interpreter-feedback-${currentPeriod.value.key}.csv`
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  URL.revokeObjectURL(url)
  toast.add({
    severity: 'success',
    summary: t('toastSuccess'),
    detail: t('exportNotice', { fileName, count: enrichedRows.value.length }),
    life: 3200,
  })
}
</script>

<template>
  <section class="interpreter-feedback indigo-theme w-100 d-grid gap-3" :aria-label="t('sectionAria', { period: periodLabel })" :aria-busy="loading">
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
            <div v-for="r in 10" :key="r" class="feedback-skeleton-row d-flex align-items-center justify-content-between gap-3">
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
            <div class="d-flex align-items-end justify-content-between gap-3" style="height: 12.5rem">
              <Skeleton v-for="n in 6" :key="n" width="100%" :height="`${52 + n * 7}%`" border-radius="0.35rem 0.35rem 0 0" />
            </div>
            <div class="d-flex flex-wrap gap-2 pt-3 border-top">
              <Skeleton v-for="n in 4" :key="n" width="6.5rem" height="1.4rem" border-radius="999px" />
            </div>
          </div>

          <div class="feedback-skeleton-card rounded-3 border bg-white p-3 d-flex flex-column gap-3">
            <div class="d-flex align-items-center justify-content-between">
              <Skeleton width="8rem" height="1rem" border-radius="0.35rem" />
              <Skeleton width="4.5rem" height="1.3rem" border-radius="999px" />
            </div>
            <div v-for="m in 2" :key="m" class="d-flex flex-column gap-2 pt-2 border-top">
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
      <!-- Toolbar: ตัวเลื่อนช่วงเวลา, Legend เกณฑ์คะแนน และปุ่มส่งออก CSV -->
      <div class="feedback-toolbar d-flex align-items-center flex-wrap gap-2 bg-white border rounded-3 p-2">
        <div class="feedback-period-picker d-inline-flex align-items-center border rounded-2 bg-white" role="group" :aria-label="t('periodGroupAria')">
          <Button
            icon="bi bi-chevron-left"
            text
            severity="secondary"
            size="small"
            :disabled="!canPrev"
            :aria-label="t('prevPeriod')"
            @click="shiftPeriod(-1)"
          />
          <span class="feedback-period-label small fw-semibold text-body-emphasis text-center text-nowrap px-2 px-sm-3">
            {{ periodLabel }}
          </span>
          <Button
            icon="bi bi-chevron-right"
            text
            severity="secondary"
            size="small"
            :disabled="!canNext"
            :aria-label="t('nextPeriod')"
            @click="shiftPeriod(1)"
          />
        </div>

        <ul class="d-flex flex-wrap align-items-center gap-2 list-unstyled mb-0 ms-lg-auto" :aria-label="t('legendAria')">
          <li
            v-for="item in scoreLegend"
            :key="item.tone"
            class="d-inline-flex align-items-center gap-1 border rounded-pill px-3 py-1 fw-semibold"
            :class="scoreToneMeta[item.tone].className"
            style="font-size: 0.7rem"
          >
            <i class="bi bi-circle-fill" style="font-size: 0.42rem" aria-hidden="true"></i>
            {{ item.text }}
          </li>
        </ul>

        <Button severity="secondary" outlined size="small" :label="t('exportCsv')" :disabled="!enrichedRows.length" @click="exportCsv">
          <template #icon><i class="bi bi-download me-1" aria-hidden="true"></i></template>
        </Button>
      </div>

      <!-- ตารางสรุปรายบุคคล + กราฟแนวโน้มและความคิดเห็น (ตามล่ามที่เลือก) -->
      <div class="feedback-main-grid">
        <div class="feedback-table-col min-w-0">
          <FeedbackTable
            :period="currentPeriod"
            :rows="enrichedRows"
            :selected-staff-id="selectedRow?.staffId ?? null"
            @update:selected-staff-id="selectedStaffId = $event"
          />
        </div>
        <div class="feedback-side-col d-grid gap-3 min-w-0">
          <FeedbackTrendPanel :period="currentPeriod" :row="selectedRow" />
          <FeedbackCommentsPanel
            :comments="visibleComments"
            :total-reviews="selectedRow?.reviews ?? currentPeriod.totalReviews"
            :person-name="selectedRow?.person.name ?? ''"
          />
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

/* การ์ดตารางสูงตามจำนวนแถว ไม่ยืดตามคอลัมน์ขวา */
.feedback-table-col {
  align-self: start;
}

.feedback-side-col {
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: auto 1fr;
}

.feedback-skeleton-row {
  min-height: 3.25rem;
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

.feedback-period-label {
  min-width: 12rem;
}

.feedback-toolbar {
  border-color: var(--cz-border) !important;
  background: var(--cz-bg) !important;
}

.feedback-skeleton-card {
  border-color: var(--cz-border, #e2e8f0) !important;
  background: var(--cz-bg, #ffffff) !important;
}

.feedback-period-picker {
  border-color: var(--cz-border) !important;
  background: var(--cz-bg-subtle) !important;
}
</style>
