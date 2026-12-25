<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import Badge from 'primevue/badge'
import Button from 'primevue/button'
import Skeleton from 'primevue/skeleton'
import AppointmentCalendar from '../appointment-calendar/AppointmentCalendar.vue'
import { normalizeEntry, normalizeLunch } from '../appointment-calendar/scheduleLayout'
import MiniCalendar from '../mini-calendar/MiniCalendar.vue'
import ScheduleFilterPanel from '../schedule-filter-panel/ScheduleFilterPanel.vue'
import ScheduleKpiCards from '../schedule-kpi-cards/ScheduleKpiCards.vue'
import { createTranslator } from '../shared/customizeLocale'
import { getThaiNow } from '../shared/dateUtils'
import { statusItems, withStaffDefaults } from '../shared/scheduleHelpers.js'
import { buildSchedulePeriod, countEntries, monthGridRange } from './scheduleStats'

const t = createTranslator('InterpreterSchedule')

// === Props ===
const props = defineProps({
  /** รายการจองทั้งหมดในช่วงที่โหลด ({ id, code, dateKey, start, end, staffId, name, service, status, … }[]) */
  entries: { type: Array, default: () => [] },
  /** รายชื่อล่าม ส่งแค่ { id, name } ก็ได้ ({ id, name, shiftStart, shiftEnd, status, otInfo, dayShifts, … }[]) */
  staffList: { type: Array, default: () => [] },
  /** วันหยุดพิเศษ ({ dateKey, name }[]) */
  holidays: { type: Array, default: () => [] },
  /** ช่วงพักเที่ยง ({ start: '12:00', end: '13:00' }) ส่ง null = ไม่มีพักเที่ยง */
  lunchBreak: { type: Object, default: () => ({ start: '12:00', end: '13:00' }) },
  /** ตัวเลือกหัวข้อการประชุม ({ id, service }[]) */
  topics: { type: Array, default: () => [] },
  /** ตัวเลือกแผนก (ข้อความ หรือ { id, name }) */
  departments: { type: Array, default: () => [] },
  /** ผู้ใช้ที่ล็อกอิน ({ id, name, phone, department }) */
  currentUser: { type: Object, default: null },
  /** ชั่วโมงรวมของเดือนก่อน ใช้เทียบใน KPI รายเดือน (ไม่ส่ง = ไม่แสดง) */
  previousMonthHours: { type: Number, default: 0 },
  /** บทบาทเริ่มต้น ('manager' | 'customer') */
  initialRole: { type: String, default: 'manager' },
  /** มุมมองปฏิทินเริ่มต้น ('day' | 'week' | 'month' | 'overview') */
  initialView: { type: String, default: 'day' },
  /** วันที่ที่เปิดเมื่อเริ่มต้น (Date) ว่าง = วันนี้ตามเวลาไทย */
  initialDate: { type: Date, default: null },
  /** แสดงแถบ KPI Cards ด้านบน (ซ่อนได้ในโหมดลูกค้าหากต้องการ) */
  showKpi: { type: Boolean, default: true },
  /** แสดงตัวสลับบทบาท ผู้จัดการ/ลูกค้า บนแถบเครื่องมือปฏิทิน (ปิดในเว็บจริงที่อิงบทบาทจากผู้ใช้ที่ล็อกอิน) */
  showRoleSwitch: { type: Boolean, default: true },
  /** เปิดแถบปฏิทินและตัวกรองด้านซ้ายตั้งแต่เริ่มต้น */
  initialSidebarOpen: { type: Boolean, default: true },
  /** ให้ปรับสมดุลอัตโนมัติจากคิวที่ผ่านเวลาไปแล้วได้ (เปิดเฉพาะตัวอย่าง) */
  balancePastEntries: { type: Boolean, default: false },
  /** ฟังก์ชันบันทึกแบบ async ({ createEntry, updateEntry, approveEntry, rejectEntry, deleteEntry, saveMoves }) */
  actions: { type: Object, default: null },
  /** แสดงโครงร่าง Skeleton ระหว่างรอโหลดข้อมูลตารางนัดหมายจาก API */
  loading: { type: Boolean, default: false },
})

const emit = defineEmits([
  'range-change',
  'entry-created',
  'entry-updated',
  'entry-approved',
  'entry-rejected',
  'entry-deleted',
  'moves-saved',
  'action-error',
])

// ส่งต่อ event จากปฏิทินไปหน้าแม่
const calendarEvents = Object.fromEntries(
  ['entry-created', 'entry-updated', 'entry-approved', 'entry-rejected', 'entry-deleted', 'moves-saved', 'action-error']
    .map(name => [name, payload => emit(name, payload)]),
)

const now = ref(getThaiNow().date)
let clock
onMounted(() => {
  clock = setInterval(() => { now.value = getThaiNow().date }, 60_000)
})
onUnmounted(() => clearInterval(clock))

const startDate = props.initialDate ?? now.value
const selectedDate = ref(new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate()))
const roleMode = ref(props.initialRole)
const viewMode = ref(props.initialView)
const activeFilters = ref(null)
const sidebarOpen = ref(props.initialSidebarOpen)
const isBalancePreview = ref(false)

watch(() => props.initialRole, next => {
  if (next && next !== roleMode.value) roleMode.value = next
})

watch(() => props.initialSidebarOpen, next => {
  sidebarOpen.value = next
})

// === ช่วงวันที่ที่ต้องโหลด: แจ้งตอนเปิดหน้าและทุกครั้งที่เปลี่ยนเดือน ===
const loadRange = computed(() => monthGridRange(selectedDate.value))
watch(() => loadRange.value.startDateKey, () => emit('range-change', { ...loadRange.value }), { immediate: true })

// === ข้อมูลล่าสุด (รวมรายการที่เพิ่งบันทึก) ใช้คำนวณ KPI และจำนวนในตัวกรอง ===
const liveEntries = ref(props.entries)
watch(() => props.entries, next => { liveEntries.value = next })

const people = computed(() => props.staffList.map(withStaffDefaults))
const normalizedEntries = computed(() => {
  const staffMap = Object.fromEntries(people.value.map(person => [person.id, person]))
  return liveEntries.value.map(entry => normalizeEntry(entry, { staffMap, currentUser: props.currentUser }))
})

// ช่วงเวลา KPI ตามมุมมองปฏิทิน (overview แสดงสรุปรายเดือน)
const kpiPeriod = computed(() => (viewMode.value === 'overview' ? 'month' : viewMode.value))
const showKpiRow = computed(() => props.showKpi && roleMode.value === 'manager')

const kpiPeriods = computed(() => (showKpiRow.value
  ? [buildSchedulePeriod(kpiPeriod.value, {
      entries: normalizedEntries.value,
      staffList: people.value,
      holidayKeys: new Set(props.holidays.map(item => item?.dateKey ?? item)),
      date: selectedDate.value,
      now: now.value,
      lunch: normalizeLunch(props.lunchBreak),
      previousMonthHours: props.previousMonthHours,
    })]
  : []))

const entryCounts = computed(() => countEntries(normalizedEntries.value, {
  period: kpiPeriod.value,
  date: selectedDate.value,
  now: now.value,
}))
const filterStatuses = computed(() => statusItems.map(item => ({ ...item, count: entryCounts.value.byStatus[item.key] ?? 0 })))
const filterStaff = computed(() => people.value.map(person => ({ ...person, count: entryCounts.value.byStaff[person.id] ?? 0 })))

// นับจำนวนตัวกรองที่กำลังใช้งานอยู่ เพื่อแสดงป้ายแจ้งเตือนเมื่อพับแถบซ้าย
const activeFilterCount = computed(() => {
  if (!activeFilters.value) return 0
  let count = 0
  if (activeFilters.value.searchQuery?.trim()) count += 1
  if (activeFilters.value.selectedStatuses.length < statusItems.length) count += 1
  if (activeFilters.value.selectedStaffIds.length < people.value.length) count += 1
  return count
})

function handleFilterChange(payload) {
  activeFilters.value = {
    searchQuery: payload.searchQuery,
    selectedStatuses: payload.selectedStatuses,
    selectedStaffIds: payload.selectedStaffIds,
  }
}

function toggleSidebar() {
  sidebarOpen.value = !sidebarOpen.value
}
</script>

<template>
  <section class="interpreter-schedule-page d-grid gap-3 w-100" :aria-label="t('pageAria')" :aria-busy="loading">
    <template v-if="loading">
      <div v-if="showKpiRow" class="schedule-skeleton-kpis">
        <div v-for="n in 4" :key="n" class="skeleton-card rounded-3 border bg-white p-3 d-flex flex-column gap-2">
          <div class="d-flex align-items-center justify-content-between gap-2">
            <Skeleton width="6.5rem" height="0.85rem" border-radius="0.35rem" />
            <Skeleton width="2rem" height="2rem" border-radius="0.5rem" />
          </div>
          <Skeleton width="5.5rem" height="1.65rem" border-radius="0.4rem" />
          <Skeleton width="78%" height="0.72rem" border-radius="0.3rem" />
        </div>
      </div>

      <div class="schedule-page-body" :class="{ 'is-sidebar-collapsed': !sidebarOpen }">
        <div v-show="!sidebarOpen" class="schedule-sidebar-rail">
          <Skeleton width="1.75rem" height="5rem" border-radius="0.5rem" />
        </div>

        <aside v-show="sidebarOpen" class="schedule-page-sidebar">
          <div class="skeleton-card rounded-3 border bg-white p-3 d-flex flex-column gap-3">
            <div class="d-flex align-items-center justify-content-between">
              <Skeleton width="6.5rem" height="0.95rem" border-radius="0.35rem" />
              <div class="d-flex gap-1">
                <Skeleton width="1.5rem" height="1.5rem" border-radius="0.35rem" />
                <Skeleton width="1.5rem" height="1.5rem" border-radius="0.35rem" />
              </div>
            </div>
            <div class="schedule-mini-skeleton-grid">
              <Skeleton v-for="d in 28" :key="d" width="100%" height="1.5rem" border-radius="0.35rem" />
            </div>
          </div>

          <div class="skeleton-card rounded-3 border bg-white p-3 d-flex flex-column gap-3">
            <Skeleton width="100%" height="2.1rem" border-radius="0.45rem" />
            <div class="d-flex flex-wrap gap-2">
              <Skeleton v-for="s in 4" :key="s" width="4.4rem" height="1.5rem" border-radius="999px" />
            </div>
            <div class="d-flex flex-column gap-2">
              <div v-for="p in 5" :key="p" class="d-flex align-items-center gap-2">
                <Skeleton shape="circle" size="1.75rem" class="flex-shrink-0" />
                <Skeleton width="68%" height="0.82rem" border-radius="0.35rem" />
              </div>
            </div>
          </div>
        </aside>

        <div class="schedule-page-main">
          <div class="skeleton-card rounded-3 border bg-white overflow-hidden w-100">
            <div class="p-3 border-bottom d-flex align-items-center justify-content-between flex-wrap gap-2">
              <div class="d-flex align-items-center gap-2">
                <Skeleton width="7rem" height="2rem" border-radius="0.45rem" />
                <Skeleton width="9.5rem" height="1.15rem" border-radius="0.35rem" />
              </div>
              <div class="d-flex align-items-center gap-2">
                <Skeleton width="6.5rem" height="2rem" border-radius="0.45rem" />
                <Skeleton width="5.5rem" height="2rem" border-radius="0.45rem" />
                <Skeleton width="6.5rem" height="2rem" border-radius="0.45rem" />
              </div>
            </div>
            <div class="px-3 py-2 border-bottom d-flex align-items-center justify-content-between flex-wrap gap-2">
              <Skeleton width="13rem" height="1.9rem" border-radius="0.45rem" />
              <Skeleton width="7.5rem" height="1.9rem" border-radius="0.45rem" />
            </div>
            <div class="p-3 d-flex flex-column gap-3">
              <div class="schedule-cols-skeleton">
                <div v-for="c in 6" :key="c" class="d-flex align-items-center gap-2">
                  <Skeleton shape="circle" size="1.75rem" class="flex-shrink-0" />
                  <Skeleton width="65%" height="0.8rem" border-radius="0.3rem" />
                </div>
              </div>
              <div v-for="row in 6" :key="row" class="schedule-cols-skeleton">
                <Skeleton v-for="col in 6" :key="col" width="100%" :height="(row + col) % 3 === 0 ? '3.4rem' : '2.2rem'" border-radius="0.45rem" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- ระหว่าง loading ซ่อนไว้เฉยๆ (ไม่ถอดออก) เพื่อให้วันที่ มุมมอง และตัวกรองที่เลือกไว้ยังอยู่หลังโหลดเดือนใหม่ -->
    <div v-if="showKpiRow" v-show="!loading" class="schedule-page-kpi">
      <ScheduleKpiCards :periods="kpiPeriods" :period="kpiPeriod" :show-period-switch="false" />
    </div>

    <div
      v-show="!loading"
      class="schedule-page-body"
      :class="{
        'is-sidebar-collapsed': !sidebarOpen && !isBalancePreview,
        'is-balance-preview': isBalancePreview,
      }"
    >
      <div v-show="!sidebarOpen && !isBalancePreview" class="schedule-sidebar-rail">
        <Button
          type="button"
          text
          size="small"
          class="schedule-rail-expand-btn"
          :aria-label="t('showSidebar')"
          :aria-expanded="sidebarOpen"
          :title="t('showSidebar')"
          @click="toggleSidebar"
        >
          <span class="position-relative d-inline-flex align-items-center justify-content-center">
            <i class="bi bi-layout-sidebar" aria-hidden="true"></i>
            <Badge v-if="activeFilterCount" :value="activeFilterCount" class="schedule-rail-badge" />
          </span>
          <span class="schedule-rail-label">{{ t('sidebarLabel') }}</span>
        </Button>
      </div>

      <aside v-show="sidebarOpen && !isBalancePreview" class="schedule-page-sidebar" :aria-label="t('sidebarAria')">
        <div class="schedule-sidebar-header d-flex align-items-center justify-content-between gap-2 px-2 py-1">
          <span class="schedule-sidebar-title d-inline-flex align-items-center gap-1">
            <i class="bi bi-sliders2" aria-hidden="true"></i>
            <span>{{ t('sidebarLabel') }}</span>
            <Badge v-if="activeFilterCount" :value="activeFilterCount" severity="contrast" class="schedule-header-badge" />
          </span>
          <Button
            type="button"
            text
            rounded
            size="small"
            class="schedule-sidebar-toggle"
            :aria-label="t('hideSidebarAria')"
            :aria-expanded="sidebarOpen"
            :title="t('hideSidebarTitle')"
            @click="toggleSidebar"
          >
            <template #icon><i class="bi bi-layout-sidebar-inset" aria-hidden="true"></i></template>
          </Button>
        </div>

        <div class="schedule-sidebar-mini">
          <MiniCalendar
            v-model="selectedDate"
            :mode="viewMode === 'month' || viewMode === 'overview' ? 'month' : 'date'"
            :show-mode-switch="false"
            :show-footer="false"
            :holidays="holidays"
          />
        </div>
        <div class="schedule-sidebar-filter">
          <ScheduleFilterPanel
            :role="roleMode"
            :show-role-switch="false"
            :staff-list="filterStaff"
            :statuses="filterStatuses"
            @change="handleFilterChange"
          />
        </div>
      </aside>

      <div class="schedule-page-main">
        <AppointmentCalendar
          v-model:date="selectedDate"
          v-model:entries="liveEntries"
          :staff-list="staffList"
          :holidays="holidays"
          :lunch-break="lunchBreak"
          :topics="topics"
          :departments="departments"
          :current-user="currentUser"
          :balance-past-entries="balancePastEntries"
          :actions="actions"
          :initial-role="initialRole"
          :initial-view="initialView"
          :show-role-switch="showRoleSwitch"
          :filters="activeFilters"
          v-on="calendarEvents"
          @update:role="roleMode = $event"
          @update:view="viewMode = $event"
          @update:balance-preview="isBalancePreview = $event"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
section.interpreter-schedule-page {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  min-width: 0;
  container-type: inline-size;
  container-name: schedule-page;
}

.schedule-skeleton-kpis {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.75rem;
}

@container schedule-page (min-width: 560px) {
  .schedule-skeleton-kpis {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@container schedule-page (min-width: 980px) {
  .schedule-skeleton-kpis {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.schedule-mini-skeleton-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 0.3rem;
}

.schedule-cols-skeleton {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 0.65rem;
  align-items: start;
}

.skeleton-card {
  border-color: var(--cz-border, #e2e8f0) !important;
  background: var(--cz-bg, #ffffff) !important;
}

.schedule-page-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.75rem;
  align-items: start;
  min-width: 0;
}

.schedule-page-sidebar {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.65rem;
  align-items: start;
  min-width: 0;
}

.schedule-sidebar-header {
  border: 1px solid var(--cz-border, #e2e8f0);
  border-radius: 0.65rem;
  background: var(--cz-bg, #fff);
}

.schedule-sidebar-title {
  color: var(--cz-text-body, #334155);
  font-size: 0.72rem;
  font-weight: 650;
}

.schedule-sidebar-title .bi {
  color: #4f46e5;
  font-size: 0.76rem;
}

:global(.customize-dark .schedule-sidebar-title .bi) {
  color: #a5b4fc;
}

.schedule-sidebar-toggle.p-button {
  width: 1.75rem;
  height: 1.75rem;
  padding: 0;
  color: var(--cz-text-muted, #64748b);
}

.schedule-sidebar-toggle.p-button:hover {
  background: var(--cz-accent-soft, #eef2ff);
  color: var(--cz-accent-text, #4338ca);
}

.schedule-header-badge.p-badge {
  min-width: 1.1rem;
  height: 1.1rem;
  font-size: 0.6rem;
  line-height: 1.1rem;
}

.schedule-sidebar-rail {
  display: flex;
  align-items: stretch;
  min-width: 0;
}

.schedule-rail-expand-btn.p-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  width: 100%;
  min-height: 2.25rem;
  padding: 0.4rem 0.7rem;
  border: 1px solid var(--cz-border, #e2e8f0);
  border-radius: 0.65rem;
  background: var(--cz-bg, #fff);
  color: var(--cz-text-body, #334155);
  font-size: 0.74rem;
  font-weight: 620;
}

.schedule-rail-expand-btn.p-button:hover {
  border-color: var(--cz-accent-border, #c7d2fe);
  background: var(--cz-accent-soft, #eef2ff);
  color: var(--cz-accent-text, #4338ca);
}

:global(.customize-dark .schedule-rail-expand-btn.p-button:hover) {
  border-color: var(--cz-accent-border) !important;
  background: var(--cz-accent-soft) !important;
  color: var(--cz-accent-text) !important;
}

.schedule-rail-expand-btn .bi {
  font-size: 0.9rem;
}

.schedule-rail-badge.p-badge {
  position: absolute;
  top: -0.4rem;
  right: -0.5rem;
  min-width: 1rem;
  height: 1rem;
  padding: 0 0.2rem;
  background: #4f46e5;
  font-size: 0.56rem;
  line-height: 1rem;
}

.schedule-page-main {
  min-width: 0;
  container-type: inline-size;
  container-name: schedule-main;
}

.schedule-page-sidebar :deep(.mini-calendar-wrap),
.schedule-page-sidebar :deep(.filter-panel-wrap) {
  max-width: 100% !important;
  margin-inline: 0 !important;
}

.schedule-page-sidebar :deep(.mini-card .p-card-body) {
  padding: 0.7rem !important;
}

.schedule-page-sidebar :deep(.filter-card) {
  padding: 0.75rem !important;
}

.schedule-page-sidebar :deep(.mini-day-btn) {
  height: 1.625rem;
}

.schedule-page-sidebar :deep(.mini-day-mark) {
  width: 1.3rem;
  height: 1.3rem;
}

.schedule-page-main :deep(.schedule-scroll) {
  overflow-x: auto;
}

.schedule-page-main :deep(.schedule-grid),
.schedule-page-main :deep(.hours-summary-grid) {
  grid-template-columns: 2.85rem repeat(var(--staff-count), minmax(0, 1fr));
  min-width: 52rem;
}

.schedule-page-main :deep(.week-grid) {
  min-width: 56rem;
}

@container schedule-main (max-width: 1060px) {
  .schedule-page-main :deep(.staff-heading) {
    gap: 0.24rem;
    padding: 0.35rem 0.24rem;
  }

  .schedule-page-main :deep(.staff-avatar) {
    width: 1.45rem !important;
    height: 1.45rem !important;
    font-size: 0.54rem !important;
  }

  .schedule-page-main :deep(.appointment-entry) {
    padding: 0.2rem 0.32rem;
  }

  .schedule-page-main :deep(.hours-summary-cell) {
    padding: 0.3rem 0.28rem;
  }
}

@container schedule-page (min-width: 680px) and (max-width: 979.98px) {
  .schedule-page-sidebar {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .schedule-sidebar-header {
    grid-column: 1 / -1;
  }
}

@container schedule-page (min-width: 980px) {
  .schedule-page-body {
    grid-template-columns: 12.5rem minmax(0, 1fr);
  }

  .schedule-page-body.is-balance-preview {
    grid-template-columns: minmax(0, 1fr);
  }

  .schedule-page-body.is-sidebar-collapsed {
    grid-template-columns: 2.5rem minmax(0, 1fr);
    gap: 0.55rem;
  }

  .schedule-page-body.is-sidebar-collapsed .schedule-rail-expand-btn.p-button {
    flex-direction: column;
    width: 2.5rem;
    min-height: 2.5rem;
    padding: 0.5rem 0.25rem;
  }

  .schedule-page-body.is-sidebar-collapsed .schedule-rail-label {
    display: none;
  }
}

@container schedule-page (min-width: 1400px) {
  .schedule-page-body {
    grid-template-columns: 13.5rem minmax(0, 1fr);
    gap: 0.85rem;
  }

  .schedule-page-body.is-balance-preview {
    grid-template-columns: minmax(0, 1fr);
  }

  .schedule-page-body.is-sidebar-collapsed {
    grid-template-columns: 2.5rem minmax(0, 1fr);
    gap: 0.6rem;
  }
}
</style>
