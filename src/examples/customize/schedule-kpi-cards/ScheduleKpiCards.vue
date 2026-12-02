<script setup>
import { computed, ref } from 'vue'
import '../shared/tokens.css'
import SegmentedControl from '../shared/SegmentedControl.vue'

const periods = [
  {
    id: 'day',
    label: 'วัน',
    bookingTitle: 'การจองล่ามวันนี้',
    bookingCount: 31,
    bookingBadge: '+12% จากอังคารก่อน',
    bookingBadgeTone: 'green',
    bookingSub: 'ยืนยัน 13 · รอยืนยัน 7 · เสร็จสิ้น 11',
    utilTitle: 'อัตราการใช้งานล่าม',
    utilization: 40,
    utilBadge: 'พร้อมปฏิบัติงาน 9 / 10 คน · ลา 1',
    hoursTitle: 'ชั่วโมงล่ามรวมวันนี้',
    totalHours: '28.5 ชม.',
    hoursBadge: '+8.4% จากอังคารก่อน',
    avgText: 'เฉลี่ย 55 นาทีต่อรอบ · จาก 72 ชม.',
    pendingTitle: 'รายการรอยืนยันวันนี้',
    pendingValue: '7 รายการ',
    pendingBadge: 'เร่งด่วน 3 รายการ',
    pendingSub: '3 รายการเริ่มใน 2 ชม. · รอจัดสรร 2',
  },
  {
    id: 'week',
    label: 'สัปดาห์',
    bookingTitle: 'การจองล่ามสัปดาห์นี้',
    bookingCount: 128,
    bookingBadge: '4 วันทำการ · หยุดพิเศษ 1 วัน',
    bookingBadgeTone: 'neutral',
    bookingSub: 'ยืนยัน 56 · รอยืนยัน 26 · เสร็จสิ้น 46',
    utilTitle: 'อัตราการใช้งานล่ามเฉลี่ย',
    utilization: 34,
    utilBadge: 'ปฏิบัติงาน 10 / 10 คน',
    hoursTitle: 'ชั่วโมงล่ามรวมสัปดาห์นี้',
    totalHours: '108 ชม.',
    hoursBadge: '+6.4% จากสัปดาห์ก่อน',
    avgText: 'เฉลี่ย 51 นาทีต่อรอบ · จาก 320 ชม.',
    pendingTitle: 'รายการรอยืนยันสัปดาห์นี้',
    pendingValue: '26 รายการ',
    pendingBadge: 'วันนี้ 7 รายการ',
    pendingSub: 'พรุ่งนี้ 9 · วันศุกร์ 10 รายการ',
  },
  {
    id: 'month',
    label: 'เดือน',
    bookingTitle: 'การจองล่ามเดือนนี้',
    bookingCount: 608,
    bookingBadge: '19 วันทำการ · หยุดพิเศษ 2 วัน',
    bookingBadgeTone: 'neutral',
    bookingSub: 'ยืนยัน 74 · รอยืนยัน 40 · เสร็จสิ้น 494',
    utilTitle: 'อัตราการใช้งานล่ามเฉลี่ย',
    utilization: 34,
    utilBadge: 'ปฏิบัติงาน 10 / 10 คน',
    hoursTitle: 'ชั่วโมงล่ามรวมเดือนนี้',
    totalHours: '512 ชม.',
    hoursBadge: '+14.2% จากเดือนก่อน',
    avgText: 'เฉลี่ย 51 นาทีต่อรอบ · จาก 1,520 ชม.',
    pendingTitle: 'รายการรอยืนยันเดือนนี้',
    pendingValue: '40 รายการ',
    pendingBadge: 'สัปดาห์นี้ 26 รายการ',
    pendingSub: 'สัปดาห์หน้าขึ้นไป 14 รายการ',
  },
]

const selectedPeriod = ref('day')
const metrics = computed(() => periods.find(item => item.id === selectedPeriod.value) ?? periods[0])
</script>

<template>
  <section class="schedule-kpi-section schedule-theme" aria-label="สรุปสถิติการจองล่าม">
    <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
      <span class="kpi-section-caption">ภาพรวมตัวเลขสำคัญ</span>
      <SegmentedControl v-model="selectedPeriod" :options="periods" aria-label="ช่วงเวลาสถิติ" />
    </div>

    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="d-flex align-items-start justify-content-between gap-2">
          <div>
            <div class="kpi-label">{{ metrics.bookingTitle }}</div>
            <div class="d-flex align-items-baseline flex-wrap gap-2 mt-1">
              <span class="kpi-value">{{ metrics.bookingCount }}</span>
              <span class="kpi-badge" :class="`kpi-badge-${metrics.bookingBadgeTone}`">{{ metrics.bookingBadge }}</span>
            </div>
          </div>
          <span class="kpi-icon kpi-icon-indigo" aria-hidden="true"><i class="pi pi-calendar"></i></span>
        </div>
        <div class="kpi-sub mt-2">{{ metrics.bookingSub }}</div>
      </div>

      <div class="kpi-card">
        <div class="d-flex align-items-start justify-content-between gap-2">
          <div>
            <div class="kpi-label">{{ metrics.utilTitle }}</div>
            <div class="d-flex align-items-baseline flex-wrap gap-2 mt-1">
              <span class="kpi-value">{{ metrics.utilization }}%</span>
              <span class="kpi-badge kpi-badge-indigo">{{ metrics.utilBadge }}</span>
            </div>
          </div>
          <span class="kpi-icon kpi-icon-green" aria-hidden="true"><i class="pi pi-bolt"></i></span>
        </div>
        <div class="kpi-progress mt-3" aria-hidden="true">
          <div
            class="kpi-progress-fill"
            :class="{ 'is-high': metrics.utilization >= 85 }"
            :style="{ width: `${metrics.utilization}%` }"
          ></div>
        </div>
      </div>

      <div class="kpi-card">
        <div class="d-flex align-items-start justify-content-between gap-2">
          <div>
            <div class="kpi-label">{{ metrics.hoursTitle }}</div>
            <div class="d-flex align-items-baseline flex-wrap gap-2 mt-1">
              <span class="kpi-value">{{ metrics.totalHours }}</span>
              <span class="kpi-badge kpi-badge-green">{{ metrics.hoursBadge }}</span>
            </div>
          </div>
          <span class="kpi-icon kpi-icon-purple" aria-hidden="true"><i class="pi pi-clock"></i></span>
        </div>
        <div class="kpi-sub mt-2">{{ metrics.avgText }}</div>
      </div>

      <div class="kpi-card">
        <div class="d-flex align-items-start justify-content-between gap-2">
          <div>
            <div class="kpi-label">{{ metrics.pendingTitle }}</div>
            <div class="d-flex align-items-baseline flex-wrap gap-2 mt-1">
              <span class="kpi-value">{{ metrics.pendingValue }}</span>
              <span class="kpi-badge kpi-badge-amber">{{ metrics.pendingBadge }}</span>
            </div>
          </div>
          <span class="kpi-icon kpi-icon-amber" aria-hidden="true"><i class="pi pi-hourglass"></i></span>
        </div>
        <div class="kpi-sub mt-2">{{ metrics.pendingSub }}</div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.schedule-kpi-section {
  width: 100%;
  min-width: 0;
}

.kpi-section-caption {
  color: var(--sched-muted);
  font-size: 0.78rem;
  font-weight: 600;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.75rem;
}

@media (max-width: 991px) {
  .kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 575px) {
  .kpi-grid {
    grid-template-columns: 1fr;
  }
}

.kpi-card {
  padding: 0.9rem 1rem;
  border: 1px solid var(--sched-line);
  border-radius: 0.75rem;
  background: var(--sched-surface);
}

.kpi-label {
  color: var(--sched-muted);
  font-size: 0.75rem;
  font-weight: 500;
}

.kpi-value {
  color: var(--sched-ink);
  font-size: 1.35rem;
  font-weight: 700;
  line-height: 1.15;
  font-variant-numeric: tabular-nums;
}

.kpi-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.125rem 0.45rem;
  border-radius: 999px;
  font-size: 0.68rem;
  font-weight: 600;
}

.kpi-badge-green { background: #ecfdf5; color: #059669; }
.kpi-badge-neutral { background: var(--sched-surface-alt); color: #475569; }
.kpi-badge-indigo { background: var(--sched-tint); color: var(--sched-accent); }
.kpi-badge-amber { background: #fffbeb; color: #b45309; }

.kpi-icon {
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  width: 2rem;
  height: 2rem;
  border-radius: 0.5rem;
  font-size: 0.9rem;
}

.kpi-icon-indigo { background: var(--sched-tint); color: var(--sched-accent); }
.kpi-icon-green { background: #ecfdf5; color: #059669; }
.kpi-icon-purple { background: #faf5ff; color: #7e22ce; }
.kpi-icon-amber { background: #fffbeb; color: #d97706; }

.kpi-sub {
  color: var(--sched-muted);
  font-size: 0.7rem;
}

.kpi-progress {
  height: 0.375rem;
  overflow: hidden;
  border-radius: 999px;
  background: var(--sched-surface-alt);
}

.kpi-progress-fill {
  height: 100%;
  border-radius: 999px;
  background: var(--sched-accent);
  transition: width 0.2s ease;
}

.kpi-progress-fill.is-high {
  background: #d97706;
}
</style>
