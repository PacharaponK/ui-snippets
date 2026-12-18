<script setup>
import { formatRange } from '../shared/dateUtils'
import { staff } from '../shared/scheduleData'
import { formatHoursShort } from './scheduleLayout'

// === Props ===
defineProps({
  preview: { type: Object, required: true },
})

const staffById = Object.fromEntries(staff.map(person => [person.id, person]))
const firstName = (id) => staffById[id]?.name.split(' ')[0] ?? id
const fmtNum = (n) => (Number.isInteger(Math.round(n * 10) / 10) ? `${Math.round(n)}` : n.toFixed(1))
</script>

<template>
  <aside class="balance-sidebar d-flex flex-column gap-3 p-3 border-end bg-body-tertiary flex-shrink-0" aria-label="สรุปผลปรับสมดุลตาราง">
    <!-- ผลลัพธ์การปรับสมดุล -->
    <div class="border rounded-3 bg-white p-3">
      <h3 class="fw-bold text-body-emphasis mb-2" style="font-size: 0.78rem">ผลลัพธ์การปรับสมดุล</h3>
      <div class="d-grid gap-2" style="font-size: 0.72rem">
        <div class="d-flex align-items-center justify-content-between">
          <span class="text-body-secondary">งานล้น (แดง)</span>
          <span class="fw-bold" style="color: var(--load-normal-text)">
            {{ preview.beforeStats.overloaded }} → {{ preview.afterStats.overloaded }} คน
          </span>
        </div>
        <div class="d-flex align-items-center justify-content-between">
          <span class="text-body-secondary">เกณฑ์ปกติ</span>
          <span class="fw-bold" style="color: var(--load-normal-text)">
            {{ preview.beforeStats.normal }} → {{ preview.afterStats.normal }} คน
          </span>
        </div>
        <div class="d-flex align-items-center justify-content-between">
          <span class="text-body-secondary">ช่วงห่าง ชม.</span>
          <span class="fw-bold text-body-emphasis">
            {{ preview.beforeStats.spread.toFixed(1) }} → {{ preview.afterStats.spread.toFixed(1) }}
          </span>
        </div>
      </div>
      <div class="border-top mt-2 pt-2 text-body-secondary" style="font-size: 0.65rem">
        ล็อกงานที่เสร็จสิ้นและช่วงปิดเวลาไว้แล้ว
      </div>
    </div>

    <!-- รายการที่ย้าย -->
    <div class="border rounded-3 bg-white p-3 flex-fill">
      <div class="d-flex align-items-center justify-content-between mb-1">
        <h3 class="fw-bold text-body-emphasis mb-0" style="font-size: 0.78rem">รายการที่ย้าย</h3>
        <span class="rounded-pill bg-body-secondary text-body-secondary fw-semibold px-2" style="font-size: 0.66rem">
          {{ preview.moves.length }}
        </span>
      </div>
      <p class="text-body-secondary mb-2" style="font-size: 0.64rem">กรอบเส้นประบนตารางแสดงตำแหน่งเดิม</p>

      <div v-if="!preview.moves.length" class="text-body-secondary py-2" style="font-size: 0.7rem">
        ตารางวันนี้สมดุลดีอยู่แล้ว ไม่พบคิวที่ควรย้ายโดยไม่เลื่อนเวลาลูกค้า
      </div>

      <div v-else class="d-grid gap-2">
        <div
          v-for="(move, index) in preview.moves"
          :key="move.entryId"
          class="border rounded-3 p-2"
          style="border-color: #c7d2fe !important; background: #f8faff"
        >
          <div class="d-flex align-items-center gap-2 mb-1">
            <span class="d-inline-flex align-items-center justify-content-center rounded-circle text-white fw-bold flex-shrink-0" style="width: 1.15rem; height: 1.15rem; background: #4f46e5; font-size: 0.62rem">
              {{ index + 1 }}
            </span>
            <span class="fw-bold text-body-emphasis text-truncate" style="font-size: 0.72rem">{{ move.service }}</span>
          </div>
          <div class="text-body-secondary" style="font-size: 0.66rem">
            {{ move.customer }} · {{ formatHoursShort(move.durationHours) }}
          </div>
          <div class="text-body-secondary mb-1" style="font-size: 0.64rem">{{ formatRange(move.start, move.end) }}</div>
          <div class="border-top pt-1 mt-1">
            <div class="fw-bold text-body-emphasis" style="font-size: 0.7rem">
              {{ firstName(move.fromStaffId) }} → {{ firstName(move.toStaffId) }}
            </div>
            <div class="fw-semibold text-primary" style="font-size: 0.62rem">
              {{ firstName(move.fromStaffId) }} {{ fmtNum(move.fromBefore) }}→{{ fmtNum(move.fromAfter) }} · {{ firstName(move.toStaffId) }} {{ fmtNum(move.toBefore) }}→{{ fmtNum(move.toAfter) }} ชม.
            </div>
          </div>
        </div>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.balance-sidebar { width: 13.5rem; }
@media (max-width: 992px) {
  .balance-sidebar { width: 100%; border-right: 0 !important; border-bottom: 1px solid #e2e8f0; }
}
</style>
