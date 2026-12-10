<script setup>
import { monthShortFormat, weekdayShortFormat } from '../shared/dateUtils'
import { staff } from '../shared/scheduleData'

// === Props & Events ===
defineProps({
  selectedDate: { type: Date, required: true },
  weekDays: { type: Array, required: true },
  todayKey: { type: String, required: true },
  isSpecialHoliday: { type: Function, required: true },
  weekCellData: { type: Function, required: true },
})

const emit = defineEmits(['open-day'])
</script>

<template>
  <div class="schedule-scroll" role="region" aria-label="ภาพรวมตารางรายสัปดาห์" tabindex="0">
    <div class="week-grid" :style="{ '--staff-count': staff.length }">
      <div class="week-corner">
        <span>วันที่</span>
        <span class="week-corner-sub">{{ monthShortFormat.format(selectedDate) }}</span>
      </div>
      <div v-for="person in staff" :key="person.id" class="week-staff-heading">
        <div class="d-flex align-items-center gap-2">
          <span class="staff-avatar" :style="{ backgroundColor: person.color }" aria-hidden="true">
            {{ person.initials }}
          </span>
          <span class="staff-name">{{ person.name }}</span>
        </div>
        <div class="week-axis-hours" aria-hidden="true">
          <span>08:00</span>
          <span>12:30</span>
          <span>17:00</span>
        </div>
      </div>

      <template v-for="day in weekDays" :key="day.key">
        <button
          type="button"
          class="week-day-label"
          :class="{ 'is-today': day.key === todayKey, 'is-holiday': isSpecialHoliday(day.key) }"
          @click="emit('open-day', day.date)"
        >
          <span>{{ weekdayShortFormat.format(day.date) }} {{ day.date.getDate() }}</span>
          <span v-if="day.key === todayKey" class="week-today-tag">วันนี้</span>
          <span v-else-if="isSpecialHoliday(day.key)" class="week-holiday-tag">วันหยุดพิเศษ</span>
        </button>

        <div
          v-if="isSpecialHoliday(day.key)"
          class="week-holiday-banner"
          :style="{ gridColumn: `2 / span ${staff.length}` }"
        >
          <span class="holiday-pill"><span class="dot-red"></span>วันหยุดพิเศษ</span>
        </div>

        <template v-else>
          <button
            v-for="person in staff"
            :key="`${day.key}-${person.id}`"
            type="button"
            class="week-cell"
            :class="{ 'is-today': day.key === todayKey }"
            @click="emit('open-day', day.date)"
          >
            <div class="week-timeline-bar" aria-hidden="true">
              <span
                v-for="(seg, index) in weekCellData(day.key, person.id).segments"
                :key="index"
                class="week-seg"
                :class="`week-seg-${seg.kind}`"
                :style="{ flexGrow: seg.end - seg.start }"
              ></span>
            </div>
            <div class="d-flex align-items-center justify-content-between gap-1 mt-2 w-100">
              <span class="week-queue-count">{{ weekCellData(day.key, person.id).queueCount }} คิว</span>
              <span class="week-status-pill" :data-status="weekCellData(day.key, person.id).badge.kind">
                {{ weekCellData(day.key, person.id).badge.text }}
              </span>
            </div>
            <span v-if="weekCellData(day.key, person.id).freeLabel" class="week-free-label mt-1">
              {{ weekCellData(day.key, person.id).freeLabel }}
            </span>
          </button>
        </template>
      </template>
    </div>
  </div>

  <footer class="schedule-footer d-flex align-items-center justify-content-between flex-wrap gap-2">
    <ul class="schedule-legend d-flex flex-wrap list-unstyled gap-3 mb-0">
      <li data-week="available">ว่าง</li>
      <li data-status="confirmed">ยืนยันแล้ว</li>
      <li data-status="pending">รอยืนยัน</li>
      <li data-status="completed">เสร็จสิ้น</li>
      <li data-status="blocked">ไม่ว่าง</li>
      <li data-status="holiday">วันหยุดพิเศษ</li>
    </ul>
    <span class="schedule-empty">คลิกที่ช่องเพื่อดูตารางรายวัน · ป้ายส้มคือรายการรอยืนยัน</span>
  </footer>
</template>

<style scoped>
/* === กริดภาพรวมรายสัปดาห์ === */
.week-grid {
  display: grid;
  grid-template-columns: 5.25rem repeat(var(--staff-count), minmax(0, 1fr));
  width: 100%;
}

.week-corner,
.week-staff-heading {
  position: sticky;
  top: 0;
  z-index: 2;
  min-width: 0;
  padding: 0.45rem;
  border-right: 1px solid var(--sched-line);
  border-bottom: 1px solid var(--sched-line);
  background: var(--sched-surface-subtle);
  font-size: 0.74rem;
  font-weight: 700;
}

.week-corner {
  left: 0;
  z-index: 3;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.week-corner-sub,
.week-axis-hours {
  color: var(--sched-muted);
  font-size: 0.62rem;
  font-weight: 500;
}

.week-axis-hours {
  display: flex;
  justify-content: space-between;
  margin-top: 0.35rem;
  font-variant-numeric: tabular-nums;
}

.week-day-label {
  position: sticky;
  left: 0;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  padding: 0.85rem 0.75rem;
  border: 0;
  border-right: 1px solid var(--sched-line);
  border-bottom: 1px solid var(--sched-line);
  background: var(--sched-surface-subtle);
  color: var(--sched-ink);
  font-size: 0.76rem;
  font-weight: 700;
  text-align: left;
  cursor: pointer;
}

.week-day-label.is-today {
  border-left: 3px solid var(--sched-accent);
  background: var(--sched-tint);
  color: var(--sched-accent);
}

.week-day-label.is-holiday {
  background: #fef2f2;
  color: #dc2626;
}

.week-today-tag {
  font-size: 0.64rem;
  font-weight: 600;
}

.week-holiday-tag {
  color: #dc2626;
  font-size: 0.64rem;
  font-weight: 600;
}

.week-holiday-banner {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 5.5rem;
  border-bottom: 1px solid var(--sched-line);
  background: #fef2f2;
}

.week-cell {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  min-width: 0;
  min-height: 5.75rem;
  padding: 0.45rem;
  border: 0;
  border-right: 1px solid var(--sched-line);
  border-bottom: 1px solid var(--sched-line);
  background: var(--sched-surface);
  text-align: left;
  cursor: pointer;
}

.week-cell:hover {
  background: var(--sched-surface-subtle);
}

.week-cell.is-today {
  background: #f5f7ff;
}

.week-timeline-bar {
  display: flex;
  width: 100%;
  height: 0.55rem;
  overflow: hidden;
  border-radius: 0.25rem;
  background: var(--sched-surface-alt);
}

.week-seg-available { background: #e2e8f0; }
.week-seg-confirmed { background: #10b981; }
.week-seg-pending { background: #f59e0b; }
.week-seg-completed { background: #a855f7; }
.week-seg-blocked { background: repeating-linear-gradient(135deg, #cbd5e1 0 3px, #f1f5f9 3px 5px); }

.week-queue-count {
  color: var(--sched-ink);
  font-size: 0.7rem;
  font-weight: 700;
}

.week-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.1rem 0.45rem;
  border-radius: 999px;
  background: var(--status-fill, var(--sched-surface-alt));
  color: var(--status-title, var(--sched-muted));
  font-size: 0.62rem;
  font-weight: 600;
}

.week-status-pill::before {
  width: 0.32rem;
  height: 0.32rem;
  border-radius: 50%;
  background: var(--status-dot, #94a3b8);
  content: '';
}

.week-free-label {
  color: var(--sched-muted);
  font-size: 0.64rem;
}
</style>
