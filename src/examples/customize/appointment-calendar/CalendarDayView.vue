<script setup>
import { computed } from 'vue'
import Avatar from 'primevue/avatar'
import { createTranslator } from '../shared/customizeLocale'
import { formatRange, formatTime } from '../shared/dateUtils'
import { avatarColorFor, getStatusLabel, initialsFor, staffAvatarStyle } from '../shared/scheduleData'
import { hourMarks, slotMinutes, slots } from './calendarSeedData'
import {
  dailyHoursTone,
  effectiveStatus,
  elapsedRatio,
  entryLabel,
  formatHoursShort,
  isElapsedFull,
  isElapsedPartial,
  localizeCalendarText,
  lunchSegmentsFor,
  offShiftBandsFor,
  openSlotsFor,
  rowAt,
} from './scheduleLayout'

const t = createTranslator({
  regionAria: { th: 'ตารางจองล่ามรายวัน', en: 'Daily interpreter schedule', ja: '日別通訳スケジュール' },
  timeCorner: { th: 'เวลา', en: 'Time', ja: '時間' },
  leave: { th: 'ลางาน', en: 'On Leave', ja: '休暇' },
  leaveAllDay: { th: 'ลางานทั้งวัน', en: 'On Leave All Day', ja: '終日休暇' },
  unavailable: { th: 'ไม่พร้อมให้บริการ', en: 'Unavailable', ja: '対応不可' },
  lunchBreak: {
    th: 'ปิดช่วงเวลา · พักเที่ยง 12:00 – 13:00',
    en: 'Blocked · Lunch Break 12:00 – 13:00',
    ja: 'ブロック · 昼休憩 12:00 – 13:00',
  },
  bookSlotAria: {
    th: 'จองล่าม {name} เวลา {time}',
    en: 'Book {name} at {time}',
    ja: '{name}を{time}に予約',
  },
  previousSlot: { th: 'ตำแหน่งเดิม', en: 'Previous slot', ja: '移動前' },
  busyAria: { th: 'ไม่ว่าง {range}', en: 'Busy {range}', ja: '予定あり {range}' },
  busyOt: { th: 'ไม่ว่าง (OT)', en: 'Busy (OT)', ja: '予定あり (OT)' },
  busy: { th: 'ไม่ว่าง', en: 'Busy', ja: '予定あり' },
  movedFrom: { th: 'จาก {name}', en: 'From {name}', ja: '{name}から' },
  justMoved: { th: 'ย้ายมาใหม่', en: 'Moved', ja: '移動済み' },
  hoursSummaryAria: { th: 'รวมชั่วโมงปฏิบัติงานวันนี้', en: 'Total working hours today', ja: '本日の合計稼働時間' },
  totalHoursLine1: { th: 'รวม ชม.', en: 'Total', ja: '合計' },
  totalHoursLine2: { th: 'วันนี้', en: 'Today', ja: '本日' },
  legendAria: { th: 'สถานะการจอง', en: 'Booking status legend', ja: '予約ステータス凡例' },
  elapsed: { th: 'เวลาที่ผ่านมา', en: 'Elapsed', ja: '経過時間' },
  ownQueue: { th: 'คิวของคุณ', en: 'Your Bookings', ja: 'あなたの予約' },
  hintPreview: {
    th: 'พรีวิวก่อนบันทึก · ตรวจสอบรายการย้ายแล้วกดบันทึกหรือยกเลิกด้านบน',
    en: 'Preview before saving · Review moved bookings, then save or discard above',
    ja: '保存前プレビュー · 移動内容を確認し、上部から保存または破棄してください',
  },
  hintCustomer: {
    th: 'คลิกช่วงเวลาว่างเพื่อจองล่าม · คลิกคิวของคุณเพื่อดูหรือแก้ไข',
    en: 'Click an open slot to book an interpreter · Click your booking to view or edit',
    ja: '空き枠をクリックして予約 · 自分の予約をクリックして詳細確認・編集',
  },
  hintManager: {
    th: 'คลิกช่องว่างเพื่อจองล่าม · ลากการ์ดเพื่อย้ายล่ามหรือเวลา (คำนวณ ชม. อัตโนมัติ)',
    en: 'Click an open slot to book · Drag a card to reassign interpreter or time (auto-recalculates hours)',
    ja: '空き枠をクリックして予約 · カードをドラッグして担当者や時間を変更（稼働時間を自動計算）',
  },
})

// === Props & Events ===
const props = defineProps({
  staffSchedule: { type: Array, required: true },
  todayKey: { type: String, required: true },
  now: { type: Date, required: true },
  currentMinute: { type: Number, default: null },
  dragHoverTarget: { type: String, default: null },
  roleMode: { type: String, default: 'manager' },
  currentCustomerName: { type: String, default: 'Jordan Lee' },
  lastMovedId: { type: Number, default: null },
  previewOverlay: { type: Object, default: () => ({ active: false, ghosts: [], movedFrom: {}, deltas: {} }) },
})

const emit = defineEmits([
  'select-slot',
  'inspect-entry',
  'drag-start',
  'drag-end',
  'drag-hover',
  'drop-slot',
])

// แถบพักเที่ยงไม่พาดทับคอลัมน์ของล่ามที่ลางาน
const lunchSegments = computed(() => lunchSegmentsFor(props.staffSchedule))

function isMaskedForCustomer(entry) {
  if (props.roleMode !== 'customer') return false
  if (entry.status === 'blocked') return false
  return entry.name !== props.currentCustomerName
}

function displayStatus(entry) {
  const status = effectiveStatus(entry, props.todayKey, props.now)
  return isMaskedForCustomer(entry) && status === 'ot' ? 'blocked' : status
}

// หัวคอลัมน์แสดงคำอธิบายเฉพาะกรณีพิเศษ: ลางาน, กะ Flex หรือ OT วันนี้
function staffSubtitle(person) {
  if (person.onLeave) return { text: t('leave'), color: 'var(--cz-text-muted)' }
  if (person.shiftType === 'flex') return { text: person.shiftLabel.replace(/\s*–\s*/, '–'), color: '#0284c7' }
  if (person.isToday && person.otInfo) return { text: 'OT 18:00', color: 'var(--ot-solid)' }
  return null
}

function isOwnEntry(entry) {
  return props.roleMode === 'customer' && entry.status !== 'blocked' && entry.name === props.currentCustomerName
}

function ghostsFor(staffId) {
  return props.previewOverlay.active
    ? props.previewOverlay.ghosts.filter(g => g.staffId === staffId)
    : []
}

function deltaLabel(staffId) {
  const diff = props.previewOverlay.deltas?.[staffId]
  if (!diff) return ''
  const abs = Number.isInteger(diff) ? Math.abs(diff) : Math.abs(diff).toFixed(1)
  return diff > 0 ? `+${abs}` : `-${abs}`
}

function percentText(person) {
  const pct = Math.round((person.totalHours / 8) * 100)
  const delta = deltaLabel(person.id)
  if (delta) return `${pct}% ${delta}`
  return person.hasOt ? `${pct}%·OT` : `${pct}%`
}

const footerHint = computed(() => {
  if (props.previewOverlay.active) return t('hintPreview')
  if (props.roleMode === 'customer') return t('hintCustomer')
  return t('hintManager')
})
</script>

<template>
  <div class="schedule-scroll" role="region" :aria-label="t('regionAria')" tabindex="0">
    <div class="schedule-grid" :style="{ '--staff-count': staffSchedule.length, '--slot-count': slots }">
      <div class="schedule-corner bg-body-tertiary text-body-secondary fw-semibold" aria-hidden="true">{{ t('timeCorner') }}</div>
      <div v-for="person in staffSchedule" :key="person.id" class="staff-heading bg-body-tertiary">
        <Avatar
          :label="person.initials"
          shape="circle"
          class="staff-avatar"
          :style="staffAvatarStyle(person, '1.75rem', '0.62rem')"
          aria-hidden="true"
        />
        <div class="min-w-0">
          <div class="text-truncate fw-semibold" style="font-size: 0.75rem; color: var(--cz-text)">{{ person.name }}</div>
          <div v-if="staffSubtitle(person)" class="text-nowrap" style="font-size: 0.63rem" :style="{ color: staffSubtitle(person).color }">
            {{ staffSubtitle(person).text }}
          </div>
        </div>
      </div>

      <div class="time-rail bg-body-tertiary">
        <span
          v-for="(time, timeIdx) in hourMarks"
          :key="time"
          class="time-label"
          :class="timeIdx === 0 || timeIdx === hourMarks.length - 1 ? 'is-edge' : ''"
          :style="{ gridRow: rowAt(time) }"
        >
          {{ formatTime(time) }}
        </span>
        <span
          v-if="currentMinute !== null"
          class="current-time-label text-white fw-bold rounded-pill"
          :style="{ '--time-row': rowAt(currentMinute) - 1 }"
        >
          {{ formatTime(currentMinute) }}
        </span>
      </div>

      <!-- แถบพักเที่ยง 12:00 – 13:00 (ข้ามคอลัมน์ล่ามที่ลางาน) -->
      <div
        v-for="segment in lunchSegments"
        :key="`lunch-${segment.start}`"
        class="lunch-break-band d-flex align-items-center justify-content-center"
        :style="{ gridColumn: `${segment.start + 2} / span ${segment.span}` }"
      >
        <span v-if="segment.showLabel" class="d-inline-flex align-items-center gap-2 px-3 py-1 border rounded-pill bg-white shadow-sm fw-semibold" style="font-size: 0.72rem; color: var(--cz-text)">
          <span class="rounded-circle bg-secondary" style="width: 0.4rem; height: 0.4rem"></span>
          {{ t('lunchBreak') }}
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
        <!-- ช่วงนอกเวลากะของล่าม (เช่น ก่อน 08:00, กะ Flex หรือหลัง 17:00) -->
        <div
          v-for="(band, bandIdx) in offShiftBandsFor(person, person.isToday)"
          :key="`off-${bandIdx}`"
          class="off-shift-band"
          :style="{ gridRow: `${rowAt(band.start)} / ${rowAt(band.end)}` }"
          aria-hidden="true"
        ></div>

        <!-- กรณีล่ามลางานทั้งวัน -->
        <!-- ผู้จัดการ: กรอบเส้นประสีเทา + ป้าย "ลางาน" กลางคอลัมน์ · ลูกค้า: กรอบเส้นประสีแดง + ป้ายแจ้งไม่พร้อมให้บริการ -->
        <div
          v-if="person.onLeave"
          class="leave-full-band d-flex flex-column align-items-center text-center p-2"
          :class="roleMode === 'customer' ? 'is-customer justify-content-start' : 'justify-content-center'"
          :style="{ gridRow: `1 / ${slots + 1}` }"
        >
          <span v-if="roleMode === 'customer'" class="leave-badge leave-badge-customer rounded-2 px-2 py-1 text-nowrap">
            <span class="leave-customer-title d-block fw-semibold">{{ t('leaveAllDay') }}</span>
            <span class="leave-customer-sub d-block">{{ t('unavailable') }}</span>
          </span>
          <span v-else class="leave-badge rounded-pill px-3 py-1 text-nowrap" style="color: var(--cz-text-body); font-size: 0.69rem">{{ t('leave') }}</span>
        </div>

        <template v-else>
          <button
            v-for="slotStart in openSlotsFor(person, person.isToday)"
            :key="slotStart"
            type="button"
            class="open-slot-target"
            :class="{ 'is-drag-over': dragHoverTarget === `${person.id}-${slotStart}` }"
            :style="{ gridRow: `${rowAt(slotStart)} / ${rowAt(slotStart + slotMinutes)}` }"
            :aria-label="t('bookSlotAria', { name: person.name, time: formatTime(slotStart) })"
            @click="emit('select-slot', person.id, slotStart)"
            @dragover.prevent="roleMode === 'manager' && emit('drag-hover', `${person.id}-${slotStart}`)"
            @dragleave="roleMode === 'manager' && emit('drag-hover', null)"
            @drop.prevent="roleMode === 'manager' && emit('drop-slot', person.id, slotStart)"
          />
        </template>

        <!-- กรอบเส้นประตำแหน่งเดิมระหว่างพรีวิวปรับสมดุล -->
        <div
          v-for="ghost in ghostsFor(person.id)"
          :key="`ghost-${ghost.entryId}`"
          class="balance-ghost d-flex flex-column align-items-center justify-content-center text-center px-1"
          :style="{ gridRow: `${rowAt(ghost.start)} / ${rowAt(ghost.end)}` }"
          aria-hidden="true"
        >
          <span class="fw-semibold" style="font-size: 0.62rem; color: var(--cz-accent-text)">{{ t('previousSlot') }}</span>
          <span class="text-truncate mw-100" style="font-size: 0.54rem; color: var(--cz-text-muted)">{{ ghost.label }}</span>
        </div>

        <button
          v-for="entry in person.entries"
          :key="entry.id"
          type="button"
          :draggable="roleMode === 'manager' && !isMaskedForCustomer(entry) && !previewOverlay.active"
          class="appointment-entry"
          :class="{
            'appointment-compact': entry.end - entry.start <= 30,
            'is-elapsed-full': isElapsedFull(entry, todayKey, now),
            'is-preview-dim': previewOverlay.active && !previewOverlay.movedFrom[entry.id],
            'is-preview-moved': previewOverlay.active && Boolean(previewOverlay.movedFrom[entry.id]),
            'is-just-moved': !previewOverlay.active && entry.id === lastMovedId,
          }"
          :data-status="displayStatus(entry)"
          :data-masked="isMaskedForCustomer(entry) || null"
          :data-own="isOwnEntry(entry) || null"
          :style="{ gridRow: `${rowAt(entry.start)} / ${rowAt(entry.end)}` }"
          :aria-label="isMaskedForCustomer(entry) ? t('busyAria', { range: formatRange(entry.start, entry.end) }) : entryLabel(entry, todayKey, now)"
          @click="!isMaskedForCustomer(entry) && emit('inspect-entry', entry)"
          @dragstart="roleMode === 'manager' && emit('drag-start', $event, entry)"
          @dragend="emit('drag-end')"
        >
          <span
            v-if="isElapsedPartial(entry, todayKey, now) && !isMaskedForCustomer(entry)"
            class="elapsed-overlay"
            :style="{ height: `${elapsedRatio(entry, todayKey, now) * 100}%` }"
            aria-hidden="true"
          ></span>

          <template v-if="isMaskedForCustomer(entry)">
            <span class="appointment-title text-truncate mw-100 fw-bold">{{ entry.isOt ? t('busyOt') : t('busy') }}</span>
            <span class="appointment-meta text-truncate mw-100 text-body-secondary">{{ formatRange(entry.start, entry.end) }}</span>
          </template>

          <template v-else>
            <span class="appointment-title text-truncate mw-100 fw-bold">
              {{ localizeCalendarText(entry.status === 'blocked' ? entry.name : entry.service) }}
            </span>

            <span v-if="entry.status !== 'blocked' && !entry.isOt" class="appointment-customer d-inline-flex align-items-center gap-1 mw-100 mt-1">
              <Avatar
                :label="initialsFor(entry.name)"
                shape="circle"
                class="customer-mini-avatar"
                :style="{ width: '0.85rem', height: '0.85rem', fontSize: '0.44rem', fontWeight: '700', backgroundColor: avatarColorFor(entry.name), flex: '0 0 auto' }"
                aria-hidden="true"
              />
              <span class="text-truncate text-body-secondary" style="font-size: 0.62rem">{{ localizeCalendarText(entry.name) }}</span>
            </span>

            <span class="appointment-meta text-truncate mw-100 text-body-secondary">
              {{ formatRange(entry.start, entry.end) }}{{ entry.isOt ? ' (OT)' : '' }}
            </span>
            <span v-if="isOwnEntry(entry) && (entry.department || entry.location)" class="appointment-meta text-truncate mw-100 text-body-secondary">
              {{ [entry.department, entry.location].filter(Boolean).join(' · ') }}
            </span>

            <span v-if="previewOverlay.active && previewOverlay.movedFrom[entry.id]" class="move-pill">
              {{ t('movedFrom', { name: previewOverlay.movedFrom[entry.id] }) }}
            </span>
            <span v-else-if="!previewOverlay.active && entry.id === lastMovedId" class="move-pill">
              {{ t('justMoved') }}
            </span>
          </template>
        </button>
      </div>

      <!-- เส้นคาดเวลาปัจจุบันต่อเนื่องตลอดทุกคอลัมน์ (อยู่เหนือการ์ด, วันลา และแถบพักเที่ยง) -->
      <div
        v-if="currentMinute !== null"
        class="current-time-line"
        :style="{ '--time-row': rowAt(currentMinute) - 1 }"
        aria-hidden="true"
      ></div>
    </div>

    <!-- แถบสรุปรวมชั่วโมงปฏิบัติงานวันนี้ต่อคน (มุมมองผู้จัดการ) -->
    <div
      v-if="roleMode === 'manager'"
      class="hours-summary-grid border-top bg-white"
      :style="{ '--staff-count': staffSchedule.length }"
      :aria-label="t('hoursSummaryAria')"
    >
      <div class="hours-summary-corner d-flex flex-column align-items-center justify-content-center text-body-secondary fw-semibold">
        <span>{{ t('totalHoursLine1') }}</span>
        <span>{{ t('totalHoursLine2') }}</span>
      </div>
      <div v-for="person in staffSchedule" :key="`sum-${person.id}`" class="hours-summary-cell">
        <template v-if="person.onLeave">
          <div class="d-flex align-items-center justify-content-between gap-1">
            <span class="fw-semibold text-body-secondary" style="font-size: 0.68rem">{{ formatHoursShort(0) }}</span>
            <span class="hours-pct-pill bg-body-secondary text-body-secondary text-nowrap">{{ t('leave') }}</span>
          </div>
          <div class="hours-bar-track"><span class="hours-bar-fill" style="width: 0%"></span></div>
        </template>
        <template v-else>
          <div class="d-flex align-items-center justify-content-between gap-1">
            <span class="fw-bold text-body-emphasis text-nowrap" style="font-size: 0.68rem">{{ formatHoursShort(person.totalHours) }}</span>
            <span class="hours-pct-pill text-nowrap" :class="`tone-load-${dailyHoursTone(person.totalHours)}`">
              {{ percentText(person) }}
            </span>
          </div>
          <div class="hours-bar-track">
            <span
              class="hours-bar-fill"
              :style="{
                width: `${Math.min(100, Math.round((person.totalHours / 8) * 100))}%`,
                background: `var(--load-${dailyHoursTone(person.totalHours)}-solid)`,
              }"
            ></span>
          </div>
        </template>
      </div>
    </div>
  </div>

  <footer class="schedule-footer d-flex align-items-center justify-content-between flex-wrap gap-2 px-3 py-2 border-top bg-white text-body-secondary" style="font-size: 0.72rem">
    <ul class="schedule-legend d-flex flex-wrap list-unstyled gap-3 mb-0" :aria-label="t('legendAria')">
      <li data-status="confirmed">{{ getStatusLabel('confirmed') }}</li>
      <li data-status="pending">{{ getStatusLabel('pending') }}</li>
      <li data-status="completed">{{ getStatusLabel('completed') }}</li>
      <li data-status="elapsed">{{ t('elapsed') }}</li>
      <li data-status="blocked">{{ getStatusLabel('blocked', { roleMode }) }}</li>
      <li v-if="roleMode === 'customer'" data-status="own">{{ t('ownQueue') }}</li>
    </ul>
    <span>{{ footerHint }}</span>
  </footer>
</template>

<style scoped>
/* === โครงตารางรายวัน === */
.schedule-scroll { overflow-x: auto; }

.schedule-grid {
  display: grid;
  grid-template-columns: 3.25rem repeat(var(--staff-count), minmax(0, 1fr));
  grid-template-rows: auto 1fr;
  width: 100%;
  min-width: 74rem;
}

.schedule-corner,
.staff-heading {
  position: sticky;
  top: 0;
  z-index: 6;
  display: flex;
  align-items: center;
  gap: 0.35rem;
  min-width: 0;
  min-height: 3.15rem;
  padding: 0.4rem 0.35rem;
  border-right: 1px solid var(--p-surface-200, #e2e8f0);
  border-bottom: 1px solid var(--p-surface-200, #e2e8f0);
}

.schedule-corner { left: 0; z-index: 7; justify-content: center; font-size: 0.74rem; }

.time-rail,
.staff-lane {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  /* แถวสุดท้ายคือแถวปิดท้าย 18:00 (นอกเวลาให้บริการ) */
  grid-template-rows: repeat(var(--slot-count), var(--sched-slot-height)) minmax(var(--sched-slot-height), auto);
  border-right: 1px solid var(--p-surface-200, #e2e8f0);
}

.time-rail { position: sticky; left: 0; z-index: 5; grid-column: 1; grid-row: 2; }

.time-label {
  grid-column: 1;
  padding: 0.2rem 0.45rem;
  border-top: 1px solid var(--p-surface-200, #e2e8f0);
  color: #64748b;
  text-align: right;
  font-size: 0.69rem;
  font-variant-numeric: tabular-nums;
}

.time-label.is-edge { color: #94a3b8; }

.staff-lane {
  background:
    repeating-linear-gradient(to bottom, var(--p-surface-200, #e2e8f0) 0 1px, transparent 1px calc(4 * var(--sched-slot-height))),
    repeating-linear-gradient(to bottom, var(--p-surface-100, #f1f5f9) 0 1px, transparent 1px var(--sched-slot-height)),
    #fff;
}

/* แถวปิดท้ายหลัง 18:00 เป็นสีเทาเหมือนช่วงนอกกะ */
.staff-lane::after {
  grid-column: 1;
  grid-row: -2 / -1;
  border-top: 1px solid var(--p-surface-200, #e2e8f0);
  background: rgba(241, 245, 249, 0.85);
  content: '';
  pointer-events: none;
}

.off-shift-band {
  grid-column: 1;
  background: rgba(241, 245, 249, 0.85);
  pointer-events: none;
}

.leave-full-band {
  grid-column: 1;
  z-index: 2;
  margin: 0.15rem;
  border: 1px dashed #cbd5e1;
  border-radius: 0.5rem;
  background: rgb(248 250 252 / 0.96);
}

.leave-full-band.is-customer {
  padding-top: calc(8 * var(--sched-slot-height)) !important;
  border-color: #fecaca;
  background: rgb(254 242 242 / 0.95);
}

.leave-badge { border: 1px solid #cbd5e1; background: #fff; }
.leave-badge-customer { border-color: #fca5a5; }
.leave-customer-title { color: #dc2626; font-size: 0.66rem; }
.leave-customer-sub { color: #991b1b; font-size: 0.6rem; }
:global(.customize-dark .leave-customer-title) { color: #fca5a5; }
:global(.customize-dark .leave-customer-sub) { color: #fecaca; }
.customer-mini-avatar { color: #0f172a; }

/* === ช่วงพักเที่ยงและเส้นเวลาปัจจุบัน (เริ่ม 07:00 → พัก 12:00 ที่ช่อง 20) === */
.lunch-break-band {
  position: relative;
  z-index: 2;
  grid-row: 2;
  align-self: start;
  margin-top: calc(20 * var(--sched-slot-height));
  height: calc(4 * var(--sched-slot-height));
  border-block: 1px solid #94a3b8;
  border-left: 3px solid #475569;
  background: repeating-linear-gradient(135deg, #e2e8f0 0 6px, var(--sched-hour-line) 6px 7px);
  pointer-events: none;
}

.open-slot-target { grid-column: 1; border: 0; padding: 0; background: transparent; cursor: pointer; }
.open-slot-target:hover,
.open-slot-target.is-drag-over { background: rgb(238 242 255 / 0.75); }

.current-time-line {
  position: relative;
  z-index: 4;
  grid-column: 2 / -1;
  grid-row: 2;
  align-self: start;
  margin-top: calc(var(--time-row) * var(--sched-slot-height));
  height: 2px;
  background: #ef4444;
  box-shadow: 0 0 0 1px rgb(255 255 255 / 0.75);
  transform: translateY(-1px);
  pointer-events: none;
}

.current-time-line::before {
  position: absolute;
  top: 50%;
  left: -4px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #ef4444;
  box-shadow: 0 0 0 1.5px #fff;
  content: '';
  transform: translateY(-50%);
}

.current-time-label {
  position: absolute;
  top: calc(var(--time-row) * var(--sched-slot-height));
  inset-inline: 0.14rem;
  z-index: 5;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 1.2rem;
  background: #ef4444;
  transform: translateY(-50%);
  font-size: 0.62rem;
  font-variant-numeric: tabular-nums;
  line-height: 1;
  pointer-events: none;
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
  padding: 0.24rem 0.45rem 0.2rem 0.45rem;
  overflow: hidden;
  border: 1px solid var(--status-border);
  border-radius: 0.45rem;
  background: var(--status-fill);
  box-shadow: inset 3px 0 0 var(--status-dot);
  text-align: left;
  line-height: 1.22;
  cursor: pointer;
}

.appointment-entry[data-status='blocked'],
.appointment-entry[data-status='ot'] {
  border-style: dashed;
}

.appointment-entry[data-masked] { cursor: default; }

/* คิวของลูกค้าเอง (มุมมองลูกค้า) ใช้โทน Indigo */
.appointment-entry[data-own] {
  --status-dot: #4f46e5;
  --status-fill: #eef2ff;
  --status-border: #818cf8;
  --status-title: #312e81;
  border-width: 1.5px;
}

.appointment-entry:hover,
.appointment-entry:focus-visible { z-index: 2; border-color: var(--status-dot); }

.elapsed-overlay {
  position: absolute;
  inset: 0 0 auto 0;
  z-index: 0;
  border-bottom: 1px solid var(--sched-elapsed-border);
  background: var(--sched-elapsed-fill);
  box-shadow: inset 3px 0 0 var(--sched-elapsed-accent);
  pointer-events: none;
}

.appointment-entry > :not(.elapsed-overlay):not(.move-pill) { position: relative; z-index: 1; }

.appointment-entry::after {
  position: absolute;
  top: 0.35rem;
  right: 0.32rem;
  z-index: 1;
  width: 0.375rem;
  height: 0.375rem;
  border-radius: 2px;
  background: var(--status-dot);
  content: '';
}

.appointment-title { padding-right: 0.65rem; color: var(--status-title, #0f172a); font-size: 0.7rem; }
.appointment-meta { margin-top: 0.08rem; font-size: 0.61rem; font-variant-numeric: tabular-nums; }
.appointment-compact .appointment-meta,
.appointment-compact .appointment-customer { display: none !important; }

.appointment-entry.is-preview-dim { opacity: 0.4; }
.appointment-entry.is-preview-moved { border-color: #4f46e5; border-width: 1.5px; box-shadow: inset 3px 0 0 #4f46e5, 0 2px 8px rgb(79 70 229 / 0.16); z-index: 2; }
.appointment-entry.is-just-moved { border-color: #059669; box-shadow: inset 3px 0 0 #059669, 0 2px 6px rgb(5 150 105 / 0.14); }

.move-pill {
  position: absolute;
  right: 0.25rem;
  bottom: 0.2rem;
  padding: 0.02rem 0.35rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.25rem;
  background: #fff;
  color: #334155;
  font-size: 0.54rem;
  font-weight: 600;
}

.balance-ghost {
  grid-column: 1;
  z-index: 1;
  margin: 2px 0.15rem;
  border: 1.5px dashed #818cf8;
  border-radius: 0.45rem;
  background: rgb(238 242 255 / 0.45);
  pointer-events: none;
}

/* === แถบสรุปรวมชั่วโมงวันนี้ === */
.hours-summary-grid {
  display: grid;
  grid-template-columns: 3.25rem repeat(var(--staff-count), minmax(0, 1fr));
  width: 100%;
  min-width: 74rem;
}
.hours-summary-corner {
  padding: 0.3rem 0.2rem;
  border-right: 1px solid #e2e8f0;
  background: #f8fafc;
  font-size: 0.56rem;
  line-height: 1.15;
}
.hours-summary-cell {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.25rem;
  min-width: 0;
  padding: 0.35rem 0.45rem;
  border-right: 1px solid #e2e8f0;
}
.hours-pct-pill {
  padding: 0.05rem 0.3rem;
  border-radius: 0.25rem;
  font-size: 0.56rem;
  font-weight: 700;
}
.hours-bar-track { height: 0.22rem; border-radius: 999px; background: #e2e8f0; overflow: hidden; }
.hours-bar-fill { display: block; height: 100%; border-radius: 999px; transition: width 0.2s ease; }

@media (max-width: 900px) {
  .schedule-scroll { overflow-x: auto; }
  .schedule-grid,
  .hours-summary-grid { min-width: 60rem; }
}
</style>
