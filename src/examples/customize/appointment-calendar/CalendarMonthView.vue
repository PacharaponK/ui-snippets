<script setup>
import Tag from 'primevue/tag'
import { monthDayFormat } from '../shared/dateUtils'

// === Props & Events ===
defineProps({
  monthCells: { type: Array, required: true },
  todayKey: { type: String, required: true },
})

const emit = defineEmits(['open-day'])
</script>

<template>
  <div class="month-grid" role="grid" aria-label="สรุปตารางจองล่ามรายเดือน">
    <div
      v-for="dayName in ['จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์', 'อาทิตย์']"
      :key="dayName"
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
          <span v-if="cell.key === todayKey && cell.inMonth" class="text-primary fw-bold" style="font-size: 0.68rem">วันนี้</span>
        </div>
        <Tag v-if="cell.inMonth && !cell.isWeekend && !cell.isHoliday" :value="`${cell.queueCount} คิว`" class="status-pill" data-tone="neutral" data-variant="soft" data-dot="false" style="color: #334155" />
      </div>

      <template v-if="cell.inMonth">
        <div v-if="cell.isHoliday" class="d-flex flex-fill align-items-center justify-content-center w-100">
          <Tag value="วันหยุดพิเศษ" class="status-pill px-3 py-1" data-tone="holiday" />
        </div>
        <div v-else-if="cell.isWeekend" class="d-flex flex-fill align-items-center justify-content-center w-100">
          <Tag value="วันหยุด" class="status-pill px-3 py-1" data-tone="neutral" style="--pill-border: #e2e8f0; --pill-text: #64748b; font-weight: 500" />
        </div>
        <template v-else>
          <div class="month-bar w-100 rounded-pill overflow-hidden" aria-hidden="true">
            <span v-if="cell.completed" style="background: #94a3b8" :style="{ flexGrow: cell.completed }"></span>
            <span v-if="cell.confirmed" style="background: #059669" :style="{ flexGrow: cell.confirmed }"></span>
            <span v-if="cell.pending" style="background: #d97706" :style="{ flexGrow: cell.pending }"></span>
            <span v-if="cell.blocked" style="background: #475569" :style="{ flexGrow: cell.blocked }"></span>
            <span style="background: #e2e8f0" :style="{ flexGrow: Math.max(1, 10 - cell.queueCount - cell.blocked) }"></span>
          </div>
          <div class="month-stats-grid w-100">
            <span v-if="cell.confirmed" class="month-stat" data-status="confirmed">ยืนยัน {{ cell.confirmed }}</span>
            <span v-if="cell.pending" class="month-stat" data-status="pending">รอยืนยัน {{ cell.pending }}</span>
            <span v-if="cell.completed" class="month-stat" data-status="completed">เสร็จสิ้น {{ cell.completed }}</span>
            <span v-if="cell.blocked" class="month-stat" data-status="blocked">ไม่ว่าง {{ cell.blocked }}</span>
            <span v-if="cell.openWindows" class="month-stat text-primary fw-semibold">ว่าง {{ cell.openWindows }} ช่วง</span>
          </div>
        </template>
      </template>
    </button>
  </div>

  <footer class="schedule-footer d-flex align-items-center justify-content-between flex-wrap gap-2 px-3 py-2 border-top bg-white text-body-secondary" style="font-size: 0.72rem">
    <ul class="schedule-legend d-flex flex-wrap list-unstyled gap-3 mb-0">
      <li data-status="confirmed">ยืนยันแล้ว</li>
      <li data-status="pending">รอยืนยัน</li>
      <li data-status="completed">เสร็จสิ้น</li>
      <li data-status="blocked">ไม่ว่าง</li>
      <li data-status="weekend">วันหยุด</li>
      <li data-status="holiday">วันหยุดพิเศษ</li>
    </ul>
    <span>คลิกวันที่เพื่อดูตารางรายวัน · กรอบสีม่วงคือวันนี้</span>
  </footer>
</template>

<style scoped>
/* === กริดภาพรวมรายเดือน === */
.month-grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); }

.month-weekday,
.month-cell {
  border-right: 1px solid var(--p-surface-200, #e2e8f0);
  border-bottom: 1px solid var(--p-surface-200, #e2e8f0);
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
  background: #fff;
  text-align: left;
  cursor: pointer;
}

.month-cell:hover { background: var(--p-surface-50, #f8fafc); }
.month-cell.is-today-cell { background: #f5f7ff; box-shadow: inset 0 0 0 2px var(--sched-accent); }
.month-cell.is-holiday-cell { border-top: 2px solid #ef4444; background: #fef2f2; }

.month-cell.is-weekend-cell { background: #f8fafc; color: #64748b; }

.month-bar { display: flex; height: 0.375rem; background: var(--p-surface-100, #f1f5f9); }

.month-stats-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.15rem 0.35rem;
}

.month-stat {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  color: var(--p-surface-500, #64748b);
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
