<script setup>
import { computed, ref, watch } from 'vue'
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
import '../shared/tokens.css'

// === สถานะวันที่ที่เลือกและตัวสลับโหมด ===
const pickerModes = [
  { id: 'date', label: 'รายวัน' },
  { id: 'month', label: 'รายเดือน' },
]

const now = new Date()
const initialToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())

const props = defineProps({
  /** โหมดเริ่มต้นของปฏิทิน ('date' | 'month') */
  initialMode: { type: String, default: 'date' },
  /** ควบคุมโหมดจากภายนอก (ใช้เมื่อฝังร่วมกับหน้าปฏิทิน) */
  mode: { type: String, default: '' },
  /** แสดงตัวสลับ รายวัน / รายเดือน ด้านบน */
  showModeSwitch: { type: Boolean, default: true },
  /** แสดงข้อความวันที่ที่เลือกด้านล่าง */
  showFooter: { type: Boolean, default: true },
})

/** วันที่ที่เลือก (รองรับ v-model แบบสองทาง) */
const selectedDate = defineModel({
  type: Date,
  default: () => {
    const today = new Date()
    return new Date(today.getFullYear(), today.getMonth(), today.getDate())
  },
})

const cursorMonth = ref(new Date(selectedDate.value.getFullYear(), selectedDate.value.getMonth(), 1))
const pickerMode = ref(props.mode || props.initialMode)

watch(() => props.mode, next => {
  if ((next === 'date' || next === 'month') && next !== pickerMode.value) {
    pickerMode.value = next
  }
})

watch(selectedDate, next => {
  if (next instanceof Date) {
    const nextMonth = new Date(next.getFullYear(), next.getMonth(), 1)
    if (nextMonth.getTime() !== cursorMonth.value.getTime()) {
      cursorMonth.value = nextMonth
    }
  }
})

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
  <section class="mini-calendar-wrap indigo-theme w-100 mx-auto" style="max-width: 17rem" aria-label="ปฏิทินย่อ">
    <div v-if="showModeSwitch" class="d-flex justify-content-center mb-2">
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

    <Card class="mini-card shadow-none" :pt="{ body: { class: 'p-3' } }">
      <template #content>
        <template v-if="pickerMode === 'month'">
          <div class="d-flex align-items-center justify-content-between mb-2">
            <span class="small fw-bold">พ.ศ. {{ selectedDate.getFullYear() + 543 }}</span>
            <div class="d-flex gap-1">
              <Button text rounded size="small" class="mini-nav" aria-label="ปีก่อนหน้า" @click="moveYear(-1)">
                <template #icon><i class="bi bi-chevron-left" aria-hidden="true"></i></template>
              </Button>
              <Button text rounded size="small" class="mini-nav" aria-label="ปีถัดไป" @click="moveYear(1)">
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
            <span class="fw-bold" style="color: #0f172a; font-size: 0.75rem">{{ monthTitleFormat.format(cursorMonth) }}</span>
            <div class="d-flex gap-1">
              <Button text rounded size="small" class="mini-nav" aria-label="เดือนก่อนหน้า" @click="moveMonth(-1)">
                <template #icon><i class="bi bi-chevron-left" aria-hidden="true"></i></template>
              </Button>
              <Button text rounded size="small" class="mini-nav" aria-label="เดือนถัดไป" @click="moveMonth(1)">
                <template #icon><i class="bi bi-chevron-right" aria-hidden="true"></i></template>
              </Button>
            </div>
          </div>
          <div class="mini-weekdays text-center fw-semibold mb-1" style="color: #94a3b8">
            <span
              v-for="(wd, idx) in ['จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส', 'อา']"
              :key="wd"
              :class="{ 'is-weekend': idx >= 5 }"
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
                'is-outside': !cell.inMonth,
                'is-weekend': cell.isWeekend,
                'is-holiday': cell.isHoliday && cell.inMonth,
                'is-selected': cell.key === selectedDateKey,
              }"
              :tabindex="cell.inMonth ? undefined : -1"
              :aria-hidden="cell.inMonth ? undefined : 'true'"
              :aria-label="cell.isHoliday && cell.inMonth ? `${cell.date.getDate()} (วันหยุด)` : undefined"
              @click="selectDate(cell.date)"
            >
              <span class="mini-day-mark">{{ cell.date.getDate() }}</span>
            </button>
          </div>
        </template>
      </template>
    </Card>

    <div v-if="showFooter" class="text-center text-body-secondary mt-2" style="font-size: 0.75rem">
      เลือกอยู่: <strong>{{ fullDateFormat.format(selectedDate) }}</strong>
    </div>
  </section>
</template>

<style scoped>
/* === การ์ดปฏิทิน: ขอบ #e2e8f0 มุม 12px === */
.mini-card.p-card { border: 1px solid #e2e8f0; border-radius: 0.75rem; }
.mini-nav.p-button.p-button-text { width: 1.75rem; height: 1.75rem; padding: 0; color: #64748b; }

/* === กริดปฏิทิน 7 คอลัมน์ === */
.mini-weekdays,
.mini-days-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
}

.mini-weekdays { font-size: 0.6rem; }
.mini-weekdays .is-weekend { color: #dc2626; }

.mini-day-btn {
  position: relative;
  display: grid;
  place-items: center;
  height: 1.75rem;
  padding: 0;
  border: 0;
  background: transparent;
  color: #334155;
  font-size: 0.66rem;
  cursor: pointer;
}

/* วงกลม 20px สำหรับวันที่เลือก/วันหยุด */
.mini-day-mark {
  display: grid;
  place-items: center;
  width: 1.375rem;
  height: 1.375rem;
  border: 1px solid transparent;
  border-radius: 999px;
}

.mini-day-btn:hover .mini-day-mark { background: #f1f5f9; }
.mini-day-btn:focus-visible { outline: none; }
.mini-day-btn:focus-visible .mini-day-mark { outline: 2px solid #4f46e5; outline-offset: 1px; }
.mini-day-btn.is-weekend { color: #dc2626; }
.mini-day-btn.is-outside { visibility: hidden; pointer-events: none; }
.mini-day-btn.is-holiday .mini-day-mark { border-color: #fecaca; background: #fef2f2; color: #b91c1c; font-weight: 700; }
.mini-day-btn.is-holiday::after {
  position: absolute;
  bottom: 0.1rem;
  left: 50%;
  width: 0.19rem;
  height: 0.19rem;
  border-radius: 50%;
  background: #ef4444;
  content: '';
  transform: translateX(-50%);
}
.mini-day-btn.is-selected .mini-day-mark { border-color: #4f46e5; background: #4f46e5; color: #fff; font-weight: 700; }
</style>
