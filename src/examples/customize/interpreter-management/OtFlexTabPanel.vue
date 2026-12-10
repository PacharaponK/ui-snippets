<script setup>
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import Card from 'primevue/card'
import ProgressBar from 'primevue/progressbar'
import Tag from 'primevue/tag'

// === Props & Events ===
defineProps({
  interpreterMap: { type: Object, required: true },
  otRequests: { type: Array, required: true },
  activeOtFlex: { type: Array, required: true },
  otHoursApproved: { type: Number, required: true },
  otHoursPending: { type: Number, required: true },
  teamOtLimit: { type: Number, required: true },
  otTimelineRows: { type: Array, required: true },
})

const emit = defineEmits(['approve-ot', 'open-shift'])

function barLeftPct(startHour) {
  return ((startHour - 7) / 12) * 100
}

function barWidthPct(startHour, endHour) {
  return ((endHour - startHour) / 12) * 100
}
</script>

<template>
  <div class="row g-3 align-items-stretch">
    <!-- OT & Flex Main Card -->
    <div class="col-12 col-xl-8">
      <Card class="border shadow-none h-100" :pt="{ body: { class: 'p-3' } }">
        <template #content>
          <div class="d-grid gap-4">
            <div>
              <h3 class="small fw-bold mb-2">คำขอ OT รออนุมัติ ({{ otRequests.length }} รายการ)</h3>
              <div v-if="otRequests.length" class="d-grid gap-2">
                <div
                  v-for="req in otRequests"
                  :key="req.id"
                  class="d-flex align-items-center justify-content-between flex-wrap gap-3 border border-warning-subtle bg-warning-subtle rounded-3 p-3"
                >
                  <div class="d-flex align-items-start gap-3 min-w-0">
                    <Avatar
                      v-if="interpreterMap[req.staffId]"
                      :label="interpreterMap[req.staffId].initials"
                      shape="circle"
                      :style="{ width: '2.25rem', height: '2.25rem', fontSize: '0.75rem', fontWeight: '700', backgroundColor: interpreterMap[req.staffId].color, color: interpreterMap[req.staffId].textColor }"
                    />
                    <div class="min-w-0">
                      <div class="fw-bold small">{{ interpreterMap[req.staffId]?.name }}</div>
                      <div class="small fw-semibold text-warning-emphasis mt-1">
                        {{ req.dateLabel }} · เวลา {{ req.timeLabel }}
                      </div>
                      <div class="text-body-secondary mt-1" style="font-size: 0.74rem">
                        เหตุผล: {{ req.reason }}
                      </div>
                    </div>
                  </div>
                  <div class="d-flex gap-2">
                    <Button size="small" label="อนุมัติ OT" @click="emit('approve-ot', req.id)" />
                    <Button severity="secondary" outlined size="small" label="ปรับเวลา" @click="emit('open-shift', req.staffId)" />
                  </div>
                </div>
              </div>
              <div v-else class="small text-body-secondary border rounded-3 p-3 bg-body-tertiary">
                ไม่มีคำขอ OT รออนุมัติในขณะนี้
              </div>
            </div>

            <div>
              <h3 class="small fw-bold mb-2">รายการ OT &amp; Flex ที่ใช้งานอยู่ ({{ activeOtFlex.length }} รายการ)</h3>
              <div class="table-responsive">
                <table class="table align-middle mb-0 small">
                  <thead class="table-light text-body-secondary">
                    <tr>
                      <th>ล่าม</th>
                      <th>ประเภท</th>
                      <th>วันที่มีผล</th>
                      <th>ช่วงเวลา</th>
                      <th>รายละเอียด</th>
                      <th class="text-end">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="item in activeOtFlex" :key="item.id">
                      <td>
                        <div class="d-flex align-items-center gap-2">
                          <Avatar
                            v-if="interpreterMap[item.staffId]"
                            :label="interpreterMap[item.staffId].initials"
                            shape="circle"
                            :style="{ width: '1.75rem', height: '1.75rem', fontSize: '0.64rem', fontWeight: '700', backgroundColor: interpreterMap[item.staffId].color, color: interpreterMap[item.staffId].textColor }"
                          />
                          <span class="fw-semibold">{{ interpreterMap[item.staffId]?.name }}</span>
                        </div>
                      </td>
                      <td>
                        <Tag :value="item.badgeLabel" :severity="item.kind === 'ot' ? 'info' : 'secondary'" rounded />
                      </td>
                      <td>{{ item.dateLabel }}</td>
                      <td class="fw-semibold">{{ item.timeLabel }}</td>
                      <td class="text-body-secondary">{{ item.note }}</td>
                      <td class="text-end">
                        <Button text size="small" label="แก้ไข / ตั้งค่า" @click="emit('open-shift', item.staffId)" />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div class="border-top pt-2 small text-body-secondary">
              การอนุมัติ OT หรือ Flex จะอัปเดตช่วงเวลาพร้อมให้บริการบนตารางจองทันที
            </div>
          </div>
        </template>
      </Card>
    </div>

    <!-- OT Timeline Panel -->
    <div class="col-12 col-xl-4">
      <Card class="ot-timeline-panel border shadow-none h-100" :pt="{ body: { class: 'p-3' } }">
        <template #content>
          <div class="d-grid gap-3">
            <h3 class="small fw-bold mb-0">โควต้า OT และไทม์ไลน์เวลาทำงาน</h3>

            <div class="border rounded-3 bg-body-tertiary p-3">
              <div class="d-flex align-items-center justify-content-between small mb-2">
                <span class="fw-semibold">โควต้า OT ทีมประจำสัปดาห์</span>
                <span class="fw-bold text-primary">
                  {{ otHoursApproved + otHoursPending }} / {{ teamOtLimit }} ชม. ({{ Math.round(((otHoursApproved + otHoursPending) / teamOtLimit) * 100) }}%)
                </span>
              </div>
              <ProgressBar
                :value="((otHoursApproved + otHoursPending) / teamOtLimit) * 100"
                :show-value="false"
                style="height: 0.45rem"
              />
              <div class="text-body-secondary mt-2" style="font-size: 0.72rem">
                อนุมัติแล้ว {{ otHoursApproved }} ชม. · รออนุมัติ {{ otHoursPending }} ชม. · คงเหลือ {{ Math.max(0, teamOtLimit - otHoursApproved - otHoursPending) }} ชม.
              </div>
            </div>

            <div>
              <div class="small fw-bold mb-2">เปรียบเทียบช่วงเวลาปฏิบัติงาน (07:00 – 19:00)</div>
              <div class="d-flex justify-content-between text-body-tertiary mb-2" style="font-size: 0.68rem">
                <span>07:00</span>
                <span>09:00</span>
                <span>12:00</span>
                <span>15:00</span>
                <span>18:00</span>
              </div>

              <div class="d-grid gap-2">
                <div v-for="row in otTimelineRows" :key="row.id" class="border rounded-2 p-2 bg-white">
                  <div class="d-flex justify-content-between align-items-center mb-1" style="font-size: 0.72rem">
                    <span class="fw-semibold">{{ row.label }}</span>
                    <span class="text-body-secondary">{{ row.timeLabel }}</span>
                  </div>
                  <div class="position-relative rounded-pill bg-body-secondary overflow-hidden" style="height: 0.55rem">
                    <span
                      class="position-absolute top-0 bottom-0 rounded-pill"
                      :class="row.tone === 'flex' ? 'bg-info' : 'bg-secondary'"
                      :style="{ left: `${barLeftPct(row.startHour)}%`, width: `${barWidthPct(row.startHour, row.endHour)}%` }"
                    ></span>
                    <span
                      v-if="row.otEndHour"
                      class="position-absolute top-0 bottom-0 bg-primary rounded-end-pill"
                      :style="{ left: `${barLeftPct(row.endHour)}%`, width: `${barWidthPct(row.endHour, row.otEndHour)}%` }"
                    ></span>
                  </div>
                </div>
              </div>
            </div>

            <div class="border rounded-3 bg-body-tertiary p-3">
              <div class="small fw-bold mb-2">หลักเกณฑ์กะงานและค่าล่วงเวลา</div>
              <ul class="list-unstyled d-grid gap-1 mb-0 text-body-secondary" style="font-size: 0.72rem">
                <li>• กะมาตรฐาน 08:00–17:00 น. (รวมพักเที่ยง 12:00–13:00 น.)</li>
                <li>• Flex Shift ปรับเลื่อนเวลาเข้า-ออกได้ ±1 ชม. โดยครบ 8 ชม.ทำงาน</li>
                <li>• OT ล่วงเวลาอนุมัติได้สูงสุด 2 ชม./วัน และเปิดให้จองในตารางทันที</li>
                <li>• สิทธิ์ OT จะถูกบันทึกในรายงานชั่วโมงปฏิบัติงานอัตโนมัติ</li>
              </ul>
            </div>
          </div>
        </template>
      </Card>
    </div>
  </div>
</template>
