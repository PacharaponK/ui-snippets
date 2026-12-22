<script setup>
import { computed } from 'vue'
import Card from 'primevue/card'
import { createTranslator } from '../shared/customizeLocale.js'
import ReportChart from './ReportChart.vue'
import ReportMarkLegend from './ReportMarkLegend.vue'
import { buildColumnOption } from './reportChartOptions.js'
import { toneMeta } from './reportMetrics.js'

// === Props ===
// insight.kind: 'distribution' (รายวัน) · 'weekdays' (รายสัปดาห์) · 'columns' (รายเดือน / ทั้งหมด)
const props = defineProps({
  insight: { type: Object, required: true },
})

const t = createTranslator('ReportInsightPanel')

const columnOption = computed(() => {
  const chart = props.insight.chart
  return (palette) => buildColumnOption(chart, palette)
})

// แสดงเฉพาะกลุ่มที่มีคน เพื่อไม่ให้มีช่องว่างความกว้าง 0% ในแถบสัดส่วน
const segments = computed(() => (props.insight.groups || []).filter((group) => group.count > 0))
</script>

<template>
  <Card class="h-100 border shadow-none rounded-3" :pt="{ body: { class: 'p-3 h-100' } }">
    <template #content>
      <div class="d-flex align-items-start gap-2 mb-2">
        <span class="cz-section-icon cz-section-icon-sm mt-1" data-tone="info" aria-hidden="true">
          <i class="bi bi-pie-chart"></i>
        </span>
        <div class="min-w-0">
          <h3 class="fs-6 fw-semibold text-body-emphasis mb-1">{{ insight.title }}</h3>
          <p class="text-body-secondary mb-0" style="font-size: 0.72rem">{{ insight.subtitle }}</p>
        </div>
      </div>
      <ReportMarkLegend v-if="insight.chart?.ref" :marks="[insight.chart.ref]" />

      <!-- รายวัน: แถบสัดส่วน 3 ระดับ + การ์ดสรุป -->
      <template v-if="insight.kind === 'distribution'">
        <div class="d-flex gap-1 mb-3" role="img" :aria-label="segments.map((s) => `${s.title} ${s.percent}%`).join(', ')">
          <div
            v-for="segment in segments"
            :key="segment.tone"
            class="border rounded-2 fw-bold text-center text-nowrap text-truncate py-2"
            :class="toneMeta[segment.tone].className"
            :style="{ flex: `${segment.count} 1 0`, fontSize: '0.7rem' }"
          >
            {{ t('segmentLabel', { percent: segment.percent, count: segment.count }) }}
          </div>
        </div>

        <div class="row row-cols-1 row-cols-sm-3 g-2">
          <div v-for="group in insight.groups" :key="group.tone" class="col">
            <div class="h-100 border rounded-3 p-3" :class="toneMeta[group.tone].className">
              <div class="small fw-bold">{{ group.title }}</div>
              <div class="fs-5 fw-bold text-body-emphasis my-1">{{ t('groupCount', { count: group.count, percent: group.percent }) }}</div>
              <div class="fw-semibold" style="font-size: 0.7rem">{{ group.caption }}</div>
              <hr class="my-2 opacity-100" style="border-color: var(--bs-border-color)" />
              <div class="text-body-secondary" style="font-size: 0.7rem">{{ group.names }}</div>
            </div>
          </div>
        </div>
      </template>

      <!-- รายสัปดาห์: กราฟรวมรายวัน + สรุปเกณฑ์ WL/Week -->
      <div v-else-if="insight.kind === 'weekdays'" class="row g-3 align-items-stretch">
        <div class="col-sm-7">
          <ReportChart :build-option="columnOption" :aria-label="insight.chart.ariaLabel" height="12.5rem" />
        </div>
        <div class="col-sm-5 d-grid gap-2">
          <div v-for="group in insight.groups" :key="group.tone" class="border rounded-3 p-2" :class="toneMeta[group.tone].className">
            <div class="fw-bold" style="font-size: 0.7rem">{{ group.title }}</div>
            <div class="fs-5 fw-bold text-body-emphasis">{{ t('groupCount', { count: group.count, percent: group.percent }) }}</div>
            <div class="text-body-secondary" style="font-size: 0.66rem">{{ group.names }}</div>
          </div>
        </div>
      </div>

      <!-- รายเดือน / ทั้งหมด: กราฟแนวโน้ม -->
      <ReportChart
        v-else
        :build-option="columnOption"
        :aria-label="insight.chart.ariaLabel"
        :height="insight.chart.compact ? '12rem' : '13rem'"
      />
    </template>
  </Card>
</template>
