<script setup>
import { computed } from 'vue'
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import DatePicker from 'primevue/datepicker'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import Skeleton from 'primevue/skeleton'
import Tag from 'primevue/tag'
import { createTranslator, customizeLocale, overlayThemeClass } from '../shared/customizeLocale.js'
import { formatShortDateRange, resolveLocalizedText } from './settingsHelpers.js'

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
  /** แสดง Skeleton ระหว่างรอโหลดข้อมูล */
  loading: { type: Boolean, default: false },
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
  <section class="settings-card acting-card bg-white border rounded-3 overflow-hidden" :aria-label="t('heading')" :aria-busy="loading">
    <template v-if="loading">
      <div class="acting-card-body d-flex flex-column gap-3">
        <div class="d-flex align-items-start justify-content-between flex-wrap gap-2">
          <div class="acting-header-copy d-flex align-items-start gap-2 min-w-0">
            <Skeleton width="2rem" height="2rem" border-radius="0.5rem" class="flex-shrink-0" />
            <div class="d-flex flex-column gap-2 flex-grow-1 min-w-0">
              <Skeleton width="11.5rem" height="1.15rem" border-radius="0.4rem" />
              <Skeleton width="min(26rem, 92%)" height="0.82rem" border-radius="0.35rem" />
            </div>
          </div>
          <Skeleton width="9rem" height="1.55rem" border-radius="999px" />
        </div>

        <div class="active-delegation-banner active-delegation-skeleton rounded-3 p-3">
          <div class="d-flex align-items-center gap-3 flex-grow-1 min-w-0">
            <Skeleton shape="circle" size="2.5rem" class="flex-shrink-0" />
            <div class="d-flex flex-column gap-2 flex-grow-1 min-w-0">
              <Skeleton width="min(14rem, 75%)" height="0.95rem" border-radius="0.35rem" />
              <Skeleton width="min(18rem, 90%)" height="0.78rem" border-radius="0.35rem" />
            </div>
          </div>
          <Skeleton width="8.5rem" height="2.125rem" border-radius="0.5rem" class="revoke-skeleton flex-shrink-0" />
        </div>

        <div class="acting-form-grid">
          <div class="acting-field-half d-flex flex-column gap-2">
            <Skeleton width="8rem" height="0.8rem" border-radius="0.3rem" />
            <Skeleton width="100%" height="2.375rem" border-radius="0.5rem" />
          </div>
          <div class="acting-field-half d-flex flex-column gap-2">
            <Skeleton width="7rem" height="0.8rem" border-radius="0.3rem" />
            <Skeleton width="100%" height="2.375rem" border-radius="0.5rem" />
          </div>
          <div class="acting-field-date d-flex flex-column gap-2">
            <Skeleton width="5.5rem" height="0.8rem" border-radius="0.3rem" />
            <Skeleton width="100%" height="2.375rem" border-radius="0.5rem" />
          </div>
          <div class="acting-field-date d-flex flex-column gap-2">
            <Skeleton width="5.5rem" height="0.8rem" border-radius="0.3rem" />
            <Skeleton width="100%" height="2.375rem" border-radius="0.5rem" />
          </div>
          <div class="acting-field-duration d-flex flex-column gap-2">
            <Skeleton width="3.5rem" height="0.8rem" border-radius="0.3rem" />
            <Skeleton width="100%" height="2.375rem" border-radius="0.5rem" />
          </div>
        </div>
      </div>

      <div class="settings-card-footer acting-card-footer border-top d-flex align-items-center justify-content-between flex-wrap gap-2">
        <Skeleton width="min(20rem, 65%)" height="0.85rem" border-radius="0.35rem" />
        <div class="acting-footer-actions d-flex align-items-center gap-2 ms-auto">
          <Skeleton width="5rem" height="2.15rem" border-radius="0.5rem" />
          <Skeleton width="8.5rem" height="2.15rem" border-radius="0.5rem" class="acting-save-btn" />
        </div>
      </div>
    </template>

    <template v-else>
      <div class="acting-card-body d-flex flex-column gap-3">
        <!-- หัวข้อการ์ด -->
        <div class="d-flex align-items-start justify-content-between flex-wrap gap-2">
          <div class="acting-header-copy d-flex align-items-start gap-2 min-w-0">
            <span class="cz-section-icon" data-tone="available" aria-hidden="true">
              <i class="bi bi-person-badge"></i>
            </span>
            <div class="min-w-0">
              <h3 class="settings-card-title fw-bold mb-1">{{ t('heading') }}</h3>
              <p class="settings-card-sub mb-0">{{ t('subtitle') }}</p>
            </div>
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
          class="active-delegation-banner rounded-3 p-3"
        >
          <div class="d-flex align-items-start gap-3 min-w-0">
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
        <div class="acting-form-grid">
          <div class="acting-field-half min-w-0">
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

          <div class="acting-field-half min-w-0">
            <label class="form-label settings-field-label" for="acting-note-input">{{ t('noteLabel') }}</label>
            <InputText
              id="acting-note-input"
              v-model="note"
              :placeholder="t('notePlaceholder')"
              class="w-100"
            />
          </div>

          <div class="acting-field-date min-w-0">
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

          <div class="acting-field-date min-w-0">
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

          <div class="acting-field-duration min-w-0">
            <span class="form-label settings-field-label d-block">{{ t('durationLabel') }}</span>
            <div
              class="duration-readout w-100 rounded-2 d-flex align-items-center justify-content-center gap-1 px-2 text-nowrap"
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

      <div class="settings-card-footer acting-card-footer border-top d-flex align-items-center justify-content-between flex-wrap gap-2">
        <span class="settings-footer-note acting-footer-note min-w-0">
          <i class="bi bi-info-circle me-1" aria-hidden="true"></i>{{ t('footerNote') }}
        </span>
        <div class="acting-footer-actions d-flex align-items-center gap-2 flex-shrink-0 ms-auto">
          <Button type="button" size="small" :label="t('clearBtn')" class="btn-plain" @click="emit('reset')" />
          <Button type="button" size="small" :label="t('saveBtn')" class="acting-save-btn" :loading="saving" @click="emit('save')">
            <template #icon><i class="bi bi-check2 me-1" aria-hidden="true"></i></template>
          </Button>
        </div>
      </div>
    </template>
  </section>
</template>

<style scoped>
section.settings-card {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  border-color: var(--cz-border, #e2e8f0) !important;
  background: var(--cz-bg, #ffffff);
}

.acting-card {
  container-type: inline-size;
  container-name: acting-card;
}

.acting-card-body {
  padding: 1rem;
}

.acting-header-copy,
.acting-footer-note {
  flex: 1 1 15rem;
}

.acting-card-footer {
  padding: 0.85rem 1rem;
}

.active-delegation-banner {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0.75rem;
  border: 1px solid #c7d2fe;
  background: #f5f7ff;
}

.active-delegation-skeleton {
  border-color: var(--cz-border, #e2e8f0);
  background: var(--cz-bg-subtle, #f8fafc);
}

.revoke-skeleton {
  width: 100% !important;
}

.acting-form-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.85rem;
}

.revoke-btn.p-button {
  min-height: 2.125rem;
  padding-inline: 0.85rem;
  width: 100%;
  box-shadow: 0 1px 2px rgb(15 23 42 / 0.04);
}

@container acting-card (min-width: 480px) {
  .acting-card-body {
    padding: 1.25rem 1.5rem;
  }

  .acting-card-footer {
    padding: 0.9rem 1.5rem;
  }
}

@container acting-card (min-width: 540px) {
  .active-delegation-banner {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }

  .revoke-btn.p-button {
    width: auto;
  }

  .revoke-skeleton {
    width: 8.5rem !important;
  }

  .acting-form-grid {
    grid-template-columns: repeat(12, minmax(0, 1fr));
  }

  .acting-field-half {
    grid-column: span 6;
  }

  .acting-field-date {
    grid-column: span 5;
  }

  .acting-field-duration {
    grid-column: span 2;
  }
}

@container acting-card (max-width: 460px) {
  .acting-footer-actions {
    width: 100%;
  }

  .acting-save-btn {
    flex: 1 1 auto;
  }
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

.duration-readout {
  min-height: 2.375rem;
  border: 1px dashed var(--cz-border-strong, #cbd5e1);
  background: var(--cz-bg-subtle, #f8fafc);
  color: var(--cz-text-subtle, #94a3b8);
  font-size: 0.8rem;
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
