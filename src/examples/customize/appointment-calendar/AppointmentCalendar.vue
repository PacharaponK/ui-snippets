<script setup>
import { computed, ref } from 'vue'
import Button from 'primevue/button'
import SelectButton from 'primevue/selectbutton'
import '../shared/tokens.css'
import AppointmentDetailsDialog from './AppointmentDetailsDialog.vue'
import AppointmentEditorDialog from './AppointmentEditorDialog.vue'
import CalendarDayView from './CalendarDayView.vue'
import CalendarMonthView from './CalendarMonthView.vue'
import CalendarWeekView from './CalendarWeekView.vue'
import { effectiveStatus } from './scheduleLayout'
import { useCalendarSchedule } from './useCalendarSchedule'

// === สถานะและข้อมูลจาก Composable ===
const viewModes = [
  { id: 'day', label: 'วัน' },
  { id: 'week', label: 'สัปดาห์' },
  { id: 'month', label: 'เดือน' },
]

const { state, views, drag, actions } = useCalendarSchedule()
const { selectedDate, viewMode, todayKey, currentMinute, now, staffMap } = state
const { dateLabel, weekDays, staffSchedule, monthCells, isSpecialHoliday, weekCellData } = views
const { dragHoverTarget, onDragStart, onDragEnd, onDropSlot } = drag
const { movePeriod, jumpToToday, openDayFromOverview, buildNewDraft, buildSlotDraft, saveEntry, deleteEntry } = actions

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

function deleteFromDetails(id) {
  deleteEntry(id)
  detailsVisible.value = false
  inspectedEntry.value = null
}
</script>

<template>
  <section
    class="appointment-calendar schedule-theme border rounded-3 bg-white overflow-hidden w-100"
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
        <Button severity="secondary" outlined size="small" label="ปิดช่วงเวลา" @click="openCreateDialog('blocked')">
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
      v-else
      :month-cells="monthCells"
      :today-key="todayKey"
      @open-day="openDayFromOverview"
    />

    <AppointmentDetailsDialog
      v-model:visible="detailsVisible"
      :entry="inspectedEntry"
      :status="inspectedStatus"
      :staff-member="inspectedStaff"
      @edit="editFromDetails"
      @delete="deleteFromDetails"
    />

    <AppointmentEditorDialog
      v-model:visible="editorVisible"
      :initial-draft="editorDraft"
      :on-save="saveEntry"
    />
  </section>
</template>
