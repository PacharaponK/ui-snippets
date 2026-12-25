<script setup>
import { computed, ref, useId, watch } from 'vue'
import Avatar from 'primevue/avatar'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import Paginator from 'primevue/paginator'
import SelectButton from 'primevue/selectbutton'
import Tag from 'primevue/tag'
import { createTranslator } from '../shared/customizeLocale.js'
import { getLocalizedMeetingService, staffAvatarStyle } from '../shared/scheduleHelpers.js'
import { sessionShortDate, sessionTimeRange } from './evaluationHelpers.js'

// === Props & Events ===
const props = defineProps({
  sessions: { type: Array, required: true },
  activeTab: { type: String, required: true },
  searchQuery: { type: String, required: true },
  selectedId: { type: [String, Number], default: null },
  /** วันที่ของ "วันนี้" ('YYYY-MM-DD') */
  today: { type: String, required: true },
  pendingCount: { type: Number, required: true },
  evaluatedCount: { type: Number, required: true },
})

const emit = defineEmits(['update:activeTab', 'update:searchQuery', 'select'])
const uid = useId()

const t = createTranslator('MeetingQueuePanel')

const tabOptions = computed(() => [
  { id: 'pending', label: t('tabPending', { count: props.pendingCount }) },
  { id: 'evaluated', label: t('tabEvaluated', { count: props.evaluatedCount }) },
])

function averageScoreFor(session) {
  const values = Object.values(session.scores || {})
  if (!values.length) return '0.0'
  return (values.reduce((sum, val) => sum + val, 0) / values.length).toFixed(1)
}

// === สถานะ Pagination ของคิวรายการประชุม ===
const first = ref(0)
const rows = 4
const pagedSessions = computed(() =>
  props.sessions.slice(first.value, first.value + rows),
)

watch([() => props.activeTab, () => props.searchQuery], () => {
  first.value = 0
})

watch(
  [() => props.selectedId, () => props.sessions],
  ([id, list]) => {
    const idx = list.findIndex(item => item.id === id)
    if (idx >= 0) {
      const targetFirst = Math.floor(idx / rows) * rows
      if (targetFirst !== first.value) first.value = targetFirst
    } else if (first.value >= list.length) {
      first.value = Math.max(0, Math.floor(Math.max(list.length - 1, 0) / rows) * rows)
    }
  },
)
</script>

<template>
  <div class="evaluation-queue-panel queue-panel h-100 d-flex flex-column gap-3 p-3 p-xl-4">
    <div class="d-flex align-items-start gap-2">
      <span class="cz-section-icon cz-section-icon-sm mt-1" data-tone="primary" aria-hidden="true">
        <i class="bi bi-clipboard2-check"></i>
      </span>
      <div class="min-w-0">
        <h2 class="queue-heading fw-bold mb-1" style="font-size: 1rem">{{ t('title') }}</h2>
        <p class="queue-muted mb-0" style="font-size: 0.75rem">{{ t('subtitle') }}</p>
      </div>
    </div>

    <SelectButton
      :model-value="activeTab"
      :options="tabOptions"
      option-label="label"
      option-value="id"
      :allow-empty="false"
      fluid
      class="queue-tabs"
      :aria-label="t('tabsAria')"
      @update:model-value="emit('update:activeTab', $event)"
    />

    <IconField class="queue-search">
      <InputIcon class="bi bi-search" />
      <InputText
        :id="`${uid}-queue-search`"
        :model-value="searchQuery"
        type="search"
        fluid
        :placeholder="t('searchPlaceholder')"
        :aria-label="t('searchAria')"
        @update:model-value="emit('update:searchQuery', $event)"
      />
    </IconField>

    <div class="d-grid gap-2">
      <button
        v-for="session in pagedSessions"
        :key="session.id"
        type="button"
        class="queue-card w-100 text-start rounded-3 px-3 py-2"
        :class="{ 'is-selected': session.id === selectedId }"
        :aria-pressed="session.id === selectedId"
        @click="emit('select', session.id)"
      >
        <div class="d-flex align-items-center justify-content-between gap-2">
          <span class="queue-heading fw-bold text-truncate" style="font-size: 0.84rem">
            {{ getLocalizedMeetingService(session.service) }}
          </span>
          <Tag
            :value="session.evaluated ? `${averageScoreFor(session)} / 5` : t('pendingBadge')"
            class="status-pill px-3"
            :data-tone="session.evaluated ? 'available' : 'pending'"
            data-variant="soft"
            data-dot="false"
          />
        </div>

        <div class="d-flex align-items-center gap-2 my-2">
          <Avatar
            :label="session.staff.initials"
            shape="circle"
            class="staff-avatar"
            :style="{ ...staffAvatarStyle(session.staff, '1.5rem', '0.63rem'), '--avatar-ring': 'transparent' }"
          />
          <span class="queue-body fw-medium text-truncate" style="font-size: 0.75rem">
            {{ t('interpreterLabel', { name: session.staff.name }) }}
          </span>
        </div>

        <div class="d-flex align-items-center justify-content-between gap-2" style="font-size: 0.69rem">
          <span class="queue-muted text-truncate">
            {{ [sessionShortDate(session, today), sessionTimeRange(session), session.room].filter(Boolean).join(' · ') }}
          </span>
          <span class="queue-subtle flex-shrink-0 fw-medium">{{ session.code }}</span>
        </div>
      </button>

      <div v-if="!sessions.length" class="queue-hint queue-muted text-center rounded-3 py-4" style="font-size: 0.75rem">
        {{ searchQuery.trim() ? t('emptySearch') : t(activeTab === 'pending' ? 'emptyPending' : 'emptyEvaluated') }}
      </div>
    </div>

    <Paginator
      v-if="sessions.length > 0"
      v-model:first="first"
      :rows="rows"
      :total-records="sessions.length"
      :page-link-size="3"
      template="CurrentPageReport PrevPageLink PageLinks NextPageLink"
      :current-page-report-template="t('paginatorCompactReport')"
      class="cz-paginator-compact mt-auto"
    />

    <div class="queue-hint rounded-3 px-3 py-2">
      <div class="queue-body fw-semibold" style="font-size: 0.72rem">
        {{ t('hintRemaining', { count: pendingCount }) }}
      </div>
      <div class="queue-muted" style="font-size: 0.69rem">
        {{ t('hintHistory', { count: evaluatedCount }) }}
      </div>
    </div>
  </div>
</template>

<style scoped>
.queue-panel { border: 1px solid var(--cz-border); border-radius: 0.75rem; background: var(--cz-bg); }
.queue-heading { color: var(--cz-text); }
.queue-body { color: var(--cz-text-body); }
.queue-muted { color: var(--cz-text-muted); }
.queue-subtle { color: var(--cz-text-subtle); }

/* แท็บสลับรอประเมิน/ประเมินแล้ว */
.queue-tabs.p-selectbutton { gap: 0; padding: 0.25rem; border-radius: 0.5rem; background: var(--cz-bg-muted); }
.queue-tabs :deep(.p-togglebutton) {
  min-height: 1.75rem;
  padding: 0.25rem 0.75rem;
  border: 1px solid transparent;
  border-radius: 0.375rem !important;
  background: transparent;
  color: var(--cz-text-muted);
  font-size: 0.75rem;
  font-weight: 500;
}
.queue-tabs :deep(.p-togglebutton-content) { padding: 0; background: transparent; box-shadow: none; }
.queue-tabs :deep(.p-togglebutton-checked) {
  border-color: var(--cz-border);
  background: var(--cz-bg);
  color: var(--cz-accent-text);
  font-weight: 600;
}

.queue-search :deep(.p-inputtext) {
  padding-block: 0.45rem;
  border-color: var(--cz-border);
  background: var(--cz-bg-subtle);
  color: var(--cz-text);
  font-size: 0.72rem;
}
.queue-search :deep(.p-inputicon) { color: var(--cz-text-muted); }

.queue-card { border: 1px solid var(--cz-border); background: var(--cz-bg); transition: border-color 0.15s, background-color 0.15s; }
.queue-card:hover { border-color: var(--cz-accent-border); }
.queue-card.is-selected { border-color: var(--p-primary-600, #4f46e5); background: var(--cz-accent-soft); }
.queue-card:focus-visible { outline: 2px solid var(--p-primary-600, #4f46e5); outline-offset: 2px; }

.queue-hint { border: 1px solid var(--cz-border); background: var(--cz-bg-subtle); }
</style>
