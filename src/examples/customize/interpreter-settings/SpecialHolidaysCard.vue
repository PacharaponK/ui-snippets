<script setup>
import { computed, ref, watch } from 'vue'
import Button from 'primevue/button'
import DatePicker from 'primevue/datepicker'
import InputText from 'primevue/inputtext'
import Paginator from 'primevue/paginator'
import Skeleton from 'primevue/skeleton'
import Tag from 'primevue/tag'
import { createTranslator, customizeLocale, overlayThemeClass } from '../shared/customizeLocale.js'
import { formatYearLabel } from '../shared/dateUtils.js'
import { formatHolidayDateBadge, resolveLocalizedText } from './settingsHelpers.js'

const props = defineProps({
  /** รายการวันหยุดพิเศษที่เรียงตามวันที่แล้ว */
  holidays: { type: Array, required: true },
  /** กำลังบันทึกวันหยุดใหม่ (แสดง loading บนปุ่มเพิ่ม) */
  adding: { type: Boolean, default: false },
  /** id ของวันหยุดที่กำลังลบ (แสดง loading บนปุ่มลบ) */
  removingId: { type: String, default: '' },
  /** แสดง Skeleton ระหว่างรอโหลดข้อมูล */
  loading: { type: Boolean, default: false },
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

// === สถานะ Pagination ของรายการวันหยุดพิเศษ ===
const first = ref(0)
const rows = 4
const pagedHolidays = computed(() =>
  localizedHolidays.value.slice(first.value, first.value + rows),
)

watch(
  () => localizedHolidays.value.length,
  (len) => {
    if (first.value >= len) {
      first.value = Math.max(0, Math.floor(Math.max(len - 1, 0) / rows) * rows)
    }
  },
)
</script>

<template>
  <section class="settings-card holidays-card bg-white border rounded-3" :aria-label="t('heading')" :aria-busy="loading">
    <template v-if="loading">
      <div class="d-flex align-items-start justify-content-between flex-wrap gap-2 mb-3">
        <div class="d-flex align-items-start gap-2 flex-grow-1 min-w-0">
          <Skeleton width="2rem" height="2rem" border-radius="0.5rem" class="flex-shrink-0" />
          <div class="d-flex flex-column gap-2 flex-grow-1 min-w-0">
            <Skeleton width="9.5rem" height="1.15rem" border-radius="0.4rem" />
            <Skeleton width="min(23rem, 90%)" height="0.82rem" border-radius="0.35rem" />
          </div>
        </div>
        <Skeleton width="7.5rem" height="1.55rem" border-radius="999px" />
      </div>

      <div class="holiday-add-form mb-3">
        <Skeleton width="100%" height="2.375rem" border-radius="0.5rem" />
        <Skeleton width="100%" height="2.375rem" border-radius="0.5rem" />
        <Skeleton width="9.5rem" height="2.375rem" border-radius="0.5rem" class="holiday-add-btn-skeleton" />
      </div>

      <div class="holiday-list-grid">
        <div
          v-for="n in 4"
          :key="n"
          class="holiday-item-skeleton d-flex align-items-center justify-content-between gap-2 rounded-3 px-3 py-2"
        >
          <div class="d-flex align-items-center gap-2 gap-sm-3 flex-grow-1 min-w-0">
            <Skeleton width="2.625rem" height="2.5rem" border-radius="0.4rem" class="flex-shrink-0" />
            <div class="d-flex flex-column gap-2 flex-grow-1 min-w-0">
              <Skeleton width="68%" height="0.88rem" border-radius="0.35rem" />
              <Skeleton width="84%" height="0.72rem" border-radius="0.35rem" />
            </div>
          </div>
          <Skeleton width="2rem" height="2rem" border-radius="0.5rem" class="flex-shrink-0" />
        </div>
      </div>
    </template>

    <template v-else>
      <div class="d-flex align-items-start justify-content-between flex-wrap gap-2 mb-3">
        <div class="d-flex align-items-start gap-2 min-w-0">
          <span class="cz-section-icon" data-tone="holiday" aria-hidden="true">
            <i class="bi bi-calendar-event"></i>
          </span>
          <div class="min-w-0">
            <h3 class="settings-card-title fw-bold mb-1">{{ t('heading') }}</h3>
            <p class="settings-card-sub mb-0">{{ t('subtitle') }}</p>
          </div>
        </div>
        <Tag
          :value="t('countBadge', { year: yearLabel, count: holidays.length })"
          class="status-pill flex-shrink-0"
          data-tone="holiday"
        />
      </div>

      <!-- ฟอร์มเพิ่มวันหยุดพิเศษ (แถวเดียวบนจอกว้าง / ซ้อนแนวตั้งบนจอแคบ) -->
      <form class="holiday-add-form mb-3" @submit.prevent="emit('add')">
        <DatePicker
          v-model="newDate"
          date-format="dd/mm/yy"
          show-icon
          icon-display="input"
          :panel-class="overlayThemeClass()"
          :placeholder="t('datePlaceholder')"
          class="holiday-date-picker w-100"
          :aria-label="t('dateAria')"
        />
        <InputText
          v-model="newName"
          :placeholder="t('namePlaceholder')"
          class="w-100 min-w-0"
          :aria-label="t('nameAria')"
        />
        <Button type="submit" size="small" :label="t('addBtn')" :loading="adding" class="holiday-add-btn">
          <template #icon><i class="bi bi-plus-lg me-1" aria-hidden="true"></i></template>
        </Button>
      </form>

      <!-- รายการวันหยุดพิเศษ (2 คอลัมน์บนจอกว้าง / 1 คอลัมน์บนจอแคบ) -->
      <div v-if="localizedHolidays.length" class="holiday-list-grid">
        <div
          v-for="item in pagedHolidays"
          :key="item.id"
          class="holiday-item d-flex align-items-center justify-content-between gap-2 rounded-3 px-3 py-2 min-w-0"
        >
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

      <div v-else class="holiday-empty rounded-3 text-center py-3 px-2">
        {{ t('emptyState') }}
      </div>

      <Paginator
        v-if="localizedHolidays.length > 0"
        v-model:first="first"
        :rows="rows"
        :total-records="localizedHolidays.length"
        :page-link-size="3"
        template="CurrentPageReport PrevPageLink PageLinks NextPageLink"
        :current-page-report-template="t('paginatorCompactReport')"
        class="cz-paginator-compact mt-3"
      />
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

.holidays-card {
  container-type: inline-size;
  container-name: holidays-card;
  padding: 1rem;
}

.settings-card-title {
  color: var(--cz-text, #0f172a);
  font-size: 0.95rem;
}

.settings-card-sub {
  color: var(--cz-text-muted, #64748b);
  font-size: 0.76rem;
}

.holiday-add-form {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.5rem;
}

.holiday-list-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.5rem;
}

.holiday-add-btn.p-button {
  min-height: 2.375rem;
  padding-inline: 1rem;
  white-space: nowrap;
  width: 100%;
}

.holiday-add-btn-skeleton {
  width: 100% !important;
}

.holiday-item-skeleton {
  border: 1px solid var(--cz-border, #e2e8f0);
  background: var(--cz-bg-subtle, #f8fafc);
}

@container holidays-card (min-width: 480px) {
  .holidays-card {
    padding: 1.25rem 1.5rem;
  }
}

@container holidays-card (min-width: 540px) {
  .holiday-list-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@container holidays-card (min-width: 560px) {
  .holiday-add-form {
    grid-template-columns: 10.5rem minmax(0, 1fr) auto;
    align-items: center;
  }

  .holiday-add-btn.p-button {
    width: auto;
  }

  .holiday-add-btn-skeleton {
    width: 9.5rem !important;
  }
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
