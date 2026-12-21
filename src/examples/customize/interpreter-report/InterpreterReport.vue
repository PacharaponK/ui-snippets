<script setup>
import { computed } from 'vue'
import Card from 'primevue/card'
import Message from 'primevue/message'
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
  /** ช่วงเวลาเริ่มต้นของรายงาน ('daily' | 'weekly' | 'monthly' | 'all') */
  initialPeriod: { type: String, default: 'daily' },
})

const t = createTranslator('InterpreterReport')

// === สถานะและตัวควบคุมจาก Composable ===
const { state, views, actions } = useInterpreterReport({ initialPeriod: props.initialPeriod })
const { period, selectedIds, feedbackMessage, drawerVisible } = state
const { report, canPrev, canNext, interpreterOptions, activePersonSummary, activePersonQueues } = views
const { shiftRange, setSelectedIds, openDrawer, reassignQueue, balanceSchedule, handleQuickAction, exportCsv } = actions

// สร้างฟังก์ชันใหม่ทุกครั้งที่รายงานเปลี่ยน เพื่อให้ ReportChart วาดกราฟใหม่
const barOption = computed(() => {
  const chart = report.value.barChart
  return (palette) => buildPersonBarOption(chart, palette)
})
</script>

<template>
  <section class="interpreter-report indigo-theme w-100 d-grid gap-3" :aria-label="t('sectionAria', { suffix: report.titleSuffix })">
    <ReportKpiCards :kpis="report.kpis" />

    <ReportToolbar
      v-model:period="period"
      :range-label="report.rangeLabel"
      :can-prev="canPrev"
      :can-next="canNext"
      :interpreter-options="interpreterOptions"
      :selected-ids="selectedIds"
      :legend="report.legend"
      @update:selected-ids="setSelectedIds"
      @shift-range="shiftRange"
      @export="exportCsv"
      @balance="balanceSchedule"
    />

    <Message v-if="feedbackMessage" severity="success" closable @close="feedbackMessage = ''">
      {{ feedbackMessage }}
    </Message>

    <div class="report-main-grid">
      <div class="min-w-0">
        <ReportHoursTable :table="report.table" @manage-person="openDrawer" />
      </div>

      <div class="report-side-col d-grid gap-3 align-content-start min-w-0">
        <Card class="border shadow-none rounded-3" :pt="{ body: { class: 'p-3' } }">
          <template #content>
            <h3 class="fs-6 fw-semibold text-body-emphasis mb-1">{{ report.barChart.title }}</h3>
            <p class="text-body-secondary mb-2" style="font-size: 0.72rem">{{ report.barChart.subtitle }}</p>
            <ReportChart :build-option="barOption" :aria-label="report.barChart.ariaLabel" height="20.5rem" />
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
      @reassign="reassignQueue"
      @quick-action="handleQuickAction"
    />
  </section>
</template>

<style scoped>
.interpreter-report {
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

.report-side-col {
  grid-template-columns: minmax(0, 1fr);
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
