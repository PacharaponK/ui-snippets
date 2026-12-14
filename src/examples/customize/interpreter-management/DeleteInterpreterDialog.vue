<script setup>
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import { staffAvatarStyle } from '../shared/scheduleData'

// === Props & Events ===
const props = defineProps({
  visible: { type: Boolean, required: true },
  interpreter: { type: Object, default: null },
})

const emit = defineEmits(['update:visible', 'confirm'])

function confirmDelete() {
  if (!props.interpreter) return
  emit('confirm', props.interpreter.id)
  emit('update:visible', false)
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
      <div>
        <div class="dialog-title">ยืนยันการลบรายชื่อล่าม</div>
        <div class="dialog-subtitle mt-1">นำรายชื่อออกจากศูนย์ล่ามสำนักงานใหญ่</div>
      </div>
    </template>

    <div v-if="interpreter" class="d-grid gap-3">
      <!-- กล่องเป้าหมายการลบ: พื้นแดงอ่อน ขอบแดง #fecaca -->
      <div class="delete-target d-flex align-items-center gap-3 rounded-3 px-3 py-3">
        <Avatar
          :label="interpreter.initials"
          shape="circle"
          class="staff-avatar"
          :style="staffAvatarStyle(interpreter, '2.375rem', '0.75rem')"
        />
        <div class="fw-bold" style="color: #0f172a; font-size: 0.875rem">{{ interpreter.name }}</div>
      </div>

      <div style="font-size: 0.75rem">
        <div class="fw-semibold mb-1" style="color: #334155">การลบจะนำล่ามออกจากตารางจองล่วงหน้าทันที</div>
        <div style="color: #64748b">โดยระบบจะยังคงเก็บประวัติการจองเดิมทั้งหมดไว้ในรายงานย้อนหลัง</div>
      </div>
    </div>

    <template #footer>
      <Button type="button" size="small" class="btn-plain" label="ยกเลิก" @click="emit('update:visible', false)" />
      <Button type="button" size="small" class="btn-solid-danger" label="ยืนยันการลบล่าม" @click="confirmDelete" />
    </template>
  </Dialog>
</template>

<style scoped>
.delete-target {
  border: 1px solid #fecaca;
  background: #fef2f2;
}
</style>
