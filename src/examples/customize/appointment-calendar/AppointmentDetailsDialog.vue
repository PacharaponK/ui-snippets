<script setup>
import { computed } from 'vue'
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import Tag from 'primevue/tag'
import { createTranslator, overlayThemeClass } from '../shared/customizeLocale'
import { formatRange, fullDateFormat, parseDateKey } from '../shared/dateUtils'
import { getStatusLabel, staffAvatarStyle } from '../shared/scheduleHelpers.js'
import { localizeCalendarText } from './scheduleLayout'

// === Props & Events ===
const props = defineProps({
  visible: { type: Boolean, required: true },
  entry: { type: Object, default: null },
  status: { type: String, default: 'confirmed' },
  staffMember: { type: Object, default: null },
  roleMode: { type: String, default: 'manager' },
  approving: { type: Boolean, default: false },
})

const emit = defineEmits(['update:visible', 'edit', 'delete', 'approve', 'reject'])

const t = createTranslator('AppointmentDetailsDialog')

// === สถานะช่วยแสดงผลใน Dialog ===
const isBlock = computed(() => props.entry?.status === 'blocked')
const isPendingApproval = computed(() => props.roleMode === 'manager' && props.status === 'pending' && !isBlock.value)

const dialogTitle = computed(() => {
  if (isBlock.value) return t('titleBlock')
  if (isPendingApproval.value) return t('titleApprove')
  return t('titleDetails')
})

const dialogSubtitle = computed(() => {
  if (!props.entry?.code) return ''
  if (isPendingApproval.value) return t('subtitlePending', { code: props.entry.code })
  return t('subtitleCode', { code: props.entry.code })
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
    :class="['sched-dialog', overlayThemeClass()]"
    :style="{ width: 'min(30rem, 94vw)' }"
    @update:visible="emit('update:visible', $event)"
  >
    <template #header>
      <div class="d-flex align-items-center justify-content-between gap-2 flex-fill pe-3">
        <div>
          <div class="dialog-title">{{ dialogTitle }}</div>
          <div v-if="dialogSubtitle" class="dialog-subtitle mt-1">{{ dialogSubtitle }}</div>
        </div>
        <Tag v-if="entry" :value="getStatusLabel(status, { roleMode })" class="status-pill" :data-tone="status" />
      </div>
    </template>

    <div v-if="entry" class="d-grid gap-3">
      <!-- กล่องสรุปบริการ: แถบสีซ้ายตามสถานะ -->
      <div
        class="service-summary rounded-3 px-3 py-3"
        :style="{ '--summary-accent': accentColors[status] || '#64748b' }"
      >
        <h3 class="fw-bold mb-1" style="font-size: 0.94rem; color: var(--cz-text)">
          {{ localizeCalendarText(isBlock ? entry.name : entry.service) }}
        </h3>
        <div v-if="!isBlock" class="small" style="color: var(--cz-text-body)">
          {{ t('bookedBy', { name: localizeCalendarText(entry.name) }) }}<span v-if="entry.phone"> · {{ entry.phone }}</span>
        </div>
        <div v-else class="small" style="color: var(--cz-text-body)">{{ t('blockNote') }}</div>
      </div>

      <div class="row g-3">
        <div class="col-6">
          <div class="detail-label">{{ t('date') }}</div>
          <div class="detail-value">{{ fullDateFormat.format(parseDateKey(entry.dateKey)) }}</div>
        </div>
        <div class="col-6">
          <div class="detail-label">{{ t('timeAndDuration') }}</div>
          <div class="detail-value">
            {{ formatRange(entry.start, entry.end) }} ({{ t('minutesUnit', { mins: entry.end - entry.start }) }})
          </div>
        </div>
        <div class="col-6">
          <div class="detail-label">{{ t('assignedInterpreter') }}</div>
          <div class="detail-value d-flex align-items-center gap-2">
            <Avatar
              v-if="staffMember"
              :label="staffMember.initials"
              shape="circle"
              class="staff-avatar"
              :style="staffAvatarStyle(staffMember, '1.625rem', '0.62rem')"
            />
            <span>{{ staffMember?.name ?? '—' }}</span>
          </div>
        </div>
        <div v-if="!isBlock" class="col-6">
          <div class="detail-label">{{ t('departmentRoom') }}</div>
          <div class="detail-value">
            {{ [entry.department, entry.location].filter(Boolean).join(' · ') || '—' }}
          </div>
        </div>
      </div>

      <div v-if="entry.note" class="border-top pt-3" style="border-color: var(--cz-border) !important; color: var(--cz-text-body); font-size: 0.72rem">
        {{ t('noteLabel', { note: localizeCalendarText(entry.note) }) }}
      </div>

      <!-- แถบแจ้งสถานะรออนุมัติ (Manager Pending Approval) -->
      <div
        v-if="isPendingApproval"
        class="info-strip info-strip--warn d-flex align-items-center justify-content-between gap-2 rounded-3 px-3 py-2"
      >
        <div class="info-strip-title fw-semibold" style="font-size: 0.72rem">
          <i class="bi bi-hourglass-split me-2" aria-hidden="true"></i>{{ t('pendingTitle') }}
        </div>
        <span class="info-strip-sub fw-medium" style="font-size: 0.66rem">{{ t('pendingSub') }}</span>
      </div>

      <!-- แถบแสดงความเป็นส่วนตัว (Privacy Indicator) -->
      <div
        v-else-if="entry.isPrivate && !isBlock"
        class="info-strip info-strip--privacy d-flex align-items-center justify-content-between gap-2 rounded-3 px-3 py-2"
      >
        <div class="info-strip-title fw-semibold" style="font-size: 0.72rem">
          <i class="bi bi-eye-slash me-2" aria-hidden="true"></i>{{ t('privacyTitle') }}
        </div>
        <span class="info-strip-sub fw-medium" style="font-size: 0.66rem">{{ t('privacySub') }}</span>
      </div>
    </div>

    <template #footer>
      <div v-if="entry && isPendingApproval" class="d-flex align-items-center justify-content-between gap-2 w-100">
        <Button type="button" size="small" class="btn-soft-danger" :label="t('reject')" :disabled="approving" @click="emit('reject', entry.id)" />
        <div class="d-flex gap-2">
          <Button type="button" size="small" class="btn-plain" :label="t('edit')" :disabled="approving" @click="emit('edit', entry)" />
          <Button type="button" size="small" class="btn-solid-success" :label="t('approve')" :loading="approving" @click="emit('approve', entry.id)" />
        </div>
      </div>

      <div v-else-if="entry" class="d-flex align-items-center justify-content-between gap-2 w-100">
        <Button
          v-if="roleMode === 'manager'"
          type="button"
          size="small"
          class="btn-soft-danger"
          :label="isBlock ? t('deleteBlock') : t('cancelBooking')"
          @click="emit('delete', entry.id)"
        />
        <span v-else></span>
        <div class="d-flex gap-2">
          <Button type="button" size="small" class="btn-plain" :label="t('close')" @click="emit('update:visible', false)" />
          <Button
            v-if="roleMode === 'manager'"
            type="button"
            size="small"
            :label="isBlock ? t('editBlock') : t('editBooking')"
            @click="emit('edit', entry)"
          />
        </div>
      </div>
    </template>
  </Dialog>
</template>

<style scoped>
/* กล่องสรุปบริการ: พื้นเทาอ่อน ขอบ --cz-border และแถบสถานะ 4px ด้านซ้าย */
.service-summary {
  border: 1px solid var(--cz-border);
  background: var(--cz-bg-subtle);
  box-shadow: inset 4px 0 0 var(--summary-accent);
}

.detail-label { color: var(--cz-text-muted); font-size: 0.69rem; font-weight: 500; }
.detail-value { margin-top: 0.3rem; color: var(--cz-text); font-size: 0.8rem; font-weight: 600; }

.info-strip {
  border: 1px solid var(--strip-border);
  background: var(--strip-fill);
}

.info-strip .bi { color: var(--strip-icon); }
.info-strip-title { color: var(--strip-title); }
.info-strip-sub { color: var(--strip-sub); }

.info-strip--warn {
  --strip-fill: #fffbeb;
  --strip-border: #fde68a;
  --strip-icon: #d97706;
  --strip-title: #92400e;
  --strip-sub: #b45309;
}

.info-strip--privacy {
  --strip-fill: #f5f7ff;
  --strip-border: #c7d2fe;
  --strip-icon: #4f46e5;
  --strip-title: #312e81;
  --strip-sub: #4f46e5;
}

:global(.customize-dark .info-strip--warn) {
  --strip-fill: #322714;
  --strip-border: #684f1d;
  --strip-icon: #fbbf24;
  --strip-title: #fde68a;
  --strip-sub: #fcd34d;
}

:global(.customize-dark .info-strip--privacy) {
  --strip-fill: #232852;
  --strip-border: #434c8c;
  --strip-icon: #818cf8;
  --strip-title: #e0e7ff;
  --strip-sub: #a5b4fc;
}
</style>
