<script setup>
import { computed } from 'vue'
import Tag from 'primevue/tag'
import { createTranslator, customizeLocale } from '../shared/customizeLocale'
import { getMonWeekdays, monthDayFormat } from '../shared/dateUtils'
import { getStatusLabel } from '../shared/scheduleData'

// === Props & Events ===
defineProps({
  monthCells: { type: Array, required: true },
  todayKey: { type: String, required: true },
})

const emit = defineEmits(['open-day'])

const t = createTranslator({
  gridAria: { th: 'สรุปตารางจองล่ามรายเดือน', en: 'Monthly interpreter schedule summary', ja: '月間通訳スケジュール一覧' },
  today: { th: 'วันนี้', en: 'Today', ja: '今日' },
  specialHoliday: { th: 'วันหยุดพิเศษ', en: 'Special Holiday', ja: '特別休日' },
  weekend: { th: 'วันหยุด', en: 'Weekend', ja: '休日' },
  statConfirmed: { th: 'ยืนยัน {n}', en: 'Conf. {n}', ja: '確定 {n}' },
  statPending: { th: 'รอยืนยัน {n}', en: 'Pend. {n}', ja: '待ち {n}' },
  statCompleted: { th: 'เสร็จสิ้น {n}', en: 'Done {n}', ja: '完了 {n}' },
  statBlocked: { th: 'ไม่ว่าง {n}', en: 'Block {n}', ja: '不可 {n}' },
  statOpen: { th: 'ว่าง {n} ช่วง', en: '{n} open', ja: '空き {n}枠' },
  footerHint: {
    th: 'คลิกวันที่เพื่อดูตารางรายวัน · กรอบสีม่วงคือวันนี้',
    en: 'Click any date to open Day view · Indigo border marks today',
    ja: '日付をクリックして日表示へ · 紫の枠が今日です',
  },
})

const weekdayHeaders = computed(() => getMonWeekdays(customizeLocale.value))

function formatQueueCount(count) {
  const locale = customizeLocale.value
  if (locale === 'en') return count === 1 ? '1 job' : `${count} jobs`
  if (locale === 'ja') return `${count}件`
  return `${count} คิว`
}
</script>

<template>
  <div class="month-grid" role="grid" :aria-label="t('gridAria')">
    <div
      v-for="(dayName, idx) in weekdayHeaders"
      :key="idx"
      class="month-weekday px-3 py-2 bg-body-tertiary text-body-secondary fw-semibold small"
    >
      {{ dayName }}
    </div>
    <button
      v-for="cell in monthCells"
      :key="cell.key"
      type="button"
      class="month-cell"
      :class="{
        'bg-body-tertiary text-body-secondary': !cell.inMonth,
        'is-today-cell': cell.key === todayKey && cell.inMonth,
        'is-holiday-cell': cell.isHoliday && cell.inMonth,
        'is-weekend-cell': cell.isWeekend && cell.inMonth && !cell.isHoliday,
      }"
      @click="emit('open-day', cell.date)"
    >
      <div class="d-flex align-items-center justify-content-between w-100 gap-1">
        <div class="d-flex align-items-center gap-1">
          <span
            class="d-inline-flex align-items-center justify-content-center rounded-2 fw-bold"
            :class="{
              'bg-primary text-white': cell.key === todayKey && cell.inMonth,
              'text-danger': cell.isHoliday && cell.inMonth,
            }"
            style="min-width: 1.45rem; height: 1.45rem; padding: 0 0.25rem; font-size: 0.74rem; font-variant-numeric: tabular-nums"
          >
            {{ !cell.inMonth ? monthDayFormat.format(cell.date) : cell.date.getDate() }}
          </span>
          <span v-if="cell.key === todayKey && cell.inMonth" class="text-primary fw-bold" style="font-size: 0.68rem">{{ t('today') }}</span>
        </div>
        <Tag v-if="cell.inMonth && !cell.isWeekend && !cell.isHoliday" :value="formatQueueCount(cell.queueCount)" class="status-pill" data-tone="neutral" data-variant="soft" data-dot="false" />
      </div>

      <template v-if="cell.inMonth">
        <div v-if="cell.isHoliday" class="d-flex flex-fill align-items-center justify-content-center w-100">
          <Tag :value="t('specialHoliday')" class="status-pill px-3 py-1" data-tone="holiday" />
        </div>
        <div v-else-if="cell.isWeekend" class="d-flex flex-fill align-items-center justify-content-center w-100">
          <Tag :value="t('weekend')" class="status-pill px-3 py-1" data-tone="neutral" style="font-weight: 500" />
        </div>
        <template v-else>
          <div class="month-bar w-100 rounded-pill overflow-hidden" aria-hidden="true">
            <span v-if="cell.completed" style="background: #94a3b8" :style="{ flexGrow: cell.completed }"></span>
            <span v-if="cell.confirmed" style="background: #059669" :style="{ flexGrow: cell.confirmed }"></span>
            <span v-if="cell.pending" style="background: #d97706" :style="{ flexGrow: cell.pending }"></span>
            <span v-if="cell.blocked" style="background: #475569" :style="{ flexGrow: cell.blocked }"></span>
            <span style="background: var(--cz-border)" :style="{ flexGrow: Math.max(1, 10 - cell.queueCount - cell.blocked) }"></span>
          </div>
          <div class="month-stats-grid w-100">
            <span v-if="cell.confirmed" class="month-stat" data-status="confirmed">{{ t('statConfirmed', { n: cell.confirmed }) }}</span>
            <span v-if="cell.pending" class="month-stat" data-status="pending">{{ t('statPending', { n: cell.pending }) }}</span>
            <span v-if="cell.completed" class="month-stat" data-status="completed">{{ t('statCompleted', { n: cell.completed }) }}</span>
            <span v-if="cell.blocked" class="month-stat" data-status="blocked">{{ t('statBlocked', { n: cell.blocked }) }}</span>
            <span v-if="cell.openWindows" class="month-stat text-primary fw-semibold">{{ t('statOpen', { n: cell.openWindows }) }}</span>
          </div>
        </template>
      </template>
    </button>
  </div>

  <footer class="schedule-footer d-flex align-items-center justify-content-between flex-wrap gap-2 px-3 py-2 border-top bg-white text-body-secondary" style="font-size: 0.72rem">
    <ul class="schedule-legend d-flex flex-wrap list-unstyled gap-3 mb-0">
      <li data-status="confirmed">{{ getStatusLabel('confirmed') }}</li>
      <li data-status="pending">{{ getStatusLabel('pending') }}</li>
      <li data-status="completed">{{ getStatusLabel('completed') }}</li>
      <li data-status="blocked">{{ getStatusLabel('blocked') }}</li>
      <li data-status="weekend">{{ t('weekend') }}</li>
      <li data-status="holiday">{{ t('specialHoliday') }}</li>
    </ul>
    <span>{{ t('footerHint') }}</span>
  </footer>
</template>

<style scoped>
/* === กริดภาพรวมรายเดือน === */
.month-grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); }

.month-weekday,
.month-cell {
  border-right: 1px solid var(--cz-border);
  border-bottom: 1px solid var(--cz-border);
}

.month-cell {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.35rem;
  min-height: 7.25rem;
  padding: 0.55rem 0.65rem;
  border-top: 0;
  border-left: 0;
  background: var(--cz-bg);
  color: var(--cz-text);
  text-align: left;
  cursor: pointer;
}

.month-cell:hover { background: var(--cz-bg-hover); }
.month-cell.is-today-cell { background: var(--cz-accent-soft); box-shadow: inset 0 0 0 2px var(--sched-accent); }
.month-cell.is-holiday-cell { border-top: 2px solid #ef4444; background: #fef2f2; }
:global(.customize-dark .month-cell.is-holiday-cell) { border-top-color: #f87171; background: #26131c; }

.month-cell.is-weekend-cell { background: var(--cz-bg-subtle); color: var(--cz-text-muted); }

.month-bar { display: flex; height: 0.375rem; background: var(--cz-bg-muted); }

.month-stats-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.15rem 0.35rem;
}

.month-stat {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  color: var(--cz-text-muted);
  font-size: 0.62rem;
  white-space: nowrap;
}

.month-stat::before {
  width: 0.34rem;
  height: 0.34rem;
  border-radius: 50%;
  background: var(--status-dot, var(--sched-accent));
  content: '';
}
</style>
