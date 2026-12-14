<script setup>
import { computed } from 'vue'
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import Tag from 'primevue/tag'
import { formatRange, fullDateFormat, parseDateKey } from '../shared/dateUtils'
import { staffAvatarStyle, statuses } from '../shared/scheduleData'

// === Props & Events ===
const props = defineProps({
  visible: { type: Boolean, required: true },
  entry: { type: Object, default: null },
  status: { type: String, default: 'confirmed' },
  staffMember: { type: Object, default: null },
  roleMode: { type: String, default: 'manager' },
})

const emit = defineEmits(['update:visible', 'edit', 'delete', 'approve', 'reject'])

// === สถานะช่วยแสดงผลใน Dialog ===
const isBlock = computed(() => props.entry?.status === 'blocked')
const isPendingApproval = computed(() => props.roleMode === 'manager' && props.status === 'pending' && !isBlock.value)

const dialogTitle = computed(() => {
  if (isBlock.value) return 'รายละเอียดช่วงไม่ว่าง'
  if (isPendingApproval.value) return 'อนุมัติคำขอจองล่าม'
  return 'รายละเอียดการจองล่าม'
})

const dialogSubtitle = computed(() => {
  if (!props.entry) return ''
  if (isPendingApproval.value) return `รหัสการจอง ${props.entry.code} · รอการยืนยัน`
  return `รหัสการจอง ${props.entry.code}`
})

// สีแถบด้านซ้ายของกล่องสรุปบริการ (ตามสถานะ)
const accentColors = {
  confirmed: '#059669',
  pending: '#f59e0b',
  completed: '#64748b',
  blocked: '#475569',
  ot: 'var(--ot-solid)',
}
</script>

<template>
  <Dialog
    :visible="visible"
    modal
    class="sched-dialog"
    :style="{ width: 'min(30rem, 94vw)' }"
    @update:visible="emit('update:visible', $event)"
  >
    <template #header>
      <div class="d-flex align-items-center justify-content-between gap-2 flex-fill pe-3">
        <div>
          <div class="dialog-title">{{ dialogTitle }}</div>
          <div v-if="entry" class="dialog-subtitle mt-1">{{ dialogSubtitle }}</div>
        </div>
        <Tag v-if="entry" :value="statuses[status]" class="status-pill" :data-tone="status" />
      </div>
    </template>

    <div v-if="entry" class="d-grid gap-3">
      <!-- กล่องสรุปบริการ: แถบสีซ้ายตามสถานะ -->
      <div
        class="service-summary rounded-3 px-3 py-3"
        :style="{ '--summary-accent': accentColors[status] || '#64748b' }"
      >
        <h3 class="fw-bold mb-1" style="font-size: 0.94rem">{{ isBlock ? entry.name : entry.service }}</h3>
        <div v-if="!isBlock" class="small" style="color: #475569">
          ผู้จอง: {{ entry.name }}<span v-if="entry.phone"> · {{ entry.phone }}</span>
        </div>
        <div v-else class="small" style="color: #475569">ช่วงเวลาที่ล่ามไม่พร้อมรับงาน</div>
      </div>

      <div class="row g-3">
        <div class="col-6">
          <div class="detail-label">วันที่</div>
          <div class="detail-value">{{ fullDateFormat.format(parseDateKey(entry.date)) }}</div>
        </div>
        <div class="col-6">
          <div class="detail-label">เวลา &amp; ระยะเวลา</div>
          <div class="detail-value">
            {{ formatRange(entry.start, entry.end) }} ({{ entry.end - entry.start }} นาที)
          </div>
        </div>
        <div class="col-6">
          <div class="detail-label">ล่ามผู้ปฏิบัติงาน</div>
          <div class="detail-value d-flex align-items-center gap-2">
            <Avatar
              v-if="staffMember"
              :label="staffMember.initials"
              shape="circle"
              class="staff-avatar"
              :style="staffAvatarStyle(staffMember, '1.625rem', '0.62rem')"
            />
            <span>{{ staffMember?.name }}</span>
          </div>
        </div>
        <div v-if="!isBlock" class="col-6">
          <div class="detail-label">แผนก · ห้อง</div>
          <div class="detail-value">
            {{ [entry.department, entry.location].filter(Boolean).join(' · ') || '—' }}
          </div>
        </div>
      </div>

      <div v-if="entry.note" class="border-top pt-3" style="border-color: #f1f5f9 !important; color: #475569; font-size: 0.72rem">
        หมายเหตุ: {{ entry.note }}
      </div>

      <!-- แถบแจ้งสถานะรออนุมัติ (Manager Pending Approval) -->
      <div
        v-if="isPendingApproval"
        class="info-strip d-flex align-items-center justify-content-between gap-2 rounded-3 px-3 py-2"
        style="--strip-fill: #fffbeb; --strip-border: #fde68a; --strip-icon: #d97706"
      >
        <div class="fw-semibold" style="color: #92400e; font-size: 0.72rem">
          <i class="bi bi-hourglass-split me-2" aria-hidden="true"></i>คำขอจองใหม่ · รอผู้จัดการอนุมัติ
        </div>
        <span class="fw-medium" style="color: #b45309; font-size: 0.66rem">จะแจ้งเตือนผู้จองอัตโนมัติ</span>
      </div>

      <!-- แถบแสดงความเป็นส่วนตัว (Privacy Indicator) -->
      <div
        v-else-if="entry.isPrivate && !isBlock"
        class="info-strip d-flex align-items-center justify-content-between gap-2 rounded-3 px-3 py-2"
        style="--strip-fill: #f5f7ff; --strip-border: #c7d2fe; --strip-icon: #4f46e5"
      >
        <div class="fw-semibold" style="color: #312e81; font-size: 0.72rem">
          <i class="bi bi-eye-slash me-2" aria-hidden="true"></i>ซ่อนรายละเอียดจากผู้ใช้อื่น
        </div>
        <span class="fw-medium" style="color: #4f46e5; font-size: 0.66rem">แสดงเฉพาะผู้จัดการและล่าม</span>
      </div>
    </div>

    <template #footer>
      <div v-if="entry && isPendingApproval" class="d-flex align-items-center justify-content-between gap-2 w-100">
        <Button type="button" size="small" class="btn-soft-danger" label="ปฏิเสธคำขอ" @click="emit('reject', entry.id)" />
        <div class="d-flex gap-2">
          <Button type="button" size="small" class="btn-plain" label="แก้ไข" @click="emit('edit', entry)" />
          <Button type="button" size="small" class="btn-solid-success" label="อนุมัติการจอง" @click="emit('approve', entry.id)" />
        </div>
      </div>

      <div v-else-if="entry" class="d-flex align-items-center justify-content-between gap-2 w-100">
        <Button
          v-if="roleMode === 'manager'"
          type="button"
          size="small"
          class="btn-soft-danger"
          :label="isBlock ? 'ลบช่วงไม่ว่าง' : 'ยกเลิกการจอง'"
          @click="emit('delete', entry.id)"
        />
        <span v-else></span>
        <div class="d-flex gap-2">
          <Button type="button" size="small" class="btn-plain" label="ปิด" @click="emit('update:visible', false)" />
          <Button
            v-if="roleMode === 'manager'"
            type="button"
            size="small"
            :label="isBlock ? 'แก้ไขช่วงไม่ว่าง' : 'แก้ไขการจอง'"
            @click="emit('edit', entry)"
          />
        </div>
      </div>
    </template>
  </Dialog>
</template>

<style scoped>
/* กล่องสรุปบริการ: พื้นเทาอ่อน ขอบ #e2e8f0 และแถบสถานะ 4px ด้านซ้าย */
.service-summary {
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  box-shadow: inset 4px 0 0 var(--summary-accent);
}

.detail-label { color: #64748b; font-size: 0.69rem; font-weight: 500; }
.detail-value { margin-top: 0.3rem; color: #0f172a; font-size: 0.8rem; font-weight: 600; }

.info-strip {
  border: 1px solid var(--strip-border);
  background: var(--strip-fill);
}

.info-strip .bi { color: var(--strip-icon); }
</style>
