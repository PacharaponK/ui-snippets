<script setup>
import { computed, ref, useId, watch } from 'vue'
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import Column from 'primevue/column'
import DataTable from 'primevue/datatable'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import Tag from 'primevue/tag'
import { createTranslator, overlayThemeClass } from '../shared/customizeLocale'
import { formatTime, parseDateKey, shortThaiDate } from '../shared/dateUtils'
import { getLocalizedLeaveLabel, getStatusLabel, staffAvatarStyle } from '../shared/scheduleHelpers.js'
import { getShiftFilterOptions, getStatusFilterOptions, resolveText } from './managementHelpers.js'

const t = createTranslator('DirectoryTabPanel')

// === Props & Events ===
const props = defineProps({
  interpreters: { type: Array, required: true },
  totalCount: { type: Number, required: true },
  searchQuery: { type: String, required: true },
  shiftFilter: { type: String, required: true },
  statusFilter: { type: String, required: true },
  selectedInterpreter: { type: Object, default: null },
  selectedQueues: { type: Array, required: true },
  /** วันที่ของ "วันนี้" ('YYYY-MM-DD') */
  today: { type: String, required: true },
})

const emit = defineEmits([
  'update:searchQuery',
  'update:shiftFilter',
  'update:statusFilter',
  'select',
  'open-shift',
  'open-edit',
  'open-delete',
  'view-schedule',
])

const uid = useId()

const shiftOptions = computed(() => getShiftFilterOptions())
const statusOptions = computed(() => getStatusFilterOptions())

const sortableInterpreters = computed(() =>
  props.interpreters.map(person => ({
    ...person,
    shiftSortKey: `${person.shiftLabel || ''} ${person.shiftType || ''}`,
    statusSortRank: person.status === 'leave' ? 0 : 1,
    hoursSort: Number(person.hoursToday || 0),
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
  [() => props.searchQuery, () => props.shiftFilter, () => props.statusFilter],
  () => { first.value = 0 },
)

watch(
  () => sortableInterpreters.value.length,
  (len) => {
    if (first.value >= len) {
      first.value = Math.max(0, Math.floor(Math.max(len - 1, 0) / rows.value) * rows.value)
    }
  },
)

function rowClass(person) {
  return {
    'is-selected': props.selectedInterpreter?.id === person.id,
    'is-leave': person.status === 'leave',
  }
}

function onRowClick(event) {
  if (event?.data?.id != null) emit('select', event.data.id)
}

function otRangeCompact(otInfo) {
  const start = formatTime(otInfo?.start ?? 1020)
  const end = formatTime(otInfo?.end ?? 1080)
  return `${start}–${end}`
}

function otRangeSpaced(otInfo) {
  const start = formatTime(otInfo?.start ?? 1020)
  const end = formatTime(otInfo?.end ?? 1080)
  return `${start} – ${end}`
}

// ป้ายกะพิเศษท้ายเวลาทำงาน (OT / Flex / ลา) — กะปกติแสดงเป็นข้อความสีจาง
function shiftTagFor(person) {
  if (person.shiftType === 'ot' && person.otInfo) {
    return { label: `OT ${otRangeCompact(person.otInfo)}`, tone: 'ot' }
  }
  if (person.shiftType === 'flex') return { label: t('flexShift'), tone: 'flex' }
  if (person.shiftType === 'leave') {
    return { label: getLocalizedLeaveLabel(person.leaveLabel || 'ลางาน'), tone: 'leave' }
  }
  return null
}

function hoursLabel(hours) {
  const value = Number(hours || 0)
  return value ? value.toFixed(1) : '0'
}

// แถบภาระงาน: เทียบกับ 8 ชม./วัน
function workloadPct(person) {
  return Math.min(100, (Number(person.hoursToday || 0) / 8) * 100)
}

// จุดสีของคิวงานในแผงด้านขวา
const QUEUE_DOTS = { ot: '#4f46e5', pending: '#d97706', completed: '#64748b', confirmed: '#059669' }

const todayLabel = computed(() => shortThaiDate(parseDateKey(props.today)))
</script>

<template>
  <div class="row g-3 align-items-stretch">
    <!-- Master Directory Card -->
    <div class="col-12 col-xl-8">
      <div class="directory-table-card panel-card h-100 d-flex flex-column">
        <slot name="tabs" />

        <!-- แถบค้นหาและตัวกรอง -->
        <div class="filter-bar d-flex flex-wrap align-items-center justify-content-between gap-2 px-3 py-2">
          <div class="d-flex flex-wrap align-items-center gap-2 min-w-0 flex-grow-1">
            <IconField class="directory-search-field">
              <InputIcon class="bi bi-search" />
              <InputText
                :id="`${uid}-dir-search`"
                :model-value="searchQuery"
                type="search"
                size="small"
                fluid
                :placeholder="t('searchPlaceholder')"
                :aria-label="t('searchAria')"
                @update:model-value="emit('update:searchQuery', $event)"
              />
            </IconField>

            <Select
              :model-value="shiftFilter"
              :options="shiftOptions"
              option-label="label"
              option-value="value"
              size="small"
              class="filter-chip"
              :overlay-class="overlayThemeClass()"
              :aria-label="t('shiftFilterAria')"
              @update:model-value="emit('update:shiftFilter', $event)"
            />

            <Select
              :model-value="statusFilter"
              :options="statusOptions"
              option-label="label"
              option-value="value"
              size="small"
              class="filter-chip"
              :overlay-class="overlayThemeClass()"
              :aria-label="t('statusFilterAria')"
              @update:model-value="emit('update:statusFilter', $event)"
            />
          </div>

          <span class="fw-medium count-label">{{ t('showingCount', { shown: interpreters.length, total: totalCount }) }}</span>
        </div>

        <DataTable
          v-model:first="first"
          v-model:rows="rows"
          :value="sortableInterpreters"
          data-key="id"
          size="small"
          scrollable
          removable-sort
          :paginator="sortableInterpreters.length > 0"
          :rows-per-page-options="[5, 10, 20]"
          :page-link-size="5"
          paginator-template="CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
          :current-page-report-template="t('paginatorReport')"
          :pt="paginatorPt"
          :row-class="rowClass"
          class="directory-table flex-fill"
          @row-click="onRowClick"
        >
          <Column field="name" :header="t('interpreterColumn')" sortable>
            <template #body="{ data: person }">
              <div class="d-flex align-items-center gap-3">
                <Avatar :label="person.initials" shape="circle" class="staff-avatar" :style="staffAvatarStyle(person, '2.125rem', '0.69rem')" />
                <span class="person-name">{{ person.name }}</span>
              </div>
            </template>
          </Column>

          <Column field="shiftSortKey" :header="t('colShift')" sortable>
            <template #body="{ data: person }">
              <div class="d-flex align-items-center flex-wrap gap-3">
                <span class="fw-medium shift-time-text">{{ person.shiftLabel }}</span>
                <Tag
                  v-if="shiftTagFor(person)"
                  :value="shiftTagFor(person).label"
                  class="status-pill status-pill-xs px-3"
                  :data-tone="shiftTagFor(person).tone"
                  data-dot="false"
                />
                <span v-else class="regular-shift-note">{{ t('regularShiftDot') }}</span>
              </div>
            </template>
          </Column>

          <Column field="statusSortRank" :header="t('colStatus')" sortable>
            <template #body="{ data: person }">
              <Tag
                :value="getStatusLabel(person.status === 'leave' ? 'leave' : 'available')"
                class="status-pill px-3 py-1"
                :data-tone="person.status === 'leave' ? 'leave' : 'available'"
                data-variant="soft"
              />
            </template>
          </Column>

          <Column field="hoursSort" :header="t('colWorkload')" sortable>
            <template #body="{ data: person }">
              <div class="fw-medium" :class="person.status === 'leave' ? 'workload-muted' : 'workload-active'">
                {{ t('workloadCell', { queues: person.count, hours: hoursLabel(person.hoursToday) }) }}
              </div>
              <div class="workload-track mt-1" aria-hidden="true">
                <span :style="{ width: `${workloadPct(person)}%` }"></span>
              </div>
            </template>
          </Column>

          <Column :pt="{ headerCell: { style: 'width: 2.5rem' }, bodyCell: { class: 'text-end' } }">
            <template #header>
              <span class="visually-hidden">{{ t('colDetails') }}</span>
            </template>
            <template #body>
              <span class="row-chevron" aria-hidden="true">›</span>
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

    <!-- Inspector Card -->
    <div class="col-12 col-xl-4">
      <div v-if="selectedInterpreter" class="inspector-card panel-card h-100">
        <div class="panel-header d-flex align-items-center justify-content-between px-3">
          <h3 class="fw-bold mb-0 panel-heading d-flex align-items-center gap-2">
            <span class="cz-section-icon cz-section-icon-sm" data-tone="primary" aria-hidden="true">
              <i class="bi bi-person-vcard"></i>
            </span>
            <span>{{ t('inspectorTitle') }}</span>
          </h3>
          <Tag v-if="selectedInterpreter.code" :value="selectedInterpreter.code" class="status-pill" data-tone="primary" data-dot="false" />
        </div>

        <div class="d-grid gap-3 p-3">
          <div class="d-flex align-items-center justify-content-between gap-3">
            <div class="d-flex align-items-center gap-3 min-w-0">
              <Avatar
                :label="selectedInterpreter.initials"
                shape="circle"
                class="staff-avatar"
                :style="staffAvatarStyle(selectedInterpreter, '3rem', '0.94rem')"
              />
              <div class="fw-bold text-truncate inspector-name">{{ selectedInterpreter.name }}</div>
            </div>
            <Tag
              :value="getStatusLabel(selectedInterpreter.status === 'leave' ? 'leave' : 'available')"
              class="status-pill px-3 py-1 flex-shrink-0"
              :data-tone="selectedInterpreter.status === 'leave' ? 'leave' : 'available'"
              data-variant="soft"
            />
          </div>

          <div class="row g-2">
            <div class="col-4">
              <div class="stat-box rounded-2 px-3 py-2">
                <div class="stat-label">{{ t('statQueuesLabel') }}</div>
                <div class="stat-value">{{ t('statQueuesValue', { count: selectedInterpreter.count }) }}</div>
              </div>
            </div>
            <div class="col-4">
              <div class="stat-box rounded-2 px-3 py-2">
                <div class="stat-label">{{ t('statHoursLabel') }}</div>
                <div class="stat-value">{{ t('hoursValue', { hours: hoursLabel(selectedInterpreter.hoursToday) }) }}</div>
              </div>
            </div>
            <div class="col-4">
              <div class="stat-box rounded-2 px-3 py-2">
                <div class="stat-label">{{ t('statOtLabel') }}</div>
                <div class="stat-value stat-value-accent">
                  {{ selectedInterpreter.otInfo ? t('statOtPositive', { hours: selectedInterpreter.otInfo.hours }) : t('statOtZero') }}
                </div>
              </div>
            </div>
          </div>

          <div>
            <div class="section-title d-flex align-items-center gap-2 mb-1">
              <i class="bi bi-clock text-primary" aria-hidden="true"></i>
              <span>{{ t('shiftSectionTitle') }}</span>
            </div>
            <div class="mb-2 shift-detail-line">
              {{
                t('standardShiftLine', {
                  shift: selectedInterpreter.shiftLabel,
                  type: selectedInterpreter.shiftType === 'flex' ? t('flexShift') : t('regularShift'),
                })
              }}
            </div>
            <div v-if="selectedInterpreter.otInfo" class="tone-ot border rounded-2 px-3 py-2">
              <div class="fw-semibold" style="color: var(--ot-title); font-size: 0.75rem">
                {{
                  t('otTodayBanner', {
                    range: otRangeSpaced(selectedInterpreter.otInfo),
                    hours: selectedInterpreter.otInfo.hours,
                  })
                }}
              </div>
              <div v-if="selectedInterpreter.otInfo.note" class="text-ot mt-1" style="font-size: 0.69rem">{{ resolveText(selectedInterpreter.otInfo.note) }}</div>
            </div>
          </div>

          <div v-if="selectedInterpreter.annualLeave && selectedInterpreter.personalLeave" class="border-top pt-3">
            <div class="section-title d-flex align-items-center gap-2 mb-2">
              <i class="bi bi-calendar2-check text-primary" aria-hidden="true"></i>
              <span>{{ t('leaveQuotaTitle') }}</span>
            </div>
            <div class="row g-2">
              <div class="col-6">
                <div class="stat-box rounded-2 px-3 py-2 d-flex align-items-center justify-content-between gap-2">
                  <span class="stat-label">{{ t('annualLeaveLabel') }}</span>
                  <span class="fw-semibold quota-value">
                    {{ t('daysRemaining', selectedInterpreter.annualLeave) }}
                  </span>
                </div>
              </div>
              <div class="col-6">
                <div class="stat-box rounded-2 px-3 py-2 d-flex align-items-center justify-content-between gap-2">
                  <span class="stat-label">{{ t('personalLeaveLabel') }}</span>
                  <span class="fw-semibold quota-value">
                    {{ t('daysRemaining', selectedInterpreter.personalLeave) }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div class="border-top pt-3">
            <div class="section-title d-flex align-items-center gap-2 mb-2">
              <i class="bi bi-list-task text-primary" aria-hidden="true"></i>
              <span>{{ t('todayQueuesTitle', { date: todayLabel }) }}</span>
            </div>
            <div v-if="selectedQueues.length" class="d-grid gap-2">
              <div
                v-for="(queue, idx) in selectedQueues"
                :key="idx"
                class="queue-row d-flex align-items-center gap-3 rounded-2 px-2"
              >
                <span class="rounded-circle flex-shrink-0" :style="{ width: '0.375rem', height: '0.375rem', background: QUEUE_DOTS[queue.tone] }"></span>
                <span class="fw-semibold flex-shrink-0 queue-time">{{ queue.time }}</span>
                <span class="fw-medium text-truncate queue-title">{{ queue.title }}</span>
              </div>
            </div>
            <div v-else class="queue-row rounded-2 px-2 d-flex align-items-center empty-cell">{{ t('noQueuesToday') }}</div>
          </div>

          <div class="d-grid gap-2 border-top pt-3">
            <Button class="inspector-action" style="min-height: 2.5rem" :label="t('btnManageShift')" @click="emit('open-shift', selectedInterpreter.id)">
              <template #icon><i class="bi bi-sliders me-1" aria-hidden="true"></i></template>
            </Button>
            <Button size="small" class="btn-plain inspector-action" style="min-height: 2.375rem" :label="t('editInterpreter')" @click="emit('open-edit', selectedInterpreter)">
              <template #icon><i class="bi bi-pencil me-1" aria-hidden="true"></i></template>
            </Button>
            <Button size="small" class="btn-outline-danger-soft inspector-action is-minor" style="min-height: 2.25rem" :label="t('btnDelete')" @click="emit('open-delete', selectedInterpreter)">
              <template #icon><i class="bi bi-trash3 me-1" aria-hidden="true"></i></template>
            </Button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* การ์ดหลัก: ขอบ #e2e8f0 มุม 12px */
.panel-card {
  position: relative;
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--cz-border, #e2e8f0);
  border-radius: 0.75rem;
  background: var(--cz-bg, #fff);
}

.directory-search-field {
  flex: 1 1 11rem;
  max-width: 16.5rem;
  min-width: 0;
}

.panel-header { min-height: 3.5rem; border-bottom: 1px solid var(--cz-border, #e2e8f0); background: var(--cz-bg-subtle, #f8fafc); }
.panel-heading { color: var(--cz-text, #0f172a); font-size: 0.875rem; }
.panel-footer { border-top: 1px solid var(--cz-border, #e2e8f0); background: var(--cz-bg-subtle, #f8fafc); color: var(--cz-text-muted, #64748b); font-size: 0.69rem; }
.footer-link.p-button { color: var(--bs-primary, #4f46e5); font-size: 0.75rem; }
.filter-bar { background: var(--cz-bg-subtle, #f8fafc); }
.filter-bar :deep(.p-inputtext),
.filter-chip :deep(.p-select-label) { padding-block: 0.4rem; font-size: 0.69rem; }
.filter-chip { min-width: 8.25rem; }
.count-label { color: var(--cz-text-muted, #64748b); font-size: 0.69rem; }

/* ตารางรายชื่อล่าม (PrimeVue DataTable) */
.directory-table {
  display: flex;
  flex-direction: column;
  font-size: 0.75rem;
}
.directory-table :deep(.p-datatable-table) { width: 100%; border-collapse: collapse; }
.directory-table :deep(.p-datatable-thead > tr > th) {
  padding: 0.7rem 1.25rem;
  border-block: 1px solid var(--cz-border, #e2e8f0);
  background: var(--cz-bg-muted, #f1f5f9);
  color: var(--cz-text-muted, #64748b);
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
}
.directory-table :deep(.p-datatable-tbody > tr > td) {
  height: 3.75rem;
  padding: 0.5rem 1.25rem;
  border-bottom: 1px solid var(--cz-bg-muted, #f1f5f9);
  vertical-align: middle;
}
.directory-table :deep(.p-datatable-tbody > tr) { cursor: pointer; }
.directory-table :deep(.p-datatable-tbody > tr:hover) { background: var(--cz-bg-hover, #f8fafc); }
.directory-table :deep(.p-datatable-tbody > tr.is-leave) { background: var(--cz-bg-subtle, #f8fafc); }
.directory-table :deep(.p-datatable-tbody > tr.is-selected) { box-shadow: inset 3px 0 0 var(--bs-primary, #4f46e5); background: #f5f7ff; }
.directory-table :deep(.p-datatable-tbody > tr:focus-visible) { outline: 2px solid var(--bs-primary, #4f46e5); outline-offset: -2px; }
.person-name { color: var(--cz-text, #0f172a); font-size: 0.8rem; font-weight: 600; }
.directory-table :deep(tr.is-selected) .person-name { color: #312e81; font-weight: 700; }
:global(.customize-dark .directory-table tbody tr.is-selected .person-name) { color: #e0e7ff !important; }
.shift-time-text { color: var(--cz-text, #0f172a); }
.regular-shift-note { color: var(--cz-text-subtle, #94a3b8); font-size: 0.69rem; }
.workload-active { color: var(--cz-text-body, #334155); }
.workload-muted { color: var(--cz-text-subtle, #94a3b8); }
.empty-cell { color: var(--cz-text-muted, #64748b); }
.row-chevron { color: var(--cz-text-subtle, #94a3b8); font-size: 1rem; font-weight: 600; }

.workload-track { width: 5.25rem; height: 0.31rem; overflow: hidden; border-radius: 999px; background: var(--cz-border, #e2e8f0); }
.workload-track span { display: block; height: 100%; border-radius: inherit; background: #6366f1; }

/* แผงรายละเอียดด้านขวา */
.inspector-name { color: var(--cz-text, #0f172a); font-size: 1rem; }
.stat-box { border: 1px solid var(--cz-border, #e2e8f0); background: var(--cz-bg-subtle, #f8fafc); }
.stat-label { color: var(--cz-text-muted, #64748b); font-size: 0.69rem; }
.stat-value { margin-top: 0.2rem; color: var(--cz-text, #0f172a); font-size: 0.94rem; font-weight: 700; }
.stat-value-accent { color: var(--bs-primary, #4f46e5); }
.quota-value { color: var(--cz-text, #0f172a); font-size: 0.72rem; }
.section-title { color: var(--cz-text, #0f172a); font-size: 0.75rem; font-weight: 700; }
.shift-detail-line { color: var(--cz-text-body, #475569); font-size: 0.75rem; }
.inspector-action.p-button { border-radius: 0.5rem; font-size: 0.8rem; font-weight: 600; }
.inspector-action.is-minor.p-button { font-size: 0.75rem; }
.queue-row { min-height: 1.625rem; background: var(--cz-bg-subtle, #f8fafc); font-size: 0.69rem; }
.queue-time { color: var(--cz-text-muted, #64748b); min-width: 5.5rem; }
.queue-title { color: var(--cz-text-body, #334155); }
</style>
