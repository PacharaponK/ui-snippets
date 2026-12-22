<script setup>
import { computed } from 'vue'
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import DatePicker from 'primevue/datepicker'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import Tag from 'primevue/tag'
import { createTranslator, customizeLocale, overlayThemeClass } from '../shared/customizeLocale.js'
import { formatShortDateRange, resolveLocalizedText } from './settingsSeedData.js'

const props = defineProps({
  /** ข้อมูลการมอบหมายผู้จัดการชั่วคราวที่กำลังมีผล (หรือ null) */
  activeDelegation: { type: Object, default: null },
  /** ข้อมูลล่ามที่กำลังรับมอบหมาย */
  activeStaff: { type: Object, default: null },
  /** จำนวนวันของการมอบหมายปัจจุบัน */
  activeDays: { type: Number, default: 0 },
  /** รายชื่อล่ามทั้งหมดให้เลือก */
  staffOptions: { type: Array, required: true },
  /** จำนวนวันที่คำนวณจากช่วงวันที่ในฟอร์ม */
  durationDays: { type: Number, default: 0 },
  /** กำลังบันทึกหรือยกเลิกการมอบหมาย (แสดง loading บนปุ่ม) */
  saving: { type: Boolean, default: false },
})

const staffId = defineModel('staffId', { type: String, default: '' })
const note = defineModel('note', { type: String, default: '' })
const startDate = defineModel('startDate', { type: [Date, null], default: null })
const endDate = defineModel('endDate', { type: [Date, null], default: null })

const emit = defineEmits(['save', 'reset', 'revoke'])

const t = createTranslator('ActingManagerCard')

const activeRangeText = computed(() => (
  props.activeDelegation
    ? formatShortDateRange(
        props.activeDelegation.startDateKey,
        props.activeDelegation.endDateKey,
        customizeLocale.value,
      )
    : ''
))

const activeNoteText = computed(() => (
  props.activeDelegation ? resolveLocalizedText(props.activeDelegation.note, customizeLocale.value) : ''
))

const selectedStaffOption = computed(() =>
  props.staffOptions.find(person => person.id === staffId.value) ?? null,
)
</script>

<template>
  <section class="settings-card bg-white border rounded-3 overflow-hidden" :aria-label="t('heading')">
    <div class="p-3 p-sm-4 d-flex flex-column gap-3">
      <!-- หัวข้อการ์ด -->
      <div class="d-flex align-items-start align-items-sm-center justify-content-between flex-wrap flex-lg-nowrap gap-2">
        <div class="min-w-0">
          <h3 class="settings-card-title fw-bold mb-1">{{ t('heading') }}</h3>
          <p class="settings-card-sub mb-0">{{ t('subtitle') }}</p>
        </div>
        <Tag
          :value="activeDelegation ? t('activeCountBadge') : t('noneActiveBadge')"
          class="status-pill flex-shrink-0"
          :data-tone="activeDelegation ? 'available' : 'neutral'"
        />
      </div>

      <!-- แถบสถานะผู้จัดการชั่วคราวที่กำลังมีผล -->
      <div
        v-if="activeDelegation && activeStaff"
        class="active-delegation-banner rounded-3 px-3 py-3 d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3"
      >
        <div class="d-flex align-items-center gap-3 min-w-0">
          <Avatar
            :label="activeStaff.initials"
            shape="circle"
            class="staff-avatar flex-shrink-0"
            :style="{
              width: '2.5rem',
              height: '2.5rem',
              fontSize: '0.78rem',
              '--avatar-fill': activeStaff.color,
              '--avatar-text': activeStaff.textColor,
              '--avatar-ring': activeStaff.ring,
            }"
            aria-hidden="true"
          />
          <div class="min-w-0">
            <div class="d-flex align-items-center flex-wrap gap-2">
              <span class="active-person-name fw-bold">{{ activeStaff.name }}</span>
              <Tag :value="t('actingRoleTag')" class="status-pill status-pill-xs" data-tone="primary" data-dot="false" />
              <Tag :value="t('activeNowTag')" class="status-pill status-pill-xs" data-tone="available" />
            </div>
            <div class="active-person-meta mt-1">
              {{ t('activeDateSummary', { range: activeRangeText, days: activeDays }) }}
            </div>
            <div v-if="activeNoteText" class="active-person-note mt-1">
              {{ t('notePrefix', { note: activeNoteText }) }}
            </div>
          </div>
        </div>

        <Button
          type="button"
          size="small"
          :label="t('revokeBtn')"
          class="btn-outline-danger-soft revoke-btn flex-shrink-0"
          :loading="saving"
          @click="emit('revoke')"
        >
          <template #icon><i class="bi bi-x-circle me-1" aria-hidden="true"></i></template>
        </Button>
      </div>

      <!-- ฟอร์มกำหนดผู้จัดการชั่วคราว -->
      <div class="row g-3">
        <div class="col-12 col-md-6">
          <label class="form-label settings-field-label" for="acting-staff-select">{{ t('interpreterLabel') }} *</label>
          <Select
            v-model="staffId"
            input-id="acting-staff-select"
            :options="staffOptions"
            option-label="name"
            option-value="id"
            :placeholder="t('interpreterPlaceholder')"
            :overlay-class="overlayThemeClass()"
            class="w-100"
          >
            <template #value="{ placeholder }">
              <div v-if="selectedStaffOption" class="d-flex align-items-center gap-2 min-w-0">
                <Avatar
                  :label="selectedStaffOption.initials"
                  shape="circle"
                  class="staff-avatar"
                  :style="{
                    width: '1.45rem',
                    height: '1.45rem',
                    fontSize: '0.58rem',
                    '--avatar-fill': selectedStaffOption.color,
                    '--avatar-text': selectedStaffOption.textColor,
                  }"
                  aria-hidden="true"
                />
                <span class="text-truncate">{{ selectedStaffOption.name }} · {{ t('availableSuffix') }}</span>
              </div>
              <span v-else>{{ placeholder }}</span>
            </template>
            <template #option="{ option }">
              <div class="d-flex align-items-center gap-2">
                <Avatar
                  :label="option.initials"
                  shape="circle"
                  class="staff-avatar"
                  :style="{
                    width: '1.45rem',
                    height: '1.45rem',
                    fontSize: '0.58rem',
                    '--avatar-fill': option.color,
                    '--avatar-text': option.textColor,
                  }"
                  aria-hidden="true"
                />
                <span>{{ option.name }}</span>
              </div>
            </template>
          </Select>
        </div>

        <div class="col-12 col-md-6">
          <label class="form-label settings-field-label" for="acting-note-input">{{ t('noteLabel') }}</label>
          <InputText
            id="acting-note-input"
            v-model="note"
            :placeholder="t('notePlaceholder')"
            class="w-100"
          />
        </div>

        <div class="col-12 col-sm-6 col-md-5">
          <label class="form-label settings-field-label" for="acting-start-date">{{ t('startDateLabel') }} *</label>
          <DatePicker
            v-model="startDate"
            input-id="acting-start-date"
            date-format="dd/mm/yy"
            show-icon
            icon-display="input"
            :panel-class="overlayThemeClass()"
            :placeholder="t('datePlaceholder')"
            class="w-100"
          />
        </div>

        <div class="col-12 col-sm-6 col-md-5">
          <label class="form-label settings-field-label" for="acting-end-date">{{ t('endDateLabel') }} *</label>
          <DatePicker
            v-model="endDate"
            input-id="acting-end-date"
            date-format="dd/mm/yy"
            show-icon
            icon-display="input"
            :min-date="startDate || undefined"
            :panel-class="overlayThemeClass()"
            :placeholder="t('datePlaceholder')"
            class="w-100"
          />
        </div>

        <div class="col-12 col-md-2">
          <span class="form-label settings-field-label d-block">{{ t('durationLabel') }}</span>
          <div
            class="duration-readout w-100 rounded-2 d-flex align-items-center justify-content-center gap-1 px-2"
            :class="durationDays > 0 ? 'has-value' : 'is-empty'"
            role="status"
            aria-live="polite"
          >
            <i v-if="durationDays > 0" class="bi bi-calendar-range duration-icon" aria-hidden="true"></i>
            <span>{{ durationDays > 0 ? t('durationDays', { days: durationDays }) : t('durationInvalid') }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="settings-card-footer border-top px-3 px-sm-4 py-3 d-flex align-items-center justify-content-between flex-wrap flex-lg-nowrap gap-2">
      <span class="settings-footer-note min-w-0">{{ t('footerNote') }}</span>
      <div class="d-flex align-items-center gap-2 flex-shrink-0">
        <Button type="button" size="small" :label="t('clearBtn')" class="btn-plain" @click="emit('reset')" />
        <Button type="button" size="small" :label="t('saveBtn')" :loading="saving" @click="emit('save')">
          <template #icon><i class="bi bi-check2 me-1" aria-hidden="true"></i></template>
        </Button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.settings-card {
  border-color: var(--cz-border, #e2e8f0) !important;
  background: var(--cz-bg, #ffffff);
}

.settings-card-title {
  color: var(--cz-text, #0f172a);
  font-size: 0.95rem;
}

.settings-card-sub,
.settings-footer-note {
  color: var(--cz-text-muted, #64748b);
  font-size: 0.76rem;
}

.settings-field-label {
  color: var(--cz-text-body, #334155);
  font-size: 0.75rem;
  font-weight: 600;
  margin-bottom: 0.35rem;
}

.settings-card-footer {
  background: var(--cz-bg-subtle, #f8fafc);
  border-top-color: var(--cz-border, #e2e8f0) !important;
}

.active-delegation-banner {
  border: 1px solid #c7d2fe;
  background: #f5f7ff;
}

.active-person-name {
  color: var(--cz-text, #0f172a);
  font-size: 0.85rem;
}

.active-person-meta {
  color: var(--cz-text-body, #334155);
  font-size: 0.74rem;
  font-weight: 500;
}

.active-person-note {
  color: var(--cz-text-muted, #64748b);
  font-size: 0.72rem;
}

.revoke-btn.p-button {
  min-height: 2.125rem;
  padding-inline: 0.85rem;
  box-shadow: 0 1px 2px rgb(15 23 42 / 0.04);
}

.duration-readout {
  min-height: 2.625rem;
  border: 1px dashed var(--cz-border-strong, #cbd5e1);
  background: var(--cz-bg-subtle, #f8fafc);
  color: var(--cz-text-subtle, #94a3b8);
  font-size: 0.78rem;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  user-select: none;
}

.duration-readout.has-value {
  border-style: solid;
  border-color: var(--cz-border, #e2e8f0);
  background: var(--cz-bg-muted, #f1f5f9);
  color: var(--cz-text, #0f172a);
  font-weight: 600;
}

.duration-icon {
  color: var(--cz-accent-text, #4338ca);
  font-size: 0.76rem;
}

:global(.customize-dark .active-delegation-banner) {
  border-color: #434c8c;
  background: #232852;
}

:global(.customize-dark .duration-readout) {
  border-color: var(--cz-border-strong);
  background: var(--cz-bg-subtle);
  color: var(--cz-text-muted);
}

:global(.customize-dark .duration-readout.has-value) {
  border-color: var(--cz-border);
  background: var(--cz-bg-muted);
  color: var(--cz-text);
}
</style>
