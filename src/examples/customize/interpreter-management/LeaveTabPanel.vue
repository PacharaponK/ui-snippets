<script setup>
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import Card from 'primevue/card'
import Tag from 'primevue/tag'

// === Props & Events ===
defineProps({
  interpreterMap: { type: Object, required: true },
  approvedLeaves: { type: Array, required: true },
  totalStaffCount: { type: Number, required: true },
})

const emit = defineEmits(['open-shift'])
</script>

<template>
  <div class="row g-3 align-items-stretch">
    <!-- Leave Main Card -->
    <div class="col-12 col-xl-8">
      <Card class="border shadow-none h-100" :pt="{ body: { class: 'p-3' } }">
        <template #content>
          <div class="d-grid gap-3">
            <div class="d-flex align-items-center justify-content-between flex-wrap gap-2">
              <h3 class="small fw-bold mb-0">รายการวันลาที่ผู้จัดการบันทึก ({{ approvedLeaves.length }} รายการ)</h3>
              <Button size="small" outlined label="+ บันทึกวันลา" @click="emit('open-shift')" />
            </div>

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
                  <tr v-if="!approvedLeaves.length">
                    <td colspan="6" class="text-center text-body-secondary py-4">ยังไม่มีรายการวันลาที่บันทึกไว้</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="border-top pt-2 small text-body-secondary">
              วันลาที่ผู้จัดการบันทึกจะป้องกันไม่ให้ลูกค้าและผู้จัดการจองซ้อนในตารางโดยอัตโนมัติ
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
              <div v-if="!approvedLeaves.length" class="small text-body-secondary border rounded-3 p-3 bg-body-tertiary">
                ไม่มีวันลาที่บันทึกในเดือนนี้
              </div>
            </div>

            <div class="border rounded-3 bg-body-tertiary p-3">
              <div class="small fw-bold mb-2">การเชื่อมต่อกับตารางจองล่าม</div>
              <ul class="list-unstyled d-grid gap-1 mb-0 text-body-secondary" style="font-size: 0.72rem">
                <li>• ระบบตรวจสอบคิวจองล่วงหน้าอัตโนมัติเมื่อผู้จัดการบันทึกวันลา</li>
                <li>• หากมีคิวชน ระบบแจ้งเตือนให้สลับล่ามอื่นแทนทันที</li>
              </ul>
            </div>
          </div>
        </template>
      </Card>
    </div>
  </div>
</template>
