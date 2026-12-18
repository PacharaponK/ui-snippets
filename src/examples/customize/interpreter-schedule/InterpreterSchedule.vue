<script setup>
import { computed, ref } from 'vue'
import AppointmentCalendar from '../appointment-calendar/AppointmentCalendar.vue'
import MiniCalendar from '../mini-calendar/MiniCalendar.vue'
import ScheduleFilterPanel from '../schedule-filter-panel/ScheduleFilterPanel.vue'
import ScheduleKpiCards from '../schedule-kpi-cards/ScheduleKpiCards.vue'

// === Props ===
const props = defineProps({
  /** บทบาทเริ่มต้น ('manager' | 'customer') */
  initialRole: { type: String, default: 'manager' },
  /** มุมมองปฏิทินเริ่มต้น ('day' | 'week' | 'month' | 'overview') */
  initialView: { type: String, default: 'day' },
  /** แสดงแถบ KPI Cards ด้านบน (ซ่อนได้ในโหมดลูกค้าหากต้องการ) */
  showKpi: { type: Boolean, default: true },
})

const now = new Date()
const selectedDate = ref(new Date(now.getFullYear(), now.getMonth(), now.getDate()))
const roleMode = ref(props.initialRole)
const viewMode = ref(props.initialView)
const activeFilters = ref(null)

// ซิงก์ช่วงเวลา KPI ตามมุมมองปฏิทิน (overview แสดงสรุปรายเดือน)
const kpiPeriod = computed(() => (viewMode.value === 'overview' ? 'month' : viewMode.value))
const showKpiRow = computed(() => props.showKpi && roleMode.value === 'manager')

function handleFilterChange(payload) {
  activeFilters.value = {
    searchQuery: payload.searchQuery,
    selectedStatuses: payload.selectedStatuses,
    selectedStaffIds: payload.selectedStaffIds,
  }
}
</script>

<template>
  <section class="interpreter-schedule-page d-grid gap-3 w-100" aria-label="หน้าตารางนัดหมายล่าม">
    <div v-if="showKpiRow" class="schedule-page-kpi">
      <ScheduleKpiCards :period="kpiPeriod" :show-period-switch="false" />
    </div>

    <div class="schedule-page-body">
      <aside class="schedule-page-sidebar">
        <div class="schedule-sidebar-mini">
          <MiniCalendar
            v-model="selectedDate"
            :mode="viewMode === 'month' || viewMode === 'overview' ? 'month' : 'date'"
            :show-mode-switch="false"
            :show-footer="false"
          />
        </div>
        <div class="schedule-sidebar-filter">
          <ScheduleFilterPanel
            :role="roleMode"
            :show-role-switch="false"
            @change="handleFilterChange"
          />
        </div>
      </aside>

      <div class="schedule-page-main">
        <AppointmentCalendar
          v-model:date="selectedDate"
          :initial-role="initialRole"
          :initial-view="initialView"
          :filters="activeFilters"
          @update:role="roleMode = $event"
          @update:view="viewMode = $event"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
.interpreter-schedule-page {
  min-width: 0;
}

.schedule-page-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
  align-items: start;
  min-width: 0;
}

.schedule-page-sidebar {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
  align-items: start;
  min-width: 0;
}

.schedule-page-main {
  min-width: 0;
}

.schedule-page-sidebar :deep(.mini-calendar-wrap),
.schedule-page-sidebar :deep(.filter-panel-wrap) {
  max-width: 100% !important;
  margin-inline: 0 !important;
}

.schedule-page-main :deep(.schedule-scroll) {
  overflow-x: auto;
}

.schedule-page-main :deep(.schedule-grid),
.schedule-page-main :deep(.hours-summary-grid) {
  min-width: 74rem;
}

.schedule-page-main :deep(.week-grid) {
  min-width: 76rem;
}

@media (min-width: 768px) and (max-width: 1199.98px) {
  .schedule-page-sidebar {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 1200px) {
  .schedule-page-body {
    grid-template-columns: 16.5rem minmax(0, 1fr);
  }
}
</style>
