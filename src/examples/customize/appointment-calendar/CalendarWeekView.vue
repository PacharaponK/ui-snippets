<script setup>
import Avatar from 'primevue/avatar'
import Tag from 'primevue/tag'
import { createTranslator, customizeLocale } from '../shared/customizeLocale'
import { monthShortFormat, weekdayDayLabel } from '../shared/dateUtils'
import { getStatusLabel, staff, staffAvatarStyle } from '../shared/scheduleData'
import { formatHoursShort, weeklyHoursTone } from './scheduleLayout'

// === Props & Events ===
defineProps({
  selectedDate: { type: Date, required: true },
  weekDays: { type: Array, required: true },
  todayKey: { type: String, required: true },
  isSpecialHoliday: { type: Function, required: true },
  weekCellData: { type: Function, required: true },
  weekSummary: { type: Object, default: null },
  roleMode: { type: String, default: 'manager' },
  staffList: { type: Array, default: () => staff },
})

const emit = defineEmits(['open-day'])

const t = createTranslator({
  regionAria: { th: 'ภาพรวมตารางรายสัปดาห์', en: 'Weekly schedule overview', ja: '週間スケジュール一覧' },
  dateCorner: { th: 'วันที่', en: 'Date', ja: '日付' },
  today: { th: 'วันนี้', en: 'Today', ja: '今日' },
  specialHoliday: { th: 'วันหยุดพิเศษ', en: 'Special Holiday', ja: '特別休日' },
  weeklyHours: { th: 'รวม ชม. สัปดาห์นี้', en: 'Weekly Hours', ja: '週間合計時間' },
  weeklyHoursRatio: {
    th: '{total} / {base} ชม.',
    en: '{total} / {base}h',
    ja: '{total} / {base}時間',
  },
  available: { th: 'ว่าง', en: 'Open', ja: '空き' },
  hourlyGuide: {
    th: 'แบ่งรายชั่วโมง (08:00–17:00)',
    en: 'Hourly grid (08:00–17:00)',
    ja: '1時間区切り (08:00–17:00)',
  },
  footerHint: {
    th: 'คลิกที่ช่องเพื่อดูตารางรายวัน · ป้ายสีส้มคือรายการรอยืนยัน',
    en: 'Click any cell to open Day view · Amber pills indicate pending requests',
    ja: 'セルをクリックして日表示へ · オレンジのバッジは承認待ちです',
  },
})

function formatQueueCount(count) {
  const locale = customizeLocale.value
  if (locale === 'en') return count === 1 ? '1 job' : `${count} jobs`
  if (locale === 'ja') return `${count}件`
  return `${count} คิว`
}

// ขีดบอกชั่วโมง 08–17 (แสดงตัวเลขเฉพาะชั่วโมงคู่) และช่วงพักเที่ยง 12–13
const hourTicks = Array.from({ length: 10 }, (_, index) => {
  const hour = 8 + index
  return { hour, label: hour % 2 === 0 && hour < 17 ? String(hour).padStart(2, '0') : '', isLunch: hour === 12 || hour === 13 }
})

// ป้ายสถานะ "ว่าง" ใช้โทนกลาง ส่วนสถานะอื่นใช้สีตามสถานะ
function badgeTone(kind) {
  if (kind === 'available' || kind === 'leave') return 'neutral'
  return kind
}
</script>

<template>
  <div class="schedule-scroll" role="region" :aria-label="t('regionAria')" tabindex="0">
    <div class="week-grid" :style="{ '--staff-count': staffList.length }">
      <div class="week-corner">
        <span class="fw-bold" style="font-size: 0.8rem; color: var(--cz-text)">{{ t('dateCorner') }}</span>
        <span style="font-size: 0.64rem; color: var(--cz-text-muted)">{{ monthShortFormat.format(selectedDate) }}</span>
      </div>
      <div v-for="person in staffList" :key="person.id" class="week-staff-heading">
        <div class="d-flex align-items-center gap-2">
          <Avatar
            :label="person.initials"
            class="staff-avatar"
            :style="{ ...staffAvatarStyle(person, '1.625rem', '0.62rem'), borderRadius: '0.45rem' }"
            aria-hidden="true"
          />
          <span class="text-truncate fw-semibold" style="font-size: 0.75rem; color: var(--cz-text)">{{ person.name }}</span>
        </div>
        <div class="hour-ticks" aria-hidden="true">
          <span v-for="tick in hourTicks" :key="tick.hour" class="hour-tick" :class="{ 'is-lunch': tick.isLunch }">
            <span v-if="tick.label" class="hour-tick-label">{{ tick.label }}</span>
          </span>
        </div>
      </div>

      <template v-for="day in weekDays" :key="day.key">
        <button
          type="button"
          class="week-day-label"
          :class="{ 'is-today': day.key === todayKey, 'is-holiday': isSpecialHoliday(day.key) }"
          @click="emit('open-day', day.date)"
        >
          <span>{{ weekdayDayLabel(day.date) }}</span>
          <span v-if="day.key === todayKey" class="week-day-note">{{ t('today') }}</span>
          <span v-else-if="isSpecialHoliday(day.key)" class="week-day-note">{{ t('specialHoliday') }}</span>
        </button>

        <div
          v-if="isSpecialHoliday(day.key)"
          class="week-holiday-banner d-flex align-items-center justify-content-center"
          :style="{ gridColumn: `2 / span ${staffList.length}` }"
        >
          <Tag :value="t('specialHoliday')" class="status-pill px-3 py-1" data-tone="holiday" style="font-size: 0.75rem; font-weight: 500" />
        </div>

        <template v-else>
          <button
            v-for="person in staffList"
            :key="`${day.key}-${person.id}`"
            type="button"
            class="week-cell"
            :class="{ 'is-today': day.key === todayKey }"
            @click="emit('open-day', day.date)"
          >
            <div
              class="week-timeline-bar w-100"
              :class="{ 'is-leave': weekCellData(day.key, person.id).badge.kind === 'leave' }"
              aria-hidden="true"
            >
              <span
                v-for="(seg, index) in weekCellData(day.key, person.id).segments"
                :key="index"
                :class="`week-seg-${seg.kind}`"
                :style="{ flexGrow: seg.end - seg.start }"
              ></span>
            </div>
            <div class="d-flex align-items-center justify-content-between gap-1 mt-2 w-100">
              <span class="fw-bold text-nowrap" style="font-size: 0.72rem; color: var(--cz-text-body)">{{ formatQueueCount(weekCellData(day.key, person.id).queueCount) }}</span>
              <Tag
                :value="weekCellData(day.key, person.id).badge.text"
                class="status-pill status-pill-xs"
                :data-tone="badgeTone(weekCellData(day.key, person.id).badge.kind)"
              />
            </div>
            <span v-if="weekCellData(day.key, person.id).freeLabel" class="mt-2" style="font-size: 0.66rem; color: var(--cz-text-muted)">
              {{ weekCellData(day.key, person.id).freeLabel }}
            </span>
          </button>
        </template>
      </template>

      <!-- แถบสรุปรวมชั่วโมงสัปดาห์นี้ต่อคน (มุมมองผู้จัดการ) -->
      <template v-if="roleMode === 'manager' && weekSummary">
        <div class="week-summary-corner d-flex flex-column justify-content-center">
          <span class="fw-bold text-body-emphasis" style="font-size: 0.68rem">{{ t('weeklyHours') }}</span>
          <span class="text-body-secondary" style="font-size: 0.6rem">
            {{ t('weeklyHoursRatio', { total: weekSummary.teamTotal, base: weekSummary.teamBase }) }}
          </span>
        </div>
        <div v-for="person in staffList" :key="`wsum-${person.id}`" class="week-summary-cell">
          <template v-for="stat in [weekSummary.byStaff[person.id]]" :key="person.id">
            <div class="d-flex align-items-center justify-content-between gap-1">
              <span class="fw-bold text-body-emphasis text-nowrap" style="font-size: 0.68rem">{{ formatHoursShort(stat.hours) }}</span>
              <span class="week-pct-pill text-nowrap" :class="`tone-load-${weeklyHoursTone(stat.hours, weekSummary.basePerStaff)}`">
                {{ stat.hasOt ? `${stat.percent}%·OT` : `${stat.percent}%` }}
              </span>
            </div>
            <div class="week-bar-track">
              <span
                class="week-bar-fill"
                :style="{
                  width: `${Math.min(100, stat.percent)}%`,
                  background: `var(--load-${weeklyHoursTone(stat.hours, weekSummary.basePerStaff)}-solid)`,
                }"
              ></span>
            </div>
          </template>
        </div>
      </template>
    </div>
  </div>

  <footer class="week-footer schedule-footer d-flex align-items-center justify-content-between flex-wrap gap-2 px-3 py-2 border-top">
    <div class="d-flex align-items-center flex-wrap gap-4">
      <ul class="schedule-legend d-flex flex-wrap list-unstyled gap-3 mb-0">
        <li data-week="available">{{ t('available') }}</li>
        <li data-status="confirmed">{{ getStatusLabel('confirmed') }}</li>
        <li data-status="pending">{{ getStatusLabel('pending') }}</li>
        <li data-status="completed">{{ getStatusLabel('completed') }}</li>
        <li data-status="blocked">{{ getStatusLabel('blocked', { roleMode }) }}</li>
        <li data-status="holiday" class="holiday-legend-item">{{ t('specialHoliday') }}</li>
      </ul>
      <span class="d-inline-flex align-items-center gap-2" style="font-size: 0.69rem; color: var(--cz-text-muted)">
        <span class="hourly-guide-swatch" aria-hidden="true"></span>{{ t('hourlyGuide') }}
      </span>
    </div>
    <span style="font-size: 0.69rem; color: var(--cz-text-subtle)">{{ t('footerHint') }}</span>
  </footer>
</template>

<style scoped>
/* === กริดภาพรวมรายสัปดาห์ === */
.schedule-scroll { overflow-x: auto; }

.week-grid {
  display: grid;
  grid-template-columns: 7rem repeat(var(--staff-count), minmax(0, 1fr));
  width: 100%;
  min-width: 76rem;
}

.week-corner,
.week-staff-heading {
  position: sticky;
  top: 0;
  z-index: 2;
  min-width: 0;
  padding: 0.5rem 0.6rem 0;
  border-right: 1px solid var(--cz-border);
  border-bottom: 1px solid var(--cz-border);
  background: var(--cz-bg-muted);
}

.week-corner { left: 0; z-index: 3; display: flex; flex-direction: column; justify-content: center; padding-bottom: 0.5rem; }

/* ขีดบอกชั่วโมงใต้ชื่อล่าม */
.hour-ticks { display: flex; justify-content: space-between; margin-top: 0.3rem; }
.hour-tick { position: relative; width: 1px; height: 1.05rem; }
.hour-tick::after { position: absolute; bottom: 0; left: 0; width: 1px; height: 0.25rem; background: var(--cz-border-strong); content: ''; }
.hour-tick.is-lunch::after { background: var(--cz-text-subtle); }
.hour-tick-label { position: absolute; top: 0; left: 50%; transform: translateX(-50%); color: var(--cz-text-muted); font-size: 0.53rem; font-weight: 500; line-height: 1; }
.hour-tick.is-lunch .hour-tick-label { color: var(--cz-text-body); font-weight: 600; }

.week-day-label {
  position: sticky;
  left: 0;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 0.25rem;
  padding: 0.85rem 1.25rem;
  border: 0;
  border-right: 1px solid var(--cz-border);
  border-bottom: 1px solid var(--cz-border);
  background: var(--cz-bg-subtle);
  color: var(--cz-text);
  font-size: 0.8rem;
  font-weight: 700;
  text-align: left;
  cursor: pointer;
}

.week-day-note { font-size: 0.69rem; font-weight: 600; }
.week-day-label.is-today { box-shadow: inset 3px 0 0 var(--sched-accent); background: var(--cz-accent-soft); color: var(--cz-accent-text); }
.week-day-label.is-holiday { box-shadow: inset 3px 0 0 #ef4444; background: #fef2f2; color: #b91c1c; }
.week-day-label.is-holiday .week-day-note { color: #dc2626; }
.week-holiday-banner { min-height: 7.5rem; border-bottom: 1px solid var(--cz-border); background: #fff5f5; }

:global(.customize-dark .week-day-label.is-holiday) { background: #351923; color: #fca5a5; }
:global(.customize-dark .week-day-label.is-holiday .week-day-note) { color: #fecaca; }
:global(.customize-dark .week-holiday-banner) { background: #26131c; }

.week-cell {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  min-width: 0;
  min-height: 7.5rem;
  padding: 0.6rem;
  border: 0;
  border-right: 1px solid var(--cz-border);
  border-bottom: 1px solid var(--cz-border);
  background-color: var(--cz-bg);
  /* เส้นประแนวตั้งบอกช่วงชั่วโมงพักเที่ยง 12:00 (4/9 ของแถบเวลา) ตาม Penpot */
  background-image:
    repeating-linear-gradient(to bottom, rgb(148 163 184 / 0.35) 0 4px, transparent 4px 8px),
    repeating-linear-gradient(to bottom, rgb(203 213 225 / 0.35) 0 4px, transparent 4px 8px),
    repeating-linear-gradient(to bottom, rgb(203 213 225 / 0.35) 0 4px, transparent 4px 8px);
  background-size: 1px 100%, 1px 100%, 1px 100%;
  background-position: 44.4% 0, 22.2% 0, 66.6% 0;
  background-repeat: no-repeat;
  text-align: left;
  cursor: pointer;
}

:global(.customize-dark .week-cell) {
  background-image:
    repeating-linear-gradient(to bottom, rgb(148 163 184 / 0.22) 0 4px, transparent 4px 8px),
    repeating-linear-gradient(to bottom, rgb(148 163 184 / 0.14) 0 4px, transparent 4px 8px),
    repeating-linear-gradient(to bottom, rgb(148 163 184 / 0.14) 0 4px, transparent 4px 8px);
}

.week-cell:hover { background-color: var(--cz-bg-hover); }
.week-cell.is-today { background-color: var(--cz-accent-soft); }

.week-summary-corner,
.week-summary-cell {
  min-width: 0;
  padding: 0.45rem 0.6rem;
  border-right: 1px solid var(--cz-border);
  background: var(--cz-bg);
}
.week-summary-corner { position: sticky; left: 0; z-index: 1; padding-inline: 1rem; background: var(--cz-bg-subtle); }
.week-summary-cell { display: flex; flex-direction: column; justify-content: center; gap: 0.25rem; padding: 0.4rem 0.4rem; }
.week-pct-pill { padding: 0.04rem 0.22rem; border-radius: 0.25rem; font-size: 0.54rem; font-weight: 700; }
.week-bar-track { height: 0.22rem; border-radius: 999px; background: var(--cz-border); overflow: hidden; }
.week-bar-fill { display: block; height: 100%; border-radius: 999px; }

/* แถบเวลา 08–17: ขีดรายชั่วโมง + แรเงาพักเที่ยง (12–13 = ช่วง 4/9 – 5/9) */
.week-timeline-bar {
  position: relative;
  display: flex;
  height: 0.875rem;
  overflow: hidden;
  border: 1px solid var(--cz-border);
  border-radius: 0.25rem;
  background: var(--cz-bg-muted);
}

.week-timeline-bar::after {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(to right, transparent calc(400% / 9), rgb(148 163 184 / 0.28) calc(400% / 9) calc(500% / 9), transparent calc(500% / 9)),
    repeating-linear-gradient(to right, transparent 0 calc(100% / 9 - 1px), rgb(148 163 184 / 0.32) calc(100% / 9 - 1px) calc(100% / 9));
  pointer-events: none;
  content: '';
}

.week-timeline-bar.is-leave { border-style: dashed; border-color: var(--cz-border-strong); background: var(--cz-bg-subtle); }
.week-timeline-bar.is-leave::after { display: none; }

.week-seg-available,
.week-seg-leave { background: transparent; }
.week-seg-confirmed { background: #10b981; }
.week-seg-pending { background: #f59e0b; }
.week-seg-completed { background: #94a3b8; }
.week-seg-ot { background: var(--ot-solid); }
.week-seg-blocked {
  box-shadow: inset 2px 0 0 #334155;
  background: repeating-linear-gradient(135deg, #475569 0 3px, #64748b 3px 4px);
}

.week-footer {
  background: var(--cz-bg-subtle);
  color: var(--cz-text-body);
  font-size: 0.75rem;
}

.holiday-legend-item { color: #b91c1c; }
:global(.customize-dark .holiday-legend-item) { color: #fca5a5; }

.hourly-guide-swatch { display: inline-block; width: 1px; height: 0.75rem; background: var(--cz-text-subtle); }

@media (max-width: 900px) {
  .schedule-scroll { overflow-x: auto; }
  .week-grid { min-width: 70rem; }
}
</style>
