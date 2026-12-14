<script setup>
import { computed } from 'vue'
import ProgressBar from 'primevue/progressbar'
import Tag from 'primevue/tag'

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
      title: 'ล่ามทั้งหมด',
      value: `${total} คน`,
      icon: 'bi-calendar-event',
      iconTone: { background: '#eef2ff', color: '#4338ca' },
      pill: `พร้อมปฏิบัติงาน ${available} คน`,
      pillTone: { '--pill-fill': '#f0fdf4', '--pill-text': '#15803d' },
      note: `กะปกติ ${countBy('regular')} · Flex ${flexCount} · OT ${countBy('ot')} · ลางาน ${countBy('leave')}`,
    },
    {
      id: 'flex',
      title: 'เวลาทำงานยืดหยุ่น (Flex)',
      value: `${flexCount} คน`,
      icon: 'bi-lightning-charge',
      iconTone: { background: '#f0fdf4', color: '#16a34a' },
      pill: `${flexPct}% ของทีม`,
      pillTone: { '--pill-fill': '#eef2ff', '--pill-text': '#4338ca' },
      progress: flexPct,
    },
    {
      id: 'ot',
      title: 'งานล่วงเวลา (OT) สัปดาห์นี้',
      value: `${props.otHoursApproved} ชม.`,
      icon: 'bi-clock',
      iconTone: { background: '#f1f5f9', color: '#475569' },
      pill: `บันทึกแล้ว ${otItems.length} รายการ`,
      pillTone: { '--pill-fill': '#f0fdf4', '--pill-text': '#15803d' },
      note: firstOt
        ? `วันนี้: ${props.interpreterMap[firstOt.staffId]?.name ?? '—'} (${firstOt.timeLabel.replace(/\s*\(.*\)$/, '').replace(/\s*–\s*/, '–')})`
        : 'ยังไม่มีการบันทึก OT',
    },
    {
      id: 'leave',
      title: 'วันลาที่บันทึกเดือนนี้',
      value: `${props.approvedLeaves.length} รายการ`,
      icon: 'bi-hourglass-split',
      iconTone: { background: '#fffbeb', color: '#d97706' },
      pill: 'บล็อกตารางแล้ว',
      pillTone: { '--pill-fill': '#fffbeb', '--pill-text': '#b45309' },
      note: firstLeave
        ? `วันนี้: ${props.interpreterMap[firstLeave.staffId]?.name ?? '—'} (${firstLeave.leaveType})`
        : 'ไม่มีวันลาในเดือนนี้',
    },
  ]
})
</script>

<template>
  <div class="row row-cols-1 row-cols-sm-2 row-cols-xl-4 g-3 mb-3" aria-label="สรุปภาพรวมล่าม">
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
          class="mt-3"
          style="height: 0.44rem"
          :aria-label="`สัดส่วน Flex ${card.progress}%`"
        />
        <div v-else class="mt-2" style="color: #64748b; font-size: 0.75rem">{{ card.note }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.kpi-card { border: 1px solid #e2e8f0; }
.kpi-icon { width: 2rem; height: 2rem; }
.kpi-pill.p-tag { border-radius: 0.375rem; }
</style>
