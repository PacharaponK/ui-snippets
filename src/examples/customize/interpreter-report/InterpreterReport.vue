<script setup>
import { computed } from 'vue'
import Card from 'primevue/card'
import Skeleton from 'primevue/skeleton'
import { useToast } from 'primevue/usetoast'
import { createTranslator } from '../shared/customizeLocale.js'
import InterpreterActionsDrawer from './InterpreterActionsDrawer.vue'
import ReportChart from './ReportChart.vue'
import ReportHoursTable from './ReportHoursTable.vue'
import ReportInsightPanel from './ReportInsightPanel.vue'
import ReportKpiCards from './ReportKpiCards.vue'
import ReportToolbar from './ReportToolbar.vue'
import { buildPersonBarOption } from './reportChartOptions.js'
import { useInterpreterReport } from './useInterpreterReport.js'
import '../shared/tokens.css'

// === Props ===
const props = defineProps({
  /** ข้อมูลชั่วโมงปฏิบัติงาน ({ weekly, monthly, allTime }) ช่วงที่ยังไม่โหลดไม่ต้องส่ง */
  reportData: { type: Object, default: null },
  /** รายชื่อล่าม ส่งแค่ { id, name } ก็ได้ ({ id, name, shiftStart, shiftEnd, shiftType, … }[]) */
  staffList: { type: Array, default: () => [] },
  /** คิวที่ย้ายได้ ({ id, staffId, dateKey, service, customer, start, end, status, candidates? }[]) */
  movableQueues: { type: Array, default: () => [] },
  /** เกณฑ์ภาระงาน ส่งเฉพาะค่าที่ต่างจากค่าเริ่มต้น ({ dailyLow: 5, dailyHigh: 7, wlHigh: 80, hoursPerDay: 8, hoursPerWeek: 40 }) */
  thresholds: { type: Object, default: null },
  /** ช่วงเวลาเริ่มต้นของรายงาน ('daily' | 'weekly' | 'monthly' | 'all') */
  initialPeriod: { type: String, default: 'daily' },
  /** เปิดปุ่มเลื่อนไปสัปดาห์ / เดือนอื่น (หน้าเว็บต้องรับ event range-change แล้วโหลดข้อมูลใหม่) */
  navigable: { type: Boolean, default: false },
  /** วันที่ของ "วันนี้" ('YYYY-MM-DD') ว่าง = วันนี้ตามเวลาไทย */
  today: { type: String, default: '' },
  /** ฟังก์ชันบันทึกแบบ async ({ reassignQueue }) */
  actions: { type: Object, default: null },
  /** แสดงโครงร่าง Skeleton ระหว่างรอโหลดข้อมูลรายงานจาก API */
  loading: { type: Boolean, default: false },
})

const emit = defineEmits(['range-change', 'queue-reassigned', 'open-shift', 'open-schedule', 'action-error'])

const t = createTranslator('InterpreterReport')
const toast = useToast()

// แจ้งผลการทำงานผ่าน PrimeVue Toast
const TOAST_SUMMARY = { success: 'toastSuccess', info: 'toastInfo', error: 'toastError' }
function notify(severity, message) {
  toast.add({ severity, summary: t(TOAST_SUMMARY[severity]), detail: message, life: 3200 })
}

// === สถานะและตัวควบคุมจาก Composable ===
const { state, views, commands } = useInterpreterReport(props, { emit, notify })
const { period, selectedIds, drawerVisible, pending } = state
const { report, thresholds: limits, canPrev, canNext, people, activePersonSummary, activePersonQueues } = views
const { shiftRange, setSelectedIds, openDrawer, reassignQueue, balanceSchedule, handleQuickAction, exportCsv } = commands

// สร้างฟังก์ชันใหม่ทุกครั้งที่รายงานเปลี่ยน เพื่อให้ ReportChart วาดกราฟใหม่
const barOption = computed(() => {
  const chart = report.value.barChart
  return (palette) => buildPersonBarOption(chart, palette)
})
</script>

<template>
  <section class="interpreter-report indigo-theme w-100 d-grid gap-3" :aria-label="t('sectionAria', { suffix: report.titleSuffix })" :aria-busy="loading">
    <template v-if="loading">
      <div class="report-skeleton-kpis">
        <div v-for="n in 4" :key="n" class="report-skeleton-card rounded-3 border bg-white p-3 d-flex flex-column gap-2">
          <div class="d-flex align-items-center justify-content-between">
            <Skeleton width="7rem" height="0.85rem" border-radius="0.35rem" />
            <Skeleton width="2rem" height="2rem" border-radius="0.5rem" />
          </div>
          <Skeleton width="5.5rem" height="1.65rem" border-radius="0.4rem" />
          <Skeleton width="72%" height="0.72rem" border-radius="0.3rem" />
        </div>
      </div>

      <div class="report-skeleton-card rounded-3 border bg-white p-2 d-flex align-items-center justify-content-between flex-wrap gap-2">
        <div class="d-flex align-items-center flex-wrap gap-2">
          <Skeleton width="13rem" height="2rem" border-radius="0.45rem" />
          <Skeleton width="11rem" height="2rem" border-radius="0.45rem" />
          <Skeleton width="9rem" height="2rem" border-radius="0.45rem" />
        </div>
        <div class="d-flex align-items-center gap-2">
          <Skeleton width="6.5rem" height="2rem" border-radius="0.45rem" />
          <Skeleton width="6rem" height="2rem" border-radius="0.45rem" />
        </div>
      </div>

      <div class="report-main-grid">
        <div class="report-skeleton-card rounded-3 border bg-white overflow-hidden min-w-0">
          <div class="p-3 border-bottom d-flex align-items-center justify-content-between">
            <Skeleton width="11rem" height="1.05rem" border-radius="0.35rem" />
            <Skeleton width="6rem" height="1.35rem" border-radius="999px" />
          </div>
          <div class="p-3 d-flex flex-column gap-3">
            <div v-for="r in 10" :key="r" class="report-skeleton-row d-flex align-items-center justify-content-between gap-3">
              <div class="d-flex align-items-center gap-2 flex-grow-1 min-w-0">
                <Skeleton shape="circle" size="2rem" class="flex-shrink-0" />
                <Skeleton width="55%" height="0.85rem" border-radius="0.35rem" />
              </div>
              <Skeleton width="3.5rem" height="0.85rem" border-radius="0.3rem" class="flex-shrink-0" />
              <Skeleton width="4.5rem" height="0.65rem" border-radius="999px" class="flex-shrink-0" />
              <Skeleton width="4.5rem" height="1.4rem" border-radius="999px" class="flex-shrink-0" />
              <Skeleton width="3.5rem" height="1.75rem" border-radius="0.4rem" class="flex-shrink-0" />
            </div>
          </div>
        </div>

        <div class="report-side-col d-grid gap-3 align-content-start min-w-0">
          <div class="report-skeleton-card rounded-3 border bg-white p-3 d-flex flex-column gap-3">
            <div class="d-flex flex-column gap-2">
              <Skeleton width="10rem" height="1rem" border-radius="0.35rem" />
              <Skeleton width="75%" height="0.75rem" border-radius="0.3rem" />
            </div>
            <div class="d-flex flex-column gap-3 pt-1">
              <div v-for="b in 6" :key="b" class="d-flex align-items-center gap-2">
                <Skeleton width="4rem" height="0.75rem" border-radius="0.3rem" class="flex-shrink-0" />
                <Skeleton :width="`${92 - b * 9}%`" height="1.25rem" border-radius="0.35rem" />
              </div>
            </div>
          </div>

          <div class="report-skeleton-card rounded-3 border bg-white p-3 d-flex flex-column gap-2">
            <Skeleton width="9rem" height="1rem" border-radius="0.35rem" />
            <Skeleton width="100%" height="2.6rem" border-radius="0.5rem" />
            <Skeleton width="100%" height="2.6rem" border-radius="0.5rem" />
          </div>
        </div>
      </div>
    </template>

    <template v-else>
      <ReportKpiCards :kpis="report.kpis" />

      <ReportToolbar
        v-model:period="period"
        :range-label="report.rangeLabel"
        :can-prev="canPrev"
        :can-next="canNext"
        :interpreter-options="people"
        :selected-ids="selectedIds"
        :legend="report.legend"
        @update:selected-ids="setSelectedIds"
        @shift-range="shiftRange"
        @export="exportCsv"
        @balance="balanceSchedule"
      />

      <div class="report-main-grid">
        <div class="report-table-col min-w-0">
          <ReportHoursTable :table="report.table" @manage-person="openDrawer" />
        </div>

        <div class="report-side-col d-grid gap-3 min-w-0">
          <Card class="border shadow-none rounded-3" :pt="{ body: { class: 'p-3 h-100' }, content: { class: 'h-100 d-flex flex-column' } }">
            <template #content>
              <div class="d-flex align-items-start gap-2 mb-2">
                <span class="cz-section-icon cz-section-icon-sm mt-1" data-tone="primary" aria-hidden="true">
                  <i class="bi bi-bar-chart-line"></i>
                </span>
                <div class="min-w-0">
                  <h3 class="fs-6 fw-semibold text-body-emphasis mb-1">{{ report.barChart.title }}</h3>
                  <p class="text-body-secondary mb-0" style="font-size: 0.72rem">{{ report.barChart.subtitle }}</p>
                </div>
              </div>
              <div class="report-bar-chart">
                <ReportChart :build-option="barOption" :aria-label="report.barChart.ariaLabel" height="100%" />
              </div>
            </template>
          </Card>

          <ReportInsightPanel :insight="report.insight" />
        </div>
      </div>

      <InterpreterActionsDrawer
        v-model:visible="drawerVisible"
        :summary="activePersonSummary"
        :day-label="report.rangeLabel"
        :queues="activePersonQueues"
        :thresholds="limits"
        :saving="pending.reassignQueue"
        @reassign="reassignQueue"
        @quick-action="handleQuickAction"
      />
    </template>
  </section>
</template>

<style scoped>
section.interpreter-report {
  display: grid;
  container-type: inline-size;
  grid-template-columns: minmax(0, 1fr);
  min-width: 0;
}

.report-main-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
  align-items: stretch;
}

/* การ์ดตารางสูงตามจำนวนแถว ไม่ยืดตามคอลัมน์ขวา */
.report-table-col {
  align-self: start;
}

.report-side-col {
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: 1fr auto;
}

/* กราฟแท่งยืดเติมความสูงที่เหลือให้เสมอกับตาราง */
.report-bar-chart {
  flex: 1 1 20.5rem;
  min-height: 20.5rem;
}

.report-skeleton-row {
  min-height: 2.625rem;
}

.report-skeleton-kpis {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.75rem;
}

.report-skeleton-card {
  border-color: var(--cz-border, #e2e8f0) !important;
  background: var(--cz-bg, #ffffff) !important;
}

@container (min-width: 560px) {
  .report-skeleton-kpis {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@container (min-width: 980px) {
  .report-skeleton-kpis {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

@container (min-width: 1020px) {
  .report-main-grid {
    grid-template-columns: minmax(0, 1fr) 23rem;
  }
}

@container (min-width: 1360px) {
  .report-main-grid {
    grid-template-columns: minmax(0, 1.56fr) minmax(0, 1fr);
  }
}
</style>
