<script setup>
import { computed, ref } from 'vue'
import Message from 'primevue/message'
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

const t = createTranslator({
  sectionAria: {
    th: 'หน้าจัดการล่าม กะงาน OT และวันลา',
    en: 'Interpreter, Shift, OT and Leave Management',
    ja: '通訳・シフト・残業・休暇管理',
  },
  tabDirectory: {
    th: 'รายชื่อล่าม',
    en: 'Directory',
    ja: '通訳一覧',
  },
  tabOtFlex: {
    th: 'OT & Flex',
    en: 'OT & Flex',
    ja: '残業 & フレックス',
  },
  tabLeave: {
    th: 'วันลา',
    en: 'Leave',
    ja: '休暇',
  },
})

const props = defineProps({
  /** แท็บเริ่มต้น ('directory' | 'ot-flex' | 'leave') */
  initialTab: { type: String, default: 'directory' },
})

// === สถานะและตัวควบคุมจาก Composable ===
const { state, views, actions } = useInterpreterManagement({ initialTab: props.initialTab })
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

// === แท็บหัวการ์ด (รายชื่อล่าม / OT & Flex / วันลา) ===
const tabs = computed(() => [
  { value: 'directory', label: t('tabDirectory'), count: interpreters.value.length },
  { value: 'ot-flex', label: t('tabOtFlex'), count: activeOtFlex.value.length },
  { value: 'leave', label: t('tabLeave'), count: approvedLeaves.value.length },
])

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
  <section class="interpreter-management indigo-theme w-100" :aria-label="t('sectionAria')">
    <!-- สรุปตัวเลขภาพรวมด้านบน -->
    <ManagementKpiCards
      :interpreters="interpreters"
      :interpreter-map="interpreterMap"
      :active-ot-flex="activeOtFlex"
      :approved-leaves="approvedLeaves"
      :ot-hours-approved="otHoursApproved"
    />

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
    >
      <template #tabs>
        <ManagementTabs v-model:active-tab="activeTab" :tabs="tabs" @open-shift="openShiftDialog()" @open-add="openAddDialog" />
      </template>
    </DirectoryTabPanel>

    <OtFlexTabPanel
      v-else-if="activeTab === 'ot-flex'"
      :interpreter-map="interpreterMap"
      :active-ot-flex="activeOtFlex"
      :ot-hours-approved="otHoursApproved"
      :team-ot-limit="teamOtLimit"
      :ot-timeline-rows="otTimelineRows"
      @open-shift="openShiftDialog"
    >
      <template #tabs>
        <ManagementTabs v-model:active-tab="activeTab" :tabs="tabs" @open-shift="openShiftDialog()" @open-add="openAddDialog" />
      </template>
    </OtFlexTabPanel>

    <LeaveTabPanel
      v-else
      :interpreter-map="interpreterMap"
      :approved-leaves="approvedLeaves"
      :total-staff-count="interpreters.length"
      @open-shift="openShiftDialog"
    >
      <template #tabs>
        <ManagementTabs v-model:active-tab="activeTab" :tabs="tabs" @open-shift="openShiftDialog()" @open-add="openAddDialog" />
      </template>
    </LeaveTabPanel>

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
