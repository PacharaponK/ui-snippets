<script setup>
import { toRef, watch } from 'vue'
import Message from 'primevue/message'
import { createTranslator } from '../shared/customizeLocale.js'
import { staff } from '../shared/scheduleData.js'
import '../shared/tokens.css'
import ActingManagerCard from './ActingManagerCard.vue'
import LunchSlotCard from './LunchSlotCard.vue'
import ProfileSettingsCard from './ProfileSettingsCard.vue'
import SpecialHolidaysCard from './SpecialHolidaysCard.vue'
import {
  defaultActiveDelegation,
  defaultFormValues,
  defaultLunchSlotId,
  defaultManagerProfile,
  defaultSpecialHolidays,
  lunchSlotOptions,
} from './settingsSeedData.js'
import { useInterpreterSettings } from './useInterpreterSettings.js'

const props = defineProps({
  /** รหัสช่วงเวลาพักกลางวันที่ใช้งานอยู่ (ต้องตรงกับ id ใน lunchSlots) */
  initialLunchSlotId: { type: String, default: defaultLunchSlotId },
  /** ตัวเลือกช่วงเวลาพักกลางวันทั้งหมด ({ id, round, start, end, minutes }[]) */
  lunchSlots: { type: Array, default: () => lunchSlotOptions },
  /** รายการวันหยุดพิเศษเริ่มต้น */
  initialHolidays: { type: Array, default: () => defaultSpecialHolidays },
  /** ข้อมูลผู้จัดการชั่วคราวที่กำลังมีผล (ส่ง null หากยังไม่มี) */
  initialDelegation: { type: Object, default: () => defaultActiveDelegation },
  /** ข้อมูลโปรไฟล์ผู้จัดการเริ่มต้น */
  initialProfile: { type: Object, default: () => defaultManagerProfile },
  /** รายชื่อล่ามที่สามารถมอบหมายเป็นผู้จัดการชั่วคราวได้ */
  staffList: { type: Array, default: () => staff },
  /**
   * ค่าเริ่มต้นของฟอร์ม ({ holidayDateKey, delegation: { staffId, startDateKey, endDateKey } })
   * ค่า default เป็นข้อมูล demo — ใช้งานจริงส่ง {} เพื่อเริ่มฟอร์มว่าง
   */
  formDefaults: { type: Object, default: () => defaultFormValues },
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
    <Message v-if="noticeText && !loading" :severity="notice.severity" closable @close="clearNotice">
      {{ noticeText }}
    </Message>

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
          @remove="removeHoliday"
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
          @revoke="revokeDelegation"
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
          @remove-photo="removeProfilePhoto"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
.interpreter-settings {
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

.interpreter-settings :deep(.p-message),
.interpreter-settings :deep(.p-message-content),
.interpreter-settings :deep(.p-message-text) {
  min-width: 0;
  max-width: 100%;
  overflow-wrap: anywhere;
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
