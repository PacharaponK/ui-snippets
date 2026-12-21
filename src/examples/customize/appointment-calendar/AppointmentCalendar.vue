<script setup>
import { computed, ref, watch } from 'vue'
import Button from 'primevue/button'
import SelectButton from 'primevue/selectbutton'
import { createTranslator } from '../shared/customizeLocale'
import '../shared/tokens.css'
import AppointmentDetailsDialog from './AppointmentDetailsDialog.vue'
import AppointmentEditorDialog from './AppointmentEditorDialog.vue'
import AutoBalanceSidebar from './AutoBalanceSidebar.vue'
import CalendarDayView from './CalendarDayView.vue'
import CalendarMonthView from './CalendarMonthView.vue'
import CalendarOverviewView from './CalendarOverviewView.vue'
import CalendarWeekView from './CalendarWeekView.vue'
import { effectiveStatus } from './scheduleLayout'
import { useCalendarSchedule } from './useCalendarSchedule'

// === คำแปล 3 ภาษา (TH / EN / JA) ===
const t = createTranslator({
  calendarRegion: { th: 'ตารางจองล่าม, {date}', en: 'Interpreter Schedule, {date}', ja: '通訳スケジュール、{date}' },
  roleManager: { th: 'ผู้จัดการ', en: 'Manager', ja: '管理者' },
  roleCustomer: { th: 'ลูกค้า', en: 'Customer', ja: '依頼者' },
  stageBefore: { th: 'ก่อนปรับ', en: 'Before', ja: '調整前' },
  stageAfter: { th: 'หลังปรับ', en: 'After', ja: '調整後' },
  viewDay: { th: 'วัน', en: 'Day', ja: '日' },
  viewWeek: { th: 'สัปดาห์', en: 'Week', ja: '週' },
  viewMonth: { th: 'เดือน', en: 'Month', ja: '月' },
  viewOverview: { th: 'ภาพรวม', en: 'Overview', ja: '一覧' },
  previewTitle: { th: 'พรีวิวปรับสมดุลตาราง', en: 'Auto-Balance Preview', ja: 'スケジュール自動調整プレビュー' },
  unsavedBadge: { th: 'ยังไม่ได้บันทึก', en: 'Unsaved', ja: '未保存' },
  previewMeta: { th: '{date} · ย้าย {count} รายการ', en: '{date} · {count} moved', ja: '{date} · {count}件を移動' },
  previewSwitchAria: {
    th: 'สลับมุมมองก่อนและหลังปรับสมดุล',
    en: 'Switch between before and after auto-balance',
    ja: '調整前・調整後の表示切替',
  },
  discard: { th: 'ไม่บันทึก', en: 'Discard', ja: '破棄' },
  saveSchedule: { th: 'บันทึกตาราง', en: 'Save Schedule', ja: 'スケジュールを保存' },
  dateNavAria: { th: 'นำทางวันที่', en: 'Date navigation', ja: '日付ナビゲーション' },
  prev: { th: 'ก่อนหน้า', en: 'Previous', ja: '前へ' },
  today: { th: 'วันนี้', en: 'Today', ja: '今日' },
  next: { th: 'ถัดไป', en: 'Next', ja: '次へ' },
  roleAria: { th: 'มุมมองบทบาทผู้ใช้', en: 'User role view', ja: 'ユーザー役割切替' },
  viewAria: { th: 'มุมมองปฏิทิน', en: 'Calendar view', ja: 'カレンダー表示切替' },
  autoBalance: { th: 'ปรับสมดุลอัตโนมัติ', en: 'Auto-Balance', ja: '自動バランス' },
  blockTime: { th: 'ปิดช่วงเวลา', en: 'Block Time', ja: '時間ブロック' },
  newBooking: { th: '+ จองล่ามใหม่', en: '+ New Booking', ja: '+ 新規予約' },
  undo: { th: 'เลิกทำ', en: 'Undo', ja: '元に戻す' },
  closeToast: { th: 'ปิดการแจ้งเตือน', en: 'Dismiss notification', ja: '通知を閉じる' },
})

// === สถานะและข้อมูลจาก Composable ===
const roleOptions = computed(() => [
  { id: 'manager', label: t('roleManager') },
  { id: 'customer', label: t('roleCustomer') },
])

const previewStageOptions = computed(() => [
  { id: 'before', label: t('stageBefore') },
  { id: 'after', label: t('stageAfter') },
])

const props = defineProps({
  /** บทบาทเริ่มต้น ('manager' | 'customer') */
  initialRole: { type: String, default: 'manager' },
  /** มุมมองปฏิทินเริ่มต้น ('day' | 'week' | 'month' | 'overview') */
  initialView: { type: String, default: 'day' },
  /** วันที่ที่เลือกจากภายนอก (ใช้ร่วมกับ v-model:date) */
  date: { type: Date, default: null },
  /** ตัวกรองจากภายนอก ({ searchQuery, selectedStatuses, selectedStaffIds }) */
  filters: { type: Object, default: null },
})

const emit = defineEmits(['update:date', 'update:role', 'update:view'])

const filtersRef = computed(() => props.filters)

const { state, views, drag, actions } = useCalendarSchedule({
  initialRole: props.initialRole,
  initialView: props.initialView,
  filters: filtersRef,
})
const { selectedDate, viewMode, roleMode, currentCustomerName, todayKey, currentMinute, now, staffMap, toastMessage, lastMove, balancePreview, previewStage } = state
const { dateLabel, weekDays, visibleStaff, staffSchedule, weekSummary, previewOverlay, monthCells, overviewWeeks, isSpecialHoliday, weekCellData } = views
const { dragHoverTarget, onDragStart, onDragEnd, onDropSlot } = drag
const {
  selectDate,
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
  undoLastMove,
  startAutoBalance,
  cancelAutoBalance,
  applyAutoBalance,
} = actions

watch(() => props.date, next => {
  if (next instanceof Date && next.getTime() !== selectedDate.value.getTime()) {
    selectDate(next)
  }
}, { immediate: true })

watch(selectedDate, value => emit('update:date', value))
watch(roleMode, value => emit('update:role', value))
watch(viewMode, value => emit('update:view', value))

const viewModes = computed(() => {
  const base = [
    { id: 'day', label: t('viewDay') },
    { id: 'week', label: t('viewWeek') },
    { id: 'month', label: t('viewMonth') },
  ]
  if (roleMode.value === 'manager') {
    base.push({ id: 'overview', label: t('viewOverview') })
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
    class="appointment-calendar schedule-theme indigo-theme position-relative border rounded-3 bg-white overflow-hidden w-100"
    :aria-label="t('calendarRegion', { date: dateLabel })"
  >
    <!-- Toolbar พรีวิวปรับสมดุลตาราง -->
    <div v-if="balancePreview" class="schedule-toolbar d-flex align-items-center justify-content-between flex-wrap gap-2 px-3 py-2 border-bottom">
      <div class="min-w-0">
        <div class="d-flex align-items-center flex-wrap gap-2">
          <h2 class="fw-bold mb-0" style="font-size: 1rem; color: var(--cz-text)">{{ t('previewTitle') }}</h2>
          <span class="d-inline-flex align-items-center gap-1 fw-semibold" style="font-size: 0.72rem; color: var(--cz-text-muted)">
            <i class="bi bi-circle-fill" style="font-size: 0.38rem; color: #d97706" aria-hidden="true"></i>
            {{ t('unsavedBadge') }}
          </span>
        </div>
        <div class="text-body-secondary" style="font-size: 0.72rem">
          {{ t('previewMeta', { date: dateLabel, count: balancePreview.moves.length }) }}
        </div>
      </div>

      <div class="d-flex align-items-center flex-wrap gap-2">
        <SelectButton
          v-model="previewStage"
          :options="previewStageOptions"
          option-label="label"
          option-value="id"
          :allow-empty="false"
          size="small"
          class="view-switch"
          :aria-label="t('previewSwitchAria')"
        />
        <Button class="btn-plain" size="small" :label="t('discard')" @click="cancelAutoBalance" />
        <Button size="small" class="fw-bold px-4" :label="t('saveSchedule')" @click="applyAutoBalance" />
      </div>
    </div>

    <div v-else class="schedule-toolbar d-flex align-items-center justify-content-between flex-wrap gap-2 px-3 py-2 border-bottom">
      <div class="d-flex align-items-center flex-wrap gap-2 min-w-0">
        <h2 class="fw-bold mb-0 me-1 text-nowrap" style="font-size: 0.94rem; color: var(--cz-text)">{{ dateLabel }}</h2>
        <div class="d-flex align-items-center gap-1 flex-shrink-0" role="group" :aria-label="t('dateNavAria')">
          <Button class="btn-plain nav-icon-button" size="small" :aria-label="t('prev')" @click="movePeriod(-1)">
            <template #icon><i class="bi bi-chevron-left" aria-hidden="true"></i></template>
          </Button>
          <Button class="btn-plain" size="small" :label="t('today')" @click="jumpToToday" />
          <Button class="btn-plain nav-icon-button" size="small" :aria-label="t('next')" @click="movePeriod(1)">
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
          class="flex-shrink-0"
          :aria-label="t('roleAria')"
        />
      </div>

      <div class="d-flex align-items-center flex-wrap gap-2 min-w-0">
        <SelectButton
          v-model="viewMode"
          :options="viewModes"
          option-label="label"
          option-value="id"
          :allow-empty="false"
          size="small"
          class="view-switch"
          :aria-label="t('viewAria')"
        />
        <Button
          v-if="roleMode === 'manager' && viewMode === 'day'"
          class="btn-plain"
          size="small"
          :label="t('autoBalance')"
          @click="startAutoBalance"
        />
        <Button
          v-if="roleMode === 'manager'"
          class="btn-plain"
          size="small"
          :label="t('blockTime')"
          @click="openCreateDialog('blocked')"
        />
        <Button size="small" class="fw-bold px-4" :label="t('newBooking')" @click="openCreateDialog('confirmed')" />
      </div>
    </div>

    <div v-if="viewMode === 'day'" class="d-flex flex-column flex-lg-row min-w-0">
      <AutoBalanceSidebar v-if="balancePreview" :preview="balancePreview" />
      <div class="flex-fill min-w-0">
        <CalendarDayView
          :staff-schedule="staffSchedule"
          :today-key="todayKey"
          :now="now"
          :current-minute="currentMinute"
          :drag-hover-target="dragHoverTarget"
          :role-mode="roleMode"
          :current-customer-name="currentCustomerName"
          :last-moved-id="lastMove?.entryId ?? null"
          :preview-overlay="previewOverlay"
          @select-slot="openSlotDialog"
          @inspect-entry="inspectEntry"
          @drag-start="onDragStart"
          @drag-end="onDragEnd"
          @drag-hover="dragHoverTarget = $event"
          @drop-slot="onDropSlot"
        />
      </div>
    </div>

    <CalendarWeekView
      v-else-if="viewMode === 'week'"
      :selected-date="selectedDate"
      :week-days="weekDays"
      :today-key="todayKey"
      :is-special-holiday="isSpecialHoliday"
      :week-cell-data="weekCellData"
      :week-summary="weekSummary"
      :role-mode="roleMode"
      :staff-list="visibleStaff"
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
      <Button
        v-if="toastMessage.canUndo"
        size="small"
        severity="secondary"
        class="fw-semibold px-2 py-1 text-nowrap"
        :label="t('undo')"
        @click="undoLastMove"
      />
      <Button text rounded size="small" class="text-white-50 p-1" :aria-label="t('closeToast')" @click="dismissToast">
        <template #icon><i class="bi bi-x-lg" aria-hidden="true"></i></template>
      </Button>
    </div>
  </section>
</template>
