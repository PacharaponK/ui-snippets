<script setup>
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import { createTranslator } from '../shared/customizeLocale.js'
import { formatLunchRange, getLunchSlotById, lunchSlotOptions } from './settingsSeedData.js'

const props = defineProps({
  /** ตัวเลือกช่วงเวลาพักกลางวัน ({ id, round, start, end, minutes }[]) */
  slots: { type: Array, default: () => lunchSlotOptions },
  /** รหัสช่วงเวลาพักกลางวันที่กำลังเลือก */
  selectedId: { type: String, required: true },
  /** รหัสช่วงเวลาพักกลางวันที่บันทึกใช้งานอยู่ */
  savedId: { type: String, required: true },
  /** มีการเปลี่ยนค่าที่ยังไม่บันทึกหรือไม่ */
  dirty: { type: Boolean, default: false },
  /** กำลังบันทึก (แสดง loading บนปุ่ม) */
  saving: { type: Boolean, default: false },
})

const emit = defineEmits(['select', 'save'])

const t = createTranslator('LunchSlotCard')

function savedRangeText(savedId) {
  const slot = getLunchSlotById(savedId, props.slots)
  return slot ? formatLunchRange(slot) : ''
}
</script>

<template>
  <section class="settings-card bg-white border rounded-3 overflow-hidden" :aria-label="t('heading')">
    <div class="p-3 p-sm-4">
      <div class="d-flex align-items-start align-items-sm-center justify-content-between flex-wrap gap-2 mb-3">
        <div class="min-w-0">
          <h3 class="settings-card-title fw-bold mb-1">{{ t('heading') }}</h3>
          <p class="settings-card-sub mb-0">{{ t('subtitle') }}</p>
        </div>
        <Tag
          :value="t('activeBadge', { range: savedRangeText(savedId) })"
          class="status-pill"
          data-tone="primary"
        />
      </div>

      <div class="row row-cols-1 row-cols-md-3 g-3" role="radiogroup" :aria-label="t('heading')">
        <div v-for="opt in slots" :key="opt.id" class="col">
          <button
            type="button"
            role="radio"
            :aria-checked="selectedId === opt.id"
            class="lunch-option-card w-100 h-100 text-start rounded-3 p-3 d-flex flex-column justify-content-between gap-3"
            :class="{ 'is-selected': selectedId === opt.id }"
            @click="emit('select', opt.id)"
          >
            <div class="d-flex align-items-center justify-content-between gap-2 w-100">
              <span class="lunch-radio" :class="{ 'is-checked': selectedId === opt.id }" aria-hidden="true">
                <span v-if="selectedId === opt.id" class="lunch-radio-dot"></span>
              </span>
              <span
                class="lunch-round-pill rounded-pill fw-semibold px-2 py-1"
                :class="selectedId === opt.id ? 'is-active' : ''"
              >
                {{ savedId === opt.id ? t('roundActive', { n: opt.round }) : t('roundLabel', { n: opt.round }) }}
              </span>
            </div>

            <div>
              <div class="lunch-time fw-bold">{{ formatLunchRange(opt) }}</div>
              <div class="lunch-duration mt-1">{{ t('durationLabel', { mins: opt.minutes }) }}</div>
            </div>
          </button>
        </div>
      </div>
    </div>

    <div class="settings-card-footer border-top px-3 px-sm-4 py-3 d-flex align-items-center justify-content-between flex-wrap gap-2">
      <span class="settings-footer-note">{{ t('footerNote') }}</span>
      <Button
        type="button"
        size="small"
        :label="t('saveBtn')"
        :disabled="!dirty && selectedId === savedId"
        :loading="saving"
        @click="emit('save')"
      >
        <template #icon><i class="bi bi-check2 me-1" aria-hidden="true"></i></template>
      </Button>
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

.settings-card-footer {
  background: var(--cz-bg-subtle, #f8fafc);
  border-top-color: var(--cz-border, #e2e8f0) !important;
}

.lunch-option-card {
  border: 1px solid var(--cz-border-strong, #cbd5e1);
  background: var(--cz-bg, #ffffff);
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease, box-shadow 0.15s ease;
}

.lunch-option-card:hover {
  border-color: #818cf8;
  background: var(--cz-bg-hover, #f8fafc);
}

.lunch-option-card.is-selected {
  border: 2px solid #4f46e5;
  background: #f5f7ff;
  box-shadow: 0 2px 10px rgb(79 70 229 / 0.1);
}

.lunch-radio {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.125rem;
  height: 1.125rem;
  border: 1.5px solid #94a3b8;
  border-radius: 999px;
  background: var(--cz-bg, #ffffff);
  flex-shrink: 0;
}

.lunch-radio.is-checked {
  border-color: #4f46e5;
  background: #4f46e5;
}

.lunch-radio-dot {
  width: 0.44rem;
  height: 0.44rem;
  border-radius: 999px;
  background: #ffffff;
}

.lunch-round-pill {
  border: 1px solid var(--cz-border, #e2e8f0);
  background: var(--cz-bg-muted, #f1f5f9);
  color: var(--cz-text-body, #475569);
  font-size: 0.66rem;
  line-height: 1.25;
}

.lunch-round-pill.is-active {
  border-color: #c7d2fe;
  background: #eef2ff;
  color: #4338ca;
}

.lunch-time {
  color: var(--cz-text, #0f172a);
  font-size: 1.2rem;
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
}

.lunch-option-card.is-selected .lunch-time {
  color: #312e81;
}

.lunch-duration {
  color: var(--cz-text-muted, #64748b);
  font-size: 0.72rem;
}

.lunch-option-card.is-selected .lunch-duration {
  color: #4338ca;
}

:global(.customize-dark .lunch-option-card.is-selected) {
  border-color: #818cf8;
  background: #232852;
  box-shadow: 0 2px 12px rgb(99 102 241 / 0.22);
}

:global(.customize-dark .lunch-option-card.is-selected .lunch-time) {
  color: #e0e7ff;
}

:global(.customize-dark .lunch-option-card.is-selected .lunch-duration) {
  color: #a5b4fc;
}

:global(.customize-dark .lunch-round-pill.is-active) {
  border-color: #434c8c;
  background: #2e3566;
  color: #c7d2fe;
}
</style>
