<script setup>
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import { createTranslator, overlayThemeClass } from './customizeLocale.js'

const props = defineProps({
  /** เปิด/ปิด Dialog ยืนยัน */
  visible: { type: Boolean, required: true },
  /** หัวข้อหลักของ Dialog */
  title: { type: String, required: true },
  /** คำอธิบายย่อยใต้หัวข้อ */
  subtitle: { type: String, default: '' },
  /** ชื่อเป้าหมายที่จะลบหรือดำเนินการ (แสดงในกล่องไฮไลต์สีแดง/เหลือง) */
  targetTitle: { type: String, default: '' },
  /** รายละเอียดประกอบของเป้าหมาย เช่น วันที่, ช่วงเวลา, รหัสการจอง */
  targetMeta: { type: String, default: '' },
  /** ไอคอน Bootstrap Icons ประจำเป้าหมาย */
  targetIcon: { type: String, default: 'bi-exclamation-triangle' },
  /** หัวข้อคำเตือน */
  warningTitle: { type: String, default: '' },
  /** รายละเอียดผลกระทบหลังยืนยัน */
  warningDesc: { type: String, default: '' },
  /** ข้อความปุ่มยืนยัน */
  confirmLabel: { type: String, default: '' },
  /** ข้อความปุ่มยกเลิก */
  cancelLabel: { type: String, default: '' },
  /** ระดับความอันตราย ('danger' | 'warn') */
  severity: { type: String, default: 'danger' },
  /** กำลังรอคำสั่ง async จาก server */
  loading: { type: Boolean, default: false },
})

const emit = defineEmits(['update:visible', 'confirm', 'cancel'])

const t = createTranslator('ConfirmActionDialog')

function closeDialog() {
  if (props.loading) return
  emit('cancel')
  emit('update:visible', false)
}

function handleVisibleChange(next) {
  if (!next && props.loading) return
  if (!next) emit('cancel')
  emit('update:visible', next)
}
</script>

<template>
  <Dialog
    :visible="visible"
    modal
    :closable="!loading"
    :dismissable-mask="!loading"
    :close-on-escape="!loading"
    :class="['sched-dialog', overlayThemeClass()]"
    :style="{ width: 'min(29rem, 94vw)' }"
    @update:visible="handleVisibleChange"
  >
    <template #header>
      <div class="d-flex align-items-start gap-2 pe-3">
        <span
          class="cz-section-icon mt-1"
          :data-tone="severity === 'warn' ? 'pending' : 'holiday'"
          aria-hidden="true"
        >
          <i class="bi" :class="severity === 'warn' ? 'bi-exclamation-circle' : 'bi-exclamation-triangle'"></i>
        </span>
        <div class="min-w-0">
          <div class="dialog-title">{{ title }}</div>
          <div v-if="subtitle" class="dialog-subtitle mt-1">{{ subtitle }}</div>
        </div>
      </div>
    </template>

    <div class="d-grid gap-3">
      <div
        v-if="targetTitle"
        class="confirm-target d-flex align-items-center gap-3 rounded-3 px-3 py-3"
        :data-severity="severity"
      >
        <span
          class="cz-section-icon cz-section-icon-sm"
          :data-tone="severity === 'warn' ? 'pending' : 'holiday'"
          aria-hidden="true"
        >
          <i class="bi" :class="targetIcon"></i>
        </span>
        <div class="min-w-0">
          <div class="fw-bold confirm-target-title text-break">{{ targetTitle }}</div>
          <div v-if="targetMeta" class="confirm-target-meta mt-1">{{ targetMeta }}</div>
        </div>
      </div>

      <div v-if="warningTitle || warningDesc" style="font-size: 0.78rem">
        <div v-if="warningTitle" class="fw-semibold mb-1 confirm-warning-title">{{ warningTitle }}</div>
        <div v-if="warningDesc" class="confirm-warning-desc">{{ warningDesc }}</div>
      </div>
    </div>

    <template #footer>
      <Button
        type="button"
        size="small"
        class="btn-plain"
        :label="cancelLabel || t('cancel')"
        :disabled="loading"
        @click="closeDialog"
      />
      <Button
        type="button"
        size="small"
        class="btn-solid-danger"
        :label="confirmLabel || t('confirm')"
        :loading="loading"
        @click="emit('confirm')"
      >
        <template #icon><i class="bi bi-trash3 me-1" aria-hidden="true"></i></template>
      </Button>
    </template>
  </Dialog>
</template>

<style scoped>
.confirm-target {
  border: 1px solid #fecaca;
  background: #fef2f2;
}

.confirm-target[data-severity='warn'] {
  border-color: #fde68a;
  background: #fffbeb;
}

.confirm-target-title {
  color: var(--cz-text, #0f172a);
  font-size: 0.85rem;
}

.confirm-target-meta {
  color: var(--cz-text-body, #475569);
  font-size: 0.74rem;
}

.confirm-warning-title {
  color: var(--cz-text-body, #334155);
}

.confirm-warning-desc {
  color: var(--cz-text-muted, #64748b);
  line-height: 1.5;
}

:global(.customize-dark .confirm-target) {
  border-color: rgba(248, 113, 113, 0.3);
  background: rgba(239, 68, 68, 0.12);
}

:global(.customize-dark .confirm-target[data-severity='warn']) {
  border-color: rgba(251, 191, 36, 0.32);
  background: rgba(245, 158, 11, 0.12);
}
</style>
