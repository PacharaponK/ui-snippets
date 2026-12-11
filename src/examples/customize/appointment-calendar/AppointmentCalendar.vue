<script setup>
import { computed, ref } from 'vue'
import Button from 'primevue/button'
import SelectButton from 'primevue/selectbutton'
import '../shared/tokens.css'
import AppointmentDetailsDialog from './AppointmentDetailsDialog.vue'
import AppointmentEditorDialog from './AppointmentEditorDialog.vue'
import CalendarDayView from './CalendarDayView.vue'
import CalendarMonthView from './CalendarMonthView.vue'
import CalendarOverviewView from './CalendarOverviewView.vue'
import CalendarWeekView from './CalendarWeekView.vue'
import { effectiveStatus } from './scheduleLayout'
import { useCalendarSchedule } from './useCalendarSchedule'

// === สถานะและข้อมูลจาก Composable ===
const roleOptions = [
  { id: 'manager', label: 'ผู้จัดการ' },
  { id: 'customer', label: 'ลูกค้า' },
]

const { state, views, drag, actions } = useCalendarSchedule()
const { selectedDate, viewMode, roleMode, currentCustomerName, todayKey, currentMinute, now, staffMap, toastMessage } = state
const { dateLabel, weekDays, staffSchedule, monthCells, overviewWeeks, isSpecialHoliday, weekCellData } = views
const { dragHoverTarget, onDragStart, onDragEnd, onDropSlot } = drag
const {
  movePeriod,
  jumpToToday,
  openDayFromOverview,
  buildNewDraft,
  buildSlotDraft,
  saveEntry,
  approveEntry,
  rejectEntry,
  deleteEntry,
  dismissToast,
} = actions

const viewModes = computed(() => {
  const base = [
    { id: 'day', label: 'วัน' },
    { id: 'week', label: 'สัปดาห์' },
    { id: 'month', label: 'เดือน' },
  ]
  if (roleMode.value === 'manager') {
    base.push({ id: 'overview', label: 'ภาพรวม' })
  }
  return base
})

// === การควบคุม Dialog รายละเอียดและฟอร์มแก้ไข ===
const detailsVisible = ref(false)
const inspectedEntry = ref(null)
const inspectedStaff = computed(() => staffMap[inspectedEntry.value?.staffId])
const inspectedStatus = computed(() =>
  inspectedEntry.value ? effectiveStatus(inspectedEntry.value, todayKey.value, now.value) : 'confirmed',
)

const editorVisible = ref(false)
const editorDraft = ref(null)

function inspectEntry(entry) {
  inspectedEntry.value = entry
  detailsVisible.value = true
}

function openCreateDialog(status) {
  editorDraft.value = buildNewDraft(status)
  editorVisible.value = true
}

function openSlotDialog(staffId, slotStart) {
  editorDraft.value = buildSlotDraft(staffId, slotStart)
  editorVisible.value = true
}

function editFromDetails(entry) {
  detailsVisible.value = false
  editorDraft.value = { ...entry }
  editorVisible.value = true
}

function approveFromDetails(id) {
  approveEntry(id)
  detailsVisible.value = false
  inspectedEntry.value = null
}

function rejectFromDetails(id) {
  rejectEntry(id)
  detailsVisible.value = false
  inspectedEntry.value = null
}

function deleteFromDetails(id) {
  deleteEntry(id)
  detailsVisible.value = false
  inspectedEntry.value = null
}
</script>

<template>
  <section
    class="appointment-calendar schedule-theme position-relative border rounded-3 bg-white overflow-hidden w-100"
    :aria-label="`ตารางจองล่าม, ${dateLabel}`"
  >
    <div class="schedule-toolbar d-flex align-items-center justify-content-between flex-wrap gap-2 p-3 border-bottom bg-white">
      <div class="d-flex align-items-center flex-wrap gap-2">
        <h2 class="fs-6 fw-bold mb-0">{{ dateLabel }}</h2>
        <div class="d-flex align-items-center gap-1" role="group" aria-label="นำทางวันที่">
          <Button severity="secondary" outlined size="small" aria-label="ก่อนหน้า" @click="movePeriod(-1)">
            <template #icon><i class="bi bi-chevron-left" aria-hidden="true"></i></template>
          </Button>
          <Button severity="secondary" outlined size="small" label="วันนี้" @click="jumpToToday" />
          <Button severity="secondary" outlined size="small" aria-label="ถัดไป" @click="movePeriod(1)">
            <template #icon><i class="bi bi-chevron-right" aria-hidden="true"></i></template>
          </Button>
        </div>
        <SelectButton
          v-model="roleMode"
          :options="roleOptions"
          option-label="label"
          option-value="id"
          :allow-empty="false"
          size="small"
          aria-label="มุมมองบทบาทผู้ใช้"
        />
      </div>

      <div class="d-flex align-items-center flex-wrap gap-2">
        <SelectButton
          v-model="viewMode"
          :options="viewModes"
          option-label="label"
          option-value="id"
          :allow-empty="false"
          size="small"
          aria-label="มุมมองปฏิทิน"
        />
        <Button
          v-if="roleMode === 'manager'"
          severity="secondary"
          outlined
          size="small"
          label="ปิดช่วงเวลา"
          @click="openCreateDialog('blocked')"
        >
          <template #icon><i class="bi bi-slash-circle me-1" aria-hidden="true"></i></template>
        </Button>
        <Button size="small" label="จองล่ามใหม่" @click="openCreateDialog('confirmed')">
          <template #icon><i class="bi bi-plus-lg me-1" aria-hidden="true"></i></template>
        </Button>
      </div>
    </div>

    <CalendarDayView
      v-if="viewMode === 'day'"
      :staff-schedule="staffSchedule"
      :today-key="todayKey"
      :now="now"
      :current-minute="currentMinute"
      :drag-hover-target="dragHoverTarget"
      :role-mode="roleMode"
      :current-customer-name="currentCustomerName"
      @select-slot="openSlotDialog"
      @inspect-entry="inspectEntry"
      @drag-start="onDragStart"
      @drag-end="onDragEnd"
      @drag-hover="dragHoverTarget = $event"
      @drop-slot="onDropSlot"
    />

    <CalendarWeekView
      v-else-if="viewMode === 'week'"
      :selected-date="selectedDate"
      :week-days="weekDays"
      :today-key="todayKey"
      :is-special-holiday="isSpecialHoliday"
      :week-cell-data="weekCellData"
      @open-day="openDayFromOverview"
    />

    <CalendarMonthView
      v-else-if="viewMode === 'month'"
      :month-cells="monthCells"
      :today-key="todayKey"
      @open-day="openDayFromOverview"
    />

    <CalendarOverviewView
      v-else
      :selected-date="selectedDate"
      :overview-weeks="overviewWeeks"
      :today-key="todayKey"
      :now="now"
      @open-day="openDayFromOverview"
      @inspect-entry="inspectEntry"
    />

    <AppointmentDetailsDialog
      v-model:visible="detailsVisible"
      :entry="inspectedEntry"
      :status="inspectedStatus"
      :staff-member="inspectedStaff"
      :role-mode="roleMode"
      @edit="editFromDetails"
      @approve="approveFromDetails"
      @reject="rejectFromDetails"
      @delete="deleteFromDetails"
    />

    <AppointmentEditorDialog
      v-model:visible="editorVisible"
      :initial-draft="editorDraft"
      :on-save="saveEntry"
      :role-mode="roleMode"
    />

    <!-- Dark Slate Toast Notification -->
    <div
      v-if="toastMessage"
      role="status"
      aria-live="polite"
      class="position-fixed bottom-0 end-0 m-3 d-flex align-items-center gap-3 rounded-3 bg-dark text-white px-3 py-2 shadow-lg border border-secondary-subtle"
      style="z-index: 1080; max-width: 26rem"
    >
      <span class="d-inline-flex align-items-center justify-content-center rounded-circle bg-success text-white flex-shrink-0" style="width: 1.5rem; height: 1.5rem">
        <i class="bi bi-check2" aria-hidden="true"></i>
      </span>
      <div class="min-w-0 flex-fill">
        <div class="fw-semibold" style="font-size: 0.82rem">{{ toastMessage.title }}</div>
        <div class="text-white-50 text-truncate" style="font-size: 0.72rem">{{ toastMessage.subtitle }}</div>
      </div>
      <Button text rounded size="small" class="text-white-50 p-1" aria-label="ปิดการแจ้งเตือน" @click="dismissToast">
        <template #icon><i class="bi bi-x-lg" aria-hidden="true"></i></template>
      </Button>
    </div>
  </section>
</template>
