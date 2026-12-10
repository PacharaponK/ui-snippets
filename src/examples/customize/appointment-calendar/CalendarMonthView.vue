<script setup>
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
    <div v-for="dayName in ['จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์', 'อาทิตย์']" :key="dayName" class="month-weekday">
      {{ dayName }}
    </div>
    <button
      v-for="cell in monthCells"
      :key="cell.key"
      type="button"
      class="month-cell"
      :class="{
        'is-muted': !cell.inMonth,
        'is-today-cell': cell.key === todayKey && cell.inMonth,
        'is-holiday-cell': cell.isHoliday && cell.inMonth,
      }"
      @click="emit('open-day', cell.date)"
    >
      <div class="d-flex align-items-center justify-content-between w-100 gap-1">
        <div class="d-flex align-items-center gap-1">
          <span
            class="month-day-num"
            :class="{ 'is-today': cell.key === todayKey && cell.inMonth, 'is-holiday': cell.isHoliday && cell.inMonth }"
          >
            {{ !cell.inMonth ? monthDayFormat.format(cell.date) : cell.date.getDate() }}
          </span>
          <span v-if="cell.key === todayKey && cell.inMonth" class="month-today-text">วันนี้</span>
        </div>
        <span v-if="cell.inMonth && !cell.isWeekend && !cell.isHoliday" class="month-queue-badge">
          {{ cell.queueCount }} คิว
        </span>
      </div>

      <template v-if="cell.inMonth">
        <div v-if="cell.isHoliday" class="month-center-badge">
          <span class="holiday-pill"><span class="dot-red"></span>วันหยุดพิเศษ</span>
        </div>
        <div v-else-if="cell.isWeekend" class="month-center-badge">
          <span class="weekend-pill"><span class="dot-slate"></span>วันหยุด</span>
        </div>
        <template v-else>
          <div class="month-bar" aria-hidden="true">
            <span v-if="cell.completed" class="month-seg-completed" :style="{ flexGrow: cell.completed }"></span>
            <span v-if="cell.confirmed" class="month-seg-confirmed" :style="{ flexGrow: cell.confirmed }"></span>
            <span v-if="cell.pending" class="month-seg-pending" :style="{ flexGrow: cell.pending }"></span>
            <span v-if="cell.blocked" class="month-seg-blocked" :style="{ flexGrow: cell.blocked }"></span>
            <span class="month-seg-track" :style="{ flexGrow: Math.max(1, 10 - cell.queueCount - cell.blocked) }"></span>
          </div>
          <div class="month-stats-grid">
            <span v-if="cell.confirmed" class="month-stat" data-status="confirmed">ยืนยัน {{ cell.confirmed }}</span>
            <span v-if="cell.pending" class="month-stat" data-status="pending">รอยืนยัน {{ cell.pending }}</span>
            <span v-if="cell.completed" class="month-stat" data-status="completed">เสร็จสิ้น {{ cell.completed }}</span>
            <span v-if="cell.blocked" class="month-stat" data-status="blocked">ไม่ว่าง {{ cell.blocked }}</span>
            <span v-if="cell.openWindows" class="month-stat month-stat-open">ว่าง {{ cell.openWindows }} ช่วง</span>
          </div>
        </template>
      </template>
    </button>
  </div>

  <footer class="schedule-footer d-flex align-items-center justify-content-between flex-wrap gap-2">
    <ul class="schedule-legend d-flex flex-wrap list-unstyled gap-3 mb-0">
      <li data-status="confirmed">ยืนยันแล้ว</li>
      <li data-status="pending">รอยืนยัน</li>
      <li data-status="completed">เสร็จสิ้น</li>
      <li data-status="blocked">ไม่ว่าง</li>
      <li data-status="weekend">วันหยุด</li>
      <li data-status="holiday">วันหยุดพิเศษ</li>
    </ul>
    <span class="schedule-empty">คลิกวันที่เพื่อดูตารางรายวัน · กรอบสีม่วงคือวันนี้</span>
  </footer>
</template>

<style scoped>
/* === กริดภาพรวมรายเดือน === */
.month-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
}

.month-weekday {
  padding: 0.55rem 0.75rem;
  border-right: 1px solid var(--sched-line);
  border-bottom: 1px solid var(--sched-line);
  background: var(--sched-surface-subtle);
  color: var(--sched-muted);
  font-size: 0.72rem;
  font-weight: 600;
}

.month-cell {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.35rem;
  min-height: 7.25rem;
  padding: 0.55rem 0.65rem;
  border: 0;
  border-right: 1px solid var(--sched-line);
  border-bottom: 1px solid var(--sched-line);
  background: var(--sched-surface);
  color: var(--sched-ink);
  text-align: left;
  cursor: pointer;
}

.month-cell:hover {
  background: var(--sched-surface-subtle);
}

.month-cell.is-muted {
  background: var(--sched-surface-subtle);
  color: var(--sched-muted);
}

.month-cell.is-today-cell {
  background: #f5f7ff;
  box-shadow: inset 0 0 0 2px var(--sched-accent);
}

.month-cell.is-holiday-cell {
  border-top: 2px solid #ef4444;
  background: #fef2f2;
}

.month-day-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.45rem;
  height: 1.45rem;
  padding: 0 0.25rem;
  border-radius: 0.35rem;
  font-size: 0.74rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.month-day-num.is-today {
  background: var(--sched-accent);
  color: #fff;
}

.month-day-num.is-holiday {
  color: #dc2626;
}

.month-today-text {
  color: var(--sched-accent);
  font-size: 0.68rem;
  font-weight: 700;
}

.month-queue-badge {
  padding: 0.1rem 0.45rem;
  border-radius: 999px;
  background: var(--sched-surface-alt);
  color: var(--sched-text);
  font-size: 0.64rem;
  font-weight: 700;
}

.month-center-badge {
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  justify-content: center;
  width: 100%;
}

.month-bar {
  display: flex;
  width: 100%;
  height: 0.32rem;
  overflow: hidden;
  border-radius: 999px;
  background: var(--sched-surface-alt);
}

.month-seg-completed { background: #a855f7; }
.month-seg-confirmed { background: #10b981; }
.month-seg-pending { background: #f59e0b; }
.month-seg-blocked { background: #94a3b8; }
.month-seg-track { background: #e2e8f0; }

.month-stats-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.15rem 0.35rem;
  width: 100%;
}

.month-stat {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  color: var(--sched-muted);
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

.month-stat-open {
  color: var(--sched-accent);
  font-weight: 600;
}
</style>
