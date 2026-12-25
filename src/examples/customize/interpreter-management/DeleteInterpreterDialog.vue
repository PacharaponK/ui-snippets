<script setup>
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import { createTranslator, overlayThemeClass } from '../shared/customizeLocale'
import { staffAvatarStyle } from '../shared/scheduleHelpers.js'

const t = createTranslator('DeleteInterpreterDialog')

// === Props & Events ===
const props = defineProps({
  visible: { type: Boolean, required: true },
  interpreter: { type: Object, default: null },
  /** กำลังรอผลลบจาก API */
  deleting: { type: Boolean, default: false },
})

const emit = defineEmits(['update:visible', 'confirm'])

function confirmDelete() {
  if (!props.interpreter || props.deleting) return
  emit('confirm', props.interpreter.id)
}
</script>

<template>
  <Dialog
    :visible="visible"
    modal
    :class="['sched-dialog', overlayThemeClass()]"
    :style="{ width: 'min(30rem, 94vw)' }"
    @update:visible="emit('update:visible', $event)"
  >
    <template #header>
      <div class="d-flex align-items-start gap-2 pe-3">
        <span class="cz-section-icon mt-1" data-tone="holiday" aria-hidden="true">
          <i class="bi bi-exclamation-triangle"></i>
        </span>
        <div class="min-w-0">
          <div class="dialog-title">{{ t('title') }}</div>
          <div class="dialog-subtitle mt-1">{{ t('subtitle') }}</div>
        </div>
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
        <div class="fw-bold delete-name">{{ interpreter.name }}</div>
      </div>

      <div style="font-size: 0.75rem">
        <div class="fw-semibold mb-1 warning-title">{{ t('warningTitle') }}</div>
        <div class="warning-desc">{{ t('warningDesc') }}</div>
      </div>
    </div>

    <template #footer>
      <Button type="button" size="small" class="btn-plain" :label="t('cancel')" :disabled="deleting" @click="emit('update:visible', false)" />
      <Button type="button" size="small" class="btn-solid-danger" :label="t('btnConfirm')" :loading="deleting" @click="confirmDelete">
        <template #icon><i class="bi bi-trash3 me-1" aria-hidden="true"></i></template>
      </Button>
    </template>
  </Dialog>
</template>

<style scoped>
.delete-target {
  border: 1px solid #fecaca;
  background: #fef2f2;
}

:global(.customize-dark .delete-target) {
  border-color: #6c2838;
  background: #351923;
}

.delete-name {
  color: var(--cz-text, #0f172a);
  font-size: 0.875rem;
}

.warning-title {
  color: var(--cz-text-body, #334155);
}

.warning-desc {
  color: var(--cz-text-muted, #64748b);
}
</style>
