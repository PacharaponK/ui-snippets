<script setup>
import { computed, ref, watch } from 'vue'
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import Column from 'primevue/column'
import DataTable from 'primevue/datatable'
import Paginator from 'primevue/paginator'
import Tag from 'primevue/tag'
import { createTranslator, overlayThemeClass } from '../shared/customizeLocale'
import { monthTitleFormat, parseDateKey } from '../shared/dateUtils'
import { staffAvatarStyle } from '../shared/scheduleHelpers.js'

const t = createTranslator('LeaveTabPanel')

// === Props & Events ===
const props = defineProps({
  interpreterMap: { type: Object, required: true },
  approvedLeaves: { type: Array, required: true },
  /** วันลาของเดือนนี้ พร้อมจำนวนล่ามที่พร้อมงานในวันนั้น (availableCount) */
  monthLeaves: { type: Array, required: true },
  totalStaffCount: { type: Number, required: true },
  /** วันที่ของ "วันนี้" ('YYYY-MM-DD') */
  today: { type: String, required: true },
})

const emit = defineEmits(['open-shift', 'view-schedule'])

const sortableLeaves = computed(() =>
  props.approvedLeaves.map(item => ({
    ...item,
    staffName: props.interpreterMap[item.staffId]?.name || '',
    sortDate: item.dateKey,
  })),
)

// === สถานะ Pagination ของตารางและแผงภาพรวมด้านขวา ===
const first = ref(0)
const rows = ref(10)
const paginatorPt = computed(() => ({
  pcPaginator: {
    pcRowPerPageDropdown: {
      overlay: { class: overlayThemeClass() },
    },
  },
}))

const overviewFirst = ref(0)
const overviewRows = 4
const pagedOverviewLeaves = computed(() =>
  props.monthLeaves.slice(overviewFirst.value, overviewFirst.value + overviewRows),
)
const monthLabel = computed(() => monthTitleFormat.format(parseDateKey(props.today)))

watch(
  () => sortableLeaves.value.length,
  (len) => {
    if (first.value >= len) {
      first.value = Math.max(0, Math.floor(Math.max(len - 1, 0) / rows.value) * rows.value)
    }
  },
)

watch(
  () => props.monthLeaves.length,
  (len) => {
    if (overviewFirst.value >= len) {
      overviewFirst.value = Math.max(0, Math.floor(Math.max(len - 1, 0) / overviewRows) * overviewRows)
    }
  },
)
</script>

<template>
  <div class="row g-3 align-items-stretch">
    <!-- Leave Main Card -->
    <div class="col-12 col-xl-8">
      <div class="panel-card h-100 d-flex flex-column">
        <slot name="tabs" />

        <h3 class="fw-bold mb-0 px-3 py-3 panel-heading d-flex align-items-center gap-2">
          <span class="cz-section-icon cz-section-icon-sm" data-tone="holiday" aria-hidden="true">
            <i class="bi bi-calendar-x"></i>
          </span>
          <span>{{ t('heading', { count: approvedLeaves.length }) }}</span>
        </h3>

        <DataTable
          v-model:first="first"
          v-model:rows="rows"
          :value="sortableLeaves"
          data-key="id"
          size="small"
          scrollable
          removable-sort
          :paginator="sortableLeaves.length > 0"
          :rows-per-page-options="[5, 10, 20]"
          :page-link-size="5"
          paginator-template="CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
          :current-page-report-template="t('paginatorReport')"
          :pt="paginatorPt"
          class="panel-table flex-fill"
        >
          <Column field="staffName" :header="t('interpreterColumn')" sortable>
            <template #body="{ data: item }">
              <div class="d-flex align-items-center gap-3">
                <Avatar
                  v-if="interpreterMap[item.staffId]"
                  :label="interpreterMap[item.staffId].initials"
                  shape="circle"
                  class="staff-avatar"
                  :style="staffAvatarStyle(interpreterMap[item.staffId], '2.125rem', '0.69rem')"
                />
                <span class="fw-semibold person-name">{{ item.staffName }}</span>
              </div>
            </template>
          </Column>

          <Column field="leaveType" :header="t('colLeaveType')" sortable>
            <template #body="{ data: item }">
              <Tag :value="item.leaveType" class="status-pill status-pill-xs px-3" data-tone="leave" data-dot="false" />
            </template>
          </Column>

          <Column field="sortDate" :header="t('colDate')" sortable>
            <template #body="{ data: item }">
              <span class="fw-medium cell-body">{{ item.dateLabel }}</span>
            </template>
          </Column>

          <Column field="scheduleStatus" :header="t('colScheduleStatus')" sortable>
            <template #body="{ data: item }">
              <Tag :value="`● ${item.scheduleStatus}`" class="status-pill px-3" data-tone="neutral" data-variant="soft" data-dot="false" />
            </template>
          </Column>

          <Column field="note" :header="t('colNote')" sortable :pt="{ bodyCell: { class: 'cell-wrap cell-body' } }">
            <template #body="{ data: item }">
              {{ item.note }}
            </template>
          </Column>

          <Column :header="t('action')">
            <template #body="{ data: item }">
              <Button size="small" class="btn-soft-primary table-action" :label="t('btnEdit')" @click="emit('open-shift', item)" />
            </template>
          </Column>

          <template #empty>
            <div class="text-center py-4 empty-cell">{{ t('emptyRows') }}</div>
          </template>
        </DataTable>

        <div class="panel-footer d-flex align-items-center justify-content-between flex-wrap gap-2 px-3 py-2">
          <span><i class="bi bi-info-circle me-1" aria-hidden="true"></i>{{ t('footerHint') }}</span>
          <Button link class="fw-semibold footer-link p-0" :label="t('viewFullSchedule')" @click="emit('view-schedule', {})" />
        </div>
      </div>
    </div>

    <!-- Leave Overview Panel -->
    <div class="col-12 col-xl-4">
      <div class="panel-card h-100">
        <div class="panel-header d-flex align-items-center px-3">
          <h3 class="fw-bold mb-0 panel-heading d-flex align-items-center gap-2">
            <span class="cz-section-icon cz-section-icon-sm" data-tone="holiday" aria-hidden="true">
              <i class="bi bi-calendar2-week"></i>
            </span>
            <span>{{ t('overviewTitle', { month: monthLabel }) }}</span>
          </h3>
        </div>

        <div class="d-grid gap-3 p-3">
          <div
            v-for="item in pagedOverviewLeaves"
            :key="item.id"
            class="leave-card d-flex align-items-center gap-3 rounded-3 p-2 px-3"
          >
            <div class="leave-date d-grid text-center flex-shrink-0">
              <div class="fw-bold lh-1 leave-day-num">{{ item.shortDay }}</div>
              <div class="fw-medium leave-month-label">{{ item.shortMonth }}</div>
            </div>
            <div class="min-w-0">
              <div class="fw-semibold text-truncate person-name">
                {{ interpreterMap[item.staffId]?.name }} · {{ item.leaveType }}
              </div>
              <div class="leave-capacity">
                {{
                  t('capacityLine', {
                    available: item.availableCount,
                    total: totalStaffCount,
                  })
                }}
              </div>
            </div>
          </div>
          <Paginator
            v-if="monthLeaves.length > overviewRows"
            v-model:first="overviewFirst"
            :rows="overviewRows"
            :total-records="monthLeaves.length"
            :page-link-size="3"
            template="CurrentPageReport PrevPageLink PageLinks NextPageLink"
            :current-page-report-template="t('paginatorCompactReport')"
            class="cz-paginator-compact"
          />
          <div v-if="!monthLeaves.length" class="soft-box rounded-3 p-3 empty-overview">
            {{ t('emptyOverview') }}
          </div>

          <div class="soft-box rounded-3 p-3">
            <div class="fw-bold mb-2 sync-heading d-flex align-items-center gap-2">
              <i class="bi bi-arrow-repeat text-primary" aria-hidden="true"></i>
              <span>{{ t('syncTitle') }}</span>
            </div>
            <ul class="list-unstyled d-grid gap-2 mb-3 sync-list">
              <li>{{ t('syncBullet1') }}</li>
              <li>{{ t('syncBullet2') }}</li>
            </ul>
            <Button size="small" class="btn-plain link-button" :label="t('btnCheckSchedule')" @click="emit('view-schedule', { dateKey: today })" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.panel-card { min-width: 0; overflow: hidden; border: 1px solid var(--cz-border, #e2e8f0); border-radius: 0.75rem; background: var(--cz-bg, #fff); }
.panel-header { min-height: 3.5rem; border-bottom: 1px solid var(--cz-border, #e2e8f0); background: var(--cz-bg-subtle, #f8fafc); }
.panel-heading { color: var(--cz-text, #0f172a); font-size: 0.875rem; }
.panel-footer { border-top: 1px solid var(--cz-border, #e2e8f0); background: var(--cz-bg-subtle, #f8fafc); color: var(--cz-text-muted, #64748b); font-size: 0.69rem; }
.footer-link.p-button { color: var(--bs-primary, #4f46e5); font-size: 0.75rem; }
.soft-box { border: 1px solid var(--cz-border, #e2e8f0); background: var(--cz-bg-subtle, #f8fafc); }

.panel-table {
  display: flex;
  flex-direction: column;
  font-size: 0.75rem;
}
.panel-table :deep(.p-datatable-table) { width: 100%; border-collapse: collapse; }
.panel-table :deep(.p-datatable-thead > tr > th) { padding: 0.7rem 0.875rem; border-block: 1px solid var(--cz-border, #e2e8f0); background: var(--cz-bg-muted, #f1f5f9); color: var(--cz-text-muted, #64748b); font-size: 0.75rem; font-weight: 600; white-space: nowrap; }
.panel-table :deep(.p-datatable-tbody > tr > td) { height: 4.25rem; padding: 0.5rem 0.875rem; border-bottom: 1px solid var(--cz-bg-muted, #f1f5f9); white-space: nowrap; vertical-align: middle; }
.panel-table :deep(.p-datatable-tbody > tr > td.cell-wrap) { min-width: 9rem; white-space: normal; }
.panel-table :deep(.p-datatable-thead > tr > th:first-child),
.panel-table :deep(.p-datatable-tbody > tr > td:first-child) { padding-left: 1.25rem; }
.table-action.p-button { padding: 0.35rem 1rem; border-radius: 0.375rem; font-size: 0.69rem; font-weight: 600; }

.person-name { color: var(--cz-text, #0f172a); font-size: 0.8rem; }
.cell-body { color: var(--cz-text-body, #334155); }
.empty-cell { color: var(--cz-text-muted, #64748b); }
.empty-overview { color: var(--cz-text-muted, #64748b); font-size: 0.75rem; }

.leave-card { min-height: 4.25rem; border: 1px solid #fecaca; background: #fef2f2; }
.leave-date { width: 2.875rem; height: 2.875rem; place-content: center; border: 1px solid #fecaca; border-radius: 0.5rem; background: var(--cz-bg, #fff); }
.leave-day-num { color: #dc2626; font-size: 0.94rem; }
:global(.customize-dark .leave-day-num) { color: #f87171; }
.leave-month-label { color: var(--cz-text-muted, #64748b); font-size: 0.63rem; }
.leave-capacity { color: var(--cz-text-body, #475569); font-size: 0.69rem; }
.sync-heading { color: var(--cz-text, #0f172a); font-size: 0.8rem; }
.sync-list { color: var(--cz-text-body, #475569); font-size: 0.69rem; }
.link-button.p-button { min-width: min(13rem, 100%); max-width: 100%; color: var(--bs-primary, #4f46e5); font-size: 0.75rem; font-weight: 600; }
</style>
