<script setup>
import { computed, useId } from 'vue'
import Avatar from 'primevue/avatar'
import Card from 'primevue/card'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import SelectButton from 'primevue/selectbutton'
import Tag from 'primevue/tag'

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
  <Card class="evaluation-queue-panel border shadow-none h-100" :pt="{ body: { class: 'p-3 d-flex flex-column h-100' } }">
    <template #content>
      <div class="d-flex flex-column gap-3 h-100">
        <div>
          <h2 class="fs-6 fw-bold mb-1">รายการประชุมของฉัน</h2>
          <p class="small text-body-secondary mb-0">เลือกงานที่เสร็จสิ้นแล้วเพื่อส่งแบบประเมินให้ผู้จัดการ</p>
        </div>

        <SelectButton
          :model-value="activeTab"
          :options="tabOptions"
          option-label="label"
          option-value="id"
          :allow-empty="false"
          size="small"
          fluid
          aria-label="แท็บสถานะการประเมิน"
          @update:model-value="emit('update:activeTab', $event)"
        />

        <IconField>
          <InputIcon class="bi bi-search" />
          <InputText
            :id="`${uid}-queue-search`"
            :model-value="searchQuery"
            type="search"
            size="small"
            fluid
            placeholder="ค้นหาหัวข้อประชุมหรือชื่อล่าม..."
            @update:model-value="emit('update:searchQuery', $event)"
          />
        </IconField>

        <div class="d-grid gap-2 flex-fill overflow-auto" style="max-height: 29rem">
          <button
            v-for="session in sessions"
            :key="session.id"
            type="button"
            class="w-100 text-start border rounded-3 p-3 transition-all"
            :class="session.id === selectedId ? 'border-primary bg-primary-subtle' : 'border-secondary-subtle bg-white'"
            @click="emit('select', session.id)"
          >
            <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
              <div class="d-flex align-items-center gap-2 min-w-0">
                <Avatar
                  :label="session.staff.initials"
                  shape="circle"
                  :style="{ width: '1.5rem', height: '1.5rem', fontSize: '0.58rem', fontWeight: '700', backgroundColor: session.staff.color, color: session.staff.textColor }"
                />
                <span class="small fw-medium text-truncate">ล่าม: {{ session.staff.name }}</span>
              </div>
              <Tag
                :value="session.evaluated ? `${averageScoreFor(session)} / 5` : 'รอประเมิน'"
                :severity="session.evaluated ? 'success' : 'warn'"
                rounded
              />
            </div>

            <div class="fw-bold small mb-1">{{ session.service }}</div>

            <div class="d-flex align-items-center justify-content-between gap-2 text-body-secondary" style="font-size: 0.72rem">
              <span class="text-truncate">{{ session.shortDate }} · {{ session.timeRange }} · {{ session.room }}</span>
              <span class="flex-shrink-0 text-body-tertiary">{{ session.code }}</span>
            </div>
          </button>

          <div v-if="!sessions.length" class="text-center text-body-secondary small py-4 border rounded-3 bg-body-tertiary">
            ไม่พบรายการประชุมที่ตรงกับคำค้นหา
          </div>
        </div>

        <div class="border-top pt-2 mt-auto">
          <div class="small fw-semibold">เหลือ {{ pendingCount }} รายการที่รอการประเมิน</div>
          <div class="text-body-secondary" style="font-size: 0.72rem">
            ดูประวัติและคะแนนย้อนหลังได้ในแท็บ "ประเมินแล้ว ({{ evaluatedCount }})"
          </div>
        </div>
      </div>
    </template>
  </Card>
</template>
