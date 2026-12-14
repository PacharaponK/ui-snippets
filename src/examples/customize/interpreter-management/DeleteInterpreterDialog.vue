<script setup>
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'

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
    class="rounded-4 overflow-hidden"
    :style="{ width: 'min(29rem, 94vw)' }"
    @update:visible="emit('update:visible', $event)"
  >
    <template #header>
      <div>
        <div class="fw-bold fs-6">ยืนยันการลบรายชื่อล่าม</div>
        <div class="small text-body-secondary">นำรายชื่อออกจากศูนย์ล่ามสำนักงานใหญ่</div>
      </div>
    </template>

    <div v-if="interpreter" class="d-grid gap-3">
      <div class="d-flex align-items-center gap-3 border rounded-3 bg-body-tertiary p-3">
        <Avatar
          :label="interpreter.initials"
          shape="circle"
          :style="{ width: '2.25rem', height: '2.25rem', fontSize: '0.78rem', fontWeight: '700', backgroundColor: interpreter.color, color: interpreter.textColor }"
        />
        <div>
          <div class="fw-bold small">{{ interpreter.name }}</div>
          <div class="text-body-secondary" style="font-size: 0.72rem">{{ interpreter.code }} · {{ interpreter.shiftLabel }}</div>
        </div>
      </div>

      <div class="small">
        <div class="fw-semibold mb-1">การลบจะนำล่ามออกจากตารางจองล่วงหน้าทันที</div>
        <div class="text-body-secondary">โดยระบบจะยังคงเก็บประวัติการจองเดิมทั้งหมดไว้ในรายงานย้อนหลัง</div>
      </div>

      <div class="d-flex justify-content-end gap-2 border-top pt-3">
        <Button type="button" severity="secondary" outlined size="small" label="ยกเลิก" @click="emit('update:visible', false)" />
        <Button type="button" severity="danger" size="small" label="ยืนยันการลบล่าม" @click="confirmDelete" />
      </div>
    </div>
  </Dialog>
</template>
