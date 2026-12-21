<script setup>
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import { createTranslator, overlayThemeClass } from '../shared/customizeLocale'
import { staffAvatarStyle } from '../shared/scheduleData'

const t = createTranslator({
  title: {
    th: 'ยืนยันการลบรายชื่อล่าม',
    en: 'Confirm Interpreter Removal',
    ja: '通訳削除の確認',
  },
  subtitle: {
    th: 'นำรายชื่อออกจากศูนย์ล่ามสำนักงานใหญ่',
    en: 'Remove from HQ Interpreter Center',
    ja: '本社通訳センターの名簿から削除します',
  },
  warningTitle: {
    th: 'การลบจะนำล่ามออกจากตารางจองล่วงหน้าทันที',
    en: 'This interpreter will be removed from upcoming schedules immediately.',
    ja: '削除すると今後の予約スケジュールから直ちに除外されます。',
  },
  warningDesc: {
    th: 'โดยระบบจะยังคงเก็บประวัติการจองเดิมทั้งหมดไว้ในรายงานย้อนหลัง',
    en: 'All historical booking records will be preserved in past reports.',
    ja: '過去の予約履歴はレポートにそのまま保持されます。',
  },
  btnCancel: { th: 'ยกเลิก', en: 'Cancel', ja: 'キャンセル' },
  btnConfirm: { th: 'ยืนยันการลบล่าม', en: 'Confirm Removal', ja: '削除を確定' },
})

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
    :class="['sched-dialog', overlayThemeClass()]"
    :style="{ width: 'min(30rem, 94vw)' }"
    @update:visible="emit('update:visible', $event)"
  >
    <template #header>
      <div>
        <div class="dialog-title">{{ t('title') }}</div>
        <div class="dialog-subtitle mt-1">{{ t('subtitle') }}</div>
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
      <Button type="button" size="small" class="btn-plain" :label="t('btnCancel')" @click="emit('update:visible', false)" />
      <Button type="button" size="small" class="btn-solid-danger" :label="t('btnConfirm')" @click="confirmDelete" />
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
