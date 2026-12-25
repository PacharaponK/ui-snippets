<script setup>
import { computed, ref } from 'vue'
import Card from 'primevue/card'
import SelectButton from 'primevue/selectbutton'
import { LineChart } from 'echarts/charts'
import { use } from 'echarts/core'
import { LabelLayout } from 'echarts/features'
import ReportChart from '../interpreter-report/ReportChart.vue'
import { createTranslator, customizeLocale, pickLocale } from '../shared/customizeLocale.js'
import {
  aspectStyles,
  buildAspectLineOption,
  buildAspectStackOption,
  buildScoreBarOption,
  legendOrder,
} from './feedbackChartOptions.js'
import { excellentScore, formatMonthShort, formatPeriodRange } from './feedbackMetrics.js'

// ReportChart ลงทะเบียนกราฟแท่งไว้แล้ว จึงเพิ่มเฉพาะส่วนของกราฟเส้น
use([LineChart, LabelLayout])

// === Props ===
const props = defineProps({
  /** ช่วงผลประเมินที่แสดงอยู่ */
  period: { type: Object, required: true },
  /** แถวของล่ามที่เลือก (null = ภาพรวมทั้งทีม) */
  row: { type: Object, default: null },
})

const t = createTranslator('FeedbackTrendPanel')

// === มุมมองกราฟรายบุคคล: แท่ง / แท่งซ้อน 4 ด้าน / เส้นรายด้าน ===
const chartView = ref('bar')
const viewOptions = computed(() => [
  { value: 'bar', label: t('viewBar') },
  { value: 'stacked', label: t('viewStacked') },
  { value: 'aspects', label: t('viewAspects') },
])
const view = computed(() => (props.row ? chartView.value : 'overview'))

const monthCount = computed(() => props.period.months.length)
const range = computed(() => formatPeriodRange(props.period.months, customizeLocale.value))
const monthLabels = computed(() => props.period.months.map(key => formatMonthShort(key, customizeLocale.value)))
const personName = computed(() => props.row?.person.name ?? '')

const aspectNames = computed(() => ({
  accuracy: t('accuracy'),
  fluency: t('fluency'),
  terminology: t('colTerminology'),
  punctuality: t('colPunctuality'),
}))
const aspects = computed(() =>
  legendOrder.map(key => ({ key, name: aspectNames.value[key], values: props.row?.monthly[key] ?? [] })),
)
const aspectTotal = computed(() => legendOrder.reduce((sum, key) => sum + (props.row?.[key] ?? 0), 0).toFixed(1))

// === หัวการ์ด ===
const title = computed(() => t(`title_${view.value}`, { name: personName.value, count: monthCount.value }))
const subtitle = computed(() => t(`subtitle_${view.value}`, {
  range: range.value,
  reviews: props.row?.reviews ?? props.period.totalReviews,
  avg: props.row?.avg.toFixed(2),
  teamAvg: props.period.summary.avg.toFixed(2),
}))

// === ข้อมูลและ option ของกราฟ ===
const scoreValues = computed(() => props.row?.monthly.avg ?? props.period.monthlyAvg)

const referenceLines = computed(() => {
  const excellent = { value: excellentScore, color: '#6ee7b7', label: t('excellentLine', { score: excellentScore.toFixed(1) }) }
  if (view.value !== 'bar') return [excellent]
  const teamAvg = props.period.summary.avg
  return [{ value: teamAvg, color: '#6366f1', label: t('teamLine', { score: teamAvg.toFixed(2) }) }, excellent]
})

const buildOption = computed(() => {
  const labels = monthLabels.value
  const marks = referenceLines.value
  if (view.value === 'stacked') {
    const data = { labels, aspects: aspects.value, unitLabel: t('scoreUnit'), totalLabel: t('totalLabel') }
    return palette => buildAspectStackOption(data, palette)
  }
  if (view.value === 'aspects') {
    const data = { labels, aspects: aspects.value, marks }
    return palette => buildAspectLineOption(data, palette)
  }
  const data = { labels, values: scoreValues.value, marks }
  return palette => buildScoreBarOption(data, palette)
})

const chartAria = computed(() => {
  const points = monthLabels.value.map((label, index) => `${label} ${scoreValues.value[index]?.toFixed(2) ?? '–'}`)
  return `${title.value}: ${points.join(', ')}`
})

// === แถบล่าง: สิ่งที่ควรปรับปรุง หรือคะแนนเฉลี่ยรายด้าน ===
const showAspectLegend = computed(() => view.value === 'stacked' || view.value === 'aspects')
const stripTitle = computed(() => t(`strip_${view.value}`, {
  name: personName.value,
  count: monthCount.value,
  total: aspectTotal.value,
  avg: props.row?.avg.toFixed(2),
}))
const improvements = computed(() => (props.row ?? props.period).improvements)
</script>

<template>
  <Card class="feedback-trend-card border shadow-none rounded-3" :pt="{ body: { class: 'p-3' } }">
    <template #content>
      <div class="d-flex align-items-start justify-content-between flex-wrap gap-2 mb-2">
        <div class="trend-heading d-flex align-items-start gap-2 min-w-0">
          <span class="cz-section-icon cz-section-icon-sm mt-1" data-tone="primary" aria-hidden="true">
            <i class="bi bi-graph-up-arrow"></i>
          </span>
          <div class="min-w-0">
            <h3 class="fs-6 fw-semibold text-body-emphasis mb-1">{{ title }}</h3>
            <p class="text-body-secondary mb-0" style="font-size: 0.72rem">{{ subtitle }}</p>
          </div>
        </div>

        <SelectButton
          v-if="row"
          v-model="chartView"
          :options="viewOptions"
          option-label="label"
          option-value="value"
          :allow-empty="false"
          size="small"
          class="trend-view-switch"
          :aria-label="t('viewAria')"
        />
        <span
          v-else-if="period.summary.avg > 0"
          class="d-inline-flex align-items-center gap-1 border rounded-pill tone-load-normal fw-bold text-nowrap px-3 py-1"
          style="font-size: 0.7rem"
        >
          <i class="bi bi-star-fill" style="font-size: 0.58rem" aria-hidden="true"></i>
          {{ t('avgPill', { score: period.summary.avg.toFixed(2) }) }}
        </span>
      </div>

      <!-- คำอธิบายเส้นอ้างอิง -->
      <div class="trend-reference d-flex flex-wrap justify-content-end column-gap-3" aria-hidden="true">
        <template v-if="view !== 'stacked'">
          <span v-for="line in referenceLines" :key="line.label" class="d-inline-flex align-items-center gap-1 text-nowrap">
            <span class="reference-dash" :style="{ borderColor: line.color }"></span>{{ line.label }}
          </span>
        </template>
      </div>

      <ReportChart :build-option="buildOption" height="12.5rem" :aria-label="chartAria" />

      <div class="trend-strip border-top mt-3 pt-3">
        <div class="trend-strip-title fw-semibold mb-2">{{ stripTitle }}</div>

        <ul v-if="showAspectLegend" class="list-unstyled d-flex flex-wrap gap-2 mb-0">
          <li
            v-for="key in legendOrder"
            :key="key"
            class="trend-chip d-inline-flex align-items-center gap-2 border rounded-pill fw-semibold text-nowrap px-3 py-1"
            :class="aspectStyles[key].toneClass"
          >
            <span :class="view === 'stacked' ? 'swatch-square' : 'swatch-line'" :style="{ background: aspectStyles[key].color }" aria-hidden="true"></span>
            {{ aspectNames[key] }} · ★ {{ row[key].toFixed(1) }}
          </li>
        </ul>

        <ul v-else-if="improvements.length" class="list-unstyled d-flex flex-wrap gap-2 mb-0">
          <li
            v-for="(item, index) in improvements"
            :key="pickLocale(item.label)"
            class="trend-chip border rounded-pill fw-semibold text-nowrap px-2 py-1"
            :class="index === 0 ? 'tone-load-high' : 'tone-load-low'"
          >
            {{ pickLocale(item.label) }} · {{ item.count }}
          </li>
        </ul>
        <span v-else class="text-body-secondary" style="font-size: 0.72rem">{{ t('noIssues') }}</span>
      </div>
    </template>
  </Card>
</template>

<style scoped>
.feedback-trend-card { min-width: 0; overflow: hidden; }
.trend-heading { flex: 1 1 14rem; }

.trend-view-switch :deep(.p-togglebutton) {
  font-size: 0.7rem;
  white-space: nowrap;
}

.trend-reference {
  min-height: 1rem;
  color: var(--cz-text-muted, #64748b);
  font-size: 0.66rem;
}

.reference-dash {
  width: 1.1rem;
  border-top: 2px dashed;
}

.trend-strip { border-top-color: var(--cz-border, #e2e8f0) !important; }

.trend-strip-title {
  color: var(--cz-text-body, #475569);
  font-size: 0.72rem;
}

.trend-chip { font-size: 0.68rem; }
.swatch-square { width: 0.6rem; height: 0.6rem; border-radius: 2px; }
.swatch-line { width: 0.9rem; height: 0.2rem; border-radius: 2px; }
</style>
