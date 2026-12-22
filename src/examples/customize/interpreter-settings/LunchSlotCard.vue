<script setup>
import Button from 'primevue/button'
import Skeleton from 'primevue/skeleton'
import Tag from 'primevue/tag'
import { createTranslator } from '../shared/customizeLocale.js'
import { formatLunchRange, getLunchSlotById } from './settingsHelpers.js'

const props = defineProps({
  /** ตัวเลือกช่วงเวลาพักกลางวัน ({ id, round, start, end, minutes }[]) */
  slots: { type: Array, default: () => [] },
  /** รหัสช่วงเวลาพักกลางวันที่กำลังเลือก */
  selectedId: { type: String, required: true },
  /** รหัสช่วงเวลาพักกลางวันที่บันทึกใช้งานอยู่ */
  savedId: { type: String, required: true },
  /** มีการเปลี่ยนค่าที่ยังไม่บันทึกหรือไม่ */
  dirty: { type: Boolean, default: false },
  /** กำลังบันทึก (แสดง loading บนปุ่ม) */
  saving: { type: Boolean, default: false },
  /** แสดง Skeleton ระหว่างรอโหลดข้อมูล */
  loading: { type: Boolean, default: false },
})

const emit = defineEmits(['select', 'save'])

const t = createTranslator('LunchSlotCard')

function savedRangeText(savedId) {
  const slot = getLunchSlotById(savedId, props.slots)
  return slot ? formatLunchRange(slot) : ''
}
</script>

<template>
  <section class="settings-card lunch-slot-card bg-white border rounded-3 overflow-hidden" :aria-label="t('heading')" :aria-busy="loading">
    <template v-if="loading">
      <div class="lunch-card-body">
        <div class="d-flex align-items-start justify-content-between flex-wrap gap-2 mb-3">
          <div class="d-flex align-items-start gap-2 flex-grow-1 min-w-0">
            <Skeleton width="2rem" height="2rem" border-radius="0.5rem" class="flex-shrink-0" />
            <div class="d-flex flex-column gap-2 flex-grow-1 min-w-0">
              <Skeleton width="11rem" height="1.15rem" border-radius="0.4rem" />
              <Skeleton width="min(22rem, 90%)" height="0.82rem" border-radius="0.35rem" />
            </div>
          </div>
          <Skeleton width="8.5rem" height="1.55rem" border-radius="999px" />
        </div>

        <div class="lunch-options-grid">
          <div v-for="n in 3" :key="n" class="lunch-option-card rounded-3 p-3 d-flex flex-column justify-content-between gap-3">
            <div class="d-flex align-items-center justify-content-between gap-2">
              <Skeleton shape="circle" size="1.125rem" />
              <Skeleton width="4.25rem" height="1.35rem" border-radius="999px" />
            </div>
            <div class="d-flex flex-column gap-2">
              <Skeleton width="7.5rem" height="1.35rem" border-radius="0.4rem" />
              <Skeleton width="5.5rem" height="0.8rem" border-radius="0.35rem" />
            </div>
          </div>
        </div>
      </div>

      <div class="settings-card-footer lunch-card-footer border-top d-flex align-items-center justify-content-between flex-wrap gap-2">
        <Skeleton width="min(18rem, 65%)" height="0.85rem" border-radius="0.35rem" />
        <Skeleton width="8.5rem" height="2.15rem" border-radius="0.5rem" class="lunch-save-btn ms-auto" />
      </div>
    </template>

    <template v-else>
      <div class="lunch-card-body">
        <div class="d-flex align-items-start justify-content-between flex-wrap gap-2 mb-3">
          <div class="d-flex align-items-start gap-2 min-w-0">
            <span class="cz-section-icon" data-tone="primary" aria-hidden="true">
              <i class="bi bi-clock-history"></i>
            </span>
            <div class="min-w-0">
              <h3 class="settings-card-title fw-bold mb-1">{{ t('heading') }}</h3>
              <p class="settings-card-sub mb-0">{{ t('subtitle') }}</p>
            </div>
          </div>
          <Tag
            v-if="savedRangeText(savedId)"
            :value="t('activeBadge', { range: savedRangeText(savedId) })"
            class="status-pill flex-shrink-0"
            data-tone="primary"
          />
        </div>

        <div class="lunch-options-grid" role="radiogroup" :aria-label="t('heading')">
          <button
            v-for="opt in slots"
            :key="opt.id"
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
                class="lunch-round-pill rounded-pill fw-semibold px-2 py-1 text-nowrap"
                :class="selectedId === opt.id ? 'is-active' : ''"
              >
                {{ savedId === opt.id ? t('roundActive', { n: opt.round }) : t('roundLabel', { n: opt.round }) }}
              </span>
            </div>

            <div class="min-w-0">
              <div class="lunch-time fw-bold text-nowrap">{{ formatLunchRange(opt) }}</div>
              <div class="lunch-duration mt-1">{{ t('durationLabel', { mins: opt.minutes }) }}</div>
            </div>
          </button>
        </div>
      </div>

      <div class="settings-card-footer lunch-card-footer border-top d-flex align-items-center justify-content-between flex-wrap gap-2">
        <span class="settings-footer-note lunch-footer-note min-w-0">
          <i class="bi bi-info-circle me-1" aria-hidden="true"></i>{{ t('footerNote') }}
        </span>
        <Button
          type="button"
          size="small"
          class="lunch-save-btn flex-shrink-0 ms-auto"
          :label="t('saveBtn')"
          :disabled="!dirty && selectedId === savedId"
          :loading="saving"
          @click="emit('save')"
        >
          <template #icon><i class="bi bi-check2 me-1" aria-hidden="true"></i></template>
        </Button>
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

.lunch-slot-card {
  container-type: inline-size;
  container-name: lunch-card;
}

.lunch-card-body {
  padding: 1rem;
}

.lunch-card-footer {
  padding: 0.85rem 1rem;
}

.lunch-footer-note {
  flex: 1 1 14rem;
}

.lunch-options-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.75rem;
}

@container lunch-card (min-width: 480px) {
  .lunch-card-body {
    padding: 1.25rem 1.5rem;
  }

  .lunch-card-footer {
    padding: 0.9rem 1.5rem;
  }
}

@container lunch-card (min-width: 540px) {
  .lunch-options-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@container lunch-card (max-width: 440px) {
  .lunch-save-btn {
    width: 100%;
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
