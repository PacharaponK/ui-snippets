<script setup>
import Tag from 'primevue/tag'
import { dayTitleFormat, monthTitleFormat } from '../shared/dateUtils'

// === Props & Events ===
defineProps({
  selectedDate: { type: Date, required: true },
  overviewWeeks: { type: Array, required: true },
  todayKey: { type: String, required: true },
})

const emit = defineEmits(['open-day'])

function entryTopPct(start) {
  const min = 8 * 60
  const span = 9 * 60
  return Math.max(0, Math.min(100, ((start - min) / span) * 100))
}

function entryHeightPct(start, end) {
  const min = 8 * 60
  const max = 17 * 60
  const clampedStart = Math.max(min, start)
  const clampedEnd = Math.min(max, end)
  return Math.max(8, ((clampedEnd - clampedStart) / (max - min)) * 100)
}
</script>

<template>
  <div class="overview-view p-3 bg-body-tertiary">
    <!-- แถบอธิบายมุมมองภาพรวมทั้งเดือน -->
    <div class="rounded-3 border border-primary-subtle bg-primary-subtle p-3 mb-3">
      <div class="fw-bold text-primary-emphasis" style="font-size: 0.9rem">
        ภาพรวมตารางรายวันทั้งเดือน · {{ monthTitleFormat.format(selectedDate) }}
      </div>
      <div class="small text-primary mt-1">
        แสดงตารางรายวันแบบละเอียด 5 วันทำการ/แถว (จ.–ศ.) ครบทั้ง {{ overviewWeeks.length }} สัปดาห์ · คลิกหัววันเพื่อเจาะดูหน้ารายวัน
      </div>
    </div>

    <div class="d-grid gap-3">
      <section v-for="week in overviewWeeks" :key="week.weekNumber" class="border rounded-3 bg-white p-3">
        <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-2">
          <h3 class="small fw-bold text-body-secondary mb-0">{{ week.label }}</h3>
          <span class="text-body-secondary" style="font-size: 0.7rem">เลื่อนแนวนอนดูครบ 5 วันต่อแถว (จ.–ศ.)</span>
        </div>

        <div class="overview-week-scroll d-flex gap-3 pb-1">
          <article
            v-for="day in week.days"
            :key="day.key"
            class="overview-day-card border rounded-3 overflow-hidden flex-shrink-0"
            :class="{
              'border-primary border-2': day.isToday,
              'border-danger-subtle bg-danger-subtle': day.isHoliday,
              'opacity-50': !day.inMonth,
            }"
          >
            <button
              type="button"
              class="w-100 d-flex align-items-center justify-content-between gap-2 px-2 py-2 border-0 border-bottom bg-body-tertiary text-start"
              @click="emit('open-day', day.date)"
            >
              <span class="fw-bold text-truncate" style="font-size: 0.76rem">
                {{ dayTitleFormat.format(day.date) }}
              </span>
              <Tag v-if="day.isToday" value="วันนี้" severity="info" rounded />
              <Tag v-else-if="day.isHoliday" value="วันหยุดพิเศษ" severity="danger" rounded />
              <span v-else class="text-body-secondary flex-shrink-0" style="font-size: 0.68rem">
                {{ day.queueCount }} คิว<template v-if="day.pendingCount"> · รอ {{ day.pendingCount }}</template>
              </span>
            </button>

            <div v-if="day.isHoliday" class="d-flex align-items-center justify-content-center p-4" style="min-height: 11rem">
              <Tag value="วันหยุดพิเศษ · งดให้บริการ" severity="danger" rounded />
            </div>

            <div v-else class="p-2 bg-white">
              <div class="overview-mini-grid">
                <div v-for="person in day.staffEntries" :key="person.id" class="overview-mini-col">
                  <div class="text-center fw-semibold text-truncate text-body-secondary mb-1" style="font-size: 0.6rem">
                    {{ person.shortName }}
                  </div>
                  <div class="overview-mini-lane rounded-1 position-relative">
                    <div class="overview-mini-lunch" aria-hidden="true"></div>
                    <div
                      v-if="person.onLeave"
                      class="overview-mini-leave d-flex align-items-center justify-content-center"
                    >
                      <span>ลา</span>
                    </div>
                    <div
                      v-for="item in person.entries"
                      :key="item.id"
                      class="overview-mini-block"
                      :data-status="item.resolvedStatus"
                      :style="{
                        top: `${entryTopPct(item.start)}%`,
                        height: `${entryHeightPct(item.start, item.end)}%`,
                      }"
                      :title="item.status === 'blocked' ? item.name : `${item.service} (${item.name})`"
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </article>
        </div>
      </section>
    </div>
  </div>

  <footer class="schedule-footer d-flex align-items-center justify-content-between flex-wrap gap-2 px-3 py-2 border-top bg-white text-body-secondary" style="font-size: 0.72rem">
    <ul class="schedule-legend d-flex flex-wrap list-unstyled gap-3 mb-0">
      <li data-status="confirmed">ยืนยันแล้ว</li>
      <li data-status="pending">รอยืนยัน</li>
      <li data-status="completed">เสร็จสิ้น</li>
      <li data-status="blocked">พักเที่ยง / ไม่ว่าง</li>
      <li data-status="holiday">วันหยุดพิเศษ</li>
    </ul>
    <span>คลิกหัววันเพื่อเปิดมุมมองรายวันเต็ม</span>
  </footer>
</template>

<style scoped>
/* === การ์ดภาพรวม 5 วันทำการ === */
.overview-week-scroll { overflow-x: auto; }
.overview-day-card { width: 22rem; background: #fff; }
.overview-mini-grid { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 0.2rem; }
.overview-mini-col { min-width: 0; }
.overview-mini-lane { height: 9.5rem; border: 1px solid #e2e8f0; background: #f8fafc; overflow: hidden; }
.overview-mini-lunch {
  position: absolute;
  inset-inline: 0;
  top: 44.4%;
  height: 11.1%;
  background: repeating-linear-gradient(135deg, #e2e8f0 0 3px, #f1f5f9 3px 5px);
}
.overview-mini-leave {
  position: absolute;
  inset: 2px;
  border-radius: 2px;
  background: #fef2f2;
  color: #dc2626;
  font-size: 0.56rem;
  font-weight: 700;
}
.overview-mini-block {
  position: absolute;
  inset-inline: 1px;
  border-radius: 2px;
  background: var(--status-dot, #64748b);
  opacity: 0.85;
}
</style>