<script setup>
import { computed, ref, watch } from 'vue'
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import Card from 'primevue/card'
import Column from 'primevue/column'
import ColumnGroup from 'primevue/columngroup'
import DataTable from 'primevue/datatable'
import Row from 'primevue/row'
import { createTranslator, customizeLocale, overlayThemeClass } from '../shared/customizeLocale.js'
import { staffAvatarStyle } from '../shared/scheduleHelpers.js'
import { formatImprovement, formatPeriodRange, scoreTone, scoreToneMeta } from './feedbackMetrics.js'

// === Props & Events ===
const props = defineProps({
  period: { type: Object, required: true },
  rows: { type: Array, required: true },
  /** id ของล่ามที่เลือกดูรายบุคคล (null = ภาพรวมทั้งทีม) */
  selectedStaffId: { type: [String, Number], default: null },
})

const emit = defineEmits(['update:selectedStaffId'])

const t = createTranslator('FeedbackTable')

const range = computed(() => formatPeriodRange(props.period.months, customizeLocale.value))

const sortableRows = computed(() =>
  props.rows.map(row => ({
    ...row,
    staffName: row.person?.name || '',
    improvementLabel: formatImprovement(row.improvements[0], customizeLocale.value),
  })),
)

// คลิกแถวเพื่อดูรายบุคคล คลิกซ้ำเพื่อกลับไปภาพรวม
const selectedRow = computed({
  get: () => sortableRows.value.find(row => row.staffId === props.selectedStaffId) ?? null,
  set: row => emit('update:selectedStaffId', row?.staffId ?? null),
})

// === สถานะ Pagination ของตาราง ===
const pageFirst = ref(0)
const pageSize = ref(10)
const paginatorPt = computed(() => ({
  pcPaginator: {
    pcRowPerPageDropdown: {
      overlay: { class: overlayThemeClass() },
    },
  },
}))

watch(
  () => props.period.key,
  () => { pageFirst.value = 0 },
)

watch(
  () => sortableRows.value.length,
  (len) => {
    if (pageFirst.value >= len) {
      pageFirst.value = Math.max(0, Math.floor(Math.max(len - 1, 0) / pageSize.value) * pageSize.value)
    }
  },
)

const centerPt = {
  headerCell: { class: 'text-center' },
  columnHeaderContent: { class: 'justify-content-center' },
  bodyCell: { class: 'text-center' },
}

const scoreChipClass = (score) => scoreToneMeta[scoreTone(score)].className
// เทียบจากค่าที่แสดง (ทศนิยม 1 ตำแหน่ง) เช่น 3.95 แสดงเป็น 4.0 จึงไม่ใช่สีแดง
const subScoreClass = (score) => (Number(Number(score).toFixed(1)) < 4 ? 'fw-semibold sub-score-low' : 'fw-medium text-body')
</script>

<template>
  <Card class="feedback-table-card h-100 border shadow-none rounded-3 overflow-hidden" :pt="{ body: { class: 'p-0 h-100' }, content: { class: 'h-100 d-flex flex-column' } }">
    <template #content>
      <div class="d-flex align-items-start justify-content-between gap-2 px-3 px-sm-4 pt-3 pb-3">
        <div class="d-flex align-items-start gap-2 min-w-0">
          <span class="cz-section-icon cz-section-icon-sm mt-1" data-tone="primary" aria-hidden="true">
            <i class="bi bi-award"></i>
          </span>
          <div class="min-w-0">
            <h3 class="feedback-card-title fw-bold mb-1">{{ t('title', { count: period.months.length }) }}</h3>
            <p class="feedback-card-sub mb-0">
              {{ t('subtitle', { range }) }}
            </p>
          </div>
        </div>
        <div class="d-flex align-items-center justify-content-end flex-wrap gap-2 flex-shrink-0">
          <Button
            v-if="selectedStaffId != null"
            type="button"
            size="small"
            class="btn-soft-primary feedback-back-btn"
            :label="t('backToTeam')"
            @click="emit('update:selectedStaffId', null)"
          >
            <template #icon><i class="bi bi-chevron-left" aria-hidden="true"></i></template>
          </Button>
          <span class="feedback-count-tag border rounded-2 fw-semibold text-nowrap px-2 py-1">
            {{ t('totalEvaluations', { count: period.totalReviews }) }}
          </span>
        </div>
      </div>

      <DataTable
        v-model:first="pageFirst"
        v-model:rows="pageSize"
        v-model:selection="selectedRow"
        selection-mode="single"
        :meta-key-selection="false"
        :value="sortableRows"
        data-key="staffId"
        size="small"
        scrollable
        removable-sort
        :paginator="sortableRows.length > 0"
        :rows-per-page-options="[5, 10, 20]"
        :page-link-size="5"
        paginator-template="CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
        :current-page-report-template="t('paginatorReport')"
        :pt="paginatorPt"
        class="feedback-table flex-fill"
      >
        <Column field="staffName" :header="t('interpreter')" sortable>
          <template #body="{ data }">
            <div class="d-flex align-items-center gap-2 text-nowrap">
              <Avatar
                :label="data.person.initials"
                shape="circle"
                class="staff-avatar flex-shrink-0"
                :style="{ ...staffAvatarStyle(data.person, '2.125rem', '0.7rem'), '--avatar-ring': 'transparent' }"
                aria-hidden="true"
              />
              <div class="lh-sm">
                <div class="feedback-person-name fw-semibold">{{ data.person.name }}</div>
                <div class="feedback-person-reviews">{{ t('reviewsCount', { count: data.reviews }) }}</div>
              </div>
            </div>
          </template>
        </Column>

        <Column field="avg" :header="t('avgScore')" sortable :pt="centerPt">
          <template #body="{ data }">
            <span
              class="feedback-score-chip d-inline-flex align-items-center justify-content-center gap-1 border rounded-2 fw-bold text-nowrap py-1"
              :class="scoreChipClass(data.avg)"
            >
              <i class="bi bi-star-fill" style="font-size: 0.58rem" aria-hidden="true"></i>
              {{ data.avg.toFixed(2) }}
            </span>
          </template>
        </Column>

        <Column field="accuracy" :header="t('accuracy')" sortable :pt="centerPt">
          <template #body="{ data }">
            <span class="feedback-sub-score" :class="subScoreClass(data.accuracy)">{{ data.accuracy.toFixed(1) }}</span>
          </template>
        </Column>

        <Column field="fluency" :header="t('fluency')" sortable :pt="centerPt">
          <template #body="{ data }">
            <span class="feedback-sub-score" :class="subScoreClass(data.fluency)">{{ data.fluency.toFixed(1) }}</span>
          </template>
        </Column>

        <Column field="terminology" :header="t('colTerminology')" sortable :pt="centerPt">
          <template #body="{ data }">
            <span class="feedback-sub-score" :class="subScoreClass(data.terminology)">{{ data.terminology.toFixed(1) }}</span>
          </template>
        </Column>

        <Column field="punctuality" :header="t('colPunctuality')" sortable :pt="centerPt">
          <template #body="{ data }">
            <span class="feedback-sub-score" :class="subScoreClass(data.punctuality)">{{ data.punctuality.toFixed(1) }}</span>
          </template>
        </Column>

        <Column field="improvementLabel" :header="t('colTopImprovement')" sortable>
          <template #body="{ data }">
            <span
              v-if="data.improvementLabel"
              class="feedback-tag-chip d-inline-block border rounded-2 fw-semibold text-nowrap px-2 py-1"
              :class="data.avg < 4.0 ? 'tone-load-high' : 'tone-load-low'"
            >
              {{ data.improvementLabel }}
            </span>
            <span v-else class="feedback-no-issue text-nowrap">{{ t('noIssues') }}</span>
          </template>
        </Column>

        <template #empty>
          <div class="feedback-card-sub text-center py-4">{{ t('emptyRows') }}</div>
        </template>

        <ColumnGroup v-if="rows.length" type="footer">
          <Row>
            <Column :footer="t('teamFooter', { staffCount: rows.length, reviews: period.totalReviews })" footer-class="feedback-footer-label fw-semibold" />
            <Column footer-class="text-center">
              <template #footer>
                <span class="feedback-score-chip d-inline-flex align-items-center justify-content-center gap-1 border rounded-2 tone-primary fw-bold text-nowrap py-1">
                  <i class="bi bi-star-fill" style="font-size: 0.58rem" aria-hidden="true"></i>
                  {{ period.summary.avg.toFixed(2) }}
                </span>
              </template>
            </Column>
            <Column :footer="period.summary.accuracy.toFixed(2)" footer-class="text-center feedback-footer-num fw-bold" />
            <Column :footer="period.summary.fluency.toFixed(2)" footer-class="text-center feedback-footer-num fw-bold" />
            <Column :footer="period.summary.terminology.toFixed(2)" footer-class="text-center feedback-footer-num fw-bold" />
            <Column :footer="period.summary.punctuality.toFixed(2)" footer-class="text-center feedback-footer-num fw-bold" />
            <Column>
              <template #footer>
                <span v-if="period.improvements.length" class="fw-bold text-nowrap" style="font-size: 0.68rem; color: var(--load-high-text)">{{ t('footerTop', { tag: formatImprovement(period.improvements[0]) }) }}</span>
              </template>
            </Column>
          </Row>
        </ColumnGroup>
      </DataTable>
    </template>
  </Card>
</template>

<style scoped>
.feedback-table-card {
  border-color: var(--cz-border, #e2e8f0) !important;
  background: var(--cz-bg, #ffffff);
}

.feedback-card-title {
  color: var(--cz-text, #0f172a);
  font-size: 0.94rem;
}

.feedback-card-sub {
  color: var(--cz-text-muted, #64748b);
  font-size: 0.72rem;
}

.feedback-count-tag {
  border-color: var(--cz-border, #e2e8f0) !important;
  background: var(--cz-bg-muted, #f1f5f9);
  color: var(--cz-text-body, #475569);
  font-size: 0.69rem;
}

.feedback-back-btn.p-button {
  gap: 0.25rem;
  padding: 0.2rem 0.65rem;
  border-radius: 999px;
  font-size: 0.7rem;
  white-space: nowrap;
}

.feedback-person-name {
  color: var(--cz-text, #0f172a);
  font-size: 0.82rem;
}

.feedback-person-reviews {
  margin-top: 0.15rem;
  color: var(--cz-text-muted, #64748b);
  font-size: 0.7rem;
}

.feedback-score-chip {
  min-width: 3.45rem;
  padding-inline: 0.4rem;
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
}

.feedback-sub-score {
  font-size: 0.8rem;
  font-variant-numeric: tabular-nums;
}

.sub-score-low { color: var(--load-high-text); }
.feedback-tag-chip { font-size: 0.68rem; line-height: 1.25; padding: 0.22rem 0.42rem !important; }
.feedback-no-issue { color: var(--cz-text-subtle, #94a3b8); font-size: 0.7rem; }
.feedback-table.p-datatable :deep(.feedback-footer-label) { color: var(--cz-text, #0f172a); font-size: 0.75rem; }
.feedback-table.p-datatable :deep(.feedback-footer-num) { color: var(--cz-text-body, #334155); font-size: 0.78rem; font-variant-numeric: tabular-nums; }

.feedback-table {
  display: flex;
  flex-direction: column;
}

.feedback-table.p-datatable :deep(.p-datatable-table-container) {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
}

.feedback-table.p-datatable :deep(.p-datatable-table) {
  width: 100%;
  border-collapse: collapse;
}

.feedback-table.p-datatable :deep(.p-datatable-thead > tr > th) {
  padding: 0.7rem 0.34rem;
  border-top: 1px solid var(--cz-border, #e2e8f0);
  border-bottom: 1px solid var(--cz-border, #e2e8f0);
  background: var(--cz-bg-subtle, #f8fafc);
  color: var(--cz-text-muted, #64748b);
  font-size: 0.7rem;
  font-weight: 600;
  white-space: nowrap;
}

.feedback-table.p-datatable :deep(.p-datatable-thead > tr > th:first-child),
.feedback-table.p-datatable :deep(.p-datatable-tbody > tr > td:first-child),
.feedback-table.p-datatable :deep(.p-datatable-tfoot > tr > td:first-child) {
  padding-left: 0.85rem;
}

.feedback-table.p-datatable :deep(.p-datatable-thead > tr > th:last-child),
.feedback-table.p-datatable :deep(.p-datatable-tbody > tr > td:last-child),
.feedback-table.p-datatable :deep(.p-datatable-tfoot > tr > td:last-child) {
  padding-right: 0.85rem;
}

.feedback-table.p-datatable :deep(.p-datatable-tbody > tr) {
  background: var(--cz-bg, #ffffff);
  color: var(--cz-text, #0f172a);
  transition: background-color 0.12s ease;
}

.feedback-table.p-datatable :deep(.p-datatable-tbody > tr:hover) {
  background: var(--cz-bg-hover, #f8fafc);
}

/* แถวล่ามที่เลือก: พื้น Indigo อ่อน + แถบซ้าย */
.feedback-table.p-datatable :deep(.p-datatable-tbody > tr.p-datatable-row-selected) {
  background: var(--cz-accent-soft, #eef2ff);
  color: var(--cz-text, #0f172a);
}

.feedback-table.p-datatable :deep(.p-datatable-tbody > tr.p-datatable-row-selected > td:first-child) {
  box-shadow: inset 3px 0 0 var(--p-primary-600, #4f46e5);
}

.feedback-table.p-datatable :deep(.p-datatable-tbody > tr > td) {
  height: 4.25rem;
  padding: 0.5rem 0.34rem;
  border-bottom: 1px solid var(--cz-bg-muted, #f1f5f9);
  vertical-align: middle;
}

.feedback-table.p-datatable :deep(.p-datatable-tbody > tr:last-child > td) {
  border-bottom: 0;
}

.feedback-table.p-datatable :deep(.p-datatable-tfoot > tr > td) {
  height: 3.7rem;
  padding: 0.5rem 0.34rem;
  border-top: 1px solid var(--cz-border, #e2e8f0);
  border-bottom: 0;
  background: var(--cz-bg-subtle, #f8fafc);
  vertical-align: middle;
}
</style>
