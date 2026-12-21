<script setup>
import { toRef } from 'vue'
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
  defaultLunchSlotId,
  defaultManagerProfile,
  defaultSpecialHolidays,
} from './settingsSeedData.js'
import { useInterpreterSettings } from './useInterpreterSettings.js'

const props = defineProps({
  /** รหัสช่วงเวลาพักกลางวันเริ่มต้น ('slot-1' | 'slot-2' | 'slot-3') */
  initialLunchSlotId: { type: String, default: defaultLunchSlotId },
  /** รายการวันหยุดพิเศษเริ่มต้น */
  initialHolidays: { type: Array, default: () => defaultSpecialHolidays },
  /** ข้อมูลผู้จัดการชั่วคราวที่กำลังมีผล (ส่ง null หากยังไม่มี) */
  initialDelegation: { type: Object, default: () => defaultActiveDelegation },
  /** ข้อมูลโปรไฟล์ผู้จัดการเริ่มต้น */
  initialProfile: { type: Object, default: () => defaultManagerProfile },
  /** รายชื่อล่ามที่สามารถมอบหมายเป็นผู้จัดการชั่วคราวได้ */
  staffList: { type: Array, default: () => staff },
})

const emit = defineEmits([
  'save-lunch-slot',
  'change-holidays',
  'save-delegation',
  'save-profile',
])

const t = createTranslator('InterpreterSettings')

const {
  staffOptions,
  notice,
  noticeText,
  clearNotice,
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
  draftAvatarColorId,
  draftPhotoUrl,
  activeSwatch,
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
  onSaveLunchSlot: payload => emit('save-lunch-slot', payload),
  onChangeHolidays: payload => emit('change-holidays', payload),
  onSaveDelegation: payload => emit('save-delegation', payload),
  onSaveProfile: payload => emit('save-profile', payload),
})
</script>

<template>
  <section class="interpreter-settings indigo-theme w-100 d-grid gap-3" :aria-label="t('sectionAria')">
    <Message v-if="noticeText" :severity="notice.severity" closable @close="clearNotice">
      {{ noticeText }}
    </Message>

    <!-- กริด 2 คอลัมน์เต็มหน้าตาม Penpot: ซ้าย 3 การ์ดระบบงาน / ขวา การ์ดโปรไฟล์ -->
    <div class="row g-3 align-items-stretch">
      <div class="col-12 col-xl-8 min-w-0 d-flex flex-column gap-3">
        <LunchSlotCard
          :selected-id="selectedLunchSlotId"
          :saved-id="savedLunchSlotId"
          :dirty="isLunchDirty"
          @select="selectedLunchSlotId = $event"
          @save="saveLunchSlot"
        />

        <SpecialHolidaysCard
          v-model:new-date="newHolidayDate"
          v-model:new-name="newHolidayName"
          :holidays="sortedHolidays"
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
          @save="saveDelegation"
          @reset="resetDelegationForm"
          @revoke="revokeDelegation"
        />
      </div>

      <div class="col-12 col-xl-4 min-w-0">
        <ProfileSettingsCard
          v-model:display-name="draftDisplayName"
          v-model:avatar-color-id="draftAvatarColorId"
          v-model:photo-url="draftPhotoUrl"
          :profile="savedProfile"
          :active-swatch="activeSwatch"
          :dirty="isProfileDirty"
          :updated-label="updatedLabel"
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
  grid-template-columns: minmax(0, 1fr);
  min-width: 0;
}

.interpreter-settings :deep(.p-message),
.interpreter-settings :deep(.p-message-content),
.interpreter-settings :deep(.p-message-text) {
  min-width: 0;
  max-width: 100%;
  overflow-wrap: anywhere;
}
</style>
