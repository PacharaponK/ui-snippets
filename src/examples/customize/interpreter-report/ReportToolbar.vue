<script setup>
import { computed } from 'vue'
import Button from 'primevue/button'
import MultiSelect from 'primevue/multiselect'
import SelectButton from 'primevue/selectbutton'
import { createTranslator, customizeLocale, overlayThemeClass } from '../shared/customizeLocale.js'
import { getPeriodOptions } from './reportSeedData.js'
import { toneMeta } from './reportMetrics.js'

// === Props & Events ===
const props = defineProps({
  period: { type: String, required: true },
  rangeLabel: { type: String, required: true },
  canPrev: { type: Boolean, default: false },
  canNext: { type: Boolean, default: false },
  interpreterOptions: { type: Array, required: true },
  selectedIds: { type: Array, required: true },
  legend: { type: Array, required: true },
})

const emit = defineEmits(['update:period', 'update:selectedIds', 'shift-range', 'export', 'balance'])

const t = createTranslator({
  filterAll: { th: 'ล่าม: ทั้งหมด ({total})', en: 'Interpreters: All ({total})', ja: '通訳者: 全員 ({total})' },
  filterPartial: { th: 'ล่าม: {count}/{total} คน', en: 'Interpreters: {count}/{total}', ja: '通訳者: {count}/{total}名' },
  periodAria: { th: 'ช่วงเวลารายงาน', en: 'Report period', ja: 'レポート期間' },
  rangeAria: { th: 'เลือกช่วงวันที่', en: 'Select date range', ja: '日付範囲を選択' },
  prevRange: { th: 'ช่วงก่อนหน้า', en: 'Previous period', ja: '前の期間' },
  nextRange: { th: 'ช่วงถัดไป', en: 'Next period', ja: '次の期間' },
  searchInterpreter: { th: 'ค้นหาล่าม', en: 'Search interpreter', ja: '通訳者を検索' },
  filterInterpreterAria: { th: 'กรองล่าม', en: 'Filter interpreters', ja: '通訳者を絞り込み' },
  legendAria: { th: 'เกณฑ์สีภาระงาน', en: 'Workload color legend', ja: '負荷レベルの凡例' },
  exportCsv: { th: 'ส่งออก CSV', en: 'Export CSV', ja: 'CSV出力' },
  balanceSchedule: { th: 'ปรับสมดุลตาราง', en: 'Balance Schedule', ja: 'スケジュール最適化' },
})

const periodOptionsList = computed(() => getPeriodOptions(customizeLocale.value))

const filterLabel = computed(() => {
  const total = props.interpreterOptions.length
  const count = props.selectedIds.length
  return count === total
    ? t('filterAll', { total })
    : t('filterPartial', { count, total })
})
</script>

<template>
  <div class="report-toolbar d-flex align-items-center flex-wrap flex-xxl-nowrap gap-2 bg-white border rounded-3 p-2">
    <SelectButton
      :model-value="period"
      :options="periodOptionsList"
      option-label="label"
      option-value="value"
      :allow-empty="false"
      size="small"
      :aria-label="t('periodAria')"
      @update:model-value="emit('update:period', $event)"
    />

    <div class="d-inline-flex align-items-center border rounded-2 bg-white" role="group" :aria-label="t('rangeAria')">
      <Button
        icon="bi bi-chevron-left"
        text
        severity="secondary"
        size="small"
        :disabled="!canPrev"
        :aria-label="t('prevRange')"
        @click="emit('shift-range', -1)"
      />
      <span class="report-range-label small fw-semibold text-body-emphasis text-center text-nowrap px-1">
        {{ rangeLabel }}
      </span>
      <Button
        icon="bi bi-chevron-right"
        text
        severity="secondary"
        size="small"
        :disabled="!canNext"
        :aria-label="t('nextRange')"
        @click="emit('shift-range', 1)"
      />
    </div>

    <MultiSelect
      :model-value="selectedIds"
      :options="interpreterOptions"
      option-label="name"
      option-value="id"
      filter
      :filter-placeholder="t('searchInterpreter')"
      :show-toggle-all="true"
      :overlay-class="overlayThemeClass()"
      size="small"
      class="report-interpreter-filter"
      :aria-label="t('filterInterpreterAria')"
      @update:model-value="emit('update:selectedIds', $event)"
    >
      <template #value>
        <span class="small fw-medium">{{ filterLabel }}</span>
      </template>
    </MultiSelect>

    <ul class="d-flex flex-wrap align-items-center gap-1 list-unstyled mb-0 ms-xl-auto" :aria-label="t('legendAria')">
      <li
        v-for="item in legend"
        :key="item.text"
        class="d-inline-flex align-items-center gap-1 border rounded-pill px-2 py-1 fw-semibold text-nowrap"
        :class="toneMeta[item.tone].className"
        style="font-size: 0.67rem"
      >
        <i class="bi bi-circle-fill" style="font-size: 0.42rem" aria-hidden="true"></i>
        {{ item.text }}
      </li>
    </ul>

    <Button severity="secondary" outlined size="small" :label="t('exportCsv')" class="text-nowrap flex-shrink-0" @click="emit('export')">
      <template #icon><i class="bi bi-download me-1" aria-hidden="true"></i></template>
    </Button>

    <Button
      v-if="period === 'daily'"
      size="small"
      class="fw-semibold text-nowrap flex-shrink-0"
      :label="t('balanceSchedule')"
      @click="emit('balance')"
    />
  </div>
</template>

<style scoped>
.report-interpreter-filter { min-width: 9.25rem; max-width: 100%; }
.report-range-label { min-width: 8.25rem; }
.report-toolbar :deep(.p-selectbutton) { max-width: 100%; flex-wrap: wrap; }
.report-toolbar :deep(.p-togglebutton),
.report-toolbar :deep(.p-button) { font-size: 0.76rem; }

@media (max-width: 575.98px) {
  .report-range-label { min-width: 6.75rem; font-size: 0.75rem; }
  .report-toolbar :deep(.p-togglebutton) {
    padding: 0.34rem 0.5rem;
    font-size: 0.7rem;
  }
}
</style>
