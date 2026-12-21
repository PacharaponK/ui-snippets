<script setup>
import { computed } from 'vue'
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import Card from 'primevue/card'
import Column from 'primevue/column'
import ColumnGroup from 'primevue/columngroup'
import DataTable from 'primevue/datatable'
import ProgressBar from 'primevue/progressbar'
import Row from 'primevue/row'
import { createTranslator } from '../shared/customizeLocale.js'
import { toneMeta } from './reportMetrics.js'

// === Props ===
// table: { title, subtitle, tag, columns, rows, footer } จาก buildReport()
const props = defineProps({
  table: { type: Object, required: true },
})

const emit = defineEmits(['manage-person'])

const t = createTranslator({
  ratioAria: { th: 'สัดส่วน {value}', en: 'Share {value}', ja: '比率 {value}' },
})

const footerColumns = computed(() => props.table.columns.slice(props.table.footer.span))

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
  <Card class="report-table-card h-100 border shadow-none rounded-3" :pt="{ body: { class: 'p-0 h-100' }, content: { class: 'h-100 d-flex flex-column' } }">
    <template #content>
      <div class="d-flex align-items-start justify-content-between gap-2 px-3 pt-3 pb-2">
        <div>
          <h3 class="fs-6 fw-semibold text-body-emphasis mb-1">{{ table.title }}</h3>
          <p class="text-body-secondary mb-0" style="font-size: 0.72rem">{{ table.subtitle }}</p>
        </div>
        <span class="border rounded-2 bg-body-tertiary text-body-secondary fw-semibold text-nowrap px-2 py-1" style="font-size: 0.7rem">
          {{ table.tag }}
        </span>
      </div>

      <DataTable
        :value="table.rows"
        data-key="id"
        size="small"
        striped-rows
        scrollable
        scroll-height="flex"
        class="report-table flex-fill"
        :pt="{ tableContainer: { class: 'border-top' } }"
      >
        <Column
          v-for="column in table.columns"
          :key="column.field"
          :field="column.field"
          :header="column.header"
          :frozen="column.field === 'person'"
          :pt="columnPt(column.align)"
        >
          <template #body="{ data }">
            <template v-for="cell in [data.cells[column.field]]" :key="column.field">
              <div v-if="cell.kind === 'person'" class="d-flex align-items-center gap-2 text-nowrap">
                <Avatar
                  :label="cell.person.initials"
                  shape="circle"
                  :style="{ width: '1.85rem', height: '1.85rem', fontSize: '0.66rem', fontWeight: 700, backgroundColor: cell.person.color, color: cell.person.textColor }"
                  aria-hidden="true"
                />
                <div class="lh-sm">
                  <div class="small fw-semibold text-body-emphasis">{{ cell.person.name }}</div>
                  <div class="text-body-secondary" style="font-size: 0.66rem">{{ cell.person.shiftLabel }}</div>
                </div>
              </div>

              <span
                v-else-if="cell.kind === 'tag'"
                class="d-inline-block border rounded-2 fw-semibold text-nowrap px-2 py-1"
                :class="cell.className"
                style="font-size: 0.66rem"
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
                <div class="fw-semibold text-body-secondary mb-1" style="font-size: 0.66rem">{{ cell.text }}</div>
                <ProgressBar :value="cell.value" :show-value="false" :pt="ratioPt(cell.tone)" style="height: 0.375rem" :aria-label="t('ratioAria', { value: cell.text })" />
              </div>

              <span
                v-else-if="cell.kind === 'status'"
                class="d-inline-block border rounded-pill fw-semibold text-center text-nowrap px-3 py-1"
                :class="toneMeta[cell.tone].className"
                style="font-size: 0.66rem"
              >
                {{ cell.text }}
              </span>

              <Button
                v-else-if="cell.kind === 'action'"
                type="button"
                size="small"
                :label="cell.label"
                class="report-action-btn fw-semibold"
                :class="cell.highlight ? 'btn-soft-primary' : 'btn-plain'"
                @click="emit('manage-person', data.id)"
              />

              <span v-else-if="cell.kind === 'strong'" class="small fw-bold text-body-emphasis text-nowrap">{{ cell.text }}</span>
              <span v-else class="small fw-medium text-body text-nowrap">{{ cell.text }}</span>
            </template>
          </template>
        </Column>

        <ColumnGroup type="footer">
          <Row>
            <Column :footer="table.footer.label" :colspan="table.footer.span" footer-class="small fw-semibold text-body-emphasis text-nowrap" />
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
                  <span v-else-if="cell?.kind === 'strong'" class="small fw-bold text-body-emphasis text-nowrap">{{ cell.text }}</span>
                  <span v-else-if="cell" class="fw-bold text-body-secondary text-nowrap" style="font-size: 0.72rem">{{ cell.text }}</span>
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
.report-chip { min-width: 5.5rem; padding-inline: 0.5rem; }
.report-chip-compact { min-width: 3.5rem; padding-inline: 0.35rem; }
.report-chip-wide { min-width: 5.75rem; padding-inline: 0.5rem; }
.report-ratio { min-width: 6rem; }
.report-action-btn.p-button { min-width: 4.5rem; padding: 0.28rem 0.75rem; font-size: 0.72rem; }
.report-table :deep(.p-datatable-thead > tr > th) { font-size: 0.7rem; color: var(--bs-secondary-color); white-space: nowrap; }
.report-table :deep(.p-datatable-tbody > tr > td) { padding-block: 0.72rem; }
.report-table :deep(.p-datatable-tfoot > tr > td) { background: var(--bs-tertiary-bg); padding-block: 0.72rem; }
</style>
