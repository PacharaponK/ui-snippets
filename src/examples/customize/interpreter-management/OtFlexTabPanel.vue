<script setup>
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import ProgressBar from 'primevue/progressbar'
import Tag from 'primevue/tag'
import { staffAvatarStyle } from '../shared/scheduleData'

// === Props & Events ===
defineProps({
  interpreterMap: { type: Object, required: true },
  activeOtFlex: { type: Array, required: true },
  otHoursApproved: { type: Number, required: true },
  teamOtLimit: { type: Number, required: true },
  otTimelineRows: { type: Array, required: true },
})

const emit = defineEmits(['open-shift'])

// ไทม์ไลน์ 07:00 – 19:00 (12 ชม.)
function barLeftPct(startHour) {
  return ((startHour - 7) / 12) * 100
}

function barWidthPct(startHour, endHour) {
  return ((endHour - startHour) / 12) * 100
}

const axisHours = [7, 9, 12, 15, 18]

const barColors = {
  regular: 'rgb(148 163 184 / 0.85)',
  flex: 'rgb(8 145 178 / 0.85)',
  ot: 'rgb(79 70 229 / 0.85)',
}
</script>

<template>
  <div class="row g-3 align-items-stretch">
    <!-- OT & Flex Main Card -->
    <div class="col-12 col-xl-8">
      <div class="panel-card h-100 d-flex flex-column">
        <slot name="tabs" />

        <h3 class="fw-bold mb-0 px-3 py-3" style="color: #0f172a; font-size: 0.875rem">
          รายการ OT &amp; Flex ที่ผู้จัดการบันทึก ({{ activeOtFlex.length }} รายการ)
        </h3>

        <div class="table-responsive flex-fill">
          <table class="panel-table w-100 mb-0">
            <thead>
              <tr>
                <th>ล่าม</th>
                <th>ประเภท</th>
                <th>วันที่มีผล</th>
                <th>ช่วงเวลา</th>
                <th>รายละเอียด</th>
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in activeOtFlex" :key="item.id">
                <td>
                  <div class="d-flex align-items-center gap-3">
                    <Avatar
                      v-if="interpreterMap[item.staffId]"
                      :label="interpreterMap[item.staffId].initials"
                      shape="circle"
                      class="staff-avatar"
                      :style="staffAvatarStyle(interpreterMap[item.staffId], '2.125rem', '0.69rem')"
                    />
                    <span class="fw-semibold" style="color: #0f172a; font-size: 0.8rem">{{ interpreterMap[item.staffId]?.name }}</span>
                  </div>
                </td>
                <td>
                  <Tag :value="item.badgeLabel" class="status-pill status-pill-xs px-3" :data-tone="item.kind" data-dot="false" />
                </td>
                <td class="fw-medium" style="color: #334155">{{ item.dateLabel }}</td>
                <td class="fw-semibold" style="color: #0f172a">{{ item.timeLabel }}</td>
                <td class="cell-wrap" style="color: #475569">{{ item.note }}</td>
                <td>
                  <Button size="small" class="btn-soft-primary table-action" label="แก้ไข / ตั้งค่า" @click="emit('open-shift', item.staffId)" />
                </td>
              </tr>
              <tr v-if="!activeOtFlex.length">
                <td colspan="6" class="text-center py-4" style="color: #64748b">ยังไม่มีรายการ OT หรือ Flex ที่บันทึกไว้</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="panel-footer d-flex align-items-center justify-content-between flex-wrap gap-2 px-3 py-2">
          <span>การบันทึก OT หรือ Flex โดยผู้จัดการจะอัปเดตช่วงเวลาพร้อมให้บริการบนตารางจองทันที</span>
          <span class="fw-semibold" style="color: #4f46e5; font-size: 0.75rem">ดูตารางจองล่ามทั้งหมด →</span>
        </div>
      </div>
    </div>

    <!-- OT Timeline Panel -->
    <div class="col-12 col-xl-4">
      <div class="panel-card h-100">
        <div class="panel-header d-flex align-items-center px-3">
          <h3 class="fw-bold mb-0" style="color: #0f172a; font-size: 0.875rem">โควต้า OT และไทม์ไลน์เวลาทำงาน</h3>
        </div>

        <div class="d-grid gap-4 p-3">
          <div class="soft-box rounded-3 p-3">
            <div class="d-flex align-items-center justify-content-between mb-3" style="font-size: 0.75rem">
              <span class="fw-semibold" style="color: #0f172a">โควต้า OT ทีมประจำสัปดาห์</span>
              <span class="fw-bold" style="color: #4f46e5">
                {{ otHoursApproved }} / {{ teamOtLimit }} ชม. ({{ Math.round((otHoursApproved / teamOtLimit) * 100) }}%)
              </span>
            </div>
            <ProgressBar
              :value="(otHoursApproved / teamOtLimit) * 100"
              :show-value="false"
              style="height: 0.5rem"
              aria-label="สัดส่วนโควต้า OT ที่ใช้แล้ว"
            />
            <div class="mt-3" style="color: #64748b; font-size: 0.69rem">
              บันทึกแล้ว {{ otHoursApproved }} ชม. (Kai)&nbsp; · &nbsp;คงเหลือ {{ Math.max(0, teamOtLimit - otHoursApproved) }} ชม.
            </div>
          </div>

          <div>
            <div class="fw-bold mb-3" style="color: #0f172a; font-size: 0.8rem">เปรียบเทียบช่วงเวลาปฏิบัติงาน (07:00 – 19:00)</div>
            <div class="timeline-grid">
              <span></span>
              <div class="position-relative fw-medium" style="height: 0.9rem; color: #94a3b8; font-size: 0.63rem" aria-hidden="true">
                <span
                  v-for="hour in axisHours"
                  :key="hour"
                  class="position-absolute top-0"
                  :style="{ left: `${barLeftPct(hour)}%`, transform: 'translateX(-50%)' }"
                >{{ String(hour).padStart(2, '0') }}:00</span>
              </div>

              <template v-for="row in otTimelineRows" :key="row.id">
                <span class="fw-semibold text-truncate" style="color: #334155; font-size: 0.69rem">{{ row.label }}</span>
                <div>
                  <div class="position-relative rounded-1 overflow-hidden" style="height: 1rem; background: #f1f5f9">
                    <span
                      class="position-absolute top-0 bottom-0 rounded-1"
                      :style="{ left: `${barLeftPct(row.startHour)}%`, width: `${barWidthPct(row.startHour, row.endHour)}%`, background: barColors[row.tone] }"
                    ></span>
                    <span
                      v-if="row.otEndHour"
                      class="position-absolute top-0 bottom-0 rounded-1"
                      :style="{ left: `${barLeftPct(row.endHour)}%`, width: `${barWidthPct(row.endHour, row.otEndHour)}%`, background: '#4338ca' }"
                    ></span>
                  </div>
                  <div class="mt-1" style="color: #64748b; font-size: 0.63rem">{{ row.timeLabel.replace(/\s*–\s*/, '–') }}</div>
                </div>
              </template>
            </div>
          </div>

          <div class="soft-box rounded-3 p-3">
            <div class="fw-bold mb-2" style="color: #0f172a; font-size: 0.75rem">หลักเกณฑ์กะงานและค่าล่วงเวลา</div>
            <ul class="list-unstyled d-grid gap-2 mb-0" style="color: #475569; font-size: 0.69rem">
              <li>• กะมาตรฐาน 08:00–17:00 น. (รวมพักเที่ยง 12:00–13:00 น.)</li>
              <li>• Flex Shift ปรับเลื่อนเวลาเข้า-ออกได้ ±1 ชม. โดยครบ 8 ชม.ทำงาน</li>
              <li>• ผู้จัดการบันทึก OT ล่วงเวลาได้สูงสุด 2 ชม./วัน และเปิดให้จองในตารางทันที</li>
              <li>• สิทธิ์ OT จะถูกบันทึกในรายงานชั่วโมงปฏิบัติงานอัตโนมัติ</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.panel-card { min-width: 0; overflow: hidden; border: 1px solid #e2e8f0; border-radius: 0.75rem; background: #fff; }
.panel-header { min-height: 3.5rem; border-bottom: 1px solid #e2e8f0; background: #f8fafc; }
.panel-footer { border-top: 1px solid #e2e8f0; background: #f8fafc; color: #64748b; font-size: 0.69rem; }
.soft-box { border: 1px solid #e2e8f0; background: #f8fafc; }

.panel-table { border-collapse: collapse; font-size: 0.75rem; }
.panel-table th { padding: 0.7rem 0.875rem; border-block: 1px solid #e2e8f0; background: #f1f5f9; color: #64748b; font-weight: 600; white-space: nowrap; }
.panel-table td { height: 4.25rem; padding: 0.5rem 0.875rem; border-bottom: 1px solid #f1f5f9; white-space: nowrap; }
.panel-table td.cell-wrap { min-width: 14.5rem; white-space: nowrap; }
.panel-table :is(th, td):first-child { padding-left: 1.25rem; }
.table-action.p-button { padding: 0.35rem 1rem; border-radius: 0.375rem; font-size: 0.69rem; font-weight: 600; }

/* ไทม์ไลน์: ชื่อด้านซ้าย 7.5rem + แถบเวลา */
.timeline-grid { display: grid; grid-template-columns: 7.5rem minmax(0, 1fr); gap: 0.85rem 0; align-items: start; }
</style>
