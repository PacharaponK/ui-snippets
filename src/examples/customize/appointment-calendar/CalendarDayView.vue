<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import Avatar from 'primevue/avatar'
import { createTranslator } from '../shared/customizeLocale'
import { formatRange, formatTime } from '../shared/dateUtils'
import { avatarColorFor, getStatusLabel, initialsFor, staffAvatarStyle } from '../shared/scheduleData'
import { firstMinute, hourMarks, lunchEnd, slotMinutes, slots } from './calendarSeedData'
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

const t = createTranslator('CalendarDayView')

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
  previewOverlay: { type: Object, default: () => ({ active: false, ghosts: [], moves: [], movedFrom: {}, deltas: {} }) },
})

const emit = defineEmits([
  'select-slot',
  'inspect-entry',
  'drag-start',
  'drag-end',
  'drag-hover',
  'drop-slot',
])

// === โฟกัสลูกศรทีละรายการ (Hover ชั่วคราว + คลิกกรอบเดิม/ป้ายเลขเพื่อล็อกไฮไลต์) ===
const hoveredMoveId = ref(null)
const pinnedMoveId = ref(null)
const activeMoveId = computed(() => hoveredMoveId.value ?? pinnedMoveId.value)

function togglePinMove(entryId) {
  pinnedMoveId.value = pinnedMoveId.value === entryId ? null : entryId
}

watch(() => props.previewOverlay.active, active => {
  if (!active) {
    hoveredMoveId.value = null
    pinnedMoveId.value = null
  }
})

// === วัดขนาดพื้นที่กริดเพื่อวาดเส้นลูกศรย้ายคิวแบบสัดส่วนจริง (1:1 px ไม่บิดเบี้ยว) ===
const arrowLayerRef = ref(null)
const layerSize = ref({ width: 0, height: 0 })
let arrowObserver = null

function updateLayerSize() {
  const el = arrowLayerRef.value
  if (!el) return
  layerSize.value = { width: el.clientWidth, height: el.clientHeight }
}

onMounted(() => {
  updateLayerSize()
  if (typeof ResizeObserver !== 'undefined' && arrowLayerRef.value) {
    arrowObserver = new ResizeObserver(updateLayerSize)
    arrowObserver.observe(arrowLayerRef.value)
  }
})

onUnmounted(() => {
  arrowObserver?.disconnect()
  arrowObserver = null
})

// คำนวณเส้นโค้ง Bezier + หัวลูกศร + ป้ายเลขลำดับจากคอลัมน์เดิมไปคอลัมน์ใหม่
const balanceArrows = computed(() => {
  const moves = props.previewOverlay.moves ?? []
  const { width, height } = layerSize.value
  const colCount = props.staffSchedule.length
  if (!props.previewOverlay.active || !moves.length || !width || !height || !colCount) return []

  const colIndexById = Object.fromEntries(props.staffSchedule.map((person, idx) => [person.id, idx]))
  const colW = width / colCount
  let prevDir = 1
  let prevEnd = -1

  return moves
    .map((move) => {
      const fromIdx = colIndexById[move.fromStaffId]
      const toIdx = colIndexById[move.toStaffId]
      if (fromIdx === undefined || toIdx === undefined || fromIdx === toIdx) return null

      const goingRight = toIdx > fromIdx
      const x1 = (fromIdx + (goingRight ? 0.78 : 0.22)) * colW
      const x2 = (toIdx + (goingRight ? 0.16 : 0.84)) * colW
      const midSlot = ((move.start + move.end) / 2 - firstMinute) / slotMinutes
      const baseY = (midSlot / slots) * height

      // เลือกทิศโค้งหลบการ์ดด้านล่าง: คิวที่เริ่มติดหลังพักเที่ยงโค้งขึ้นสู่พื้นที่ว่างพักเที่ยง และคิวที่เวลาซ้อนกันโค้งคนละฝั่ง
      let arcDir
      if (move.start >= lunchEnd && move.start <= lunchEnd + 15) {
        arcDir = -1
      } else if (move.start < prevEnd) {
        arcDir = -prevDir
      } else {
        arcDir = goingRight ? -1 : 1
      }
      prevDir = arcDir
      prevEnd = Math.max(prevEnd, move.end)

      const y1 = Math.max(18, Math.min(height - 18, baseY))
      const y2 = y1

      const spanCols = Math.abs(toIdx - fromIdx)
      const arcLift = Math.min(44, 22 + spanCols * 5) * arcDir
      const cx = (x1 + x2) / 2
      const cy = Math.max(14, Math.min(height - 14, y1 + arcLift))

      // จุดกึ่งกลางเส้นโค้ง Bezier B(0.5) สำหรับวางป้ายเลขลำดับ
      const labelX = 0.25 * x1 + 0.5 * cx + 0.25 * x2
      const labelY = 0.25 * y1 + 0.5 * cy + 0.25 * y2

      // มุมหัวลูกศรตามทิศเส้นสัมผัสปลาย Bezier (t = 1 -> เวกเตอร์ (x2 - cx, y2 - cy))
      const angleRad = Math.atan2(y2 - cy, x2 - cx)
      const angleDeg = (angleRad * 180) / Math.PI

      return {
        entryId: move.entryId,
        index: move.index,
        path: `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`,
        x1,
        y1,
        x2,
        y2,
        labelX,
        labelY,
        angleDeg,
      }
    })
    .filter(Boolean)
})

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

const isDragDraft = computed(() => props.previewOverlay.mode === 'drag')

function isDraftMoved(entryId) {
  return Boolean(isDragDraft.value && props.previewOverlay.movedIds?.[entryId])
}

function ghostsFor(staffId) {
  return props.previewOverlay.active || isDragDraft.value
    ? (props.previewOverlay.ghosts ?? []).filter(g => g.staffId === staffId)
    : []
}

const hasAnyDelta = computed(() =>
  Object.values(props.previewOverlay.deltas ?? {}).some(diff => Boolean(diff)),
)

function deltaInfo(staffId) {
  const diff = props.previewOverlay.deltas?.[staffId]
  if (!diff) return null
  const amount = formatHoursShort(Math.abs(diff))
  return {
    text: diff > 0 ? `+${amount}` : `−${amount}`,
    tone: diff > 0 ? 'up' : 'down',
  }
}

function percentText(person) {
  const pct = Math.round((person.totalHours / 8) * 100)
  return person.hasOt ? `${pct}%·OT` : `${pct}%`
}

const footerHint = computed(() => {
  if (props.previewOverlay.active) return t('hintPreview')
  if (isDragDraft.value) return t('hintDragDraft')
  if (props.roleMode === 'customer') return t('hintCustomer')
  return t('hintManager')
})
</script>

<template>
  <div class="schedule-scroll" role="region" :aria-label="t('regionAria')" tabindex="0">
    <div class="schedule-grid" :style="{ '--staff-count': staffSchedule.length, '--slot-count': slots }" @click="pinnedMoveId = null">
      <div class="schedule-corner bg-body-tertiary text-body-secondary fw-semibold" aria-hidden="true">{{ t('time') }}</div>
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
          <div v-if="staffSubtitle(person)" class="text-truncate" style="font-size: 0.63rem" :style="{ color: staffSubtitle(person).color }">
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
            @click="!isDragDraft && emit('select-slot', person.id, slotStart)"
            @dragover.prevent="roleMode === 'manager' && emit('drag-hover', `${person.id}-${slotStart}`)"
            @dragleave="roleMode === 'manager' && emit('drag-hover', null)"
            @drop.prevent="roleMode === 'manager' && emit('drop-slot', person.id, slotStart)"
          />
        </template>

        <!-- กรอบเส้นประตำแหน่งเดิมระหว่างพรีวิวปรับสมดุลหรือย้ายคิวรอกดบันทึก -->
        <template v-for="ghost in ghostsFor(person.id)" :key="`ghost-${ghost.entryId}`">
          <div
            v-if="isDragDraft"
            class="balance-ghost is-drag-ghost d-flex flex-column align-items-center justify-content-center text-center px-1"
            :style="{ gridRow: `${rowAt(ghost.start)} / ${rowAt(ghost.end)}` }"
            aria-hidden="true"
          >
            <span class="fw-semibold" style="font-size: 0.62rem; color: var(--cz-accent-text)">{{ t('previousSlot') }}</span>
            <span class="text-truncate mw-100" style="font-size: 0.54rem; color: var(--cz-text-muted)">{{ ghost.label }}</span>
          </div>
          <button
            v-else
            type="button"
            class="balance-ghost d-flex flex-column align-items-center justify-content-center text-center px-1"
            :class="{
              'is-focused': activeMoveId === ghost.entryId,
              'is-muted': activeMoveId && activeMoveId !== ghost.entryId,
            }"
            :style="{ gridRow: `${rowAt(ghost.start)} / ${rowAt(ghost.end)}` }"
            :aria-pressed="pinnedMoveId === ghost.entryId"
            @mouseenter="hoveredMoveId = ghost.entryId"
            @mouseleave="hoveredMoveId = null"
            @click.stop="togglePinMove(ghost.entryId)"
          >
            <span class="fw-semibold" style="font-size: 0.62rem; color: var(--cz-accent-text)">{{ t('previousSlot') }}</span>
            <span class="text-truncate mw-100" style="font-size: 0.54rem; color: var(--cz-text-muted)">{{ ghost.label }}</span>
          </button>
        </template>

        <button
          v-for="entry in person.entries"
          :key="entry.id"
          type="button"
          :draggable="roleMode === 'manager' && !isMaskedForCustomer(entry) && !previewOverlay.active"
          class="appointment-entry"
          :class="{
            'appointment-compact': entry.end - entry.start <= 30,
            'is-elapsed-full': isElapsedFull(entry, todayKey, now) && !(previewOverlay.active && Boolean(previewOverlay.movedFrom[entry.id])),
            'is-preview-dim': previewOverlay.active && (!previewOverlay.movedFrom[entry.id] || (activeMoveId && activeMoveId !== entry.id)),
            'is-preview-moved': previewOverlay.active && Boolean(previewOverlay.movedFrom[entry.id]),
            'is-preview-focused': previewOverlay.active && activeMoveId === entry.id,
            'is-draft-moved': isDraftMoved(entry.id),
            'is-just-moved': !previewOverlay.active && !isDragDraft && entry.id === lastMovedId,
          }"
          :data-status="displayStatus(entry)"
          :data-masked="isMaskedForCustomer(entry) || null"
          :data-own="isOwnEntry(entry) || null"
          :style="{ gridRow: `${rowAt(entry.start)} / ${rowAt(entry.end)}` }"
          :aria-label="isMaskedForCustomer(entry) ? t('busyAria', { range: formatRange(entry.start, entry.end) }) : entryLabel(entry, todayKey, now)"
          @click.stop="!isMaskedForCustomer(entry) && emit('inspect-entry', entry)"
          @mouseenter="previewOverlay.active && previewOverlay.movedFrom[entry.id] && (hoveredMoveId = entry.id)"
          @mouseleave="previewOverlay.active && previewOverlay.movedFrom[entry.id] && (hoveredMoveId = null)"
          @dragstart="roleMode === 'manager' && emit('drag-start', $event, entry)"
          @dragend="emit('drag-end')"
        >
          <span
            v-if="isElapsedPartial(entry, todayKey, now)"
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
            <span v-else-if="isDraftMoved(entry.id)" class="move-pill is-draft-pill">
              {{ previewOverlay.movedFrom[entry.id] ? t('movedFrom', { name: previewOverlay.movedFrom[entry.id] }) : t('timeMoved') }}
            </span>
            <span v-else-if="!previewOverlay.active && entry.id === lastMovedId" class="move-pill">
              {{ t('justMoved') }}
            </span>
          </template>
        </button>
      </div>

      <!-- เลเยอร์ลูกศรโค้งจากตำแหน่งเดิมไปยังตำแหน่งใหม่ระหว่างพรีวิว Auto-Balance -->
      <div ref="arrowLayerRef" class="balance-arrows-layer" aria-hidden="true">
        <svg
          v-if="balanceArrows.length && layerSize.width > 0 && layerSize.height > 0"
          class="balance-arrows-svg"
          :width="layerSize.width"
          :height="layerSize.height"
          :viewBox="`0 0 ${layerSize.width} ${layerSize.height}`"
        >
          <g
            v-for="arrow in balanceArrows"
            :key="`arrow-${arrow.entryId}`"
            class="balance-arrow-group"
            :class="{
              'is-focused': activeMoveId === arrow.entryId,
              'is-muted': activeMoveId && activeMoveId !== arrow.entryId,
            }"
          >
            <path :d="arrow.path" class="balance-arrow-halo" fill="none" />
            <path :d="arrow.path" class="balance-arrow-line" fill="none" />
            <circle :cx="arrow.x1" :cy="arrow.y1" r="4" class="balance-arrow-origin" />
            <polygon
              points="0,0 -10,-4.5 -8,0 -10,4.5"
              :transform="`translate(${arrow.x2.toFixed(1)}, ${arrow.y2.toFixed(1)}) rotate(${arrow.angleDeg.toFixed(1)})`"
              class="balance-arrow-head"
            />
            <g
              class="balance-arrow-badge"
              :transform="`translate(${arrow.labelX.toFixed(1)}, ${arrow.labelY.toFixed(1)})`"
              @mouseenter="hoveredMoveId = arrow.entryId"
              @mouseleave="hoveredMoveId = null"
              @click.stop="togglePinMove(arrow.entryId)"
            >
              <circle r="10" class="balance-arrow-badge-bg" />
              <text text-anchor="middle" dominant-baseline="central" class="balance-arrow-badge-text">{{ arrow.index }}</text>
            </g>
          </g>
        </svg>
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
            <span class="fw-semibold text-body-secondary text-nowrap" style="font-size: 0.68rem">{{ formatHoursShort(0) }}</span>
            <span class="hours-pct-pill bg-body-secondary text-body-secondary text-nowrap">{{ t('leave') }}</span>
          </div>
          <div v-if="hasAnyDelta" class="hours-delta-row"><span class="hours-delta-empty">—</span></div>
          <div class="hours-bar-track"><span class="hours-bar-fill" style="width: 0%"></span></div>
        </template>
        <template v-else>
          <div class="d-flex align-items-center justify-content-between gap-1">
            <span class="fw-bold text-body-emphasis text-nowrap" style="font-size: 0.68rem">{{ formatHoursShort(person.totalHours) }}</span>
            <span class="hours-pct-pill text-nowrap" :class="`tone-load-${dailyHoursTone(person.totalHours)}`">
              {{ percentText(person) }}
            </span>
          </div>
          <div v-if="hasAnyDelta" class="hours-delta-row">
            <span v-if="deltaInfo(person.id)" class="hours-delta-chip" :class="`is-${deltaInfo(person.id).tone}`">
              {{ deltaInfo(person.id).text }}
            </span>
            <span v-else class="hours-delta-empty">—</span>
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

/* คิวของลูกค้าเอง (มุมมองลูกค้า) ใช้โทน Indigo เฉพาะรายการที่ยังไม่ผ่านเวลาจบ */
.appointment-entry[data-own]:not(.is-elapsed-full):not([data-status='completed']) {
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
.appointment-entry.is-preview-moved,
.appointment-entry.is-draft-moved { border-color: #4f46e5; border-width: 1.5px; box-shadow: inset 3px 0 0 #4f46e5, 0 2px 8px rgb(79 70 229 / 0.16); z-index: 2; }
.appointment-entry.is-preview-focused { border-color: #4338ca; border-width: 2px; box-shadow: inset 3px 0 0 #4338ca, 0 4px 14px rgb(79 70 229 / 0.32); z-index: 3; }
.appointment-entry.is-just-moved { border-color: #059669; box-shadow: inset 3px 0 0 #059669, 0 2px 6px rgb(5 150 105 / 0.14); }

/* === เลเยอร์เส้นลูกศรย้ายคิว Auto-Balance === */
.balance-arrows-layer {
  position: relative;
  z-index: 3;
  grid-column: 2 / -1;
  grid-row: 2;
  align-self: start;
  width: 100%;
  height: calc(var(--slot-count) * var(--sched-slot-height));
  pointer-events: none;
}

.balance-arrows-svg {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.balance-arrow-group {
  transition: opacity 0.16s ease;
}

.balance-arrow-group.is-muted {
  opacity: 0.22;
}

.balance-arrow-halo {
  stroke: rgb(255 255 255 / 0.88);
  stroke-width: 5.5;
  stroke-linecap: round;
}

.balance-arrow-line {
  stroke: #4f46e5;
  stroke-width: 2.25;
  stroke-dasharray: 6 4;
  stroke-linecap: round;
}

.balance-arrow-group.is-focused .balance-arrow-line {
  stroke: #3730a3;
  stroke-width: 3;
  stroke-dasharray: none;
}

.balance-arrow-origin {
  fill: #ffffff;
  stroke: #4f46e5;
  stroke-width: 2.25;
}

.balance-arrow-head {
  fill: #4f46e5;
}

.balance-arrow-group.is-focused .balance-arrow-head {
  fill: #3730a3;
}

.balance-arrow-badge {
  pointer-events: auto;
  cursor: pointer;
}

.balance-arrow-badge-bg {
  fill: #4f46e5;
  stroke: #ffffff;
  stroke-width: 2;
  transition: transform 0.14s ease, fill 0.14s ease;
}

.balance-arrow-group.is-focused .balance-arrow-badge-bg {
  fill: #3730a3;
}

.balance-arrow-badge-text {
  fill: #ffffff;
  font-size: 10px;
  font-weight: 700;
  pointer-events: none;
}

:global(.customize-dark .balance-arrow-halo) {
  stroke: rgba(24, 26, 32, 0.88);
}

:global(.customize-dark .balance-arrow-line) {
  stroke: #818cf8;
}

:global(.customize-dark .balance-arrow-group.is-focused .balance-arrow-line) {
  stroke: #a5b4fc;
}

:global(.customize-dark .balance-arrow-origin) {
  fill: #1b1d23;
  stroke: #818cf8;
}

:global(.customize-dark .balance-arrow-head) {
  fill: #818cf8;
}

:global(.customize-dark .balance-arrow-group.is-focused .balance-arrow-head) {
  fill: #a5b4fc;
}

:global(.customize-dark .balance-arrow-badge-bg) {
  fill: #6366f1;
  stroke: #1b1d23;
}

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

.move-pill.is-draft-pill {
  border-color: var(--cz-accent-border);
  background: var(--cz-accent-soft);
  color: var(--cz-accent-text);
}

:global(.customize-dark .move-pill.is-draft-pill) {
  border-color: var(--cz-accent-border) !important;
  background: var(--cz-accent-soft) !important;
  color: var(--cz-accent-text) !important;
}

.balance-ghost {
  grid-column: 1;
  z-index: 2;
  margin: 2px 0.15rem;
  border: 1.5px dashed #818cf8;
  border-radius: 0.45rem;
  background: rgb(238 242 255 / 0.45);
  cursor: pointer;
  transition: opacity 0.16s ease, border-color 0.16s ease, background-color 0.16s ease, box-shadow 0.16s ease;
}

.balance-ghost.is-drag-ghost {
  z-index: 1;
  pointer-events: none;
  cursor: default;
}

.balance-ghost.is-focused {
  border-color: #4338ca;
  background: rgb(224 231 255 / 0.72);
  box-shadow: 0 0 0 2px rgb(79 70 229 / 0.18);
}

.balance-ghost.is-muted {
  opacity: 0.35;
}

:global(.customize-dark .balance-ghost.is-focused) {
  border-color: #a5b4fc;
  background: rgba(99, 102, 241, 0.24);
  box-shadow: 0 0 0 2px rgba(129, 140, 248, 0.28);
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
  gap: 0.22rem;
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
.hours-delta-row {
  display: flex;
  align-items: center;
  min-height: 0.95rem;
  font-size: 0.58rem;
  font-variant-numeric: tabular-nums;
  line-height: 1;
}
.hours-delta-chip {
  display: inline-flex;
  align-items: center;
  padding: 0.06rem 0.32rem;
  border-radius: 999px;
  font-weight: 700;
  white-space: nowrap;
}
.hours-delta-chip.is-down {
  background: #ecfdf5;
  color: #047857;
}
.hours-delta-chip.is-up {
  background: #eef2ff;
  color: #4338ca;
}
.hours-delta-empty {
  color: var(--cz-text-muted);
  opacity: 0.45;
}
:global(.customize-dark .hours-delta-chip.is-down) {
  background: rgba(16, 185, 129, 0.18);
  color: #6ee7b7;
}
:global(.customize-dark .hours-delta-chip.is-up) {
  background: rgba(99, 102, 241, 0.22);
  color: #a5b4fc;
}
.hours-bar-track { height: 0.22rem; border-radius: 999px; background: #e2e8f0; overflow: hidden; }
.hours-bar-fill { display: block; height: 100%; border-radius: 999px; transition: width 0.2s ease; }

@media (max-width: 900px) {
  .schedule-scroll { overflow-x: auto; }
  .schedule-grid,
  .hours-summary-grid { min-width: 60rem; }
}
</style>
