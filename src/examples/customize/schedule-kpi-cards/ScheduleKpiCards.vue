<script setup>
import { computed, ref, watch } from 'vue'
import ProgressBar from 'primevue/progressbar'
import SelectButton from 'primevue/selectbutton'
import Tag from 'primevue/tag'
import { defaultKpiPeriods } from './kpiSeedData'
import '../shared/tokens.css'

// === Props & สถานะช่วงเวลา ===
const props = defineProps({
  /** ข้อมูลตัวชี้วัดแยกตามช่วงเวลา */
  periods: { type: Array, default: () => defaultKpiPeriods },
  /** ช่วงเวลาเริ่มต้นที่เลือก ('day' | 'week' | 'month' | 'management') */
  initialPeriod: { type: String, default: 'day' },
  /** ควบคุมช่วงเวลาจากภายนอก (ใช้เมื่อฝังร่วมกับหน้าปฏิทิน) */
  period: { type: String, default: '' },
  /** แสดงแถบหัวข้อและตัวสลับช่วงเวลาด้านบน */
  showPeriodSwitch: { type: Boolean, default: true },
})

const emit = defineEmits(['change'])

const selectedPeriod = ref(props.period || props.initialPeriod)
watch(() => props.period, value => {
  if (value && value !== selectedPeriod.value) selectedPeriod.value = value
})
watch(selectedPeriod, value => emit('change', value))
const metrics = computed(() => props.periods.find(item => item.id === selectedPeriod.value) ?? props.periods[0])

// โทนสีของ pill และกล่องไอคอนตามแบบ (พื้น soft + ตัวอักษรเข้ม)
const pillTones = {
  green: { '--pill-fill': '#f0fdf4', '--pill-text': '#15803d' },
  neutral: { '--pill-fill': '#f1f5f9', '--pill-text': '#475569' },
  indigo: { '--pill-fill': '#eef2ff', '--pill-text': '#4338ca' },
  amber: { '--pill-fill': '#fffbeb', '--pill-text': '#b45309' },
}

const cards = computed(() => {
  const m = metrics.value
  return [
    {
      id: 'bookings',
      title: m.bookingTitle,
      value: m.bookingCount,
      pill: m.bookingBadge,
      pillTone: pillTones[m.bookingBadgeTone] || pillTones.neutral,
      icon: 'bi-calendar-event',
      iconTone: { background: '#eef2ff', color: '#4338ca' },
      note: m.bookingSub,
    },
    {
      id: 'utilization',
      title: m.utilTitle,
      value: m.utilDisplay || `${m.utilization}%`,
      pill: m.utilBadge,
      pillTone: pillTones.indigo,
      icon: 'bi-lightning-charge',
      iconTone: { background: '#f0fdf4', color: '#16a34a' },
      progress: m.utilization,
    },
    {
      id: 'hours',
      title: m.hoursTitle,
      value: m.totalHours,
      pill: m.hoursBadge,
      pillTone: pillTones.green,
      icon: 'bi-clock',
      iconTone: { background: '#f1f5f9', color: '#475569' },
      note: m.avgText,
    },
    {
      id: 'pending',
      title: m.pendingTitle,
      value: m.pendingValue,
      pill: m.pendingBadge,
      pillTone: pillTones.amber,
      icon: 'bi-hourglass-split',
      iconTone: { background: '#fffbeb', color: '#d97706' },
      note: m.pendingSub,
    },
  ]
})

// อัตราใช้งานสูง (≥ 85%) เปลี่ยนแถบเป็นสีเหลืองอำพันเพื่อเตือน
const progressPt = computed(() => (
  metrics.value.utilization >= 85
    ? { value: { style: { background: '#d97706' } } }
    : undefined
))
</script>

<template>
  <section class="schedule-kpi-section indigo-theme w-100" aria-label="สรุปสถิติการจองล่าม">
    <div v-if="showPeriodSwitch" class="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
      <span class="fw-semibold" style="color: #64748b; font-size: 0.75rem">ภาพรวมตัวเลขสำคัญ</span>
      <SelectButton
        v-model="selectedPeriod"
        :options="periods"
        option-label="label"
        option-value="id"
        :allow-empty="false"
        size="small"
        class="view-switch"
        aria-label="ช่วงเวลาสถิติ"
      />
    </div>

    <div class="row row-cols-1 row-cols-sm-2 row-cols-xl-4 g-3 kpi-grid">
      <div v-for="card in cards" :key="card.id" class="col">
        <div class="kpi-card h-100 bg-white rounded-3 px-3 py-3">
          <div class="d-flex align-items-start justify-content-between gap-2">
            <div class="min-w-0">
              <div style="color: #64748b; font-size: 0.75rem; font-weight: 500">{{ card.title }}</div>
              <div class="d-flex align-items-center flex-wrap gap-2 mt-2">
                <span class="fw-bold lh-1" style="color: #0f172a; font-size: 1.375rem">{{ card.value }}</span>
                <Tag :value="card.pill" class="status-pill kpi-pill" data-dot="false" :style="card.pillTone" />
              </div>
            </div>
            <span class="kpi-icon d-inline-flex align-items-center justify-content-center rounded-2 flex-shrink-0" :style="card.iconTone" aria-hidden="true">
              <i class="bi" :class="card.icon"></i>
            </span>
          </div>
          <ProgressBar
            v-if="card.progress !== undefined"
            :value="card.progress"
            :show-value="false"
            :pt="progressPt"
            class="kpi-progress mt-3"
            style="height: 0.44rem"
            :aria-label="`${card.title} ${card.progress}%`"
          />
          <div v-else class="mt-2" style="color: #64748b; font-size: 0.75rem">{{ card.note }}</div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.kpi-card { border: 1px solid #e2e8f0; }
.kpi-icon { width: 2rem; height: 2rem; }
.kpi-pill.p-tag { border-color: transparent; border-radius: 0.375rem; }
</style>
