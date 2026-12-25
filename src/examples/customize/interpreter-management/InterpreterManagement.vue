<script setup>
import { computed, ref } from 'vue'
import Skeleton from 'primevue/skeleton'
import { useToast } from 'primevue/usetoast'
import { createTranslator } from '../shared/customizeLocale'
import DeleteInterpreterDialog from './DeleteInterpreterDialog.vue'
import DirectoryTabPanel from './DirectoryTabPanel.vue'
import InterpreterFormDialog from './InterpreterFormDialog.vue'
import LeaveTabPanel from './LeaveTabPanel.vue'
import ManagementKpiCards from './ManagementKpiCards.vue'
import ManagementTabs from './ManagementTabs.vue'
import OtFlexTabPanel from './OtFlexTabPanel.vue'
import ShiftLeaveDialog from './ShiftLeaveDialog.vue'
import { useInterpreterManagement } from './useInterpreterManagement'
import '../shared/tokens.css'

const t = createTranslator('InterpreterManagement')
const toast = useToast()

const props = defineProps({
  /** แท็บเริ่มต้น ('directory' | 'ot-flex' | 'leave') */
  initialTab: { type: String, default: 'directory' },
  /** รายชื่อล่าม ส่งแค่ { id, name } ก็ได้ ({ id, code, name, shiftStart, shiftEnd, annualLeave, personalLeave, note, … }[]) */
  initialInterpreters: { type: Array, default: () => [] },
  /** รายการ OT / Flex ({ id, staffId, kind: 'ot' | 'flex', dateKey, endDateKey?, start, end, hours, note }[]) */
  initialOtFlex: { type: Array, default: () => [] },
  /** รายการวันลา ({ id, staffId, leaveType, dateKey, endDateKey?, period: 'full' | 'am' | 'pm', note }[]) */
  initialLeaves: { type: Array, default: () => [] },
  /** คิวงานวันนี้แยกตาม id ล่าม ({ [staffId]: { start, end, service, customer, status }[] }) */
  todayQueues: { type: Object, default: () => ({}) },
  /** โควต้า OT ทีมต่อสัปดาห์ (ชั่วโมง) */
  weeklyOtLimit: { type: Number, default: 20 },
  /** วันที่ของ "วันนี้" ('YYYY-MM-DD') ว่าง = วันนี้ตามเวลาไทย */
  today: { type: String, default: '' },
  /** ฟังก์ชันบันทึกแบบ async ({ saveInterpreter, deleteInterpreter, saveShift }) */
  actions: { type: Object, default: null },
  /** แสดงโครงร่าง Skeleton ระหว่างรอโหลดข้อมูลล่ามจาก API */
  loading: { type: Boolean, default: false },
})

const emit = defineEmits(['interpreter-saved', 'interpreter-deleted', 'shift-saved', 'view-schedule', 'action-error'])

// แจ้งผลการบันทึกผ่าน PrimeVue Toast
function notify(severity, message) {
  toast.add({
    severity,
    summary: t(severity === 'error' ? 'toastError' : 'toastSuccess'),
    detail: message,
    life: severity === 'error' ? 4500 : 3200,
  })
}

// === สถานะและตัวควบคุมจาก Composable ===
const { state, views, commands } = useInterpreterManagement(props, { emit, notify })
const { activeTab, searchQuery, shiftFilter, statusFilter, selectedId, todayKey, pending } = state
const {
  interpreters,
  interpreterMap,
  filteredInterpreters,
  selectedInterpreter,
  selectedQueues,
  activeOtFlex,
  approvedLeaves,
  weekOtItems,
  weekOtHours,
  monthLeaves,
  otTimelineRows,
} = views

// === แท็บหัวการ์ด (รายชื่อล่าม / OT & Flex / วันลา) ===
const tabs = computed(() => [
  { value: 'directory', label: t('tabDirectory'), count: interpreters.value.length },
  { value: 'ot-flex', label: t('tabOtFlex'), count: activeOtFlex.value.length },
  { value: 'leave', label: t('tabLeave'), count: approvedLeaves.value.length },
])

// === Dialog: เปิดค้างไว้จนกว่าจะบันทึกสำเร็จ ===
const formVisible = ref(false)
const editingInterpreter = ref(null)
const shiftVisible = ref(false)
const shiftStaffId = ref(null)
const shiftRecord = ref(null)
const deleteVisible = ref(false)
const deletingInterpreter = ref(null)

function openInterpreterForm(person = null) {
  editingInterpreter.value = person
  formVisible.value = true
}

function openShiftForm(staffId = selectedInterpreter.value?.id ?? null) {
  shiftRecord.value = null
  shiftStaffId.value = staffId
  shiftVisible.value = true
}

function openShiftRecord(record) {
  shiftRecord.value = record
  shiftStaffId.value = record.staffId
  shiftVisible.value = true
}

function openDeleteDialog(person) {
  deletingInterpreter.value = person
  deleteVisible.value = true
}

async function onSaveInterpreter(form) {
  if (await commands.saveInterpreter(form)) formVisible.value = false
}

async function onSaveShift(form) {
  if (await commands.saveShift(form)) shiftVisible.value = false
}

async function onDeleteInterpreter(id) {
  if (await commands.deleteInterpreter(id)) deleteVisible.value = false
}
</script>

<template>
  <section class="interpreter-management indigo-theme w-100" :aria-label="t('sectionAria')" :aria-busy="loading">
    <template v-if="loading">
      <div class="mgmt-skeleton-kpis mb-3">
        <div v-for="n in 4" :key="n" class="mgmt-skeleton-card rounded-3 border bg-white p-3 d-flex flex-column gap-2">
          <div class="d-flex align-items-center justify-content-between">
            <Skeleton width="6.5rem" height="0.85rem" border-radius="0.35rem" />
            <Skeleton width="2rem" height="2rem" border-radius="0.5rem" />
          </div>
          <Skeleton width="4.5rem" height="1.65rem" border-radius="0.4rem" />
          <Skeleton width="76%" height="0.72rem" border-radius="0.3rem" />
        </div>
      </div>

      <div class="mgmt-skeleton-layout">
        <div class="mgmt-skeleton-card rounded-3 border bg-white overflow-hidden">
          <div class="p-3 border-bottom d-flex align-items-center justify-content-between flex-wrap gap-2">
            <div class="d-flex align-items-center gap-2">
              <Skeleton width="6rem" height="2rem" border-radius="0.45rem" />
              <Skeleton width="5.5rem" height="2rem" border-radius="0.45rem" />
              <Skeleton width="5rem" height="2rem" border-radius="0.45rem" />
            </div>
            <div class="d-flex align-items-center gap-2">
              <Skeleton width="6.5rem" height="2rem" border-radius="0.45rem" />
              <Skeleton width="6.5rem" height="2rem" border-radius="0.45rem" />
            </div>
          </div>

          <div class="p-3 border-bottom d-flex align-items-center flex-wrap gap-2">
            <Skeleton width="13rem" height="2.1rem" border-radius="0.45rem" />
            <Skeleton width="7.5rem" height="2.1rem" border-radius="0.45rem" />
            <Skeleton width="7.5rem" height="2.1rem" border-radius="0.45rem" />
          </div>

          <div class="p-3 d-flex flex-column gap-3">
            <div v-for="r in 10" :key="r" class="d-flex align-items-center justify-content-between gap-3">
              <div class="d-flex align-items-center gap-2 flex-grow-1 min-w-0">
                <Skeleton shape="circle" size="2.1rem" class="flex-shrink-0" />
                <div class="d-flex flex-column gap-1 flex-grow-1 min-w-0">
                  <Skeleton width="45%" height="0.88rem" border-radius="0.35rem" />
                  <Skeleton width="32%" height="0.7rem" border-radius="0.3rem" />
                </div>
              </div>
              <Skeleton width="5rem" height="1.4rem" border-radius="999px" class="flex-shrink-0" />
              <Skeleton width="4.5rem" height="1.4rem" border-radius="999px" class="flex-shrink-0" />
              <Skeleton width="4rem" height="1.75rem" border-radius="0.4rem" class="flex-shrink-0" />
            </div>
          </div>
        </div>

        <div class="mgmt-skeleton-card rounded-3 border bg-white p-3 d-flex flex-column gap-3">
          <div class="d-flex align-items-center gap-3 pb-3 border-bottom">
            <Skeleton shape="circle" size="3rem" class="flex-shrink-0" />
            <div class="d-flex flex-column gap-2 flex-grow-1 min-w-0">
              <Skeleton width="65%" height="1rem" border-radius="0.35rem" />
              <Skeleton width="48%" height="0.78rem" border-radius="0.3rem" />
            </div>
          </div>
          <div class="d-grid gap-2" style="grid-template-columns: repeat(2, minmax(0, 1fr))">
            <Skeleton width="100%" height="3.5rem" border-radius="0.5rem" />
            <Skeleton width="100%" height="3.5rem" border-radius="0.5rem" />
          </div>
          <div class="d-flex flex-column gap-2">
            <Skeleton width="55%" height="0.85rem" border-radius="0.35rem" />
            <Skeleton v-for="q in 4" :key="q" width="100%" height="2.75rem" border-radius="0.5rem" />
          </div>
        </div>
      </div>
    </template>

    <template v-else>
      <!-- สรุปตัวเลขภาพรวมด้านบน -->
      <ManagementKpiCards
        :interpreters="interpreters"
        :interpreter-map="interpreterMap"
        :week-ot-items="weekOtItems"
        :week-ot-hours="weekOtHours"
        :month-leaves="monthLeaves"
        :today="todayKey"
      />

      <DirectoryTabPanel
        v-if="activeTab === 'directory'"
        :interpreters="filteredInterpreters"
        :total-count="interpreters.length"
        :search-query="searchQuery"
        :shift-filter="shiftFilter"
        :status-filter="statusFilter"
        :selected-interpreter="selectedInterpreter"
        :selected-queues="selectedQueues"
        :today="todayKey"
        @update:search-query="searchQuery = $event"
        @update:shift-filter="shiftFilter = $event"
        @update:status-filter="statusFilter = $event"
        @select="selectedId = $event"
        @open-shift="openShiftForm"
        @open-edit="openInterpreterForm"
        @open-delete="openDeleteDialog"
        @view-schedule="emit('view-schedule', $event)"
      >
        <template #tabs>
          <ManagementTabs v-model:active-tab="activeTab" :tabs="tabs" @open-shift="openShiftForm()" @open-add="openInterpreterForm()" />
        </template>
      </DirectoryTabPanel>

      <OtFlexTabPanel
        v-else-if="activeTab === 'ot-flex'"
        :interpreter-map="interpreterMap"
        :active-ot-flex="activeOtFlex"
        :week-ot-items="weekOtItems"
        :week-ot-hours="weekOtHours"
        :team-ot-limit="weeklyOtLimit"
        :ot-timeline-rows="otTimelineRows"
        @open-shift="openShiftRecord"
        @view-schedule="emit('view-schedule', $event)"
      >
        <template #tabs>
          <ManagementTabs v-model:active-tab="activeTab" :tabs="tabs" @open-shift="openShiftForm()" @open-add="openInterpreterForm()" />
        </template>
      </OtFlexTabPanel>

      <LeaveTabPanel
        v-else
        :interpreter-map="interpreterMap"
        :approved-leaves="approvedLeaves"
        :month-leaves="monthLeaves"
        :total-staff-count="interpreters.length"
        :today="todayKey"
        @open-shift="openShiftRecord"
        @view-schedule="emit('view-schedule', $event)"
      >
        <template #tabs>
          <ManagementTabs v-model:active-tab="activeTab" :tabs="tabs" @open-shift="openShiftForm()" @open-add="openInterpreterForm()" />
        </template>
      </LeaveTabPanel>

      <InterpreterFormDialog
        v-model:visible="formVisible"
        :initial-interpreter="editingInterpreter"
        :saving="pending.saveInterpreter"
        @save="onSaveInterpreter"
      />

      <ShiftLeaveDialog
        v-model:visible="shiftVisible"
        :interpreters="interpreters"
        :staff-id="shiftStaffId"
        :record="shiftRecord"
        :today="todayKey"
        :saving="pending.saveShift"
        @save="onSaveShift"
      />

      <DeleteInterpreterDialog
        v-model:visible="deleteVisible"
        :interpreter="deletingInterpreter"
        :deleting="pending.deleteInterpreter"
        @confirm="onDeleteInterpreter"
      />
    </template>
  </section>
</template>

<style scoped>
section.interpreter-management {
  display: block;
  min-width: 0;
  container-type: inline-size;
  container-name: mgmt-page;
}

.mgmt-skeleton-kpis {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.75rem;
}

.mgmt-skeleton-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
  align-items: start;
}

.mgmt-skeleton-card {
  border-color: var(--cz-border, #e2e8f0) !important;
  background: var(--cz-bg, #ffffff) !important;
}

@container mgmt-page (min-width: 560px) {
  .mgmt-skeleton-kpis {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@container mgmt-page (min-width: 980px) {
  .mgmt-skeleton-kpis {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .mgmt-skeleton-layout {
    grid-template-columns: minmax(0, 1.75fr) minmax(18rem, 1fr);
  }
}
</style>
