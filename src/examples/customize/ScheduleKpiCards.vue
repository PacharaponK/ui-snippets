<script setup>
import { computed, ref } from 'vue'

const periods = [
  {
    id: 'day',
    label: 'วัน',
    bookingTitle: 'การจองล่ามวันนี้',
    bookingCount: 34,
    bookingBadge: '+12% จากอังคารก่อน',
    bookingSub: 'ยืนยัน 14 · รอยืนยัน 8 · เสร็จสิ้น 12',
    utilTitle: 'อัตราการใช้งานล่าม',
    utilization: 84,
    utilBadge: 'ล่ามพร้อมปฏิบัติงาน 10 / 10',
    hoursTitle: 'ชั่วโมงล่ามรวมวันนี้',
    totalHours: '28.5 ชม.',
    hoursBadge: '+8.4%',
    avgText: 'เฉลี่ย 50 นาทีต่อรอบ',
    nextTime: '10:45 AM',
    nextBadge: 'ว่าง 3 ช่วงวันนี้',
    nextSub: 'Maya Patel · ว่าง 45 นาที',
  },
  {
    id: 'week',
    label: 'สัปดาห์',
    bookingTitle: 'การจองล่ามสัปดาห์นี้',
    bookingCount: 128,
    bookingBadge: '4 วันทำการ · หยุดพิเศษ 1 วัน',
    bookingSub: 'ยืนยัน 56 · รอยืนยัน 26 · เสร็จสิ้น 46',
    utilTitle: 'อัตราการใช้งานล่ามเฉลี่ย',
    utilization: 81,
    utilBadge: 'ล่ามปฏิบัติงาน 10 / 10 คน',
    hoursTitle: 'ชั่วโมงล่ามรวมสัปดาห์นี้',
    totalHours: '108 ชม.',
    hoursBadge: '+6.4%',
    avgText: 'เฉลี่ย 51 นาทีต่อรอบ',
    nextTime: '10:45 AM',
    nextBadge: 'ว่าง 28 ช่วงสัปดาห์นี้',
    nextSub: 'Maya Patel · ว่าง 45 นาที',
  },
  {
    id: 'month',
    label: 'เดือน',
    bookingTitle: 'การจองล่ามเดือนนี้',
    bookingCount: 608,
    bookingBadge: '19 วันทำการ · หยุดพิเศษ 2 วัน',
    bookingSub: 'ยืนยัน 74 · รอยืนยัน 40 · เสร็จสิ้น 494',
    utilTitle: 'อัตราการใช้งานล่ามเฉลี่ย',
    utilization: 84,
    utilBadge: 'ล่ามปฏิบัติงาน 10 / 10 คน',
    hoursTitle: 'ชั่วโมงล่ามรวมเดือนนี้',
    totalHours: '512 ชม.',
    hoursBadge: '+14.2%',
    avgText: 'เฉลี่ย 50 นาทีต่อรอบ',
    nextTime: '10:45 AM',
    nextBadge: 'ว่าง 24 ช่วงที่เหลือ',
    nextSub: 'Maya Patel · ว่าง 45 นาที',
  },
]

const selectedPeriod = ref('day')
const metrics = computed(() => periods.find(item => item.id === selectedPeriod.value) ?? periods[0])
</script>

<template>
  <section class="schedule-kpi-section" aria-label="สรุปสถิติการจองล่าม">
    <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
      <span class="kpi-section-caption">ภาพรวมตัวเลขสำคัญ</span>
      <div class="view-switcher" role="group" aria-label="ช่วงเวลาสถิติ">
        <button
          v-for="item in periods"
          :key="item.id"
          type="button"
          class="view-tab"
          :class="{ 'is-active': selectedPeriod === item.id }"
          :aria-pressed="selectedPeriod === item.id"
          @click="selectedPeriod = item.id"
        >
          {{ item.label }}
        </button>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="d-flex align-items-start justify-content-between gap-2">
          <div>
            <div class="kpi-label">{{ metrics.bookingTitle }}</div>
            <div class="d-flex align-items-baseline flex-wrap gap-2 mt-1">
              <span class="kpi-value">{{ metrics.bookingCount }}</span>
              <span class="kpi-badge kpi-badge-green">{{ metrics.bookingBadge }}</span>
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
          <div class="kpi-progress-fill" :style="{ width: `${metrics.utilization}%` }"></div>
        </div>
      </div>

      <div class="kpi-card">
        <div class="d-flex align-items-start justify-content-between gap-2">
          <div>
            <div class="kpi-label">{{ metrics.hoursTitle }}</div>
            <div class="d-flex align-items-baseline flex-wrap gap-2 mt-1">
              <span class="kpi-value">{{ metrics.totalHours }}</span>
              <span class="kpi-badge kpi-badge-purple">{{ metrics.hoursBadge }}</span>
            </div>
          </div>
          <span class="kpi-icon kpi-icon-amber" aria-hidden="true"><i class="pi pi-clock"></i></span>
        </div>
        <div class="kpi-sub mt-2">{{ metrics.avgText }}</div>
      </div>

      <div class="kpi-card">
        <div class="d-flex align-items-start justify-content-between gap-2">
          <div>
            <div class="kpi-label">ล่ามว่างถัดไป</div>
            <div class="d-flex align-items-baseline flex-wrap gap-2 mt-1">
              <span class="kpi-value">{{ metrics.nextTime }}</span>
              <span class="kpi-badge kpi-badge-sky">{{ metrics.nextBadge }}</span>
            </div>
          </div>
          <span class="kpi-icon kpi-icon-amber" aria-hidden="true"><i class="pi pi-stopwatch"></i></span>
        </div>
        <div class="kpi-sub mt-2">{{ metrics.nextSub }}</div>
      </div>
    </div>
  </section>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Google+Sans:wght@400..700&display=swap');

.schedule-kpi-section {
  font-family: 'Google Sans', system-ui, sans-serif;
  --kpi-ink: #0f172a;
  --kpi-muted: #64748b;
  --kpi-line: #e2e8f0;
  --kpi-surface-alt: #f1f5f9;
  --kpi-accent: #4f46e5;
  width: 100%;
  min-width: 0;
  color: var(--kpi-ink);
}

.kpi-section-caption {
  color: var(--kpi-muted);
  font-size: 0.78rem;
  font-weight: 600;
}

.view-switcher {
  display: inline-flex;
  align-items: center;
  padding: 2px;
  border: 1px solid var(--kpi-line);
  border-radius: 0.5rem;
  background: var(--kpi-surface-alt);
}

.view-tab {
  min-width: 3.4rem;
  height: 1.75rem;
  padding: 0 0.65rem;
  border: 1px solid transparent;
  border-radius: 0.4rem;
  background: transparent;
  color: var(--kpi-muted);
  font-size: 0.74rem;
  font-weight: 600;
  cursor: pointer;
}

.view-tab.is-active {
  border-color: var(--kpi-line);
  background: #fff;
  color: var(--kpi-accent);
  box-shadow: 0 1px 2px #0f172a0d;
  font-weight: 700;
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
  border: 1px solid var(--kpi-line);
  border-radius: 0.75rem;
  background: #fff;
}

.kpi-label {
  color: var(--kpi-muted);
  font-size: 0.75rem;
  font-weight: 500;
}

.kpi-value {
  color: var(--kpi-ink);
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
.kpi-badge-indigo { background: #eef2ff; color: #4f46e5; }
.kpi-badge-purple { background: #f3e8ff; color: #9333ea; }
.kpi-badge-sky { background: #e0f2fe; color: #0284c7; }

.kpi-icon {
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  width: 2rem;
  height: 2rem;
  border-radius: 0.5rem;
  font-size: 0.9rem;
}

.kpi-icon-indigo { background: #eef2ff; color: #4f46e5; }
.kpi-icon-green { background: #ecfdf5; color: #059669; }
.kpi-icon-amber { background: #fffbeb; color: #d97706; }

.kpi-sub {
  color: var(--kpi-muted);
  font-size: 0.7rem;
}

.kpi-progress {
  height: 0.375rem;
  overflow: hidden;
  border-radius: 999px;
  background: var(--kpi-surface-alt);
}

.kpi-progress-fill {
  height: 100%;
  border-radius: 999px;
  background: var(--kpi-accent);
  transition: width 0.2s ease;
}
</style>
