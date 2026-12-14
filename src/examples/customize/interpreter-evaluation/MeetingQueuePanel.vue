<script setup>
import { computed, useId } from 'vue'
import Avatar from 'primevue/avatar'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import SelectButton from 'primevue/selectbutton'
import Tag from 'primevue/tag'
import { staffAvatarStyle } from '../shared/scheduleData'

// === Props & Events ===
const props = defineProps({
  sessions: { type: Array, required: true },
  activeTab: { type: String, required: true },
  searchQuery: { type: String, required: true },
  selectedId: { type: String, required: true },
  pendingCount: { type: Number, required: true },
  evaluatedCount: { type: Number, required: true },
})

const emit = defineEmits(['update:activeTab', 'update:searchQuery', 'select'])
const uid = useId()

const tabOptions = computed(() => [
  { id: 'pending', label: `รอประเมิน (${props.pendingCount})` },
  { id: 'evaluated', label: `ประเมินแล้ว (${props.evaluatedCount})` },
])

function averageScoreFor(session) {
  const values = Object.values(session.scores || {})
  if (!values.length) return '0.0'
  return (values.reduce((sum, val) => sum + val, 0) / values.length).toFixed(1)
}
</script>

<template>
  <div class="evaluation-queue-panel queue-panel h-100 d-flex flex-column gap-3 p-3 p-xl-4">
    <div>
      <h2 class="fw-bold mb-1" style="color: #0f172a; font-size: 1rem">รายการประชุมของฉัน</h2>
      <p class="mb-0" style="color: #64748b; font-size: 0.75rem">เลือกงานที่เสร็จสิ้นแล้วเพื่อส่งแบบประเมินให้ผู้จัดการ</p>
    </div>

    <SelectButton
      :model-value="activeTab"
      :options="tabOptions"
      option-label="label"
      option-value="id"
      :allow-empty="false"
      fluid
      class="queue-tabs"
      aria-label="แท็บสถานะการประเมิน"
      @update:model-value="emit('update:activeTab', $event)"
    />

    <IconField class="queue-search">
      <InputIcon class="bi bi-search" />
      <InputText
        :id="`${uid}-queue-search`"
        :model-value="searchQuery"
        type="search"
        fluid
        placeholder="ค้นหาหัวข้อประชุมหรือชื่อล่าม..."
        aria-label="ค้นหาหัวข้อประชุมหรือชื่อล่าม"
        @update:model-value="emit('update:searchQuery', $event)"
      />
    </IconField>

    <div class="d-grid gap-2 overflow-auto" style="max-height: 29rem">
      <button
        v-for="session in sessions"
        :key="session.id"
        type="button"
        class="queue-card w-100 text-start rounded-3 px-3 py-2"
        :class="{ 'is-selected': session.id === selectedId }"
        :aria-pressed="session.id === selectedId"
        @click="emit('select', session.id)"
      >
        <div class="d-flex align-items-center justify-content-between gap-2">
          <span class="fw-bold text-truncate" style="color: #0f172a; font-size: 0.84rem">{{ session.service }}</span>
          <Tag
            :value="session.evaluated ? `${averageScoreFor(session)} / 5` : 'รอประเมิน'"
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
          <span class="fw-medium text-truncate" style="color: #334155; font-size: 0.75rem">ล่าม: {{ session.staff.name }}</span>
        </div>

        <div class="d-flex align-items-center justify-content-between gap-2" style="font-size: 0.69rem">
          <span class="text-truncate" style="color: #64748b">{{ session.shortDate }} · {{ session.timeRange }} · {{ session.room }}</span>
          <span class="flex-shrink-0 fw-medium" style="color: #94a3b8">{{ session.code }}</span>
        </div>
      </button>

      <div v-if="!sessions.length" class="queue-hint text-center rounded-3 py-4" style="color: #64748b; font-size: 0.75rem">
        ไม่พบรายการประชุมที่ตรงกับคำค้นหา
      </div>
    </div>

    <div class="queue-hint rounded-3 px-3 py-2">
      <div class="fw-semibold" style="color: #334155; font-size: 0.72rem">เหลือ {{ pendingCount }} รายการที่รอการประเมิน</div>
      <div style="color: #64748b; font-size: 0.69rem">
        ดูประวัติและคะแนนย้อนหลังได้ในแท็บ "ประเมินแล้ว ({{ evaluatedCount }})"
      </div>
    </div>
  </div>
</template>

<style scoped>
.queue-panel { border: 1px solid #e2e8f0; border-radius: 0.75rem; background: #fff; }

/* แท็บสลับรอประเมิน/ประเมินแล้ว: พื้น #f1f5f9 แท็บที่เลือกเป็นการ์ดสีขาว */
.queue-tabs.p-selectbutton { gap: 0; padding: 0.25rem; border-radius: 0.5rem; background: #f1f5f9; }
.queue-tabs :deep(.p-togglebutton) {
  min-height: 1.75rem;
  padding: 0.25rem 0.75rem;
  border: 1px solid transparent;
  border-radius: 0.375rem !important;
  background: transparent;
  color: #64748b;
  font-size: 0.75rem;
  font-weight: 500;
}
.queue-tabs :deep(.p-togglebutton-content) { padding: 0; background: transparent; box-shadow: none; }
.queue-tabs :deep(.p-togglebutton-checked) { border-color: #e2e8f0; background: #fff; color: #4338ca; font-weight: 600; }

.queue-search :deep(.p-inputtext) { padding-block: 0.45rem; border-color: #e2e8f0; background: #f8fafc; font-size: 0.72rem; }

.queue-card { border: 1px solid #e2e8f0; background: #fff; transition: border-color 0.15s, background-color 0.15s; }
.queue-card:hover { border-color: #c7d2fe; }
.queue-card.is-selected { border-color: #4f46e5; background: #eef2ff; }
.queue-card:focus-visible { outline: 2px solid #4f46e5; outline-offset: 2px; }

.queue-hint { border: 1px solid #e2e8f0; background: #f8fafc; }
</style>
