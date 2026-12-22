<script setup>
import { computed } from 'vue'
import Button from 'primevue/button'
import DatePicker from 'primevue/datepicker'
import InputText from 'primevue/inputtext'
import Tag from 'primevue/tag'
import { createTranslator, customizeLocale, overlayThemeClass } from '../shared/customizeLocale.js'
import { formatYearLabel } from '../shared/dateUtils.js'
import { formatHolidayDateBadge, resolveLocalizedText } from './settingsSeedData.js'

const props = defineProps({
  /** รายการวันหยุดพิเศษที่เรียงตามวันที่แล้ว */
  holidays: { type: Array, required: true },
  /** กำลังบันทึกวันหยุดใหม่ (แสดง loading บนปุ่มเพิ่ม) */
  adding: { type: Boolean, default: false },
  /** id ของวันหยุดที่กำลังลบ (แสดง loading บนปุ่มลบ) */
  removingId: { type: String, default: '' },
})

const newDate = defineModel('newDate', { type: [Date, null], default: null })
const newName = defineModel('newName', { type: String, default: '' })

const emit = defineEmits(['add', 'remove'])

const t = createTranslator('SpecialHolidaysCard')

const yearLabel = computed(() => {
  const firstKey = props.holidays[0]?.dateKey
  const year = firstKey ? Number(firstKey.slice(0, 4)) : new Date().getFullYear()
  return formatYearLabel(year, customizeLocale.value)
})

const localizedHolidays = computed(() =>
  props.holidays.map(item => ({
    ...item,
    displayName: resolveLocalizedText(item.name, customizeLocale.value),
    badge: formatHolidayDateBadge(item.dateKey, customizeLocale.value),
  })),
)
</script>

<template>
  <section class="settings-card bg-white border rounded-3 p-3 p-sm-4" :aria-label="t('heading')">
    <div class="d-flex align-items-start align-items-sm-center justify-content-between flex-wrap gap-2 mb-3">
      <div class="min-w-0">
        <h3 class="settings-card-title fw-bold mb-1">{{ t('heading') }}</h3>
        <p class="settings-card-sub mb-0">{{ t('subtitle') }}</p>
      </div>
      <Tag
        :value="t('countBadge', { year: yearLabel, count: holidays.length })"
        class="status-pill"
        data-tone="holiday"
      />
    </div>

    <!-- ฟอร์มเพิ่มวันหยุดพิเศษแบบแถวเดียว -->
    <form class="holiday-add-form d-flex flex-column flex-md-row align-items-stretch align-items-md-center gap-2 mb-3" @submit.prevent="emit('add')">
      <DatePicker
        v-model="newDate"
        date-format="dd/mm/yy"
        show-icon
        icon-display="input"
        :panel-class="overlayThemeClass()"
        :placeholder="t('datePlaceholder')"
        class="holiday-date-picker flex-shrink-0"
        :aria-label="t('dateAria')"
      />
      <InputText
        v-model="newName"
        :placeholder="t('namePlaceholder')"
        class="flex-fill min-w-0"
        :aria-label="t('nameAria')"
      />
      <Button type="submit" size="small" :label="t('addBtn')" :loading="adding" class="holiday-add-btn flex-shrink-0">
        <template #icon><i class="bi bi-plus-lg me-1" aria-hidden="true"></i></template>
      </Button>
    </form>

    <!-- รายการวันหยุดพิเศษแบบ 2 คอลัมน์ -->
    <div v-if="localizedHolidays.length" class="row row-cols-1 row-cols-md-2 g-2">
      <div v-for="item in localizedHolidays" :key="item.id" class="col">
        <div class="holiday-item d-flex align-items-center justify-content-between gap-2 rounded-3 px-3 py-2">
          <div class="d-flex align-items-center gap-2 gap-sm-3 min-w-0">
            <div class="holiday-date-box d-flex flex-column align-items-center justify-content-center rounded-2 flex-shrink-0">
              <span class="holiday-day fw-bold lh-1">{{ item.badge.day }}</span>
              <span class="holiday-month fw-semibold lh-1 mt-1">{{ item.badge.month }}</span>
            </div>
            <div class="min-w-0">
              <div class="holiday-name fw-semibold text-truncate">{{ item.displayName }}</div>
              <div class="holiday-full-date text-truncate">{{ item.badge.fullDate }}</div>
            </div>
          </div>

          <Button
            type="button"
            text
            size="small"
            class="holiday-del-btn flex-shrink-0"
            :aria-label="t('deleteAria', { name: item.displayName })"
            :loading="removingId === item.id"
            :disabled="Boolean(removingId) && removingId !== item.id"
            @click="emit('remove', item.id)"
          >
            <template #icon><i class="bi bi-trash3" aria-hidden="true"></i></template>
          </Button>
        </div>
      </div>
    </div>

    <div v-else class="holiday-empty rounded-3 text-center py-3 px-2">
      {{ t('emptyState') }}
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

.settings-card-sub {
  color: var(--cz-text-muted, #64748b);
  font-size: 0.76rem;
}

.holiday-date-picker {
  width: 100%;
}

@media (min-width: 768px) {
  .holiday-date-picker {
    width: 12.5rem;
  }
}

.holiday-add-btn.p-button {
  min-height: 2.625rem;
  padding-inline: 1rem;
  white-space: nowrap;
}

.holiday-item {
  border: 1px solid #fecaca;
  background: #fef2f2;
}

.holiday-date-box {
  width: 2.625rem;
  height: 2.5rem;
  border: 1px solid #fecaca;
  background: var(--cz-bg, #ffffff);
}

.holiday-day {
  color: #dc2626;
  font-size: 0.9rem;
  font-variant-numeric: tabular-nums;
}

.holiday-month {
  color: #991b1b;
  font-size: 0.58rem;
}

.holiday-name {
  color: var(--cz-text, #0f172a);
  font-size: 0.8rem;
}

.holiday-full-date {
  color: var(--cz-text-muted, #64748b);
  font-size: 0.7rem;
}

.holiday-del-btn.p-button {
  width: 2rem;
  height: 2rem;
  padding: 0;
  border: 1px solid #fecaca;
  border-radius: 0.5rem;
  background: #ffffff;
  color: #dc2626;
}

.holiday-del-btn.p-button:not(:disabled):hover {
  border-color: #f87171;
  background: #fee2e2;
  color: #b91c1c;
}

.holiday-empty {
  border: 1px dashed var(--cz-border-strong, #cbd5e1);
  color: var(--cz-text-muted, #64748b);
  font-size: 0.78rem;
}

:global(.customize-dark .holiday-item) {
  border-color: #6c2838;
  background: #351923;
}

:global(.customize-dark .holiday-date-box) {
  border-color: #6c2838;
  background: #161d2f;
}

:global(.customize-dark .holiday-day) {
  color: #f87171;
}

:global(.customize-dark .holiday-month) {
  color: #fca5a5;
}

:global(.customize-dark .holiday-del-btn.p-button) {
  border-color: #6c2838;
  background: #161d2f;
  color: #fca5a5;
}

:global(.customize-dark .holiday-del-btn.p-button:not(:disabled):hover) {
  border-color: #ef4444;
  background: #47202d;
  color: #fecaca;
}
</style>
