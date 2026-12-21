<script setup>
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import { staffAvatarStyle } from '../shared/scheduleData'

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
      <div class="panel-card h-100 d-flex flex-column">
        <slot name="tabs" />

        <h3 class="fw-bold mb-0 px-3 py-3" style="color: #0f172a; font-size: 0.875rem">
          รายการวันลาที่ผู้จัดการบันทึก ({{ approvedLeaves.length }} รายการ)
        </h3>

        <div class="table-responsive flex-fill">
          <table class="panel-table w-100 mb-0">
            <thead>
              <tr>
                <th>ล่าม</th>
                <th>ประเภทการลา</th>
                <th>วันที่ลา</th>
                <th>สถานะบนตาราง</th>
                <th>หมายเหตุ</th>
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in approvedLeaves" :key="item.id">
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
                  <Tag :value="item.leaveType" class="status-pill status-pill-xs px-3" data-tone="leave" data-dot="false" />
                </td>
                <td class="fw-medium" style="color: #334155">{{ item.dateLabel }}</td>
                <td>
                  <Tag :value="`● ${item.scheduleStatus}`" class="status-pill px-3" data-tone="neutral" data-variant="soft" data-dot="false" style="--pill-text: #334155" />
                </td>
                <td class="cell-wrap" style="color: #475569">{{ item.note }}</td>
                <td>
                  <Button size="small" class="btn-soft-primary table-action" label="แก้ไขวันลา" @click="emit('open-shift', item.staffId)" />
                </td>
              </tr>
              <tr v-if="!approvedLeaves.length">
                <td colspan="6" class="text-center py-4" style="color: #64748b">ยังไม่มีรายการวันลาที่บันทึกไว้</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="panel-footer d-flex align-items-center justify-content-between flex-wrap gap-2 px-3 py-2">
          <span>วันลาที่ผู้จัดการบันทึกจะป้องกันไม่ให้ลูกค้าและผู้จัดการจองซ้อนในตารางโดยอัตโนมัติ</span>
          <span class="fw-semibold" style="color: #4f46e5; font-size: 0.75rem">ดูตารางจองล่ามทั้งหมด →</span>
        </div>
      </div>
    </div>

    <!-- Leave Overview Panel -->
    <div class="col-12 col-xl-4">
      <div class="panel-card h-100">
        <div class="panel-header d-flex align-items-center px-3">
          <h3 class="fw-bold mb-0" style="color: #0f172a; font-size: 0.875rem">ภาพรวมวันลาทีม · พฤศจิกายน 2569</h3>
        </div>

        <div class="d-grid gap-3 p-3">
          <div
            v-for="item in approvedLeaves"
            :key="item.id"
            class="leave-card d-flex align-items-center gap-3 rounded-3 p-2 px-3"
          >
            <div class="leave-date d-grid text-center flex-shrink-0">
              <div class="fw-bold lh-1" style="color: #dc2626; font-size: 0.94rem">{{ item.shortDay }}</div>
              <div class="fw-medium" style="color: #64748b; font-size: 0.63rem">{{ item.shortMonth }}</div>
            </div>
            <div class="min-w-0">
              <div class="fw-semibold text-truncate" style="color: #0f172a; font-size: 0.8rem">
                {{ interpreterMap[item.staffId]?.name }} · {{ item.leaveType }}
              </div>
              <div style="color: #475569; font-size: 0.69rem">
                กำลังพลพร้อมงาน: {{ Math.max(0, totalStaffCount - approvedLeaves.length) }} / {{ totalStaffCount }} คน · บล็อกตารางแล้ว
              </div>
            </div>
          </div>
          <div v-if="!approvedLeaves.length" class="soft-box rounded-3 p-3" style="color: #64748b; font-size: 0.75rem">
            ไม่มีวันลาที่บันทึกในเดือนนี้
          </div>

          <div class="soft-box rounded-3 p-3">
            <div class="fw-bold mb-2" style="color: #0f172a; font-size: 0.8rem">การเชื่อมต่อกับตารางจองล่าม</div>
            <ul class="list-unstyled d-grid gap-2 mb-3" style="color: #475569; font-size: 0.69rem">
              <li>• ระบบตรวจสอบคิวจองล่วงหน้าอัตโนมัติเมื่อผู้จัดการบันทึกวันลา</li>
              <li>• หากมีคิวชน ระบบแจ้งเตือนให้สลับล่ามอื่นแทนทันที</li>
            </ul>
            <Button size="small" class="btn-plain link-button" label="ตรวจสอบตารางจองวันนี้ →" />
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
.panel-table td.cell-wrap { min-width: 9rem; white-space: normal; }
.panel-table :is(th, td):first-child { padding-left: 1.25rem; }
.table-action.p-button { padding: 0.35rem 1rem; border-radius: 0.375rem; font-size: 0.69rem; font-weight: 600; }

.leave-card { min-height: 4.25rem; border: 1px solid #fecaca; background: #fef2f2; }
.leave-date { width: 2.875rem; height: 2.875rem; place-content: center; border: 1px solid #fecaca; border-radius: 0.5rem; background: #fff; }
.link-button.p-button { min-width: min(13rem, 100%); max-width: 100%; color: #4f46e5; font-size: 0.75rem; font-weight: 600; }
</style>
