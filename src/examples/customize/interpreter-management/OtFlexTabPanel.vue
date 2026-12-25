<script setup>
import { computed, ref, watch } from 'vue'
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import Column from 'primevue/column'
import DataTable from 'primevue/datatable'
import ProgressBar from 'primevue/progressbar'
import Tag from 'primevue/tag'
import { createTranslator, overlayThemeClass } from '../shared/customizeLocale'
import { staffAvatarStyle } from '../shared/scheduleHelpers.js'

const t = createTranslator('OtFlexTabPanel')

// === Props & Events ===
const props = defineProps({
  interpreterMap: { type: Object, required: true },
  activeOtFlex: { type: Array, required: true },
  /** รายการ OT ของสัปดาห์นี้ และชั่วโมงรวม */
  weekOtItems: { type: Array, required: true },
  weekOtHours: { type: Number, required: true },
  teamOtLimit: { type: Number, required: true },
  otTimelineRows: { type: Array, required: true },
})

const emit = defineEmits(['open-shift', 'view-schedule'])

// ไทม์ไลน์ 07:00 – 19:00 (หน่วยเป็นนาทีของวัน เวลานอกช่วงถูกตัดที่ขอบ)
const AXIS_START = 7 * 60
const AXIS_END = 19 * 60
const axisHours = [7, 9, 12, 15, 18]

function leftPct(minutes) {
  const clamped = Math.min(AXIS_END, Math.max(AXIS_START, minutes))
  return ((clamped - AXIS_START) / (AXIS_END - AXIS_START)) * 100
}

function barStyle(start, end) {
  return { left: `${leftPct(start)}%`, width: `${Math.max(0, leftPct(end) - leftPct(start))}%` }
}

const barColors = {
  regular: 'rgb(148 163 184 / 0.85)',
  flex: 'rgb(8 145 178 / 0.85)',
  ot: 'rgb(79 70 229 / 0.85)',
}

const otStaffNames = computed(() => {
  const seen = new Set()
  const names = []
  for (const item of props.weekOtItems) {
    if (seen.has(item.staffId)) continue
    seen.add(item.staffId)
    const fullName = props.interpreterMap[item.staffId]?.name
    if (fullName) names.push(fullName.split(' ')[0])
  }
  return names.join(', ')
})

const quotaSummary = computed(() => {
  const left = Math.max(0, props.teamOtLimit - props.weekOtHours)
  if (!props.weekOtHours || !otStaffNames.value) {
    return t('quotaSummaryEmpty', { left })
  }
  return t('quotaSummaryNamed', { used: props.weekOtHours, names: otStaffNames.value, left })
})

// สัดส่วนโควต้า OT ที่ใช้แล้ว (ไม่มีโควต้า = 0%)
const quotaPct = computed(() => (props.teamOtLimit > 0 ? (props.weekOtHours / props.teamOtLimit) * 100 : 0))

const sortableOtRows = computed(() =>
  props.activeOtFlex.map(item => ({
    ...item,
    staffName: props.interpreterMap[item.staffId]?.name || '',
    sortDate: item.dateKey,
  })),
)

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
  () => sortableOtRows.value.length,
  (len) => {
    if (first.value >= len) {
      first.value = Math.max(0, Math.floor(Math.max(len - 1, 0) / rows.value) * rows.value)
    }
  },
)
</script>

<template>
  <div class="row g-3 align-items-stretch">
    <!-- OT & Flex Main Card -->
    <div class="col-12 col-xl-8">
      <div class="panel-card h-100 d-flex flex-column">
        <slot name="tabs" />

        <h3 class="fw-bold mb-0 px-3 py-3 panel-heading d-flex align-items-center gap-2">
          <span class="cz-section-icon cz-section-icon-sm" data-tone="ot" aria-hidden="true">
            <i class="bi bi-clock-history"></i>
          </span>
          <span>{{ t('heading', { count: activeOtFlex.length }) }}</span>
        </h3>

        <DataTable
          v-model:first="first"
          v-model:rows="rows"
          :value="sortableOtRows"
          data-key="id"
          size="small"
          scrollable
          removable-sort
          :paginator="sortableOtRows.length > 0"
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

          <Column field="badgeLabel" :header="t('colType')" sortable>
            <template #body="{ data: item }">
              <Tag :value="item.badgeLabel" class="status-pill status-pill-xs px-3" :data-tone="item.kind" data-dot="false" />
            </template>
          </Column>

          <Column field="sortDate" :header="t('colDate')" sortable>
            <template #body="{ data: item }">
              <span class="fw-medium cell-body">{{ item.dateLabel }}</span>
            </template>
          </Column>

          <Column field="timeLabel" :header="t('timeSlot')" sortable>
            <template #body="{ data: item }">
              <span class="fw-semibold cell-strong">{{ item.timeLabel }}</span>
            </template>
          </Column>

          <Column field="note" :header="t('colDetails')" sortable :pt="{ bodyCell: { class: 'cell-wrap cell-body' } }">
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

    <!-- OT Timeline Panel -->
    <div class="col-12 col-xl-4">
      <div class="panel-card h-100">
        <div class="panel-header d-flex align-items-center px-3">
          <h3 class="fw-bold mb-0 panel-heading d-flex align-items-center gap-2">
            <span class="cz-section-icon cz-section-icon-sm" data-tone="primary" aria-hidden="true">
              <i class="bi bi-bar-chart-steps"></i>
            </span>
            <span>{{ t('panelTitle') }}</span>
          </h3>
        </div>

        <div class="d-grid gap-4 p-3">
          <div class="soft-box rounded-3 p-3">
            <div class="d-flex align-items-center justify-content-between gap-2 mb-3" style="font-size: 0.75rem">
              <span class="fw-semibold cell-strong d-inline-flex align-items-center gap-2">
                <i class="bi bi-speedometer2 text-primary" aria-hidden="true"></i>
                <span>{{ t('quotaTitle') }}</span>
              </span>
              <span class="fw-bold accent-text">
                {{
                  t('quotaValue', {
                    used: weekOtHours,
                    limit: teamOtLimit,
                    pct: Math.round(quotaPct),
                  })
                }}
              </span>
            </div>
            <ProgressBar
              :value="Math.min(100, quotaPct)"
              :show-value="false"
              style="height: 0.5rem"
              :aria-label="t('quotaAria')"
            />
            <div class="mt-3 muted-caption">{{ quotaSummary }}</div>
          </div>

          <div>
            <div class="fw-bold mb-3 section-heading d-flex align-items-center gap-2">
              <i class="bi bi-calendar-range text-primary" aria-hidden="true"></i>
              <span>{{ t('timelineTitle') }}</span>
            </div>
            <div class="timeline-grid">
              <span></span>
              <div class="position-relative fw-medium timeline-axis" aria-hidden="true">
                <span
                  v-for="hour in axisHours"
                  :key="hour"
                  class="position-absolute top-0"
                  :style="{ left: `${leftPct(hour * 60)}%`, transform: 'translateX(-50%)' }"
                >{{ String(hour).padStart(2, '0') }}:00</span>
              </div>

              <template v-for="row in otTimelineRows" :key="row.id">
                <span class="fw-semibold text-truncate timeline-label">{{ row.label }}</span>
                <div>
                  <div class="position-relative rounded-1 overflow-hidden timeline-track">
                    <span
                      class="position-absolute top-0 bottom-0 rounded-1"
                      :style="{ ...barStyle(row.start, row.end), background: barColors[row.tone] }"
                    ></span>
                    <span
                      v-if="row.otEnd"
                      class="position-absolute top-0 bottom-0 rounded-1 ot-bar-segment"
                      :style="barStyle(row.end, row.otEnd)"
                    ></span>
                  </div>
                  <div class="mt-1 timeline-sub">{{ row.timeLabel.replace(/\s*–\s*/, '–') }}</div>
                </div>
              </template>
            </div>
          </div>

          <div class="soft-box rounded-3 p-3">
            <div class="fw-bold mb-2 policy-heading d-flex align-items-center gap-2">
              <i class="bi bi-shield-check text-primary" aria-hidden="true"></i>
              <span>{{ t('policyTitle') }}</span>
            </div>
            <ul class="list-unstyled d-grid gap-2 mb-0 policy-list">
              <li>{{ t('policy1') }}</li>
              <li>{{ t('policy2') }}</li>
              <li>{{ t('policy3') }}</li>
              <li>{{ t('policy4') }}</li>
            </ul>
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
.panel-table :deep(.p-datatable-tbody > tr > td.cell-wrap) { min-width: 14.5rem; white-space: normal; }
.panel-table :deep(.p-datatable-thead > tr > th:first-child),
.panel-table :deep(.p-datatable-tbody > tr > td:first-child) { padding-left: 1.25rem; }
.table-action.p-button { padding: 0.35rem 1rem; border-radius: 0.375rem; font-size: 0.69rem; font-weight: 600; }

.person-name { color: var(--cz-text, #0f172a); font-size: 0.8rem; }
.cell-strong { color: var(--cz-text, #0f172a); }
.cell-body { color: var(--cz-text-body, #334155); }
.empty-cell { color: var(--cz-text-muted, #64748b); }
.accent-text { color: var(--bs-primary, #4f46e5); }
.muted-caption { color: var(--cz-text-muted, #64748b); font-size: 0.69rem; }
.section-heading { color: var(--cz-text, #0f172a); font-size: 0.8rem; }

/* ไทม์ไลน์: ชื่อด้านซ้าย 7.5rem + แถบเวลา */
.timeline-grid { display: grid; grid-template-columns: 7.5rem minmax(0, 1fr); gap: 0.85rem 0; align-items: start; }
.timeline-axis { height: 0.9rem; color: var(--cz-text-subtle, #94a3b8); font-size: 0.63rem; }
.timeline-label { color: var(--cz-text-body, #334155); font-size: 0.69rem; }
.timeline-track { height: 1rem; background: var(--cz-bg-muted, #f1f5f9); }
.ot-bar-segment { background: var(--bs-primary, #4338ca); }
.timeline-sub { color: var(--cz-text-muted, #64748b); font-size: 0.63rem; }

.policy-heading { color: var(--cz-text, #0f172a); font-size: 0.75rem; }
.policy-list { color: var(--cz-text-body, #475569); font-size: 0.69rem; }
</style>
