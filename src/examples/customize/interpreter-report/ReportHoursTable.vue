<script setup>
import { computed, ref, watch } from 'vue'
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import Card from 'primevue/card'
import Column from 'primevue/column'
import ColumnGroup from 'primevue/columngroup'
import DataTable from 'primevue/datatable'
import ProgressBar from 'primevue/progressbar'
import Row from 'primevue/row'
import { createTranslator, overlayThemeClass } from '../shared/customizeLocale.js'
import { toneMeta } from './reportMetrics.js'

// === Props ===
// table: { title, subtitle, tag, columns, rows, footer } จาก buildReport()
const props = defineProps({
  table: { type: Object, required: true },
})

const emit = defineEmits(['manage-person'])

const t = createTranslator('ReportHoursTable')

const footerColumns = computed(() => props.table.columns.slice(props.table.footer.span))

// === สถานะ Pagination ของตาราง ===
const first = ref(0)
const rows = ref(10)
const paginatorPt = computed(() => ({
  pcPaginator: {
    pcRowPerPageDropdown: {
      overlay: { class: overlayThemeClass() },
    },
  },
}))

watch(
  () => props.table.title,
  () => { first.value = 0 },
)

watch(
  () => props.table.rows.length,
  (len) => {
    if (first.value >= len) {
      first.value = Math.max(0, Math.floor(Math.max(len - 1, 0) / rows.value) * rows.value)
    }
  },
)

const alignClass = (align) => (align === 'end' ? 'text-end' : align === 'center' ? 'text-center' : '')

function chipClass(cell) {
  return [
    toneMeta[cell.tone]?.className,
    cell.compact ? 'report-chip-compact' : cell.wide ? 'report-chip-wide' : 'report-chip',
  ]
}

const ratioPt = (tone) => ({ value: { style: { background: `var(--load-${tone}-solid)` } } })
const columnPt = (align) => ({
  headerCell: { class: alignClass(align) },
  columnHeaderContent: { class: align === 'end' ? 'justify-content-end' : align === 'center' ? 'justify-content-center' : '' },
  bodyCell: { class: alignClass(align) },
})
</script>

<template>
  <Card class="report-table-card h-100 border shadow-none rounded-3 overflow-hidden" :pt="{ body: { class: 'p-0 h-100' }, content: { class: 'h-100 d-flex flex-column' } }">
    <template #content>
      <div class="report-card-header d-flex align-items-start justify-content-between gap-2 px-3 px-sm-4 pt-3 pb-3">
        <div class="d-flex align-items-start gap-2 min-w-0">
          <span class="cz-section-icon cz-section-icon-sm mt-1" data-tone="primary" aria-hidden="true">
            <i class="bi bi-table"></i>
          </span>
          <div class="min-w-0">
            <h3 class="report-card-title fw-bold mb-1">{{ table.title }}</h3>
            <p class="report-card-sub mb-0">{{ table.subtitle }}</p>
          </div>
        </div>
        <span class="report-count-tag border rounded-2 fw-semibold text-nowrap px-2 py-1 flex-shrink-0">
          {{ table.tag }}
        </span>
      </div>

      <DataTable
        v-model:first="first"
        v-model:rows="rows"
        :value="table.rows"
        data-key="id"
        size="small"
        scrollable
        removable-sort
        :paginator="table.rows.length > 0"
        :rows-per-page-options="[5, 10, 20]"
        :page-link-size="5"
        paginator-template="CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
        :current-page-report-template="t('paginatorReport')"
        :pt="paginatorPt"
        class="report-table flex-fill"
      >
        <Column
          v-for="column in table.columns"
          :key="column.field"
          :field="column.field"
          :sort-field="`sort.${column.field}`"
          :sortable="column.sortable !== false"
          :header="column.header"
          :pt="columnPt(column.align)"
        >
          <template #body="{ data }">
            <template v-for="cell in [data.cells[column.field]]" :key="column.field">
              <div v-if="cell.kind === 'person'" class="d-flex align-items-center gap-2 text-nowrap">
                <Avatar
                  :label="cell.person.initials"
                  shape="circle"
                  class="flex-shrink-0"
                  :style="{ width: '2rem', height: '2rem', fontSize: '0.68rem', fontWeight: 700, backgroundColor: cell.person.color, color: cell.person.textColor }"
                  aria-hidden="true"
                />
                <div class="lh-sm">
                  <div class="report-person-name fw-semibold">{{ cell.person.name }}</div>
                  <div class="report-person-shift">{{ cell.person.shiftLabel }}</div>
                </div>
              </div>

              <span
                v-else-if="cell.kind === 'tag'"
                class="report-shift-pill d-inline-block border rounded-pill fw-semibold text-nowrap px-2 py-1"
                :class="cell.className"
              >
                {{ cell.text }}
              </span>

              <span
                v-else-if="cell.kind === 'chip'"
                class="d-inline-block border rounded-2 fw-semibold text-center text-nowrap py-1"
                :class="chipClass(cell)"
                style="font-size: 0.7rem"
              >
                {{ cell.text }}
              </span>

              <div v-else-if="cell.kind === 'ratio'" class="report-ratio">
                <div class="report-ratio-label fw-semibold mb-1">{{ cell.text }}</div>
                <ProgressBar :value="cell.value" :show-value="false" :pt="ratioPt(cell.tone)" style="height: 0.34rem" :aria-label="t('ratioAria', { value: cell.text })" />
              </div>

              <span
                v-else-if="cell.kind === 'status'"
                class="report-status-pill d-inline-block border rounded-pill fw-semibold text-center text-nowrap px-2 py-1"
                :class="toneMeta[cell.tone].className"
              >
                {{ cell.text }}
              </span>

              <Button
                v-else-if="cell.kind === 'action'"
                type="button"
                size="small"
                :label="cell.label"
                class="report-action-btn btn-soft-primary fw-semibold"
                @click="emit('manage-person', data.id)"
              />

              <span v-else-if="cell.kind === 'strong'" class="report-cell-strong fw-bold text-nowrap">{{ cell.text }}</span>
              <span v-else class="report-cell-text fw-medium text-nowrap">{{ cell.text }}</span>
            </template>
          </template>
        </Column>

        <template #empty>
          <div class="report-card-sub text-center py-4">{{ t('emptyRows') }}</div>
        </template>

        <ColumnGroup v-if="table.rows.length" type="footer">
          <Row>
            <Column :footer="table.footer.label" :colspan="table.footer.span" footer-class="report-footer-label fw-semibold" />
            <Column v-for="column in footerColumns" :key="column.field" :footer-class="alignClass(column.align)">
              <template #footer>
                <template v-for="cell in [table.footer.cells[column.field]]" :key="column.field">
                  <span
                    v-if="cell?.kind === 'chip'"
                    class="d-inline-block border rounded-2 fw-bold text-center text-nowrap py-1"
                    :class="chipClass(cell)"
                    style="font-size: 0.7rem"
                  >
                    {{ cell.text }}
                  </span>
                  <span v-else-if="cell?.kind === 'strong'" class="report-cell-strong fw-bold text-nowrap">{{ cell.text }}</span>
                  <span v-else-if="cell" class="report-footer-muted fw-bold text-nowrap">{{ cell.text }}</span>
                </template>
              </template>
            </Column>
          </Row>
        </ColumnGroup>
      </DataTable>
    </template>
  </Card>
</template>

<style scoped>
.report-table-card {
  border-color: var(--cz-border, #e2e8f0) !important;
  background: var(--cz-bg, #ffffff);
}

.report-card-title {
  color: var(--cz-text, #0f172a);
  font-size: 0.94rem;
}

.report-card-sub {
  color: var(--cz-text-muted, #64748b);
  font-size: 0.72rem;
}

.report-count-tag {
  border-color: var(--cz-border, #e2e8f0) !important;
  background: var(--cz-bg-muted, #f1f5f9);
  color: var(--cz-text-body, #475569);
  font-size: 0.69rem;
}

.report-person-name {
  color: var(--cz-text, #0f172a);
  font-size: 0.8rem;
}

.report-person-shift {
  margin-top: 0.1rem;
  color: var(--cz-text-muted, #64748b);
  font-size: 0.68rem;
  font-variant-numeric: tabular-nums;
}

.report-shift-pill {
  font-size: 0.64rem;
  line-height: 1.25;
}

.report-chip { min-width: 3.7rem; padding-inline: 0.4rem; font-variant-numeric: tabular-nums; }
.report-chip-compact { min-width: 2.9rem; padding-inline: 0.28rem; font-variant-numeric: tabular-nums; }
.report-chip-wide { min-width: 4.35rem; padding-inline: 0.4rem; font-variant-numeric: tabular-nums; }

.report-ratio { min-width: 3.85rem; }
.report-ratio-label { color: var(--cz-text-body, #334155); font-size: 0.64rem; font-variant-numeric: tabular-nums; }

.report-status-pill { min-width: 4.1rem; font-size: 0.64rem; }
.report-action-btn.p-button { min-width: 3.25rem; padding: 0.22rem 0.52rem; border-radius: 0.45rem; font-size: 0.68rem; }

.report-cell-strong { color: var(--cz-text, #0f172a); font-size: 0.76rem; font-variant-numeric: tabular-nums; }
.report-cell-text { color: var(--cz-text-body, #334155); font-size: 0.74rem; font-variant-numeric: tabular-nums; }
.report-table.p-datatable :deep(.report-footer-label) { color: var(--cz-text, #0f172a); font-size: 0.72rem; }
.report-table.p-datatable :deep(.report-footer-muted) { color: var(--cz-text-muted, #64748b); font-size: 0.7rem; }

.report-table {
  display: flex;
  flex-direction: column;
}

.report-table.p-datatable :deep(.p-datatable-table-container) {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
}

.report-table.p-datatable :deep(.p-datatable-table) {
  width: 100%;
  border-collapse: collapse;
}

.report-table.p-datatable :deep(.p-datatable-thead > tr > th) {
  padding: 0.65rem 0.3rem;
  border-top: 1px solid var(--cz-border, #e2e8f0);
  border-bottom: 1px solid var(--cz-border, #e2e8f0);
  background: var(--cz-bg-subtle, #f8fafc);
  color: var(--cz-text-muted, #64748b);
  font-size: 0.67rem;
  font-weight: 600;
  white-space: nowrap;
}

.report-table.p-datatable :deep(.p-datatable-thead > tr > th:first-child),
.report-table.p-datatable :deep(.p-datatable-tbody > tr > td:first-child),
.report-table.p-datatable :deep(.p-datatable-tfoot > tr > td:first-child) {
  padding-left: 0.85rem;
}

.report-table.p-datatable :deep(.p-datatable-thead > tr > th:last-child),
.report-table.p-datatable :deep(.p-datatable-tbody > tr > td:last-child),
.report-table.p-datatable :deep(.p-datatable-tfoot > tr > td:last-child) {
  padding-right: 0.85rem;
}

.report-table.p-datatable :deep(.p-datatable-tbody > tr) {
  background: var(--cz-bg, #ffffff);
  transition: background-color 0.12s ease;
}

.report-table.p-datatable :deep(.p-datatable-tbody > tr:hover) {
  background: var(--cz-bg-hover, #f8fafc);
}

.report-table.p-datatable :deep(.p-datatable-tbody > tr > td) {
  height: 3.625rem;
  padding: 0.4rem 0.3rem;
  border-bottom: 1px solid var(--cz-bg-muted, #f1f5f9);
  vertical-align: middle;
}

.report-table.p-datatable :deep(.p-datatable-tbody > tr:last-child > td) {
  border-bottom: 0;
}

.report-table.p-datatable :deep(.p-datatable-tfoot > tr > td) {
  height: 3.3rem;
  padding: 0.4rem 0.3rem;
  border-top: 1px solid var(--cz-border, #e2e8f0);
  border-bottom: 0;
  background: var(--cz-bg-subtle, #f8fafc);
  vertical-align: middle;
}
</style>
