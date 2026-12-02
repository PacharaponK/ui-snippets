<script setup>
import { computed, ref } from 'vue'
import Button from 'primevue/button'
import '../shared/tokens.css'
import SegmentedControl from '../shared/SegmentedControl.vue'
import AppointmentDetailsDialog from './AppointmentDetailsDialog.vue'
import AppointmentEditorDialog from './AppointmentEditorDialog.vue'
import CalendarDayView from './CalendarDayView.vue'
import CalendarMonthView from './CalendarMonthView.vue'
import CalendarWeekView from './CalendarWeekView.vue'
import { useCalendarSchedule } from './useCalendarSchedule'

const viewModes = [
  { id: 'day', label: 'วัน' },
  { id: 'week', label: 'สัปดาห์' },
  { id: 'month', label: 'เดือน' },
]

const {
  selectedDate,
  viewMode,
  staffMap,
  todayKey,
  weekDays,
  staffSchedule,
  monthCells,
  dateLabel,
  currentMinute,
  isSpecialHoliday,
  effectiveStatus,
  elapsedRatio,
  isElapsedFull,
  isElapsedPartial,
  openSlotsFor,
  weekCellData,
  rowAt,
  entryLabel,
  movePeriod,
  jumpToToday,
  openDayFromOverview,
  dragHoverTarget,
  onDragStart,
  onDragEnd,
  onDropSlot,
  buildNewDraft,
  buildSlotDraft,
  saveEntry,
  deleteEntry,
} = useCalendarSchedule()

const detailsVisible = ref(false)
const inspectedEntry = ref(null)
const inspectedStaff = computed(() => staffMap[inspectedEntry.value?.staffId])
const inspectedStatus = computed(() => (inspectedEntry.value ? effectiveStatus(inspectedEntry.value) : 'confirmed'))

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
  <section class="appointment-calendar schedule-theme" :aria-label="`ตารางจองล่าม, ${dateLabel}`">
    <div class="schedule-toolbar d-flex align-items-center justify-content-between flex-wrap gap-2">
      <div class="d-flex align-items-center flex-wrap gap-2">
        <h2 class="toolbar-date-title mb-0">{{ dateLabel }}</h2>
        <div class="d-flex align-items-center gap-1" role="group" aria-label="นำทางวันที่">
          <Button unstyled class="schedule-button day-arrow" aria-label="ก่อนหน้า" @click="movePeriod(-1)">
            <i class="pi pi-chevron-left" aria-hidden="true"></i>
          </Button>
          <Button unstyled class="schedule-button" label="วันนี้" @click="jumpToToday" />
          <Button unstyled class="schedule-button day-arrow" aria-label="ถัดไป" @click="movePeriod(1)">
            <i class="pi pi-chevron-right" aria-hidden="true"></i>
          </Button>
        </div>
      </div>

      <div class="d-flex align-items-center flex-wrap gap-2">
        <SegmentedControl v-model="viewMode" :options="viewModes" aria-label="มุมมองปฏิทิน" />
        <Button unstyled class="schedule-button" label="ปิดช่วงเวลา" @click="openCreateDialog('blocked')" />
        <Button
          unstyled
          class="schedule-button schedule-primary"
          label="+ จองล่ามใหม่"
          @click="openCreateDialog('confirmed')"
        />
      </div>
    </div>

    <CalendarDayView
      v-if="viewMode === 'day'"
      :staff-schedule="staffSchedule"
      :current-minute="currentMinute"
      :drag-hover-target="dragHoverTarget"
      :row-at="rowAt"
      :open-slots-for="openSlotsFor"
      :effective-status="effectiveStatus"
      :elapsed-ratio="elapsedRatio"
      :is-elapsed-full="isElapsedFull"
      :is-elapsed-partial="isElapsedPartial"
      :entry-label="entryLabel"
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

<style scoped>
.appointment-calendar {
  width: 100%;
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--sched-line);
  border-radius: 0.75rem;
  background: var(--sched-surface);
}

.schedule-toolbar {
  padding: 0.75rem clamp(0.75rem, 2vw, 1.25rem);
  border-bottom: 1px solid var(--sched-line);
  background: var(--sched-surface);
}

.toolbar-date-title {
  color: var(--sched-ink);
  font-size: 1rem;
  font-weight: 700;
}

.day-arrow {
  width: 2.05rem;
  padding-inline: 0;
  color: var(--sched-accent);
}

.day-arrow .pi {
  font-size: 0.72rem;
}
</style>
