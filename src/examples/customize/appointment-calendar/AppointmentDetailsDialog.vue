<script setup>
import { computed } from 'vue'
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import Divider from 'primevue/divider'
import Tag from 'primevue/tag'
import { formatRange, fullDateFormat, parseDateKey } from '../shared/dateUtils'
import { statuses, statusSeverities } from '../shared/scheduleData'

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

const statusBorders = {
  confirmed: 'border-success',
  pending: 'border-warning',
  completed: 'border-secondary',
  blocked: 'border-dark-subtle',
  ot: 'border-primary',
}
</script>

<template>
  <Dialog
    :visible="visible"
    modal
    class="rounded-4 overflow-hidden"
    :style="{ width: 'min(30rem, 94vw)' }"
    @update:visible="emit('update:visible', $event)"
  >
    <template #header>
      <div class="d-flex align-items-center justify-content-between gap-2 w-100 pe-2">
        <div>
          <div class="fw-bold fs-6">{{ dialogTitle }}</div>
          <div v-if="entry" class="small text-body-secondary">{{ dialogSubtitle }}</div>
        </div>
        <Tag
          v-if="entry"
          :value="statuses[status]"
          :severity="statusSeverities[status] || 'secondary'"
          :class="{ 'tone-ot border': status === 'ot' }"
          rounded
        />
      </div>
    </template>

    <div v-if="entry" class="d-grid gap-3">
      <div
        class="border rounded-3 bg-body-tertiary p-3 border-start border-4"
        :class="statusBorders[status] || 'border-secondary'"
      >
        <div class="d-flex align-items-start justify-content-between gap-2">
          <div>
            <h3 class="fs-6 fw-bold mb-1">
              {{ isBlock ? entry.name : entry.service }}
            </h3>
            <div v-if="!isBlock" class="small text-body-secondary">
              ผู้จอง: {{ entry.name }}<span v-if="entry.phone"> · {{ entry.phone }}</span>
            </div>
          </div>
          <Tag v-if="!isBlock" :value="entry.langPair || 'EN ↔ TH'" severity="info" />
        </div>
      </div>

      <div class="row g-3">
        <div class="col-6">
          <div class="small text-body-secondary">วันที่</div>
          <div class="small fw-semibold mt-1">{{ fullDateFormat.format(parseDateKey(entry.date)) }}</div>
        </div>
        <div class="col-6">
          <div class="small text-body-secondary">เวลา &amp; ระยะเวลา</div>
          <div class="small fw-semibold mt-1">
            {{ formatRange(entry.start, entry.end) }} ({{ entry.end - entry.start }} นาที)
          </div>
        </div>
        <div class="col-6">
          <div class="small text-body-secondary">ล่ามผู้ปฏิบัติงาน</div>
          <div class="small fw-semibold d-flex align-items-center gap-2 mt-1">
            <Avatar
              v-if="staffMember"
              :label="staffMember.initials"
              shape="circle"
              :style="{ width: '1.5rem', height: '1.5rem', fontSize: '0.62rem', backgroundColor: staffMember.color, color: staffMember.textColor || '#0f172a' }"
            />
            <span>{{ staffMember?.name }}</span>
          </div>
        </div>
        <div v-if="!isBlock" class="col-6">
          <div class="small text-body-secondary">แผนก · ห้อง</div>
          <div class="small fw-semibold mt-1">
            {{ [entry.department, entry.location].filter(Boolean).join(' · ') || '—' }}
          </div>
        </div>
      </div>

      <div v-if="entry.note" class="small text-body-secondary border-top pt-2">
        หมายเหตุ: {{ entry.note }}
      </div>

      <!-- แถบแจ้งสถานะรออนุมัติ (Manager Pending Approval) -->
      <div
        v-if="isPendingApproval"
        class="d-flex align-items-center justify-content-between gap-2 rounded-3 border border-warning-subtle bg-warning-subtle px-3 py-2"
      >
        <div class="small fw-semibold text-warning-emphasis">
          <i class="bi bi-hourglass-split me-1" aria-hidden="true"></i>
          คำขอจองใหม่ · รอผู้จัดการอนุมัติ
        </div>
        <span class="text-warning-emphasis" style="font-size: 0.72rem">จะแจ้งเตือนผู้จองอัตโนมัติ</span>
      </div>

      <!-- แถบแสดงความเป็นส่วนตัว (Privacy Indicator) -->
      <div
        v-if="entry.isPrivate && !isBlock"
        class="d-flex align-items-center justify-content-between gap-2 rounded-3 border border-primary-subtle bg-primary-subtle px-3 py-2"
      >
        <div class="small fw-semibold text-primary-emphasis">
          <i class="bi bi-eye-slash me-1" aria-hidden="true"></i>
          ซ่อนรายละเอียดจากผู้ใช้อื่น
        </div>
        <span class="text-primary" style="font-size: 0.72rem">แสดงเฉพาะผู้จัดการและล่าม</span>
      </div>

      <Divider class="my-0" />

      <div v-if="isPendingApproval" class="d-flex align-items-center justify-content-between flex-wrap gap-2">
        <Button
          type="button"
          severity="danger"
          text
          size="small"
          label="ปฏิเสธคำขอ"
          @click="emit('reject', entry.id)"
        >
          <template #icon><i class="bi bi-x-circle me-1" aria-hidden="true"></i></template>
        </Button>
        <div class="d-flex flex-wrap gap-2">
          <Button type="button" severity="secondary" outlined size="small" label="แก้ไข" @click="emit('edit', entry)" />
          <Button
            type="button"
            severity="success"
            size="small"
            label="อนุมัติการจอง"
            @click="emit('approve', entry.id)"
          >
            <template #icon><i class="bi bi-check-lg me-1" aria-hidden="true"></i></template>
          </Button>
        </div>
      </div>

      <div v-else class="d-flex align-items-center justify-content-between flex-wrap gap-2">
        <Button
          type="button"
          severity="danger"
          text
          size="small"
          :label="isBlock ? 'ลบช่วงไม่ว่าง' : 'ยกเลิกการจอง'"
          @click="emit('delete', entry.id)"
        >
          <template #icon><i class="bi bi-trash3 me-1" aria-hidden="true"></i></template>
        </Button>
        <div class="d-flex flex-wrap gap-2">
          <Button type="button" severity="secondary" outlined size="small" label="ปิด" @click="emit('update:visible', false)" />
          <Button
            v-if="roleMode === 'manager'"
            type="button"
            size="small"
            :label="isBlock ? 'แก้ไขช่วงไม่ว่าง' : 'แก้ไขการจอง'"
            @click="emit('edit', entry)"
          >
            <template #icon><i class="bi bi-pencil me-1" aria-hidden="true"></i></template>
          </Button>
        </div>
      </div>
    </div>
  </Dialog>
</template>
