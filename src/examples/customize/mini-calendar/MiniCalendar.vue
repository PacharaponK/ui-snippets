<script setup>
import { computed, ref } from 'vue'
import Button from 'primevue/button'
import Card from 'primevue/card'
import SelectButton from 'primevue/selectbutton'
import Tag from 'primevue/tag'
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
  <section class="mini-calendar-wrap w-100 mx-auto" style="max-width: 17rem" aria-label="ปฏิทินย่อ">
    <div class="d-flex justify-content-center mb-2">
      <SelectButton
        v-model="pickerMode"
        :options="pickerModes"
        option-label="label"
        option-value="id"
        :allow-empty="false"
        size="small"
        aria-label="รูปแบบปฏิทินย่อ"
      />
    </div>

    <Card class="border shadow-none" :pt="{ body: { class: 'p-3' } }">
      <template #content>
        <template v-if="pickerMode === 'month'">
          <div class="d-flex align-items-center justify-content-between mb-2">
            <span class="small fw-bold">พ.ศ. {{ selectedDate.getFullYear() + 543 }}</span>
            <div class="d-flex gap-1">
              <Button text rounded size="small" aria-label="ปีก่อนหน้า" @click="moveYear(-1)">
                <template #icon><i class="bi bi-chevron-left" aria-hidden="true"></i></template>
              </Button>
              <Button text rounded size="small" aria-label="ปีถัดไป" @click="moveYear(1)">
                <template #icon><i class="bi bi-chevron-right" aria-hidden="true"></i></template>
              </Button>
            </div>
          </div>
          <div class="row row-cols-3 g-2">
            <div v-for="(label, idx) in thaiShortMonths" :key="label" class="col">
              <Button
                size="small"
                :label="label"
                :outlined="selectedDate.getMonth() !== idx"
                :severity="selectedDate.getMonth() === idx ? undefined : 'secondary'"
                class="w-100"
                @click="selectMonthIndex(idx)"
              />
            </div>
          </div>
          <div v-if="specialHolidayDaysLabel" class="mt-2">
            <Tag :value="specialHolidayDaysLabel" severity="danger" rounded />
          </div>
        </template>

        <template v-else>
          <div class="d-flex align-items-center justify-content-between mb-2">
            <span class="small fw-bold">{{ monthTitleFormat.format(cursorMonth) }}</span>
            <div class="d-flex gap-1">
              <Button text rounded size="small" aria-label="เดือนก่อนหน้า" @click="moveMonth(-1)">
                <template #icon><i class="bi bi-chevron-left" aria-hidden="true"></i></template>
              </Button>
              <Button text rounded size="small" aria-label="เดือนถัดไป" @click="moveMonth(1)">
                <template #icon><i class="bi bi-chevron-right" aria-hidden="true"></i></template>
              </Button>
            </div>
          </div>
          <div class="mini-weekdays text-center text-body-secondary fw-semibold mb-1">
            <span
              v-for="(wd, idx) in ['จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส', 'อา']"
              :key="wd"
              :class="{ 'text-danger': idx >= 5 }"
            >
              {{ wd }}
            </span>
          </div>
          <div class="mini-days-grid">
            <button
              v-for="cell in miniCalendarCells"
              :key="cell.key"
              type="button"
              class="mini-day-btn"
              :class="{
                'text-body-tertiary': !cell.inMonth,
                'text-danger': cell.isWeekend && cell.inMonth,
                'is-holiday': cell.isHoliday && cell.inMonth,
                'is-selected': cell.key === selectedDateKey,
              }"
              @click="selectDate(cell.date)"
            >
              {{ cell.date.getDate() }}
            </button>
          </div>
        </template>
      </template>
    </Card>

    <div class="text-center text-body-secondary mt-2" style="font-size: 0.75rem">
      เลือกอยู่: <strong>{{ fullDateFormat.format(selectedDate) }}</strong>
    </div>
  </section>
</template>

<style scoped>
/* === กริดปฏิทิน 7 คอลัมน์ === */
.mini-weekdays,
.mini-days-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  font-size: 0.72rem;
}

.mini-day-btn {
  display: grid;
  place-items: center;
  height: 1.8rem;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: inherit;
  cursor: pointer;
}

.mini-day-btn:hover { background: var(--p-surface-100, #f1f5f9); }
.mini-day-btn.is-holiday { border: 1px solid #fca5a5; background: #fef2f2; color: #dc2626; font-weight: 700; }
.mini-day-btn.is-selected { background: var(--p-primary-600, #4f46e5); color: #fff; font-weight: 700; }
</style>
