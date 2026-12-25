<script setup>
import { computed, ref, watch } from 'vue'
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import Drawer from 'primevue/drawer'
import ProgressBar from 'primevue/progressbar'
import RadioButton from 'primevue/radiobutton'
import { createTranslator, customizeLocale, overlayThemeClass } from '../shared/customizeLocale.js'
import { staffAvatarStyle } from '../shared/scheduleHelpers.js'
import { dailyTone, formatHours, formatNumber, getToneMeta, workloadPercent } from './reportMetrics.js'

// === Props & Events ===
const props = defineProps({
  visible: { type: Boolean, default: false },
  summary: { type: Object, default: null },
  dayLabel: { type: String, required: true },
  queues: { type: Array, default: () => [] },
  thresholds: { type: Object, required: true },
  saving: { type: Boolean, default: false },
})

const emit = defineEmits(['update:visible', 'reassign', 'quick-action'])

const t = createTranslator('InterpreterActionsDrawer')

const expandedQueueId = ref(null)
const selectedCandidateId = ref(null)
const localizedTones = computed(() => getToneMeta(customizeLocale.value, props.thresholds))

// เปิดการ์ดคิวแรกอัตโนมัติและเลือกล่ามที่ภาระงานน้อยสุด (ตาม Penpot: Drawer · Interpreter Actions)
watch(
  () => [props.visible, props.summary?.id, props.queues],
  () => {
    if (!props.visible || !props.queues.length) {
      expandedQueueId.value = null
      selectedCandidateId.value = null
      return
    }
    const stillExists = props.queues.find(q => q.id === expandedQueueId.value)
    const targetQueue = stillExists ?? props.queues[0]
    expandedQueueId.value = targetQueue.id
    if (!stillExists) {
      selectedCandidateId.value = targetQueue.candidateOptions[0]?.person.id ?? null
    }
  },
  { immediate: true },
)

const ratio = computed(() => (
  props.summary ? Math.round(workloadPercent(props.summary.hours, props.thresholds.hoursPerDay)) : 0
))

const progressPt = computed(() => ({
  value: { style: { background: `var(--load-${props.summary?.tone ?? 'low'}-solid)` } },
}))

const selectedCandidate = computed(() => {
  const queue = props.queues.find(q => q.id === expandedQueueId.value)
  return queue?.candidateOptions.find(opt => opt.person.id === selectedCandidateId.value) ?? null
})

function toggleQueue(queue) {
  if (expandedQueueId.value === queue.id) {
    expandedQueueId.value = null
    selectedCandidateId.value = null
    return
  }
  expandedQueueId.value = queue.id
  selectedCandidateId.value = queue.candidateOptions[0]?.person.id ?? null
}

function confirmReassign(queue) {
  if (selectedCandidateId.value == null) return
  emit('reassign', { queueId: queue.id, toStaffId: selectedCandidateId.value })
}

function projectedTone(hours) {
  return localizedTones.value[dailyTone(hours, props.thresholds)]
}
</script>

<template>
  <Drawer
    :visible="visible"
    position="right"
    modal
    :style="{ width: 'min(30rem, 96vw)' }"
    :class="['interpreter-actions-drawer indigo-theme', overlayThemeClass()]"
    :pt="{
      header: { class: 'border-bottom py-3 px-4' },
      content: { class: 'p-4 d-flex flex-column gap-3' },
      footer: { class: 'border-top py-3 px-4' },
    }"
    @update:visible="emit('update:visible', $event)"
  >
    <template #header>
      <div v-if="summary" class="d-flex align-items-center gap-3 min-w-0">
        <Avatar
          :label="summary.person.initials"
          shape="circle"
          class="staff-avatar flex-shrink-0"
          :style="{ ...staffAvatarStyle(summary.person, '2.5rem', '0.8rem'), '--avatar-ring': 'transparent' }"
          aria-hidden="true"
        />
        <div class="min-w-0">
          <div class="fw-bold text-body-emphasis text-truncate" style="font-size: 0.95rem">{{ summary.person.name }}</div>
          <div class="d-flex align-items-center flex-wrap gap-2 mt-1">
            <span class="text-body-secondary" style="font-size: 0.72rem">{{ summary.person.shiftLabel }}</span>
            <span
              v-if="summary.shiftTag"
              class="border rounded-2 fw-semibold px-2 py-0"
              :class="summary.shiftTag.className"
              style="font-size: 0.65rem; line-height: 1.65"
            >
              {{ summary.shiftTag.text }}
            </span>
          </div>
        </div>
      </div>
    </template>

    <template v-if="summary">
      <!-- การ์ดสรุปภาระงานวันนี้ -->
      <div class="border rounded-3 bg-body-tertiary p-3">
        <div class="d-flex align-items-center justify-content-between gap-2 mb-1">
          <span class="text-body-secondary fw-medium" style="font-size: 0.72rem">{{ t('todayLoad', { day: dayLabel }) }}</span>
          <span
            class="border rounded-2 fw-semibold px-2 py-1 text-nowrap"
            :class="localizedTones[summary.tone].className"
            style="font-size: 0.66rem"
          >
            {{ summary.onLeave ? t('onLeave') : localizedTones[summary.tone].label }}
          </span>
        </div>

        <div class="d-flex align-items-baseline gap-2 mb-2">
          <span class="fw-bold text-body-emphasis" style="font-size: 1.35rem">{{ formatHours(summary.hours, 1, customizeLocale) }}</span>
          <span class="text-body-secondary" style="font-size: 0.75rem">{{ t('baseRatio', { base: thresholds.hoursPerDay, ratio }) }}</span>
        </div>

        <ProgressBar :value="Math.min(ratio, 100)" :show-value="false" :pt="progressPt" style="height: 0.45rem" :aria-label="t('workloadAria', { ratio })" />

        <div class="text-body-secondary mt-2" style="font-size: 0.68rem">
          <template v-if="summary.onLeave">{{ t('leaveFullDay') }}</template>
          <template v-else>{{ summary.breakdownText }}</template>
        </div>
      </div>

      <!-- รายการคิวที่ย้ายได้วันนี้ -->
      <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mt-1">
        <div class="d-flex align-items-center gap-2">
          <h4 class="fw-bold text-body-emphasis mb-0" style="font-size: 0.85rem">{{ t('movableTitle') }}</h4>
          <span class="rounded-pill bg-body-secondary text-body-secondary fw-semibold px-2 py-0" style="font-size: 0.66rem; line-height: 1.7">
            {{ t('queueCount', { count: queues.length }) }}
          </span>
        </div>
        <span class="text-body-secondary" style="font-size: 0.66rem">{{ t('excludeHint') }}</span>
      </div>

      <div v-if="!queues.length" class="border rounded-3 bg-body-tertiary text-center text-body-secondary p-4" style="font-size: 0.78rem">
        <i class="bi bi-check-circle d-block fs-4 mb-1 text-success" aria-hidden="true"></i>
        {{ summary.onLeave ? t('emptyLeave') : t('emptyNone') }}
      </div>

      <div v-else class="d-grid gap-3">
        <article
          v-for="queue in queues"
          :key="queue.id"
          class="queue-card border rounded-3 bg-white p-3"
          :class="{
            'is-expanded': expandedQueueId === queue.id,
            'is-confirmed': queue.status === 'confirmed',
            'is-pending': queue.status === 'pending',
          }"
        >
          <div class="d-flex align-items-start justify-content-between gap-2">
            <div class="min-w-0">
              <div class="fw-bold text-body-emphasis text-truncate" style="font-size: 0.82rem">{{ queue.service }}</div>
              <div class="text-body-secondary mt-1" style="font-size: 0.72rem">
                {{ t('bookedBy', { customer: queue.customer, time: queue.timeRange, hours: formatHours(queue.hours, 1, customizeLocale) }) }}
              </div>
            </div>
            <span
              class="border rounded-2 fw-semibold px-2 py-1 text-nowrap flex-shrink-0"
              :class="queue.status === 'confirmed' ? 'tone-load-normal' : 'tone-load-low'"
              style="font-size: 0.65rem"
            >
              {{ queue.status === 'confirmed' ? t('statusConfirmed') : t('statusPending') }}
            </span>
          </div>

          <template v-if="expandedQueueId === queue.id">
            <div class="border-top mt-3 pt-3">
              <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
                <span class="fw-semibold text-body" style="font-size: 0.72rem">{{ t('chooseCandidate', { count: queue.candidateOptions.length }) }}</span>
                <span class="text-body-secondary" style="font-size: 0.65rem">{{ t('sortHint') }}</span>
              </div>

              <div class="d-grid gap-2">
                <label
                  v-for="opt in queue.candidateOptions"
                  :key="opt.person.id"
                  class="candidate-row d-flex align-items-center justify-content-between gap-2 border rounded-2 px-3 py-2 mb-0"
                  :class="{ 'is-selected': selectedCandidateId === opt.person.id }"
                >
                  <span class="d-flex align-items-center gap-2 min-w-0">
                    <RadioButton v-model="selectedCandidateId" :input-id="`${queue.id}-${opt.person.id}`" :value="opt.person.id" />
                    <Avatar
                      :label="opt.person.initials"
                      shape="circle"
                      class="staff-avatar flex-shrink-0"
                      :style="{ ...staffAvatarStyle(opt.person, '1.65rem', '0.58rem'), '--avatar-ring': 'transparent' }"
                      aria-hidden="true"
                    />
                    <span class="small fw-semibold text-body-emphasis text-truncate">{{ opt.person.name }}</span>
                  </span>

                  <span class="text-end lh-sm text-nowrap">
                    <span class="d-block fw-bold" style="font-size: 0.72rem" :class="{ 'text-primary': selectedCandidateId === opt.person.id }">
                      {{ t('hoursArrow', { from: formatNumber(opt.currentHours), to: formatNumber(opt.currentHours + queue.hours) }) }}
                    </span>
                    <span class="d-block fw-semibold" style="font-size: 0.62rem" :style="{ color: `var(--load-${dailyTone(opt.currentHours + queue.hours, thresholds)}-text)` }">
                      {{ projectedTone(opt.currentHours + queue.hours).label }}
                    </span>
                  </span>
                </label>
              </div>

              <div class="d-flex align-items-center gap-2 mt-3">
                <Button type="button" size="small" class="btn-plain fw-semibold px-3" :disabled="saving" :label="t('cancel')" @click="toggleQueue(queue)" />
                <Button
                  type="button"
                  size="small"
                  class="flex-fill fw-semibold"
                  :disabled="!selectedCandidate"
                  :loading="saving"
                  :label="selectedCandidate ? t('confirmReassign', { name: selectedCandidate.person.name }) : t('selectCandidatePrompt')"
                  @click="confirmReassign(queue)"
                />
              </div>
            </div>
          </template>

          <div v-else class="border-top mt-3 pt-2 d-flex align-items-center justify-content-between gap-2">
            <span class="text-body-secondary" style="font-size: 0.72rem">{{ t('availableCount', { count: queue.candidateOptions.length }) }}</span>
            <Button
              type="button"
              size="small"
              class="btn-soft-primary fw-semibold"
              :label="t('moveQueue')"
              icon="bi bi-caret-down-fill"
              icon-pos="right"
              @click="toggleQueue(queue)"
            />
          </div>
        </article>
      </div>
    </template>

    <template #footer>
      <div class="d-flex align-items-center gap-2 w-100">
        <Button type="button" size="small" class="btn-plain flex-fill fw-semibold" :label="t('manageShift')" @click="emit('quick-action', 'shift')" />
        <Button type="button" size="small" class="btn-plain flex-fill fw-semibold" :label="t('openSchedule')" @click="emit('quick-action', 'schedule')" />
      </div>
    </template>
  </Drawer>
</template>

<style scoped>
article.queue-card { display: block; border-color: var(--cz-border, #e2e8f0); border-left-width: 3px; }
.queue-card.is-confirmed { border-left-color: var(--load-normal-solid, #059669); }
.queue-card.is-pending { border-left-color: var(--load-low-solid, #d97706); }
.queue-card.is-expanded { border-color: var(--cz-accent-border, #c7d2fe); border-left-color: var(--load-normal-solid, #059669); }
.queue-card.is-expanded.is-pending { border-left-color: var(--load-low-solid, #d97706); }

.candidate-row { border-color: var(--cz-border, #e2e8f0); background: var(--cz-bg, #fff); cursor: pointer; }
.candidate-row:hover { background: var(--cz-bg-hover, #f8fafc); }
.candidate-row.is-selected { border-color: var(--p-primary-600, #4f46e5); background: var(--cz-accent-soft, #eef2ff); }

:global(.customize-dark.interpreter-actions-drawer.p-drawer) {
  border-color: var(--cz-border);
  background: var(--cz-bg);
  color: var(--cz-text);
}

:global(.customize-dark.interpreter-actions-drawer .p-drawer-header),
:global(.customize-dark.interpreter-actions-drawer .p-drawer-footer) {
  border-color: var(--cz-border) !important;
  background: var(--cz-bg-subtle);
}

:global(.customize-dark.interpreter-actions-drawer .queue-card) {
  background: var(--cz-bg-subtle) !important;
}

:global(.customize-dark.interpreter-actions-drawer .candidate-row) {
  border-color: var(--cz-border);
  background: var(--cz-bg);
}

:global(.customize-dark.interpreter-actions-drawer .candidate-row:hover) {
  background: var(--cz-bg-hover);
}

:global(.customize-dark.interpreter-actions-drawer .candidate-row.is-selected) {
  border-color: var(--p-primary-600);
  background: var(--cz-accent-soft);
}
</style>
