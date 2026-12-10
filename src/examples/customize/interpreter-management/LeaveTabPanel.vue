<script setup>
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import Card from 'primevue/card'
import Tag from 'primevue/tag'

// === Props & Events ===
defineProps({
  interpreterMap: { type: Object, required: true },
  leaveRequests: { type: Array, required: true },
  approvedLeaves: { type: Array, required: true },
  totalStaffCount: { type: Number, required: true },
})

const emit = defineEmits(['approve-leave', 'reject-leave', 'open-shift'])
</script>

<template>
  <div class="row g-3 align-items-stretch">
    <!-- Leave Main Card -->
    <div class="col-12 col-xl-8">
      <Card class="border shadow-none h-100" :pt="{ body: { class: 'p-3' } }">
        <template #content>
          <div class="d-grid gap-4">
            <div>
              <h3 class="small fw-bold mb-2">คำขอวันลารออนุมัติ ({{ leaveRequests.length }} รายการ)</h3>
              <div v-if="leaveRequests.length" class="d-grid gap-2">
                <div
                  v-for="req in leaveRequests"
                  :key="req.id"
                  class="d-flex align-items-center justify-content-between flex-wrap gap-3 border rounded-3 p-3 bg-body-tertiary"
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
                      <div class="small mt-1">{{ req.leaveType }} · {{ req.dateLabel }} · {{ req.timeLabel }}</div>
                      <div class="text-body-secondary mt-1" style="font-size: 0.74rem">เหตุผล: {{ req.reason }}</div>
                      <div
                        class="mt-1 fw-semibold"
                        :class="req.conflictWarning ? 'text-warning-emphasis' : 'text-success'"
                        style="font-size: 0.72rem"
                      >
                        <i class="bi me-1" :class="req.conflictWarning ? 'bi-exclamation-triangle' : 'bi-check-circle'" aria-hidden="true"></i>
                        {{ req.conflictWarning || 'ไม่มีคิวจองค้างในตาราง' }}
                      </div>
                    </div>
                  </div>
                  <div class="d-flex gap-2">
                    <Button size="small" severity="success" label="อนุมัติ" @click="emit('approve-leave', req.id)" />
                    <Button size="small" severity="danger" outlined label="ปฏิเสธ" @click="emit('reject-leave', req.id)" />
                  </div>
                </div>
              </div>
              <div v-else class="small text-body-secondary border rounded-3 p-3 bg-body-tertiary">
                ไม่มีคำขอวันลารออนุมัติ
              </div>
            </div>

            <div>
              <h3 class="small fw-bold mb-2">วันลาที่อนุมัติแล้วและมีผลบนตาราง ({{ approvedLeaves.length }} รายการ)</h3>
              <div class="table-responsive">
                <table class="table align-middle mb-0 small">
                  <thead class="table-light text-body-secondary">
                    <tr>
                      <th>ล่าม</th>
                      <th>ประเภทการลา</th>
                      <th>วันที่ลา</th>
                      <th>สถานะบนตาราง</th>
                      <th>หมายเหตุ</th>
                      <th class="text-end">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="item in approvedLeaves" :key="item.id">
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
                        <Tag :value="item.leaveType" severity="danger" rounded />
                      </td>
                      <td>{{ item.dateLabel }}</td>
                      <td>● {{ item.scheduleStatus }}</td>
                      <td class="text-body-secondary">{{ item.note }}</td>
                      <td class="text-end">
                        <Button text size="small" label="แก้ไขวันลา" @click="emit('open-shift', item.staffId)" />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div class="border-top pt-2 small text-body-secondary">
              วันลาที่อนุมัติแล้วจะป้องกันไม่ให้ลูกค้าและผู้จัดการจองซ้อนในตารางโดยอัตโนมัติ
            </div>
          </div>
        </template>
      </Card>
    </div>

    <!-- Leave Overview Panel -->
    <div class="col-12 col-xl-4">
      <Card class="leave-overview-panel border shadow-none h-100" :pt="{ body: { class: 'p-3' } }">
        <template #content>
          <div class="d-grid gap-3">
            <h3 class="small fw-bold mb-0">ภาพรวมวันลาทีม · พฤศจิกายน 2569</h3>

            <div class="d-grid gap-2">
              <div
                v-for="item in approvedLeaves"
                :key="item.id"
                class="d-flex align-items-center gap-3 border rounded-3 p-2 bg-white"
              >
                <div class="text-center rounded-2 bg-danger-subtle text-danger px-2 py-1" style="min-width: 3rem">
                  <div class="fw-bold lh-1">{{ item.shortDay }}</div>
                  <div style="font-size: 0.65rem">{{ item.shortMonth }}</div>
                </div>
                <div class="min-w-0">
                  <div class="small fw-bold text-truncate">{{ interpreterMap[item.staffId]?.name }} · {{ item.leaveType }}</div>
                  <div class="text-body-secondary" style="font-size: 0.72rem">
                    กำลังพลพร้อมงาน: {{ Math.max(0, totalStaffCount - approvedLeaves.length) }} / {{ totalStaffCount }} คน · บล็อกตารางแล้ว
                  </div>
                </div>
              </div>

              <div
                v-for="req in leaveRequests"
                :key="req.id"
                class="d-flex align-items-center gap-3 border rounded-3 p-2 bg-white"
              >
                <div class="text-center rounded-2 bg-warning-subtle text-warning-emphasis px-2 py-1" style="min-width: 3rem">
                  <div class="fw-bold lh-1">{{ req.shortDay }}</div>
                  <div style="font-size: 0.65rem">{{ req.shortMonth }}</div>
                </div>
                <div class="min-w-0">
                  <div class="small fw-bold text-truncate">{{ interpreterMap[req.staffId]?.name }} · {{ req.leaveType }} (รออนุมัติ)</div>
                  <div class="text-body-secondary" style="font-size: 0.72rem">
                    {{ req.conflictWarning ? `กำลังพลคาดการณ์: ${totalStaffCount - 1} / ${totalStaffCount} คน · ${req.conflictWarning}` : `กำลังพลคาดการณ์: ${totalStaffCount - 1} / ${totalStaffCount} คน · ไม่มีคิวชน` }}
                  </div>
                </div>
              </div>
            </div>

            <div class="border rounded-3 bg-body-tertiary p-3">
              <div class="small fw-bold mb-2">การเชื่อมต่อกับตารางจองล่าม</div>
              <ul class="list-unstyled d-grid gap-1 mb-0 text-body-secondary" style="font-size: 0.72rem">
                <li>• ระบบตรวจสอบคิวจองล่วงหน้าอัตโนมัติก่อนผู้จัดการอนุมัติวันลา</li>
                <li>• หากมีคิวชน ระบบแจ้งเตือนให้สลับล่ามอื่นแทนทันที</li>
              </ul>
            </div>
          </div>
        </template>
      </Card>
    </div>
  </div>
</template>
