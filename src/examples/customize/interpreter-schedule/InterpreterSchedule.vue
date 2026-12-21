<script setup>
import { computed, ref, watch } from 'vue'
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

watch(() => props.initialRole, next => {
  if (next && next !== roleMode.value) roleMode.value = next
})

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
  container-type: inline-size;
  container-name: schedule-page;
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
  gap: 0.75rem;
  align-items: start;
  min-width: 0;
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
}

@container schedule-page (min-width: 980px) {
  .schedule-page-body {
    grid-template-columns: 12.5rem minmax(0, 1fr);
  }
}

@container schedule-page (min-width: 1400px) {
  .schedule-page-body {
    grid-template-columns: 13.5rem minmax(0, 1fr);
    gap: 0.85rem;
  }
}
</style>
