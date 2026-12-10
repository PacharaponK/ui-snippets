<script setup>
import Avatar from 'primevue/avatar'
import Tag from 'primevue/tag'
import { monthShortFormat, weekdayShortFormat } from '../shared/dateUtils'
import { staff, statusSeverities } from '../shared/scheduleData'

// === Props & Events ===
defineProps({
  selectedDate: { type: Date, required: true },
  weekDays: { type: Array, required: true },
  todayKey: { type: String, required: true },
  isSpecialHoliday: { type: Function, required: true },
  weekCellData: { type: Function, required: true },
})

const emit = defineEmits(['open-day'])

const badgeSeverities = {
  ...statusSeverities,
  available: 'info',
}
</script>

<template>
  <div class="schedule-scroll" role="region" aria-label="ภาพรวมตารางรายสัปดาห์" tabindex="0">
    <div class="week-grid" :style="{ '--staff-count': staff.length }">
      <div class="week-corner bg-body-tertiary fw-bold">
        <span>วันที่</span>
        <span class="text-body-secondary fw-normal" style="font-size: 0.64rem">{{ monthShortFormat.format(selectedDate) }}</span>
      </div>
      <div v-for="person in staff" :key="person.id" class="week-staff-heading bg-body-tertiary">
        <div class="d-flex align-items-center gap-2">
          <Avatar
            :label="person.initials"
            shape="circle"
            :style="{ width: '1.5rem', height: '1.5rem', fontSize: '0.58rem', fontWeight: '700', backgroundColor: person.color, color: '#0f172a', flex: '0 0 auto' }"
            aria-hidden="true"
          />
          <span class="text-truncate fw-bold" style="font-size: 0.74rem">{{ person.name }}</span>
        </div>
        <div class="d-flex justify-content-between text-body-secondary mt-2" style="font-size: 0.62rem; font-variant-numeric: tabular-nums" aria-hidden="true">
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
          <Tag v-if="day.key === todayKey" value="วันนี้" severity="info" class="mt-1" />
          <Tag v-else-if="isSpecialHoliday(day.key)" value="วันหยุดพิเศษ" severity="danger" class="mt-1" />
        </button>

        <div
          v-if="isSpecialHoliday(day.key)"
          class="week-holiday-banner d-flex align-items-center justify-content-center bg-danger-subtle"
          :style="{ gridColumn: `2 / span ${staff.length}` }"
        >
          <Tag value="วันหยุดพิเศษ" severity="danger" rounded />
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
            <div class="week-timeline-bar w-100 rounded-1 overflow-hidden" aria-hidden="true">
              <span
                v-for="(seg, index) in weekCellData(day.key, person.id).segments"
                :key="index"
                :class="`week-seg-${seg.kind}`"
                :style="{ flexGrow: seg.end - seg.start }"
              ></span>
            </div>
            <div class="d-flex align-items-center justify-content-between gap-1 mt-2 w-100">
              <span class="fw-bold" style="font-size: 0.7rem">{{ weekCellData(day.key, person.id).queueCount }} คิว</span>
              <Tag
                :value="weekCellData(day.key, person.id).badge.text"
                :severity="badgeSeverities[weekCellData(day.key, person.id).badge.kind] || 'secondary'"
                rounded
              />
            </div>
            <span v-if="weekCellData(day.key, person.id).freeLabel" class="text-body-secondary mt-1" style="font-size: 0.64rem">
              {{ weekCellData(day.key, person.id).freeLabel }}
            </span>
          </button>
        </template>
      </template>
    </div>
  </div>

  <footer class="schedule-footer d-flex align-items-center justify-content-between flex-wrap gap-2 px-3 py-2 border-top bg-white text-body-secondary" style="font-size: 0.72rem">
    <ul class="schedule-legend d-flex flex-wrap list-unstyled gap-3 mb-0">
      <li data-week="available">ว่าง</li>
      <li data-status="confirmed">ยืนยันแล้ว</li>
      <li data-status="pending">รอยืนยัน</li>
      <li data-status="completed">เสร็จสิ้น</li>
      <li data-status="blocked">ไม่ว่าง</li>
      <li data-status="holiday">วันหยุดพิเศษ</li>
    </ul>
    <span>คลิกที่ช่องเพื่อดูตารางรายวัน · ป้ายส้มคือรายการรอยืนยัน</span>
  </footer>
</template>

<style scoped>
/* === กริดภาพรวมรายสัปดาห์ === */
.schedule-scroll { overflow: visible; }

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
  border-right: 1px solid var(--p-surface-200, #e2e8f0);
  border-bottom: 1px solid var(--p-surface-200, #e2e8f0);
  font-size: 0.74rem;
}

.week-corner { left: 0; z-index: 3; display: flex; flex-direction: column; justify-content: center; }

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
  border-right: 1px solid var(--p-surface-200, #e2e8f0);
  border-bottom: 1px solid var(--p-surface-200, #e2e8f0);
  background: var(--p-surface-50, #f8fafc);
  font-size: 0.76rem;
  font-weight: 700;
  text-align: left;
  cursor: pointer;
}

.week-day-label.is-today { border-left: 3px solid var(--sched-accent); background: #eef2ff; color: var(--sched-accent); }
.week-day-label.is-holiday { background: #fef2f2; color: #dc2626; }
.week-holiday-banner { min-height: 5.5rem; border-bottom: 1px solid var(--p-surface-200, #e2e8f0); }

.week-cell {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  min-width: 0;
  min-height: 5.75rem;
  padding: 0.45rem;
  border: 0;
  border-right: 1px solid var(--p-surface-200, #e2e8f0);
  border-bottom: 1px solid var(--p-surface-200, #e2e8f0);
  background: #fff;
  text-align: left;
  cursor: pointer;
}

.week-cell:hover { background: var(--p-surface-50, #f8fafc); }
.week-cell.is-today { background: #f5f7ff; }

.week-timeline-bar { display: flex; height: 0.55rem; background: var(--p-surface-100, #f1f5f9); }
.week-seg-available { background: #e2e8f0; }
.week-seg-confirmed { background: #10b981; }
.week-seg-pending { background: #f59e0b; }
.week-seg-completed { background: #a855f7; }
.week-seg-blocked { background: repeating-linear-gradient(135deg, #cbd5e1 0 3px, #f1f5f9 3px 5px); }

@media (max-width: 900px) {
  .schedule-scroll { overflow-x: auto; }
  .week-grid { min-width: 60rem; }
}
</style>
