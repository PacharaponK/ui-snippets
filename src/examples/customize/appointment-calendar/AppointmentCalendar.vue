<script setup>
import { computed, ref, watch } from 'vue'
import Button from 'primevue/button'
import SelectButton from 'primevue/selectbutton'
import Skeleton from 'primevue/skeleton'
import { useToast } from 'primevue/usetoast'
import ConfirmActionDialog from '../shared/ConfirmActionDialog.vue'
import { createTranslator } from '../shared/customizeLocale'
import { formatRange } from '../shared/dateUtils'
import '../shared/tokens.css'
import AppointmentDetailsDialog from './AppointmentDetailsDialog.vue'
import AppointmentEditorDialog from './AppointmentEditorDialog.vue'
import CalendarDayView from './CalendarDayView.vue'
import CalendarMonthView from './CalendarMonthView.vue'
import CalendarOverviewView from './CalendarOverviewView.vue'
import CalendarWeekView from './CalendarWeekView.vue'
import { effectiveStatus, localizeCalendarText } from './scheduleLayout'
import { useCalendarSchedule } from './useCalendarSchedule'

// === คำแปล 3 ภาษา (TH / EN / JA) ===
const t = createTranslator('AppointmentCalendar')
const toast = useToast()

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
  /** ผู้ใช้ที่ล็อกอิน ({ id, name, phone, department }) ใช้เติมฟอร์มและหาคิวของตัวเองในมุมมองลูกค้า */
  currentUser: { type: Object, default: null },
  /** บทบาทเริ่มต้น ('manager' | 'customer') */
  initialRole: { type: String, default: 'manager' },
  /** มุมมองปฏิทินเริ่มต้น ('day' | 'week' | 'month' | 'overview') */
  initialView: { type: String, default: 'day' },
  /** แสดงตัวสลับบทบาท ผู้จัดการ/ลูกค้า บนแถบเครื่องมือ (ปิดในเว็บจริงที่อิงบทบาทจากผู้ใช้ที่ล็อกอิน) */
  showRoleSwitch: { type: Boolean, default: true },
  /** วันที่ที่เลือกจากภายนอก (ใช้ร่วมกับ v-model:date) */
  date: { type: Date, default: null },
  /** ตัวกรองจากภายนอก ({ searchQuery, selectedStatuses, selectedStaffIds }) */
  filters: { type: Object, default: null },
  /** ให้ปรับสมดุลอัตโนมัติจากคิวที่ผ่านเวลาไปแล้วได้ (เปิดเฉพาะตัวอย่าง) */
  balancePastEntries: { type: Boolean, default: false },
  /** ฟังก์ชันบันทึกแบบ async ({ createEntry, updateEntry, approveEntry, rejectEntry, deleteEntry, saveMoves }) */
  actions: { type: Object, default: null },
  /** แสดงโครงร่าง Skeleton ระหว่างรอโหลดตารางนัดหมายจาก API */
  loading: { type: Boolean, default: false },
})

const emit = defineEmits([
  'update:date',
  'update:role',
  'update:view',
  'update:entries',
  'update:balance-preview',
  'entry-created',
  'entry-updated',
  'entry-approved',
  'entry-rejected',
  'entry-deleted',
  'moves-saved',
  'action-error',
])

// แจ้งผลการบันทึกผ่าน PrimeVue Toast
function notify(severity, title, detail) {
  toast.add({
    severity,
    summary: severity === 'error' ? t('toastError') : title,
    detail: severity === 'error' ? title : detail,
    life: 3500,
  })
}

const { state, views, drag, commands } = useCalendarSchedule(props, { emit, notify })
const { selectedDate, viewMode, roleMode, todayKey, currentMinute, now, pending, balancePreview, previewStage, hasPendingDrag, pendingDragCount } = state
const { entries: allEntries, people, staffMap, lunch, dateLabel, weekDays, visibleStaff, staffSchedule, weekSummary, previewOverlay, monthCells, overviewWeeks, isSpecialHoliday, holidayLabel, weekCellData } = views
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
  undoDragStep,
  discardDragDraft,
  applyDragDraft,
  startAutoBalance,
  cancelAutoBalance,
  applyAutoBalance,
} = commands

watch(() => props.initialRole, next => {
  if (next && next !== roleMode.value) roleMode.value = next
})

watch(() => props.date, next => {
  if (next instanceof Date && next.getTime() !== selectedDate.value.getTime()) {
    selectDate(next)
  }
}, { immediate: true })

watch(selectedDate, value => emit('update:date', value))
watch(roleMode, value => emit('update:role', value))
watch(viewMode, value => emit('update:view', value))

watch(() => Boolean(balancePreview.value), active => {
  emit('update:balance-preview', active)
}, { immediate: true })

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
const inspectedId = ref(null)
const inspectedEntry = computed(() => allEntries.value.find(entry => entry.id === inspectedId.value) ?? null)
const inspectedStaff = computed(() => staffMap.value[inspectedEntry.value?.staffId])
const inspectedStatus = computed(() =>
  inspectedEntry.value ? effectiveStatus(inspectedEntry.value, todayKey.value, now.value) : 'confirmed',
)

const editorVisible = ref(false)
const editorDraft = ref(null)

function inspectEntry(entry) {
  inspectedId.value = entry.id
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

async function approveFromDetails(id) {
  if (await approveEntry(id)) detailsVisible.value = false
}

// === Dialog ยืนยันก่อนดำเนินการที่อันตราย (ยกเลิกการจอง / ลบช่วงไม่ว่าง / ปฏิเสธคำขอ / ยกเลิกการย้ายคิว) ===
const pendingConfirm = ref(null)
const confirmVisible = computed({
  get: () => Boolean(pendingConfirm.value),
  set: (value) => {
    if (!value) pendingConfirm.value = null
  },
})

function entryConfirmSummary(entry) {
  const isBlock = entry?.status === 'blocked'
  const title = localizeCalendarText(isBlock ? entry.name : (entry.service || entry.name))
  const person = staffMap.value[entry.staffId]?.name
  const timeRange = formatRange(entry.start, entry.end)
  const meta = [person, timeRange, entry.code].filter(Boolean).join(' · ')
  return { isBlock, title, meta }
}

function rejectFromDetails(id) {
  const entry = inspectedEntry.value?.id === id ? inspectedEntry.value : null
  const summary = entry ? entryConfirmSummary(entry) : { title: id, meta: '' }
  pendingConfirm.value = {
    kind: 'reject',
    id,
    severity: 'danger',
    title: t('confirmRejectTitle'),
    subtitle: t('confirmRejectSub'),
    targetTitle: summary.title,
    targetMeta: summary.meta,
    targetIcon: 'bi-x-octagon',
    warningDesc: t('confirmRejectDesc'),
    confirmLabel: t('confirmRejectBtn'),
  }
}

function deleteFromDetails(id) {
  const entry = inspectedEntry.value?.id === id ? inspectedEntry.value : null
  const summary = entry ? entryConfirmSummary(entry) : { isBlock: false, title: id, meta: '' }
  pendingConfirm.value = {
    kind: 'delete',
    id,
    severity: 'danger',
    title: summary.isBlock ? t('confirmDeleteBlockTitle') : t('confirmDeleteBookingTitle'),
    subtitle: summary.isBlock ? t('confirmDeleteBlockSub') : t('confirmDeleteBookingSub'),
    targetTitle: summary.title,
    targetMeta: summary.meta,
    targetIcon: summary.isBlock ? 'bi-slash-circle' : 'bi-calendar-x',
    warningDesc: summary.isBlock ? t('confirmDeleteBlockDesc') : t('confirmDeleteBookingDesc'),
    confirmLabel: summary.isBlock ? t('confirmDeleteBlockBtn') : t('confirmDeleteBookingBtn'),
  }
}

function requestDiscardDragDraft() {
  if (!hasPendingDrag.value) return
  pendingConfirm.value = {
    kind: 'discard-drag',
    severity: 'warn',
    title: t('confirmDiscardTitle'),
    subtitle: t('confirmDiscardSub'),
    targetTitle: t('confirmDiscardTarget', { count: pendingDragCount.value }),
    targetMeta: dateLabel.value,
    targetIcon: 'bi-arrow-counterclockwise',
    warningDesc: t('confirmDiscardDesc'),
    confirmLabel: t('confirmDiscardBtn'),
  }
}

// บันทึกไม่สำเร็จ = Dialog ยังเปิดอยู่ให้ลองใหม่
async function executePendingConfirm() {
  const current = pendingConfirm.value
  if (!current) return
  if (current.kind === 'discard-drag') {
    discardDragDraft()
  } else {
    const isDone = await (current.kind === 'reject' ? rejectEntry(current.id) : deleteEntry(current.id))
    if (!isDone) return
    detailsVisible.value = false
  }
  pendingConfirm.value = null
}
</script>

<template>
  <section
    class="appointment-calendar schedule-theme indigo-theme position-relative border rounded-3 bg-white overflow-hidden w-100"
    :aria-label="t('calendarRegion', { date: dateLabel })"
    :aria-busy="loading"
  >
    <template v-if="loading">
      <div class="schedule-toolbar schedule-toolbar-main border-bottom">
        <div class="toolbar-row-primary">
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
        <div class="toolbar-row-secondary">
          <Skeleton width="13.5rem" height="1.9rem" border-radius="0.45rem" />
          <Skeleton v-if="showRoleSwitch" width="7.5rem" height="1.9rem" border-radius="0.45rem" />
        </div>
      </div>

      <div class="p-3 d-flex flex-column gap-3">
        <div class="calendar-skeleton-cols">
          <div v-for="c in 6" :key="c" class="d-flex align-items-center gap-2">
            <Skeleton shape="circle" size="1.75rem" class="flex-shrink-0" />
            <Skeleton width="65%" height="0.8rem" border-radius="0.3rem" />
          </div>
        </div>
        <div v-for="row in 6" :key="row" class="calendar-skeleton-cols">
          <Skeleton v-for="col in 6" :key="col" width="100%" :height="(row + col) % 3 === 0 ? '3.4rem' : '2.2rem'" border-radius="0.45rem" />
        </div>
      </div>
    </template>

    <template v-else>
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
        <div class="d-flex align-items-center flex-wrap gap-2 mt-1">
          <span class="text-body-secondary" style="font-size: 0.72rem">
            {{ t('previewMeta', { date: dateLabel, count: balancePreview.moves.length }) }}
          </span>
          <template v-if="balancePreview.moves.length">
            <span
              class="preview-stat-pill"
              :class="balancePreview.afterStats.overloaded < balancePreview.beforeStats.overloaded ? 'is-improved' : ''"
            >
              {{ t('previewOverloadedPill', { before: balancePreview.beforeStats.overloaded, after: balancePreview.afterStats.overloaded }) }}
            </span>
            <span class="preview-stat-pill is-accent">
              {{ t('previewSpreadPill', { before: balancePreview.beforeStats.spread.toFixed(1), after: balancePreview.afterStats.spread.toFixed(1) }) }}
            </span>
          </template>
          <span v-else class="preview-stat-pill is-improved">
            {{ t('previewAlreadyBalanced') }}
          </span>
        </div>
      </div>

      <div class="d-flex align-items-center flex-wrap gap-2 ms-auto">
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
        <Button class="btn-plain" size="small" :label="t('discard')" :disabled="pending.saveMoves" @click="cancelAutoBalance" />
        <Button size="small" class="fw-bold px-4" :label="t('saveSchedule')" :loading="pending.saveMoves" @click="applyAutoBalance" />
      </div>
    </div>

    <!-- Toolbar ยืนยันการย้ายคิวด้วย Drag & Drop (ปรับหลายรายการก่อนแล้วค่อยกดบันทึก) -->
    <div v-else-if="hasPendingDrag" class="schedule-toolbar d-flex align-items-center justify-content-between flex-wrap gap-2 px-3 py-2 border-bottom">
      <div class="min-w-0">
        <div class="d-flex align-items-center flex-wrap gap-2">
          <h2 class="fw-bold mb-0" style="font-size: 1rem; color: var(--cz-text)">{{ t('dragDraftTitle') }}</h2>
          <span class="d-inline-flex align-items-center gap-1 fw-semibold" style="font-size: 0.72rem; color: var(--cz-text-muted)">
            <i class="bi bi-circle-fill" style="font-size: 0.38rem; color: #d97706" aria-hidden="true"></i>
            {{ t('unsavedBadge') }}
          </span>
        </div>
        <div class="text-body-secondary mt-1" style="font-size: 0.72rem">
          {{ t('previewMeta', { date: dateLabel, count: pendingDragCount }) }}
        </div>
      </div>

      <div class="d-flex align-items-center flex-wrap gap-2 ms-auto">
        <Button class="btn-plain" size="small" :label="t('undo')" :disabled="pending.saveMoves" @click="undoDragStep">
          <template #icon><i class="bi bi-arrow-counterclockwise me-1" aria-hidden="true"></i></template>
        </Button>
        <Button class="btn-plain" size="small" :label="t('discard')" :disabled="pending.saveMoves" @click="requestDiscardDragDraft" />
        <Button size="small" class="fw-bold px-4" :label="t('saveSchedule')" :loading="pending.saveMoves" @click="applyDragDraft" />
      </div>
    </div>

    <div v-else class="schedule-toolbar schedule-toolbar-main border-bottom" :class="{ 'is-single-row': !showRoleSwitch }">
      <!-- โหมดไม่มีปุ่มสลับบทบาท (สำหรับเว็บจริง): ยุบเหลือ 1 แถวสมดุลบนจอใหญ่ และแบ่งแถวอัตโนมัติบนจอแคบ -->
      <div v-if="!showRoleSwitch" class="toolbar-row-single">
        <div class="toolbar-date d-flex align-items-center gap-2 min-w-0">
          <div class="d-flex align-items-center gap-1 flex-shrink-0" role="group" :aria-label="t('dateNavAria')">
            <Button class="btn-plain nav-icon-button" size="small" :aria-label="t('prev')" @click="movePeriod(-1)">
              <template #icon><i class="bi bi-chevron-left" aria-hidden="true"></i></template>
            </Button>
            <Button class="btn-plain" size="small" :label="t('today')" @click="jumpToToday" />
            <Button class="btn-plain nav-icon-button" size="small" :aria-label="t('next')" @click="movePeriod(1)">
              <template #icon><i class="bi bi-chevron-right" aria-hidden="true"></i></template>
            </Button>
          </div>
          <h2 class="toolbar-date-title fw-bold mb-0 text-truncate">{{ dateLabel }}</h2>
        </div>

        <div class="toolbar-view d-flex align-items-center flex-shrink-0">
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
        </div>

        <span class="toolbar-divider" aria-hidden="true"></span>

        <div class="toolbar-actions d-flex align-items-center flex-wrap gap-2 flex-shrink-0">
          <Button
            v-if="roleMode === 'manager'"
            class="btn-plain"
            size="small"
            :label="t('autoBalance')"
            :disabled="viewMode !== 'day'"
            :title="viewMode !== 'day' ? t('autoBalanceDayOnly') : undefined"
            @click="startAutoBalance"
          />
          <Button
            v-if="roleMode === 'manager'"
            class="btn-plain"
            size="small"
            :label="t('blockTime')"
            @click="openCreateDialog('blocked')"
          />
          <Button size="small" class="fw-bold px-3" :label="t('newBooking')" @click="openCreateDialog('confirmed')" />
        </div>
      </div>

      <template v-else>
        <!-- แถวบน: นำทางวันที่ชิดซ้ายคงที่ + ปุ่ม Action หลักชิดขวาคงที่ -->
        <div class="toolbar-row-primary">
          <div class="toolbar-date d-flex align-items-center gap-2 min-w-0">
            <div class="d-flex align-items-center gap-1 flex-shrink-0" role="group" :aria-label="t('dateNavAria')">
              <Button class="btn-plain nav-icon-button" size="small" :aria-label="t('prev')" @click="movePeriod(-1)">
                <template #icon><i class="bi bi-chevron-left" aria-hidden="true"></i></template>
              </Button>
              <Button class="btn-plain" size="small" :label="t('today')" @click="jumpToToday" />
              <Button class="btn-plain nav-icon-button" size="small" :aria-label="t('next')" @click="movePeriod(1)">
                <template #icon><i class="bi bi-chevron-right" aria-hidden="true"></i></template>
              </Button>
            </div>
            <h2 class="toolbar-date-title fw-bold mb-0 text-truncate">{{ dateLabel }}</h2>
          </div>

          <div class="toolbar-actions d-flex align-items-center flex-wrap gap-2 flex-shrink-0">
            <Button
              v-if="roleMode === 'manager'"
              class="btn-plain"
              size="small"
              :label="t('autoBalance')"
              :disabled="viewMode !== 'day'"
              :title="viewMode !== 'day' ? t('autoBalanceDayOnly') : undefined"
              @click="startAutoBalance"
            />
            <Button
              v-if="roleMode === 'manager'"
              class="btn-plain"
              size="small"
              :label="t('blockTime')"
              @click="openCreateDialog('blocked')"
            />
            <Button size="small" class="fw-bold px-3" :label="t('newBooking')" @click="openCreateDialog('confirmed')" />
          </div>
        </div>

        <!-- แถวล่าง: มุมมองปฏิทินชิดซ้ายคงที่ + สลับบทบาทชิดขวาคงที่ -->
        <div class="toolbar-row-secondary">
          <div class="toolbar-view d-flex align-items-center flex-shrink-0">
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
          </div>

          <div class="toolbar-role d-flex align-items-center flex-shrink-0">
            <SelectButton
              v-model="roleMode"
              :options="roleOptions"
              option-label="label"
              option-value="id"
              :allow-empty="false"
              size="small"
              class="view-switch"
              :aria-label="t('roleAria')"
            />
          </div>
        </div>
      </template>
    </div>

    <CalendarDayView
      v-if="viewMode === 'day'"
      :staff-schedule="staffSchedule"
      :today-key="todayKey"
      :now="now"
      :current-minute="currentMinute"
      :drag-hover-target="dragHoverTarget"
      :role-mode="roleMode"
      :lunch="lunch"
      :preview-overlay="previewOverlay"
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
      :holiday-label="holidayLabel"
      :week-cell-data="weekCellData"
      :week-summary="weekSummary"
      :lunch="lunch"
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
      :lunch="lunch"
      @open-day="openDayFromOverview"
      @inspect-entry="inspectEntry"
    />

    <AppointmentDetailsDialog
      v-model:visible="detailsVisible"
      :entry="inspectedEntry"
      :status="inspectedStatus"
      :staff-member="inspectedStaff"
      :role-mode="roleMode"
      :approving="pending.approveEntry"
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
      :staff-list="people"
      :topics="topics"
      :departments="departments"
      :lunch="lunch"
    />

    <ConfirmActionDialog
      v-model:visible="confirmVisible"
      :title="pendingConfirm?.title || ''"
      :subtitle="pendingConfirm?.subtitle || ''"
      :target-title="pendingConfirm?.targetTitle || ''"
      :target-meta="pendingConfirm?.targetMeta || ''"
      :target-icon="pendingConfirm?.targetIcon || 'bi-exclamation-triangle'"
      :warning-desc="pendingConfirm?.warningDesc || ''"
      :confirm-label="pendingConfirm?.confirmLabel || ''"
      :severity="pendingConfirm?.severity || 'danger'"
      :loading="pending.rejectEntry || pending.deleteEntry"
      @confirm="executePendingConfirm"
    />
    </template>
  </section>
</template>

<style scoped>
.calendar-skeleton-cols {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 0.65rem;
  align-items: start;
}
section.appointment-calendar {
  display: block;
  min-width: 0;
  container-type: inline-size;
  container-name: calendar;
}

/* === แถบเครื่องมือปฏิทินแบบ 2 ชั้นตำแหน่งคงที่ (ปุ่มไม่ขยับเมื่อเปลี่ยนวัน/มุมมอง/ตัวกรอง/พับแถบข้าง) === */
.schedule-toolbar-main {
  display: flex;
  flex-direction: column;
  min-height: auto;
}

.toolbar-row-primary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 0.75rem;
  padding: 0.55rem 0.9rem;
}

.toolbar-row-single {
  display: flex;
  align-items: center;
  gap: 0.5rem 0.75rem;
  padding: 0.55rem 0.9rem;
}

.toolbar-row-single .toolbar-date {
  flex: 1 1 auto;
}

.toolbar-divider {
  width: 1px;
  height: 1.5rem;
  flex-shrink: 0;
  background: var(--cz-border);
}

.toolbar-date-title {
  font-size: 0.94rem;
  color: var(--cz-text);
  line-height: 1.25;
}

.toolbar-row-secondary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 0.75rem;
  padding: 0.4rem 0.9rem;
  border-top: 1px solid var(--cz-border);
  background: var(--cz-bg);
}

.schedule-toolbar :deep(.view-switch.p-selectbutton) {
  padding: 0.16rem;
  gap: 0.12rem;
}

.schedule-toolbar :deep(.view-switch .p-togglebutton) {
  min-width: auto;
  padding: 0;
  white-space: nowrap;
}

.schedule-toolbar :deep(.view-switch .p-togglebutton-content) {
  padding: 0.26rem 0.7rem;
  white-space: nowrap;
}

/* โหมดแถวเดียวเมื่อพื้นที่แคบกว่า 1020px: แยกแถวบน (วันที่ + มุมมอง) และแถวล่าง (ปุ่ม Action) */
@container calendar (max-width: 1020px) {
  .toolbar-row-single {
    flex-wrap: wrap;
    justify-content: space-between;
  }

  .toolbar-row-single .toolbar-divider {
    display: none;
  }

  .toolbar-row-single .toolbar-actions {
    flex: 1 1 100%;
    justify-content: flex-end;
    padding-top: 0.45rem;
    border-top: 1px solid var(--cz-border);
  }
}

/* จอแคบ (Tablet แคบ / มือถือ): แยกแถวอย่างเป็นระเบียบโดยไม่ตัดคำ */
@container calendar (max-width: 680px) {
  .toolbar-row-primary,
  .toolbar-row-single {
    flex-wrap: wrap;
    padding: 0.5rem 0.75rem;
  }

  .toolbar-date {
    flex: 1 1 100%;
  }

  .toolbar-actions,
  .toolbar-row-single .toolbar-actions {
    flex: 1 1 100%;
    justify-content: flex-start;
  }

  .toolbar-row-secondary {
    flex-wrap: wrap;
    padding: 0.45rem 0.75rem;
  }
}

@container calendar (max-width: 480px) {
  .toolbar-view,
  .toolbar-role {
    flex: 1 1 100%;
  }

  .toolbar-view :deep(.p-selectbutton),
  .toolbar-role :deep(.p-selectbutton) {
    display: flex;
    width: 100%;
  }

  .toolbar-view :deep(.p-togglebutton),
  .toolbar-role :deep(.p-togglebutton) {
    flex: 1 1 0;
  }

  .toolbar-view :deep(.p-togglebutton-content) {
    padding: 0.26rem 0.35rem;
    font-size: 0.72rem;
  }
}

.preview-stat-pill {
  display: inline-flex;
  align-items: center;
  padding: 0.1rem 0.5rem;
  border: 1px solid var(--cz-border);
  border-radius: 999px;
  background: var(--cz-bg-subtle);
  color: var(--cz-text-body);
  font-size: 0.67rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.preview-stat-pill.is-improved {
  border-color: var(--load-normal-border, #a7f3d0);
  background: var(--load-normal-bg, #ecfdf5);
  color: var(--load-normal-text, #047857);
}

.preview-stat-pill.is-accent {
  border-color: var(--cz-accent-border);
  background: var(--cz-accent-soft);
  color: var(--cz-accent-text);
}

:global(.customize-dark .preview-stat-pill.is-improved) {
  border-color: rgba(52, 211, 153, 0.35);
  background: rgba(16, 185, 129, 0.16);
  color: #6ee7b7;
}
</style>
