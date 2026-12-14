<script setup>
import { ref } from 'vue'
import Button from 'primevue/button'
import Message from 'primevue/message'
import DeleteInterpreterDialog from './DeleteInterpreterDialog.vue'
import DirectoryTabPanel from './DirectoryTabPanel.vue'
import InterpreterFormDialog from './InterpreterFormDialog.vue'
import LeaveTabPanel from './LeaveTabPanel.vue'
import OtFlexTabPanel from './OtFlexTabPanel.vue'
import ShiftLeaveDialog from './ShiftLeaveDialog.vue'
import { useInterpreterManagement } from './useInterpreterManagement'
import '../shared/tokens.css'

// === สถานะและตัวควบคุมจาก Composable ===
const { state, views, actions } = useInterpreterManagement()
const {
  interpreters,
  interpreterMap,
  activeTab,
  searchQuery,
  shiftFilter,
  statusFilter,
  selectedId,
  activeOtFlex,
  approvedLeaves,
  feedbackMessage,
  teamOtLimit,
} = state
const {
  filteredInterpreters,
  selectedInterpreter,
  selectedQueues,
  otHoursApproved,
  otTimelineRows,
} = views
const {
  saveInterpreter,
  deleteInterpreter,
  saveShiftOrLeave,
} = actions

// === Dialog States ===
const formVisible = ref(false)
const editingInterpreter = ref(null)
const shiftVisible = ref(false)
const shiftTargetId = ref('kai')
const deleteVisible = ref(false)
const deletingInterpreter = ref(null)

function openAddDialog() {
  editingInterpreter.value = null
  formVisible.value = true
}

function openEditDialog(person) {
  editingInterpreter.value = person
  formVisible.value = true
}

function openShiftDialog(staffId = selectedInterpreter.value?.id || 'kai') {
  shiftTargetId.value = staffId
  shiftVisible.value = true
}

function openDeleteDialog(person) {
  deletingInterpreter.value = person
  deleteVisible.value = true
}
</script>

<template>
  <section class="interpreter-management w-100" aria-label="หน้าจัดการล่าม กะงาน OT และวันลา">
    <!-- Toolbar Tabs & Actions -->
    <div class="management-toolbar d-flex align-items-center justify-content-between flex-wrap gap-2 bg-white border rounded-3 p-2 mb-3">
      <div class="d-flex flex-wrap align-items-center gap-1" role="tablist" aria-label="หมวดหมู่การจัดการล่าม">
        <Button
          type="button"
          size="small"
          :text="activeTab !== 'directory'"
          :severity="activeTab === 'directory' ? undefined : 'secondary'"
          :label="`รายชื่อล่าม ${interpreters.length}`"
          @click="activeTab = 'directory'"
        />
        <Button
          type="button"
          size="small"
          :text="activeTab !== 'ot-flex'"
          :severity="activeTab === 'ot-flex' ? undefined : 'secondary'"
          :label="`OT & Flex ${activeOtFlex.length}`"
          @click="activeTab = 'ot-flex'"
        />
        <Button
          type="button"
          size="small"
          :text="activeTab !== 'leave'"
          :severity="activeTab === 'leave' ? undefined : 'secondary'"
          :label="`วันลา ${approvedLeaves.length}`"
          @click="activeTab = 'leave'"
        />
      </div>

      <div class="d-flex flex-wrap align-items-center gap-2">
        <Button severity="secondary" outlined size="small" label="ตั้งค่า OT / Flex / ลา" @click="openShiftDialog()">
          <template #icon><i class="bi bi-sliders me-1" aria-hidden="true"></i></template>
        </Button>
        <Button size="small" label="+ เพิ่มล่ามใหม่" @click="openAddDialog" />
      </div>
    </div>

    <Message v-if="feedbackMessage" severity="success" class="mb-3" closable @close="feedbackMessage = ''">
      {{ feedbackMessage }}
    </Message>

    <DirectoryTabPanel
      v-if="activeTab === 'directory'"
      :interpreters="filteredInterpreters"
      :total-count="interpreters.length"
      :search-query="searchQuery"
      :shift-filter="shiftFilter"
      :status-filter="statusFilter"
      :selected-interpreter="selectedInterpreter"
      :selected-queues="selectedQueues"
      @update:search-query="searchQuery = $event"
      @update:shift-filter="shiftFilter = $event"
      @update:status-filter="statusFilter = $event"
      @select="selectedId = $event"
      @open-shift="openShiftDialog"
      @open-edit="openEditDialog"
      @open-delete="openDeleteDialog"
    />

    <OtFlexTabPanel
      v-else-if="activeTab === 'ot-flex'"
      :interpreter-map="interpreterMap"
      :active-ot-flex="activeOtFlex"
      :ot-hours-approved="otHoursApproved"
      :team-ot-limit="teamOtLimit"
      :ot-timeline-rows="otTimelineRows"
      @open-shift="openShiftDialog"
    />

    <LeaveTabPanel
      v-else
      :interpreter-map="interpreterMap"
      :approved-leaves="approvedLeaves"
      :total-staff-count="interpreters.length"
      @open-shift="openShiftDialog"
    />

    <InterpreterFormDialog
      v-model:visible="formVisible"
      :initial-interpreter="editingInterpreter"
      @save="saveInterpreter"
    />

    <ShiftLeaveDialog
      v-model:visible="shiftVisible"
      :interpreters="interpreters"
      :initial-staff-id="shiftTargetId"
      @save="saveShiftOrLeave"
    />

    <DeleteInterpreterDialog
      v-model:visible="deleteVisible"
      :interpreter="deletingInterpreter"
      @confirm="deleteInterpreter"
    />
  </section>
</template>
