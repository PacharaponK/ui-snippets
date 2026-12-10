<script setup>
import { computed, ref } from 'vue'
import '../shared/tokens.css'
import {
  addDays,
  dateKey,
  fullDateFormat,
  getSpecialHolidayKeys,
  isWeekend,
  monthTitleFormat,
  parseDateKey,
  startOfWeek,
  thaiShortMonths,
} from '../shared/dateUtils'
import SegmentedControl from '../shared/SegmentedControl.vue'

// === สถานะวันที่ที่เลือกและตัวสลับโหมด ===
const pickerModes = [
  { id: 'date', label: 'รายวัน' },
  { id: 'month', label: 'รายเดือน' },
]

const now = new Date()
const initialToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
const selectedDate = ref(new Date(initialToday))
const cursorMonth = ref(new Date(initialToday.getFullYear(), initialToday.getMonth(), 1))
const pickerMode = ref('date')

// === ช่องปฏิทิน 42 ช่องและวันหยุดพิเศษ ===
const specialHolidayKeys = computed(() =>
  getSpecialHolidayKeys(cursorMonth.value.getFullYear(), cursorMonth.value.getMonth(), initialToday),
)

const specialHolidayDaysLabel = computed(() => {
  const days = Array.from(specialHolidayKeys.value)
    .map(key => parseDateKey(key).getDate())
    .sort((a, b) => a - b)
  const monthAbbr = thaiShortMonths[cursorMonth.value.getMonth()]
  return days.length ? `วันหยุดพิเศษ · ${days.join(', ')} ${monthAbbr}` : ''
})

const miniCalendarCells = computed(() => {
  const year = cursorMonth.value.getFullYear()
  const month = cursorMonth.value.getMonth()
  const firstOfMonth = new Date(year, month, 1)
  const gridStart = startOfWeek(firstOfMonth)
  return Array.from({ length: 42 }, (_, index) => {
    const date = addDays(gridStart, index)
    const key = dateKey(date)
    return {
      date,
      key,
      inMonth: date.getMonth() === month,
      isWeekend: isWeekend(date),
      isHoliday: specialHolidayKeys.value.has(key),
    }
  })
})

const selectedDateKey = computed(() => dateKey(selectedDate.value))

// === การเลือกวันที่และเลื่อนเดือน/ปี ===
function selectDate(date) {
  selectedDate.value = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  cursorMonth.value = new Date(date.getFullYear(), date.getMonth(), 1)
}

function moveMonth(offset) {
  cursorMonth.value = new Date(cursorMonth.value.getFullYear(), cursorMonth.value.getMonth() + offset, 1)
}

function moveYear(offset) {
  const nextYear = selectedDate.value.getFullYear() + offset
  selectedDate.value = new Date(nextYear, selectedDate.value.getMonth(), 1)
  cursorMonth.value = new Date(nextYear, selectedDate.value.getMonth(), 1)
}

function selectMonthIndex(monthIndex) {
  const year = selectedDate.value.getFullYear()
  selectedDate.value = new Date(year, monthIndex, 1)
  cursorMonth.value = new Date(year, monthIndex, 1)
}
</script>

<template>
  <section class="mini-calendar-wrap schedule-theme mx-auto" aria-label="ปฏิทินย่อ">
    <div class="d-flex justify-content-center mb-2">
      <SegmentedControl v-model="pickerMode" :options="pickerModes" aria-label="รูปแบบปฏิทินย่อ" size="sm" />
    </div>

    <div class="sidebar-card">
      <template v-if="pickerMode === 'month'">
        <div class="d-flex align-items-center justify-content-between mb-2">
          <span class="mini-title">พ.ศ. {{ selectedDate.getFullYear() + 543 }}</span>
          <div class="d-flex gap-1">
            <button type="button" class="mini-nav-btn" aria-label="ปีก่อนหน้า" @click="moveYear(-1)">
              <i class="pi pi-angle-left" aria-hidden="true"></i>
            </button>
            <button type="button" class="mini-nav-btn" aria-label="ปีถัดไป" @click="moveYear(1)">
              <i class="pi pi-angle-right" aria-hidden="true"></i>
            </button>
          </div>
        </div>
        <div class="mini-months-grid">
          <button
            v-for="(label, idx) in thaiShortMonths"
            :key="label"
            type="button"
            class="mini-month-btn"
            :class="{ 'is-active': selectedDate.getMonth() === idx }"
            @click="selectMonthIndex(idx)"
          >
            {{ label }}
          </button>
        </div>
        <div v-if="specialHolidayDaysLabel" class="mini-holiday-note mt-2">
          <span class="dot-red" aria-hidden="true"></span>
          <span>{{ specialHolidayDaysLabel }}</span>
        </div>
      </template>

      <template v-else>
        <div class="d-flex align-items-center justify-content-between mb-2">
          <span class="mini-title">{{ monthTitleFormat.format(cursorMonth) }}</span>
          <div class="d-flex gap-1">
            <button type="button" class="mini-nav-btn" aria-label="เดือนก่อนหน้า" @click="moveMonth(-1)">
              <i class="pi pi-angle-left" aria-hidden="true"></i>
            </button>
            <button type="button" class="mini-nav-btn" aria-label="เดือนถัดไป" @click="moveMonth(1)">
              <i class="pi pi-angle-right" aria-hidden="true"></i>
            </button>
          </div>
        </div>
        <div class="mini-weekdays">
          <span v-for="wd in ['จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส', 'อา']" :key="wd">{{ wd }}</span>
        </div>
        <div class="mini-days-grid">
          <button
            v-for="cell in miniCalendarCells"
            :key="cell.key"
            type="button"
            class="mini-day-btn"
            :class="{
              'is-outside': !cell.inMonth,
              'is-weekend': cell.isWeekend && cell.inMonth,
              'is-holiday': cell.isHoliday && cell.inMonth,
              'is-selected': cell.key === selectedDateKey,
            }"
            @click="selectDate(cell.date)"
          >
            {{ cell.date.getDate() }}
          </button>
        </div>
      </template>
    </div>

    <div class="selected-caption text-center mt-2">
      เลือกอยู่: <strong>{{ fullDateFormat.format(selectedDate) }}</strong>
    </div>
  </section>
</template>

<style scoped>
/* === สไตล์ปฏิทินขนาดย่อ === */
.mini-calendar-wrap {
  width: 100%;
  max-width: 16rem;
}

.sidebar-card {
  padding: 0.85rem;
  border: 1px solid var(--sched-line);
  border-radius: 0.75rem;
  background: var(--sched-surface);
}

.mini-title {
  color: var(--sched-ink);
  font-size: 0.8rem;
  font-weight: 700;
}

.mini-nav-btn {
  display: grid;
  place-items: center;
  width: 1.45rem;
  height: 1.45rem;
  border: 0;
  border-radius: 0.35rem;
  background: transparent;
  color: var(--sched-muted);
  font-size: 0.75rem;
  cursor: pointer;
}

.mini-nav-btn:hover {
  background: var(--sched-surface-alt);
  color: var(--sched-ink);
}

.mini-weekdays,
.mini-days-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  text-align: center;
}

.mini-weekdays span {
  padding-bottom: 0.25rem;
  color: var(--sched-muted);
  font-size: 0.64rem;
  font-weight: 600;
}

.mini-day-btn {
  display: grid;
  place-items: center;
  height: 1.65rem;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--sched-text);
  font-size: 0.7rem;
  font-weight: 500;
  cursor: pointer;
}

.mini-day-btn:hover {
  background: var(--sched-surface-alt);
}

.mini-day-btn.is-outside {
  color: var(--sched-control-border);
}

.mini-day-btn.is-weekend {
  color: var(--sched-now);
}

.mini-day-btn.is-holiday {
  border: 1px solid #fca5a5;
  background: #fef2f2;
  color: #dc2626;
  font-weight: 700;
}

.mini-day-btn.is-selected {
  border: 0;
  background: var(--sched-accent);
  color: #fff;
  font-weight: 700;
}

.mini-months-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.35rem;
}

.mini-month-btn {
  height: 1.9rem;
  border: 1px solid var(--sched-line);
  border-radius: 0.4rem;
  background: var(--sched-surface);
  color: var(--sched-text);
  font-size: 0.72rem;
  font-weight: 600;
  cursor: pointer;
}

.mini-month-btn.is-active {
  border-color: var(--sched-accent);
  background: var(--sched-accent);
  color: #fff;
}

.mini-holiday-note {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  color: #dc2626;
  font-size: 0.68rem;
  font-weight: 600;
}

.selected-caption {
  color: var(--sched-muted);
  font-size: 0.72rem;
}
</style>
