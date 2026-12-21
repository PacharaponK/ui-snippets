<script setup>
import { computed } from 'vue'
import Avatar from 'primevue/avatar'
import Tag from 'primevue/tag'
import { createTranslator, customizeLocale } from '../shared/customizeLocale'
import { dayTitleFormat, formatTime, monthShortFormat, monthTitleFormat } from '../shared/dateUtils'
import { getStatusLabel } from '../shared/scheduleData'
import { regularEndMinute, regularStartMinute } from './calendarSeedData'
import { localizeCalendarText, lunchSegmentsFor } from './scheduleLayout'

// === Props & Events ===
const props = defineProps({
  selectedDate: { type: Date, required: true },
  overviewWeeks: { type: Array, required: true },
  todayKey: { type: String, required: true },
  now: { type: Date, required: true },
})

const emit = defineEmits(['open-day', 'inspect-entry'])

const t = createTranslator({
  bannerTitle: {
    th: 'ภาพรวมตารางรายวันทั้งเดือน · {month}',
    en: 'Full-Month Daily Overview · {month}',
    ja: '月間日別スケジュール一覧 · {month}',
  },
  bannerSubtitle: {
    th: 'แสดงตารางรายวันแบบละเอียด 5 วันทำการ/แถว (จ.–ศ.) ครบทั้ง {weeks} สัปดาห์ · คลิกหัววันเพื่อเจาะดูหน้ารายวัน',
    en: 'Detailed daily grids across 5 weekdays/row (Mon–Fri) for all {weeks} weeks · Click any day header to open Day view',
    ja: '全{weeks}週間の平日5日（月〜金）を詳細タイムラインで表示 · 日付ヘッダーをクリックして日表示へ',
  },
  regionAria: {
    th: 'ภาพรวมตารางรายวันทั้งเดือน',
    en: 'Full-month daily schedule overview',
    ja: '月間日別スケジュール一覧',
  },
  specialHoliday: { th: 'วันหยุดพิเศษ', en: 'Special Holiday', ja: '特別休日' },
  holidayNote: {
    th: 'ไม่เปิดให้บริการจองล่ามตลอดทั้งวัน',
    en: 'Interpreter booking is closed all day',
    ja: '終日、通訳予約の受付を休止しています',
  },
  today: { th: 'วันนี้', en: 'Today', ja: '今日' },
  timeCorner: { th: 'เวลา', en: 'Time', ja: '時間' },
  lunchLabel: { th: 'พักเที่ยง · 12:00–13:00', en: 'Lunch · 12:00–13:00', ja: '昼休憩 · 12:00–13:00' },
  leave: { th: 'ลางาน', en: 'On Leave', ja: '休暇' },
  nextMonth: { th: 'เดือนถัดไป', en: 'Next month', ja: '翌月' },
  prevMonth: { th: 'เดือนก่อนหน้า', en: 'Prev month', ja: '前月' },
  completedCount: { th: 'เสร็จสิ้น {n}', en: '{n} done', ja: '完了 {n}' },
  confirmedCount: { th: 'ยืนยัน {n}', en: '{n} conf.', ja: '確定 {n}' },
  pendingCount: { th: 'รอ {n}', en: '{n} pend.', ja: '待ち {n}' },
  footerHint: {
    th: 'เลื่อนแนวนอนดูครบ 5 วันต่อแถว (จ.–ศ.) · คลิกหัววันเพื่อเปิดมุมมองรายวันเต็ม',
    en: 'Scroll horizontally to view all 5 weekdays (Mon–Fri) · Click any day header for full Day view',
    ja: '横スクロールで平日5日（月〜金）を表示 · 日付ヘッダーをクリックして詳細な日表示へ',
  },
})

function formatQueueCount(count) {
  const locale = customizeLocale.value
  if (locale === 'en') return count === 1 ? '1 job' : `${count} jobs`
  if (locale === 'ja') return `${count}件`
  return `${count} คิว`
}

// === ค่าคงที่ตารางรายวันในมุมมองภาพรวม (08:00 – 17:00) ===
const gridStart = regularStartMinute
const gridEnd = regularEndMinute
const gridSpan = gridEnd - gridStart
const overviewHours = Array.from({ length: 9 }, (_, index) => gridStart + index * 60)

const nowMinute = computed(() => {
  const minute = props.now.getHours() * 60 + props.now.getMinutes()
  return minute >= gridStart && minute <= gridEnd ? minute : null
})

function minuteOffsetPct(minute) {
  return Math.max(0, Math.min(100, ((minute - gridStart) / gridSpan) * 100))
}

function visibleEntries(entries) {
  return entries.filter(entry => entry.end > gridStart && entry.start < gridEnd)
}

function entryTopPct(start) {
  return minuteOffsetPct(Math.max(gridStart, start))
}

function entryHeightPct(start, end) {
  const clampedStart = Math.max(gridStart, start)
  const clampedEnd = Math.min(gridEnd, end)
  return Math.max(4.5, ((clampedEnd - clampedStart) / gridSpan) * 100)
}

function compactRange(start, end) {
  return `${formatTime(start)}–${formatTime(end)}`
}

function daySummaryText(day) {
  const queueText = formatQueueCount(day.queueCount)
  if (!day.inMonth) {
    return `${queueText} · ${day.isNextMonth ? t('nextMonth') : t('prevMonth')}`
  }
  if (day.key < props.todayKey) {
    return `${queueText} · ${t('completedCount', { n: day.completedCount })}`
  }
  const parts = [queueText]
  if (day.confirmedCount) parts.push(t('confirmedCount', { n: day.confirmedCount }))
  if (day.pendingCount) parts.push(t('pendingCount', { n: day.pendingCount }))
  return parts.join(' · ')
}
</script>

<template>
  <div class="overview-view p-3 bg-body-tertiary">
    <!-- แถบอธิบายมุมมองภาพรวมทั้งเดือน -->
    <div class="overview-banner rounded-3 px-4 py-3 mb-3">
      <div class="overview-banner-title fw-bold" style="font-size: 0.94rem">
        {{ t('bannerTitle', { month: monthTitleFormat.format(selectedDate) }) }}
      </div>
      <div class="overview-banner-sub mt-1" style="font-size: 0.75rem">
        {{ t('bannerSubtitle', { weeks: overviewWeeks.length }) }}
      </div>
    </div>

    <!-- พื้นที่เลื่อนแนวนอนร่วมกันเพื่อให้คอลัมน์ จ.–ศ. ตรงกันทุกสัปดาห์ -->
    <div class="overview-canvas pb-2" role="region" :aria-label="t('regionAria')" tabindex="0">
      <div class="overview-weeks d-grid gap-4">
        <section v-for="week in overviewWeeks" :key="week.weekNumber" class="overview-week">
          <h3 class="small fw-bold text-body-secondary mb-2">{{ week.label }}</h3>

          <div class="overview-week-grid">
            <article
              v-for="day in week.days"
              :key="day.key"
              class="overview-day-card d-flex flex-column overflow-hidden"
              :class="{
                'is-today': day.isToday,
                'is-holiday': day.isHoliday,
                'is-outside-month': !day.inMonth && !day.isHoliday,
              }"
            >
              <!-- กรณีวันหยุดพิเศษ -->
              <template v-if="day.isHoliday">
                <button
                  type="button"
                  class="overview-day-header overview-holiday-header w-100 d-flex align-items-center justify-content-between gap-2 px-3 border-0 text-start"
                  @click="emit('open-day', day.date)"
                >
                  <span class="fw-bold text-truncate" style="font-size: 0.82rem">
                    {{ dayTitleFormat.format(day.date) }}
                  </span>
                  <Tag :value="t('specialHoliday')" severity="danger" rounded />
                </button>

                <div class="overview-holiday-body flex-fill d-flex flex-column align-items-center justify-content-center text-center p-4">
                  <div class="overview-holiday-title fw-bold fs-5">{{ t('specialHoliday') }}</div>
                  <div class="overview-holiday-sub small mt-1">{{ t('holidayNote') }}</div>
                </div>
              </template>

              <!-- กรณีวันทำการปกติ (ตารางรายวันแบบเต็ม) -->
              <template v-else>
                <button
                  type="button"
                  class="overview-day-header w-100 d-flex align-items-center justify-content-between gap-2 px-3 border-0 border-bottom text-start"
                  :class="day.isToday ? 'is-today-header' : 'bg-body-tertiary'"
                  @click="emit('open-day', day.date)"
                >
                  <span class="d-inline-flex align-items-center gap-2 min-w-0">
                    <span
                      class="fw-bold text-truncate"
                      :class="day.inMonth ? 'text-body' : 'text-body-secondary'"
                      style="font-size: 0.82rem"
                    >
                      {{ dayTitleFormat.format(day.date) }}
                    </span>
                    <Tag v-if="day.isToday" :value="t('today')" class="status-pill" data-dot="false" style="--pill-fill: #4f46e5; --pill-text: #fff" />
                    <Tag v-else-if="!day.inMonth" :value="monthShortFormat.format(day.date)" class="status-pill" data-tone="neutral" data-variant="soft" data-dot="false" />
                  </span>
                  <span
                    class="flex-shrink-0 fw-semibold"
                    :class="day.isToday ? 'text-primary' : 'text-body-secondary'"
                    style="font-size: 0.72rem"
                  >
                    {{ daySummaryText(day) }}
                  </span>
                </button>

                <!-- แถวหัวคอลัมน์ล่าม -->
                <div
                  class="overview-day-grid overview-staff-row border-bottom bg-white"
                  :style="{ '--staff-count': day.staffEntries.length }"
                >
                  <div class="overview-corner d-flex align-items-center justify-content-center text-body-secondary fw-semibold">
                    {{ t('timeCorner') }}
                  </div>
                  <div
                    v-for="person in day.staffEntries"
                    :key="person.id"
                    class="overview-staff-cell d-flex align-items-center gap-1 px-1 min-w-0"
                  >
                    <Avatar
                      :label="person.initials"
                      shape="circle"
                      :style="{
                        width: '1.2rem',
                        height: '1.2rem',
                        fontSize: '0.48rem',
                        fontWeight: '700',
                        backgroundColor: person.color,
                        color: person.textColor || '#1e293b',
                        flex: '0 0 auto',
                      }"
                      aria-hidden="true"
                    />
                    <span class="text-truncate fw-semibold text-body" style="font-size: 0.68rem">
                      {{ person.shortName }}
                    </span>
                  </div>
                </div>

                <!-- ตารางเวลา 08:00 – 17:00 -->
                <div
                  class="overview-day-grid overview-time-grid position-relative bg-white"
                  :style="{ '--staff-count': day.staffEntries.length }"
                >
                  <!-- แกนเวลาซ้าย -->
                  <div class="overview-time-rail position-relative">
                    <span v-for="hour in overviewHours" :key="hour" class="overview-time-label text-body-secondary">
                      {{ formatTime(hour) }}
                    </span>
                    <span
                      v-if="day.isToday && nowMinute !== null"
                      class="overview-now-pill bg-danger text-white fw-bold rounded-1"
                      :style="{ top: `${minuteOffsetPct(nowMinute)}%` }"
                    >
                      {{ formatTime(nowMinute) }}
                    </span>
                  </div>

                  <!-- แถบพักเที่ยง 12:00 – 13:00 พาดทุกคอลัมน์ ยกเว้นล่ามที่ลางาน -->
                  <div
                    v-for="segment in lunchSegmentsFor(day.staffEntries)"
                    :key="`lunch-${segment.start}`"
                    class="overview-lunch-band d-flex align-items-center justify-content-center"
                    :style="{ gridColumn: `${segment.start + 2} / span ${segment.span}` }"
                    aria-hidden="true"
                  >
                    <span v-if="segment.showLabel" class="text-body-secondary fw-medium" style="font-size: 0.68rem">{{ t('lunchLabel') }}</span>
                  </div>

                  <!-- เส้นเวลาปัจจุบันเฉพาะการ์ดวันนี้ -->
                  <span
                    v-if="day.isToday && nowMinute !== null"
                    class="overview-now-line border-top border-2 border-danger"
                    :style="{ top: `${minuteOffsetPct(nowMinute)}%` }"
                    aria-hidden="true"
                  ></span>

                  <!-- เลนของล่ามแต่ละคน -->
                  <div
                    v-for="(person, colIdx) in day.staffEntries"
                    :key="person.id"
                    class="overview-staff-lane position-relative"
                    :style="{ gridColumn: colIdx + 2 }"
                  >
                    <div
                      v-if="person.onLeave"
                      class="overview-leave-band d-flex align-items-center justify-content-center"
                    >
                      <Tag :value="t('leave')" class="status-pill status-pill-xs" data-tone="leave" data-dot="false" />
                    </div>

                    <button
                      v-for="item in visibleEntries(person.entries)"
                      :key="item.id"
                      type="button"
                      class="overview-entry"
                      :class="{ 'is-compact': item.end - item.start <= 30 }"
                      :data-status="item.resolvedStatus"
                      :style="{
                        top: `${entryTopPct(item.start)}%`,
                        height: `${entryHeightPct(item.start, item.end)}%`,
                      }"
                      :title="
                        item.status === 'blocked'
                          ? `${localizeCalendarText(item.name)} (${compactRange(item.start, item.end)})`
                          : `${localizeCalendarText(item.service)} · ${localizeCalendarText(item.name)} (${compactRange(item.start, item.end)})`
                      "
                      @click="emit('inspect-entry', item)"
                    >
                      <span class="overview-entry-title text-truncate mw-100 fw-bold">
                        {{ localizeCalendarText(item.status === 'blocked' ? item.name : item.service) }}
                      </span>
                      <span class="overview-entry-time text-truncate mw-100">
                        {{ compactRange(item.start, item.end) }}
                      </span>
                    </button>
                  </div>
                </div>
              </template>
            </article>
          </div>
        </section>
      </div>
    </div>
  </div>

  <footer class="schedule-footer d-flex align-items-center justify-content-between flex-wrap gap-2 px-3 py-2 border-top bg-white text-body-secondary" style="font-size: 0.72rem">
    <ul class="schedule-legend d-flex flex-wrap list-unstyled gap-3 mb-0">
      <li data-status="confirmed">{{ getStatusLabel('confirmed') }}</li>
      <li data-status="pending">{{ getStatusLabel('pending') }}</li>
      <li data-status="completed">{{ getStatusLabel('completed') }}</li>
      <li data-status="blocked">{{ getStatusLabel('blocked') }}</li>
      <li data-status="holiday">{{ t('specialHoliday') }}</li>
    </ul>
    <span>{{ t('footerHint') }}</span>
  </footer>
</template>

<style scoped>
/* === แถบอธิบายและพื้นที่เลื่อนแนวนอนร่วมกัน === */
.overview-banner {
  border-left: 4px solid var(--sched-accent, #4f46e5) !important;
  background: var(--cz-accent-soft);
}

.overview-banner-title { color: var(--cz-text); }
.overview-banner-sub { color: var(--cz-accent-text); }

.overview-canvas {
  overflow-x: auto;
}

.overview-weeks {
  width: max-content;
  min-width: 100%;
}

/* === กริด 5 คอลัมน์ต่อแถว (จ.–ศ.) === */
.overview-week-grid {
  display: grid;
  grid-template-columns: repeat(5, 54rem);
  gap: 1rem;
}

/* === การ์ดตารางรายวันแต่ละวัน === */
.overview-day-card {
  border: 1px solid var(--cz-border);
  border-radius: 0.625rem;
  background: var(--cz-bg);
}

.overview-day-card.is-today {
  border: 2px solid var(--sched-accent, #4f46e5);
}

.overview-day-card.is-holiday {
  border: 1px solid #fecdd3;
  border-top: 3px solid #e11d48;
  background: #fff1f2;
}

:global(.customize-dark .overview-day-card.is-holiday) {
  border-color: #6c2838;
  border-top-color: #f87171;
  background: #26131c;
}

.overview-day-card.is-outside-month .overview-staff-row,
.overview-day-card.is-outside-month .overview-time-grid {
  opacity: 0.72;
}

.overview-day-header {
  height: 2.4rem;
  cursor: pointer;
}

.overview-day-header:hover {
  filter: brightness(0.98);
}

.overview-day-header.is-today-header {
  background: var(--cz-accent-soft);
}

.overview-holiday-header {
  background: transparent;
  color: #9f1239;
}

.overview-holiday-title { color: #9f1239; }
.overview-holiday-sub { color: #be123c; opacity: 0.85; }
:global(.customize-dark .overview-holiday-header),
:global(.customize-dark .overview-holiday-title) { color: #fecaca; }
:global(.customize-dark .overview-holiday-sub) { color: #fca5a5; }

.overview-holiday-body {
  min-height: 29.1rem;
}

/* === กริดรายวันภายในแต่ละการ์ด (เวลา + ล่าม 10 คน) === */
.overview-day-grid {
  display: grid;
  grid-template-columns: 3rem repeat(var(--staff-count), minmax(0, 1fr));
}

.overview-staff-row {
  height: 2.1rem;
}

.overview-corner {
  font-size: 0.66rem;
}

.overview-staff-cell {
  min-width: 0;
}

.overview-time-grid {
  --overview-hour-height: 3rem;
  height: calc(9 * var(--overview-hour-height));
}

.overview-time-rail {
  grid-column: 1;
  grid-row: 1;
  display: grid;
  grid-template-rows: repeat(9, var(--overview-hour-height));
  border-right: 1px solid var(--cz-border);
}

.overview-time-label {
  padding: 0.2rem 0.4rem 0 0;
  text-align: right;
  font-size: 0.64rem;
  font-variant-numeric: tabular-nums;
}

.overview-staff-lane {
  grid-row: 1;
  border-right: 1px solid var(--cz-border);
  background: repeating-linear-gradient(
    to bottom,
    transparent 0 calc(var(--overview-hour-height) - 1px),
    var(--cz-border) calc(var(--overview-hour-height) - 1px) var(--overview-hour-height)
  );
}

.overview-staff-lane:last-child {
  border-right: 0;
}

/* === แถบพักเที่ยง 12:00 – 13:00 === */
/* วางด้วย grid-column จึงอ้างอิงความกว้างจากคอลัมน์ล่าม (absolute ภายใน grid) */
.overview-lunch-band {
  position: absolute;
  left: 0;
  right: 0;
  top: calc(4 * var(--overview-hour-height));
  height: var(--overview-hour-height);
  z-index: 2;
  border-block: 1px solid var(--cz-border);
  background: var(--cz-bg-muted);
  pointer-events: none;
}

/* === เส้นเวลาปัจจุบัน === */
.overview-now-pill {
  position: absolute;
  right: 0.2rem;
  z-index: 4;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2.55rem;
  height: 1.05rem;
  transform: translateY(-50%);
  font-size: 0.6rem;
  font-variant-numeric: tabular-nums;
  pointer-events: none;
}

.overview-now-line {
  position: absolute;
  left: 3rem;
  right: 0;
  z-index: 3;
  pointer-events: none;
}

/* === แถบลาและรายการจองในการ์ดรายวัน === */
.overview-leave-band {
  position: absolute;
  inset: 0.2rem;
  z-index: 2;
  border: 1px dashed #fca5a5;
  border-radius: 0.375rem;
  background: rgba(254, 242, 242, 0.85);
}

:global(.customize-dark .overview-leave-band) {
  border-color: #6c2838;
  background: rgba(53, 25, 35, 0.88);
}

.overview-entry {
  position: absolute;
  inset-inline: 0.15rem;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 0.16rem 0.3rem 0.16rem 0.42rem;
  overflow: hidden;
  border: 1px solid var(--status-border, #cbd5e1);
  border-radius: 0.375rem;
  background: var(--status-fill, #f8fafc);
  box-shadow: inset 3px 0 0 var(--status-dot, #64748b);
  text-align: left;
  line-height: 1.2;
  cursor: pointer;
}

.overview-entry:hover,
.overview-entry:focus-visible {
  z-index: 3;
  border-color: var(--status-dot, #64748b);
}

.overview-entry-title {
  color: var(--status-title, #0f172a);
  font-size: 0.64rem;
}

.overview-entry-time {
  margin-top: 0.06rem;
  color: var(--status-dot, #64748b);
  font-size: 0.56rem;
  font-variant-numeric: tabular-nums;
}

.overview-entry.is-compact .overview-entry-time {
  display: none;
}
</style>
