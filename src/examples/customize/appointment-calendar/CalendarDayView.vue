<script setup>
import { formatRange, formatTime } from '../shared/dateUtils'
import { avatarColorFor, initialsFor } from '../shared/scheduleData'
import { hourMarks, slotMinutes, slots } from './calendarSeedData'
import {
  effectiveStatus,
  elapsedRatio,
  entryLabel,
  isElapsedFull,
  isElapsedPartial,
  openSlotsFor,
  rowAt,
} from './scheduleLayout'

// === Props & Events ===
defineProps({
  staffSchedule: { type: Array, required: true },
  todayKey: { type: String, required: true },
  now: { type: Date, required: true },
  currentMinute: { type: Number, default: null },
  dragHoverTarget: { type: String, default: null },
})

const emit = defineEmits([
  'select-slot',
  'inspect-entry',
  'drag-start',
  'drag-end',
  'drag-hover',
  'drop-slot',
])
</script>

<template>
  <div class="schedule-scroll" role="region" aria-label="ตารางจองล่ามรายวัน" tabindex="0">
    <div class="schedule-grid" :style="{ '--staff-count': staffSchedule.length, '--slot-count': slots }">
      <div class="schedule-corner" aria-hidden="true">เวลา</div>
      <div v-for="person in staffSchedule" :key="person.id" class="staff-heading">
        <span class="staff-avatar" :style="{ backgroundColor: person.color }" aria-hidden="true">
          {{ person.initials }}
        </span>
        <div class="min-w-0">
          <div class="staff-name">{{ person.name }}</div>
          <div class="staff-sub">
            <span>{{ person.queueCount }} คิว</span>
            <span v-if="person.openWindowsCount" class="staff-open-hint"> · ว่าง {{ person.openWindowsCount }}</span>
          </div>
        </div>
      </div>

      <div class="time-rail">
        <span v-for="time in hourMarks" :key="time" class="time-label" :style="{ gridRow: rowAt(time) }">
          {{ formatTime(time) }}
        </span>
        <span
          v-if="currentMinute !== null"
          class="current-time-label"
          :style="{ '--time-row': rowAt(currentMinute) - 1 }"
        >
          {{ formatTime(currentMinute) }}
        </span>
      </div>

      <!-- Global Lunch Break Band (12:00 – 13:00) -->
      <div
        class="lunch-break-band"
        :style="{ gridColumn: `2 / span ${staffSchedule.length}` }"
      >
        <span class="lunch-pill">
          <span class="lunch-dot"></span>
          ปิดช่วงเวลา · พักเที่ยง 12:00 – 13:00
        </span>
      </div>

      <div
        v-for="(person, colIdx) in staffSchedule"
        :key="person.id"
        class="staff-lane"
        :style="{ gridColumn: colIdx + 2, gridRow: 2 }"
        role="group"
        :aria-label="person.name"
      >
        <button
          v-for="slotStart in openSlotsFor(person)"
          :key="slotStart"
          type="button"
          class="open-slot-target"
          :class="{ 'is-drag-over': dragHoverTarget === `${person.id}-${slotStart}` }"
          :style="{ gridRow: `${rowAt(slotStart)} / ${rowAt(slotStart + slotMinutes)}` }"
          :aria-label="`จองล่าม ${person.name} เวลา ${formatTime(slotStart)}`"
          @click="emit('select-slot', person.id, slotStart)"
          @dragover.prevent="emit('drag-hover', `${person.id}-${slotStart}`)"
          @dragleave="emit('drag-hover', null)"
          @drop.prevent="emit('drop-slot', person.id, slotStart)"
        />

        <span
          v-if="currentMinute !== null"
          class="current-time-line"
          :style="{ '--time-row': rowAt(currentMinute) - 1 }"
          aria-hidden="true"
        ></span>

        <button
          v-for="entry in person.entries"
          :key="entry.id"
          type="button"
          draggable="true"
          class="appointment-entry"
          :class="{
            'appointment-compact': entry.end - entry.start <= 30,
            'is-elapsed-full': isElapsedFull(entry, todayKey, now),
          }"
          :data-status="effectiveStatus(entry, todayKey, now)"
          :style="{ gridRow: `${rowAt(entry.start)} / ${rowAt(entry.end)}` }"
          :aria-label="entryLabel(entry, todayKey, now)"
          @click="emit('inspect-entry', entry)"
          @dragstart="emit('drag-start', $event, entry)"
          @dragend="emit('drag-end')"
        >
          <span
            v-if="isElapsedPartial(entry, todayKey, now)"
            class="elapsed-overlay"
            :style="{ height: `${elapsedRatio(entry, todayKey, now) * 100}%` }"
            aria-hidden="true"
          ></span>

          <span class="appointment-title">{{ entry.status === 'blocked' ? entry.name : entry.service }}</span>

          <span v-if="entry.status !== 'blocked'" class="appointment-customer">
            <span
              class="customer-avatar"
              :style="{ backgroundColor: avatarColorFor(entry.name) }"
              aria-hidden="true"
            >
              {{ initialsFor(entry.name) }}
            </span>
            <span class="customer-name">{{ entry.name }}</span>
          </span>

          <span class="appointment-time">{{ formatRange(entry.start, entry.end) }}</span>
          <span v-if="entry.department || entry.location" class="appointment-meta">
            {{ [entry.department, entry.location].filter(Boolean).join(' · ') }}
          </span>
        </button>
      </div>
    </div>
  </div>

  <footer class="schedule-footer d-flex align-items-center justify-content-between flex-wrap gap-2">
    <ul class="schedule-legend d-flex flex-wrap list-unstyled gap-3 mb-0" aria-label="สถานะการจอง">
      <li data-status="confirmed">ยืนยันแล้ว</li>
      <li data-status="pending">รอยืนยัน</li>
      <li data-status="completed">เสร็จสิ้น</li>
      <li data-status="elapsed">เวลาที่ผ่านมา</li>
      <li data-status="blocked">ไม่ว่าง</li>
    </ul>
    <span class="schedule-empty">คลิกช่องว่างเพื่อจองล่าม · ลากการ์ดเพื่อเลื่อนเวลา</span>
  </footer>
</template>

<style scoped>
/* === โครงตารางรายวัน === */
.schedule-grid {
  display: grid;
  grid-template-columns: 3.25rem repeat(var(--staff-count), minmax(0, 1fr));
  grid-template-rows: auto 1fr;
  width: 100%;
}

.schedule-corner,
.staff-heading {
  position: sticky;
  z-index: 4;
  top: 0;
  display: flex;
  align-items: center;
  gap: 0.35rem;
  min-width: 0;
  min-height: 3.15rem;
  padding: 0.4rem 0.35rem;
  border-right: 1px solid var(--sched-line);
  border-bottom: 1px solid var(--sched-line);
  background: var(--sched-surface-subtle);
  color: var(--sched-ink);
  font-size: 0.74rem;
  font-weight: 700;
}

.schedule-corner {
  left: 0;
  z-index: 5;
  justify-content: center;
  color: var(--sched-muted);
  font-weight: 600;
}

.staff-sub {
  color: var(--sched-muted);
  font-size: 0.64rem;
  font-weight: 500;
}

.staff-open-hint {
  color: var(--sched-accent);
  font-weight: 600;
}

.time-rail,
.staff-lane {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: repeat(var(--slot-count), var(--sched-slot-height));
  border-right: 1px solid var(--sched-line);
}

.time-rail {
  position: sticky;
  left: 0;
  z-index: 3;
  grid-column: 1;
  grid-row: 2;
  background: var(--sched-surface-subtle);
}

.time-label {
  grid-column: 1;
  padding: 0.2rem 0.45rem;
  border-top: 1px solid var(--sched-line);
  color: var(--sched-muted);
  text-align: right;
  white-space: nowrap;
  font-size: 0.66rem;
  font-variant-numeric: tabular-nums;
}

.staff-lane {
  background:
    repeating-linear-gradient(to bottom, var(--sched-line) 0 1px, transparent 1px calc(4 * var(--sched-slot-height))),
    repeating-linear-gradient(to bottom, var(--sched-surface-alt) 0 1px, transparent 1px var(--sched-slot-height)),
    var(--sched-surface);
}

/* === ช่วงพักเที่ยงและเส้นเวลาปัจจุบัน === */
.lunch-break-band {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: calc(16 * var(--sched-slot-height));
  height: calc(4 * var(--sched-slot-height));
  border-block: 1px solid var(--sched-control-border);
  border-left: 3px solid #64748b;
  background: repeating-linear-gradient(135deg, #f1f5f9 0 6px, #e2e8f0 6px 7px);
  pointer-events: none;
  grid-row: 2;
  align-self: start;
}

.lunch-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.3rem 0.85rem;
  border: 1px solid var(--sched-line);
  border-radius: 999px;
  background: var(--sched-surface);
  box-shadow: 0 1px 3px #0f172a14;
  color: var(--sched-text);
  font-size: 0.72rem;
  font-weight: 600;
}

.lunch-dot {
  width: 0.4rem;
  height: 0.4rem;
  border-radius: 50%;
  background: #64748b;
}

.open-slot-target {
  grid-column: 1;
  border: 0;
  padding: 0;
  background: transparent;
  cursor: pointer;
}

.open-slot-target:hover,
.open-slot-target.is-drag-over {
  background: #eef2ffbf;
}

.current-time-label,
.current-time-line {
  position: absolute;
  top: calc(var(--time-row) * var(--sched-slot-height));
  pointer-events: none;
}

.current-time-line {
  z-index: 3;
  inset-inline: 0;
  border-top: 2px solid var(--sched-now);
}

.current-time-label {
  right: 0.25rem;
  z-index: 5;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2.9rem;
  height: 1.2rem;
  padding: 0 0.3rem;
  transform: translateY(-50%);
  border-radius: 0.3rem;
  background: var(--sched-now);
  color: #fff;
  font-size: 0.65rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

/* === การ์ดรายการจอง === */
.appointment-entry {
  position: relative;
  z-index: 1;
  grid-column: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;
  margin: 2px 0.15rem;
  padding: 0.22rem 0.65rem 0.18rem 0.4rem;
  overflow: hidden;
  border: 1px solid var(--status-border);
  border-radius: 0.45rem;
  background: var(--status-fill);
  box-shadow: inset 3px 0 0 var(--status-dot);
  color: var(--sched-ink);
  text-align: left;
  line-height: 1.22;
  cursor: pointer;
}

.appointment-entry:hover,
.appointment-entry:focus-visible {
  z-index: 2;
  border-color: var(--status-dot);
}

.elapsed-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 0;
  border-bottom: 1px solid #d8b4fe;
  background: #faf5ff;
  box-shadow: inset 3px 0 0 #9333ea;
  pointer-events: none;
}

.appointment-entry > :not(.elapsed-overlay) {
  position: relative;
  z-index: 1;
}

.appointment-entry::after {
  position: absolute;
  top: 0.35rem;
  right: 0.32rem;
  z-index: 1;
  width: 0.32rem;
  height: 0.32rem;
  border-radius: 50%;
  background: var(--status-dot);
  content: '';
}

.appointment-title {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--status-title, var(--sched-ink));
  font-size: 0.7rem;
  font-weight: 700;
}

.appointment-customer {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  max-width: 100%;
  margin-top: 0.12rem;
}

.customer-avatar {
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  width: 0.8rem;
  height: 0.8rem;
  border-radius: 50%;
  color: var(--sched-ink);
  font-size: 0.42rem;
  font-weight: 700;
}

.customer-name,
.appointment-time,
.appointment-meta {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--sched-muted);
  font-size: 0.62rem;
}

.appointment-time,
.appointment-meta {
  margin-top: 0.08rem;
}

.appointment-time {
  font-variant-numeric: tabular-nums;
}

.appointment-compact .appointment-time,
.appointment-compact .appointment-meta {
  display: none;
}
</style>
