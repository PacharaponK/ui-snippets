<script setup>
import { computed } from 'vue'
import ProgressBar from 'primevue/progressbar'
import Tag from 'primevue/tag'
import { createTranslator } from '../shared/customizeLocale'

const t = createTranslator({
  overviewAria: {
    th: 'สรุปภาพรวมล่าม',
    en: 'Interpreter overview summary',
    ja: '通訳概要サマリー',
  },
  totalTitle: {
    th: 'ล่ามทั้งหมด',
    en: 'Total Interpreters',
    ja: '総通訳数',
  },
  peopleCount: {
    th: '{count} คน',
    en: '{count} staff',
    ja: '{count}名',
  },
  availablePill: {
    th: 'พร้อมปฏิบัติงาน {count} คน',
    en: '{count} available',
    ja: '対応可能 {count}名',
  },
  totalBreakdown: {
    th: 'กะปกติ {regular} · Flex {flex} · OT {ot} · ลางาน {leave}',
    en: 'Regular {regular} · Flex {flex} · OT {ot} · Leave {leave}',
    ja: '通常 {regular} · フレックス {flex} · OT {ot} · 休暇 {leave}',
  },
  flexTitle: {
    th: 'เวลาทำงานยืดหยุ่น (Flex)',
    en: 'Flexible Hours (Flex)',
    ja: 'フレックス勤務 (Flex)',
  },
  flexPill: {
    th: '{pct}% ของทีม',
    en: '{pct}% of team',
    ja: 'チームの{pct}%',
  },
  flexProgressAria: {
    th: 'สัดส่วน Flex {pct}%',
    en: 'Flex share {pct}%',
    ja: 'フレックス比率 {pct}%',
  },
  otTitle: {
    th: 'งานล่วงเวลา (OT) สัปดาห์นี้',
    en: 'Overtime (OT) This Week',
    ja: '今週の残業 (OT)',
  },
  otHours: {
    th: '{hours} ชม.',
    en: '{hours} hrs',
    ja: '{hours}時間',
  },
  otPill: {
    th: 'บันทึกแล้ว {count} รายการ',
    en: '{count} logged',
    ja: '登録済 {count}件',
  },
  otNoteToday: {
    th: 'วันนี้: {name} ({time})',
    en: 'Today: {name} ({time})',
    ja: '本日：{name} ({time})',
  },
  otNoteEmpty: {
    th: 'ยังไม่มีการบันทึก OT',
    en: 'No OT recorded yet',
    ja: '残業の登録はありません',
  },
  leaveTitle: {
    th: 'วันลาที่บันทึกเดือนนี้',
    en: 'Logged Leave This Month',
    ja: '今月の登録休暇',
  },
  leaveCount: {
    th: '{count} รายการ',
    en: '{count} entries',
    ja: '{count}件',
  },
  leavePill: {
    th: 'บล็อกตารางแล้ว',
    en: 'Schedule blocked',
    ja: 'スケジュールブロック済',
  },
  leaveNoteToday: {
    th: 'วันนี้: {name} ({type})',
    en: 'Today: {name} ({type})',
    ja: '本日：{name} ({type})',
  },
  leaveNoteEmpty: {
    th: 'ไม่มีวันลาในเดือนนี้',
    en: 'No leave recorded this month',
    ja: '今月の休暇登録はありません',
  },
})

// === Props ===
const props = defineProps({
  interpreters: { type: Array, required: true },
  interpreterMap: { type: Object, required: true },
  activeOtFlex: { type: Array, required: true },
  approvedLeaves: { type: Array, required: true },
  otHoursApproved: { type: Number, required: true },
})

// === สรุปตัวเลข 4 การ์ดด้านบน (ล่ามทั้งหมด · Flex · OT · วันลา) ===
const cards = computed(() => {
  const total = props.interpreters.length
  const countBy = type => props.interpreters.filter(person => person.shiftType === type).length
  const available = props.interpreters.filter(person => person.status !== 'leave').length
  const flexCount = countBy('flex')
  const flexPct = total ? Math.round((flexCount / total) * 100) : 0
  const otItems = props.activeOtFlex.filter(item => item.kind === 'ot')
  const firstOt = otItems[0]
  const firstLeave = props.approvedLeaves[0]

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
      value: t('otHours', { hours: props.otHoursApproved }),
      icon: 'bi-clock',
      iconTone: 'neutral',
      pill: t('otPill', { count: otItems.length }),
      pillTone: 'available',
      note: firstOt
        ? t('otNoteToday', {
            name: props.interpreterMap[firstOt.staffId]?.name ?? '—',
            time: firstOt.timeLabel.replace(/\s*\(.*\)$/, '').replace(/\s*–\s*/, '–'),
          })
        : t('otNoteEmpty'),
    },
    {
      id: 'leave',
      title: t('leaveTitle'),
      value: t('leaveCount', { count: props.approvedLeaves.length }),
      icon: 'bi-hourglass-split',
      iconTone: 'warn',
      pill: t('leavePill'),
      pillTone: 'pending',
      note: firstLeave
        ? t('leaveNoteToday', {
            name: props.interpreterMap[firstLeave.staffId]?.name ?? '—',
            type: firstLeave.leaveType,
          })
        : t('leaveNoteEmpty'),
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

:global(.customize-dark .kpi-icon[data-tone='primary']) { background: #262b52; color: #a5b4fc; }
:global(.customize-dark .kpi-icon[data-tone='success']) { background: #112d25; color: #34d399; }
:global(.customize-dark .kpi-icon[data-tone='neutral']) { background: #1e293b; color: #cbd5e1; }
:global(.customize-dark .kpi-icon[data-tone='warn']) { background: #322714; color: #fbbf24; }

.kpi-pill.p-tag { border-radius: 0.375rem; }
</style>
