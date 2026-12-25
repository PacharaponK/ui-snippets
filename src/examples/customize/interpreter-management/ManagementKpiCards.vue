<script setup>
import { computed } from 'vue'
import ProgressBar from 'primevue/progressbar'
import Tag from 'primevue/tag'
import { createTranslator } from '../shared/customizeLocale'
import { isActiveOn } from './managementHelpers.js'

const t = createTranslator('ManagementKpiCards')

// === Props ===
const props = defineProps({
  interpreters: { type: Array, required: true },
  interpreterMap: { type: Object, required: true },
  /** รายการ OT ของสัปดาห์นี้ และชั่วโมงรวม */
  weekOtItems: { type: Array, required: true },
  weekOtHours: { type: Number, required: true },
  /** วันลาที่บันทึกในเดือนนี้ */
  monthLeaves: { type: Array, required: true },
  /** วันที่ของ "วันนี้" ('YYYY-MM-DD') */
  today: { type: String, required: true },
})

// === สรุปตัวเลข 4 การ์ดด้านบน (ล่ามทั้งหมด · Flex · OT · วันลา) ===
const cards = computed(() => {
  const total = props.interpreters.length
  const countBy = type => props.interpreters.filter(person => person.shiftType === type).length
  const available = props.interpreters.filter(person => person.status !== 'leave').length
  const flexCount = countBy('flex')
  const flexPct = total ? Math.round((flexCount / total) * 100) : 0
  const todayOt = props.weekOtItems.find(item => isActiveOn(item, props.today))
  const todayLeave = props.monthLeaves.find(item => isActiveOn(item, props.today))

  return [
    {
      id: 'total',
      title: t('totalTitle'),
      value: t('peopleCount', { count: total }),
      icon: 'bi-calendar-event',
      iconTone: 'primary',
      pill: t('availablePill', { count: available }),
      pillTone: 'available',
      note: t('totalBreakdown', {
        regular: countBy('regular'),
        flex: flexCount,
        ot: countBy('ot'),
        leave: countBy('leave'),
      }),
    },
    {
      id: 'flex',
      title: t('flexTitle'),
      value: t('peopleCount', { count: flexCount }),
      icon: 'bi-lightning-charge',
      iconTone: 'success',
      pill: t('flexPill', { pct: flexPct }),
      pillTone: 'primary',
      progress: flexPct,
      progressAria: t('flexProgressAria', { pct: flexPct }),
    },
    {
      id: 'ot',
      title: t('otTitle'),
      value: t('hoursValue', { hours: props.weekOtHours }),
      icon: 'bi-clock',
      iconTone: 'neutral',
      pill: t('otPill', { count: props.weekOtItems.length }),
      pillTone: 'available',
      note: todayOt
        ? t('otNoteToday', {
            name: props.interpreterMap[todayOt.staffId]?.name ?? '—',
            time: todayOt.rangeLabel,
          })
        : t(props.weekOtItems.length ? 'otNoteNoneToday' : 'otNoteEmpty'),
    },
    {
      id: 'leave',
      title: t('leaveTitle'),
      value: t('leaveCount', { count: props.monthLeaves.length }),
      icon: 'bi-hourglass-split',
      iconTone: 'warn',
      pill: t('leavePill'),
      pillTone: 'pending',
      note: todayLeave
        ? t('leaveNoteToday', {
            name: props.interpreterMap[todayLeave.staffId]?.name ?? '—',
            type: todayLeave.leaveType,
          })
        : t(props.monthLeaves.length ? 'leaveNoteNoneToday' : 'leaveNoteEmpty'),
    },
  ]
})
</script>

<template>
  <div class="row row-cols-1 row-cols-sm-2 row-cols-xl-4 g-3 mb-3" :aria-label="t('overviewAria')">
    <div v-for="card in cards" :key="card.id" class="col">
      <div class="kpi-card h-100 rounded-3 px-3 py-3">
        <div class="d-flex align-items-start justify-content-between gap-2">
          <div class="min-w-0">
            <div class="kpi-title">{{ card.title }}</div>
            <div class="d-flex align-items-center flex-wrap gap-2 mt-2">
              <span class="kpi-value fw-bold lh-1">{{ card.value }}</span>
              <Tag :value="card.pill" class="status-pill kpi-pill" :data-tone="card.pillTone" data-variant="soft" data-dot="false" />
            </div>
          </div>
          <span
            class="kpi-icon d-inline-flex align-items-center justify-content-center rounded-2 flex-shrink-0"
            :data-tone="card.iconTone"
            aria-hidden="true"
          >
            <i class="bi" :class="card.icon"></i>
          </span>
        </div>
        <ProgressBar
          v-if="card.progress !== undefined"
          :value="card.progress"
          :show-value="false"
          class="mt-3"
          style="height: 0.44rem"
          :aria-label="card.progressAria"
        />
        <div v-else class="kpi-note mt-2">{{ card.note }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.kpi-card {
  border: 1px solid var(--cz-border, #e2e8f0);
  background: var(--cz-bg, #fff);
}

.kpi-title {
  color: var(--cz-text-muted, #64748b);
  font-size: 0.75rem;
  font-weight: 500;
}

.kpi-value {
  color: var(--cz-text, #0f172a);
  font-size: 1.375rem;
}

.kpi-note {
  color: var(--cz-text-muted, #64748b);
  font-size: 0.75rem;
}

.kpi-icon {
  width: 2rem;
  height: 2rem;
}

.kpi-icon[data-tone='primary'] { background: #eef2ff; color: #4338ca; }
.kpi-icon[data-tone='success'] { background: #f0fdf4; color: #16a34a; }
.kpi-icon[data-tone='neutral'] { background: #f1f5f9; color: #475569; }
.kpi-icon[data-tone='warn'] { background: #fffbeb; color: #d97706; }

:global(.customize-dark .kpi-icon[data-tone='primary']) { background: rgba(99, 102, 241, 0.14); color: #a5b4fc; }
:global(.customize-dark .kpi-icon[data-tone='success']) { background: rgba(16, 185, 129, 0.12); color: #34d399; }
:global(.customize-dark .kpi-icon[data-tone='neutral']) { background: rgba(255, 255, 255, 0.06); color: #d4d4d8; }
:global(.customize-dark .kpi-icon[data-tone='warn']) { background: rgba(245, 158, 11, 0.12); color: #fbbf24; }

.kpi-pill.p-tag { border-radius: 0.375rem; }
</style>
