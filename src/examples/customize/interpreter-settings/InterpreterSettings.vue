<script setup>
import { computed, ref, toRef, watch } from 'vue'
import { useToast } from 'primevue/usetoast'
import ConfirmActionDialog from '../shared/ConfirmActionDialog.vue'
import { createTranslator, customizeLocale } from '../shared/customizeLocale.js'
import '../shared/tokens.css'
import ActingManagerCard from './ActingManagerCard.vue'
import LunchSlotCard from './LunchSlotCard.vue'
import ProfileSettingsCard from './ProfileSettingsCard.vue'
import SpecialHolidaysCard from './SpecialHolidaysCard.vue'
import { formatHolidayDateBadge, formatShortDateRange, resolveLocalizedText } from './settingsHelpers.js'
import { useInterpreterSettings } from './useInterpreterSettings.js'

const props = defineProps({
  /** รหัสช่วงเวลาพักกลางวันที่ใช้งานอยู่ (ต้องตรงกับ id ใน lunchSlots) */
  initialLunchSlotId: { type: String, default: '' },
  /** ตัวเลือกช่วงเวลาพักกลางวันทั้งหมด ({ id, round, start, end, minutes }[]) */
  lunchSlots: { type: Array, default: () => [] },
  /** รายการวันหยุดพิเศษเริ่มต้น */
  initialHolidays: { type: Array, default: () => [] },
  /** ข้อมูลผู้จัดการชั่วคราวที่กำลังมีผล (ส่ง null หากยังไม่มี) */
  initialDelegation: { type: Object, default: null },
  /** ข้อมูลโปรไฟล์ผู้จัดการเริ่มต้น */
  initialProfile: {
    type: Object,
    default: () => ({ displayName: '', email: '', role: '', photoUrl: '', updatedTimeLabel: '' }),
  },
  /** รายชื่อล่ามที่สามารถมอบหมายเป็นผู้จัดการชั่วคราวได้ */
  staffList: { type: Array, default: () => [] },
  /**
   * ค่าเริ่มต้นของฟอร์ม (ไม่บังคับ) — ค่าเริ่มต้นคือ {} (ฟอร์มว่าง, วันหยุดใหม่ = วันนี้)
   * รองรับ { holidayDateKey, delegation: { staffId, startDateKey, endDateKey } }
   */
  formDefaults: { type: Object, default: () => ({}) },
  /**
   * ฟังก์ชัน async สำหรับบันทึกจริง (ไม่บังคับ) — ถ้าส่งมา หน้าจอจะรอผลก่อนอัปเดต
   * และแสดงข้อความ "บันทึกไม่สำเร็จ" ถ้าฟังก์ชัน throw
   * { saveLunchSlot, addHoliday, removeHoliday, saveDelegation, revokeDelegation, saveProfile }
   */
  actions: { type: Object, default: null },
  /** แสดงโครงร่าง Skeleton ระหว่างรอโหลดข้อมูลตั้งต้นจาก API */
  loading: { type: Boolean, default: false },
})

const emit = defineEmits([
  'save-lunch-slot',
  'change-holidays',
  'add-holiday',
  'remove-holiday',
  'save-delegation',
  'revoke-delegation',
  'save-profile',
  'action-error',
])

const t = createTranslator('InterpreterSettings')
const toast = useToast()

function toastSummaryFor(severity) {
  if (severity === 'error') return t('toastError')
  if (severity === 'warn') return t('toastWarn')
  if (severity === 'info') return t('toastInfo')
  return t('toastSuccess')
}

const {
  staffOptions,
  lunchSlots,
  notice,
  noticeText,
  clearNotice,
  pending,
  hydrate,
  savedLunchSlotId,
  selectedLunchSlotId,
  isLunchDirty,
  saveLunchSlot,
  sortedHolidays,
  newHolidayDate,
  newHolidayName,
  addHoliday,
  removeHoliday,
  activeDelegation,
  activeDelegationStaff,
  activeDelegationDays,
  delegationStaffId,
  delegationNote,
  delegationStartDate,
  delegationEndDate,
  delegationDurationDays,
  resetDelegationForm,
  saveDelegation,
  revokeDelegation,
  savedProfile,
  draftDisplayName,
  draftPhotoUrl,
  isProfileDirty,
  updatedLabel,
  setProfilePhoto,
  removeProfilePhoto,
  cancelProfileDraft,
  saveProfile,
} = useInterpreterSettings({
  initialLunchSlotId: props.initialLunchSlotId,
  initialHolidays: props.initialHolidays,
  initialDelegation: props.initialDelegation,
  initialProfile: props.initialProfile,
  staffList: toRef(props, 'staffList'),
  lunchSlots: toRef(props, 'lunchSlots'),
  formDefaults: props.formDefaults,
  actions: props.actions,
  onSaveLunchSlot: payload => emit('save-lunch-slot', payload),
  onChangeHolidays: payload => emit('change-holidays', payload),
  onAddHoliday: payload => emit('add-holiday', payload),
  onRemoveHoliday: payload => emit('remove-holiday', payload),
  onSaveDelegation: payload => emit('save-delegation', payload),
  onRevokeDelegation: payload => emit('revoke-delegation', payload),
  onSaveProfile: payload => emit('save-profile', payload),
  onActionError: payload => emit('action-error', payload),
})

// แสดงการแจ้งเตือนผ่าน PrimeVue Toast (useToast) ทุกครั้งที่บันทึกหรือเกิดข้อผิดพลาด
watch(notice, (next) => {
  if (!next || !noticeText.value) return
  toast.add({
    severity: next.severity || 'info',
    summary: toastSummaryFor(next.severity),
    detail: noticeText.value,
    life: next.severity === 'error' ? 4500 : 3200,
  })
  clearNotice()
})

// === Dialog ยืนยันก่อนดำเนินการที่อันตราย (ลบวันหยุด / ยกเลิกผู้จัดการชั่วคราว / ลบรูปโปรไฟล์) ===
const pendingConfirm = ref(null) // { kind: 'remove-holiday' | 'revoke-delegation' | 'remove-photo', id?, title, subtitle, targetTitle, targetMeta, targetIcon, warningDesc, confirmLabel }
const confirmVisible = computed({
  get: () => Boolean(pendingConfirm.value),
  set: (value) => {
    if (!value) pendingConfirm.value = null
  },
})
const confirmLoading = computed(() => {
  const kind = pendingConfirm.value?.kind
  if (kind === 'remove-holiday') return Boolean(pending.holidayRemoveId)
  if (kind === 'revoke-delegation') return pending.delegation
  return false
})

function requestRemoveHoliday(id) {
  const target = sortedHolidays.value.find(item => item.id === id)
  if (!target) return
  const badge = formatHolidayDateBadge(target.dateKey, customizeLocale.value)
  pendingConfirm.value = {
    kind: 'remove-holiday',
    id,
    title: t('confirmRemoveHolidayTitle'),
    subtitle: t('confirmRemoveHolidaySub'),
    targetTitle: resolveLocalizedText(target.name, customizeLocale.value),
    targetMeta: badge.fullDate,
    targetIcon: 'bi-calendar-event',
    warningDesc: t('confirmRemoveHolidayDesc'),
    confirmLabel: t('confirmRemoveHolidayBtn'),
  }
}

function requestRevokeDelegation() {
  if (!activeDelegation.value) return
  const range = formatShortDateRange(
    activeDelegation.value.startDateKey,
    activeDelegation.value.endDateKey,
    customizeLocale.value,
  )
  pendingConfirm.value = {
    kind: 'revoke-delegation',
    title: t('confirmRevokeTitle'),
    subtitle: t('confirmRevokeSub'),
    targetTitle: activeDelegationStaff.value?.name || activeDelegation.value.staffId,
    targetMeta: t('confirmRevokeMeta', { range, days: activeDelegationDays.value }),
    targetIcon: 'bi-person-badge',
    warningDesc: t('confirmRevokeDesc'),
    confirmLabel: t('confirmRevokeBtn'),
  }
}

function requestRemoveProfilePhoto() {
  if (!draftPhotoUrl.value) return
  pendingConfirm.value = {
    kind: 'remove-photo',
    title: t('confirmRemovePhotoTitle'),
    subtitle: t('confirmRemovePhotoSub'),
    targetTitle: draftDisplayName.value.trim() || savedProfile.value.displayName || t('confirmRemovePhotoTitle'),
    targetMeta: t('confirmRemovePhotoMeta'),
    targetIcon: 'bi-person-circle',
    warningDesc: t('confirmRemovePhotoDesc'),
    confirmLabel: t('confirmRemovePhotoBtn'),
  }
}

async function executePendingConfirm() {
  const current = pendingConfirm.value
  if (!current) return
  if (current.kind === 'remove-holiday') {
    await removeHoliday(current.id)
  } else if (current.kind === 'revoke-delegation') {
    await revokeDelegation()
  } else if (current.kind === 'remove-photo') {
    removeProfilePhoto()
  }
  pendingConfirm.value = null
}

// เมื่อโหลดข้อมูลเสร็จ (loading: true → false) ให้ซิงก์ค่า initial-* ที่เพิ่งได้รับจาก API เข้าสู่ state
watch(() => props.loading, (isLoading, wasLoading) => {
  if (wasLoading && !isLoading) {
    hydrate({
      initialLunchSlotId: props.initialLunchSlotId,
      initialHolidays: props.initialHolidays,
      initialDelegation: props.initialDelegation,
      initialProfile: props.initialProfile,
    })
  }
})
</script>

<template>
  <section class="interpreter-settings indigo-theme w-100 d-grid gap-3" :aria-label="t('sectionAria')" :aria-busy="loading">
    <!-- กริด 2 คอลัมน์เต็มหน้าตาม Penpot: ซ้าย 3 การ์ดระบบงาน / ขวา การ์ดโปรไฟล์ (รองรับ Container Query ทุกขนาด) -->
    <div class="settings-layout">
      <div class="settings-main-col min-w-0 d-flex flex-column gap-3">
        <LunchSlotCard
          :selected-id="selectedLunchSlotId"
          :saved-id="savedLunchSlotId"
          :dirty="isLunchDirty"
          :slots="lunchSlots"
          :saving="pending.lunch"
          :loading="loading"
          @select="selectedLunchSlotId = $event"
          @save="saveLunchSlot"
        />

        <SpecialHolidaysCard
          v-model:new-date="newHolidayDate"
          v-model:new-name="newHolidayName"
          :holidays="sortedHolidays"
          :adding="pending.holidayAdd"
          :removing-id="pending.holidayRemoveId"
          :loading="loading"
          @add="addHoliday"
          @remove="requestRemoveHoliday"
        />

        <ActingManagerCard
          v-model:staff-id="delegationStaffId"
          v-model:note="delegationNote"
          v-model:start-date="delegationStartDate"
          v-model:end-date="delegationEndDate"
          :active-delegation="activeDelegation"
          :active-staff="activeDelegationStaff"
          :active-days="activeDelegationDays"
          :staff-options="staffOptions"
          :duration-days="delegationDurationDays"
          :saving="pending.delegation"
          :loading="loading"
          @save="saveDelegation"
          @reset="resetDelegationForm"
          @revoke="requestRevokeDelegation"
        />
      </div>

      <div class="settings-profile-col min-w-0">
        <ProfileSettingsCard
          v-model:display-name="draftDisplayName"
          v-model:photo-url="draftPhotoUrl"
          :profile="savedProfile"
          :dirty="isProfileDirty"
          :updated-label="updatedLabel"
          :saving="pending.profile"
          :loading="loading"
          @save="saveProfile"
          @cancel="cancelProfileDraft"
          @upload-photo="setProfilePhoto"
          @remove-photo="requestRemoveProfilePhoto"
        />
      </div>
    </div>

    <ConfirmActionDialog
      v-model:visible="confirmVisible"
      :title="pendingConfirm?.title || ''"
      :subtitle="pendingConfirm?.subtitle || ''"
      :target-title="pendingConfirm?.targetTitle || ''"
      :target-meta="pendingConfirm?.targetMeta || ''"
      :target-icon="pendingConfirm?.targetIcon || 'bi-exclamation-triangle'"
      :warning-desc="pendingConfirm?.warningDesc || ''"
      :confirm-label="pendingConfirm?.confirmLabel || ''"
      :loading="confirmLoading"
      @confirm="executePendingConfirm"
    />
  </section>
</template>

<style scoped>
section.interpreter-settings {
  display: grid;
  container-type: inline-size;
  container-name: settings-page;
  grid-template-columns: minmax(0, 1fr);
  min-width: 0;
}

.settings-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
  align-items: stretch;
  min-width: 0;
}

/* บนหน้าจอ 1 คอลัมน์ (Tablet / Mobile) แสดงการ์ดจัดการโปรไฟล์ไว้บนสุดก่อนการตั้งค่าระบบ */
.settings-profile-col {
  order: -1;
}

@container settings-page (min-width: 980px) {
  .settings-layout {
    grid-template-columns: minmax(0, 1.85fr) minmax(18.5rem, 1fr);
  }

  .settings-profile-col {
    order: 0;
  }
}

@container settings-page (min-width: 1320px) {
  .settings-layout {
    grid-template-columns: minmax(0, 2.2fr) minmax(21rem, 1fr);
  }
}

/* ขนาดฟอนต์และความสูงมาตรฐานของ Input / Select / DatePicker ให้สมดุลกับหัวข้อและช่องอ่านอย่างเดียว */
.interpreter-settings :deep(.p-inputtext),
.interpreter-settings :deep(.p-select),
.interpreter-settings :deep(.p-datepicker-input) {
  border-radius: 0.5rem;
  font-size: 0.82rem;
}

.interpreter-settings :deep(.p-inputtext:not(.p-select-label)),
.interpreter-settings :deep(.p-select),
.interpreter-settings :deep(.p-datepicker-input) {
  min-height: 2.375rem;
}

.interpreter-settings :deep(.p-inputtext:not(.p-select-label)),
.interpreter-settings :deep(.p-datepicker-input) {
  padding-block: 0.42rem;
}

.interpreter-settings :deep(.p-select .p-select-label) {
  display: flex;
  align-items: center;
  padding: 0.42rem 0.75rem;
  font-size: 0.82rem;
}

.interpreter-settings :deep(.p-select .p-select-dropdown) {
  width: 2.25rem;
}

.interpreter-settings :deep(.p-datepicker-input-icon-container) {
  font-size: 0.8rem;
}
</style>
