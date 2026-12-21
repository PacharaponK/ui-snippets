<script setup>
import { computed, ref, watch } from 'vue'
import ProgressBar from 'primevue/progressbar'
import SelectButton from 'primevue/selectbutton'
import Tag from 'primevue/tag'
import { createTranslator, customizeLocale } from '../shared/customizeLocale'
import { defaultKpiPeriods, getLocalizedKpiPeriods } from './kpiSeedData'
import '../shared/tokens.css'

const t = createTranslator({
  sectionAria: { th: 'สรุปสถิติการจองล่าม', en: 'Interpreter booking KPI summary', ja: '通訳予約KPIサマリー' },
  heading: { th: 'ภาพรวมตัวเลขสำคัญ', en: 'Key metrics overview', ja: '主要指標サマリー' },
  periodSwitchAria: { th: 'ช่วงเวลาสถิติ', en: 'Metrics period', ja: '集計期間' },
})

// === Props & สถานะช่วงเวลา ===
const props = defineProps({
  /** ข้อมูลตัวชี้วัดแยกตามช่วงเวลา */
  periods: { type: Array, default: () => defaultKpiPeriods },
  /** ช่วงเวลาเริ่มต้นที่เลือก ('day' | 'week' | 'month' | 'manage') */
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

const localizedPeriods = computed(() => getLocalizedKpiPeriods(props.periods, customizeLocale.value))
const metrics = computed(() => localizedPeriods.value.find(item => item.id === selectedPeriod.value) ?? localizedPeriods.value[0])

// โทนสีของ pill และกล่องไอคอนตามแบบ (รองรับทั้งโหมดสว่างและโหมดมืดผ่าน data-kpi-tone)
const pillTones = {
  green: 'green',
  neutral: 'neutral',
  indigo: 'indigo',
  amber: 'amber',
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
      iconTone: 'indigo',
      note: m.bookingSub,
    },
    {
      id: 'utilization',
      title: m.utilTitle,
      value: m.utilDisplay || `${m.utilization}%`,
      pill: m.utilBadge,
      pillTone: pillTones.indigo,
      icon: 'bi-lightning-charge',
      iconTone: 'green',
      progress: m.utilization,
    },
    {
      id: 'hours',
      title: m.hoursTitle,
      value: m.totalHours,
      pill: m.hoursBadge,
      pillTone: pillTones.green,
      icon: 'bi-clock',
      iconTone: 'neutral',
      note: m.avgText,
    },
    {
      id: 'pending',
      title: m.pendingTitle,
      value: m.pendingValue,
      pill: m.pendingBadge,
      pillTone: pillTones.amber,
      icon: 'bi-hourglass-split',
      iconTone: 'amber',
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
  <section class="schedule-kpi-section indigo-theme w-100" :aria-label="t('sectionAria')">
    <div v-if="showPeriodSwitch" class="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
      <span class="kpi-heading fw-semibold">{{ t('heading') }}</span>
      <SelectButton
        v-model="selectedPeriod"
        :options="localizedPeriods"
        option-label="label"
        option-value="id"
        :allow-empty="false"
        size="small"
        class="view-switch"
        :aria-label="t('periodSwitchAria')"
      />
    </div>

    <div class="row row-cols-1 row-cols-sm-2 row-cols-xl-4 g-3 kpi-grid">
      <div v-for="card in cards" :key="card.id" class="col">
        <div class="kpi-card h-100 bg-white rounded-3 px-3 py-3">
          <div class="d-flex align-items-start justify-content-between gap-2">
            <div class="min-w-0">
              <div class="kpi-title">{{ card.title }}</div>
              <div class="d-flex align-items-center flex-wrap gap-2 mt-2">
                <span class="kpi-value fw-bold lh-1">{{ card.value }}</span>
                <Tag :value="card.pill" class="status-pill kpi-pill" data-dot="false" :data-kpi-tone="card.pillTone" />
              </div>
            </div>
            <span class="kpi-icon d-inline-flex align-items-center justify-content-center rounded-2 flex-shrink-0" :data-kpi-tone="card.iconTone" aria-hidden="true">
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
          <div v-else class="kpi-note mt-2">{{ card.note }}</div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.kpi-card { border: 1px solid var(--cz-border, #e2e8f0); background: var(--cz-bg, #fff); }
.kpi-heading { color: var(--cz-text-muted, #64748b); font-size: 0.75rem; }
.kpi-title { color: var(--cz-text-muted, #64748b); font-size: 0.75rem; font-weight: 500; }
.kpi-value { color: var(--cz-text, #0f172a); font-size: 1.375rem; }
.kpi-note { color: var(--cz-text-muted, #64748b); font-size: 0.75rem; }
.kpi-icon { width: 2rem; height: 2rem; }
.kpi-pill.p-tag { border-color: transparent; border-radius: 0.375rem; }

/* โทนสี pill และกล่องไอคอน (สว่าง) */
.kpi-pill[data-kpi-tone='green'] { --pill-fill: #f0fdf4; --pill-text: #15803d; }
.kpi-pill[data-kpi-tone='neutral'] { --pill-fill: #f1f5f9; --pill-text: #475569; }
.kpi-pill[data-kpi-tone='indigo'] { --pill-fill: #eef2ff; --pill-text: #4338ca; }
.kpi-pill[data-kpi-tone='amber'] { --pill-fill: #fffbeb; --pill-text: #b45309; }
.kpi-icon[data-kpi-tone='indigo'] { background: #eef2ff; color: #4338ca; }
.kpi-icon[data-kpi-tone='green'] { background: #f0fdf4; color: #16a34a; }
.kpi-icon[data-kpi-tone='neutral'] { background: #f1f5f9; color: #475569; }
.kpi-icon[data-kpi-tone='amber'] { background: #fffbeb; color: #d97706; }

/* โทนสี pill และกล่องไอคอน (โหมดมืด .customize-dark) */
:global(.customize-dark .kpi-pill[data-kpi-tone='green']) { --pill-fill: #112d25; --pill-text: #6ee7b7; }
:global(.customize-dark .kpi-pill[data-kpi-tone='neutral']) { --pill-fill: #1e293b; --pill-text: #cbd5e1; }
:global(.customize-dark .kpi-pill[data-kpi-tone='indigo']) { --pill-fill: #262b52; --pill-text: #c7d2fe; }
:global(.customize-dark .kpi-pill[data-kpi-tone='amber']) { --pill-fill: #322714; --pill-text: #fcd34d; }
:global(.customize-dark .kpi-icon[data-kpi-tone='indigo']) { background: #262b52; color: #a5b4fc; }
:global(.customize-dark .kpi-icon[data-kpi-tone='green']) { background: #112d25; color: #34d399; }
:global(.customize-dark .kpi-icon[data-kpi-tone='neutral']) { background: #1e293b; color: #94a3b8; }
:global(.customize-dark .kpi-icon[data-kpi-tone='amber']) { background: #322714; color: #fbbf24; }
:global(.customize-dark .kpi-progress) { background: #263348; }
</style>
