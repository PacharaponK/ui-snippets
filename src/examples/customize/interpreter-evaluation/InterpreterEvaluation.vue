<script setup>
import { computed, ref } from 'vue'
import Message from 'primevue/message'
import EvaluationFormCard from './EvaluationFormCard.vue'
import MeetingQueuePanel from './MeetingQueuePanel.vue'
import { initialEvaluationSessions } from './evaluationSeedData'
import '../shared/tokens.css'

const props = defineProps({
  /** รายการประชุมเริ่มต้นสำหรับแสดงในคิวประเมิน */
  initialSessions: { type: Array, default: () => initialEvaluationSessions },
})

const emit = defineEmits(['submit'])

// === สถานะรายการประชุมและการส่งผลประเมิน ===
const sessions = ref(props.initialSessions.map(item => ({ ...item, scores: { ...item.scores } })))
const activeTab = ref('pending')
const searchQuery = ref('')
const selectedId = ref(sessions.value[0].id)
const feedbackBanner = ref('')

const pendingCount = computed(() => sessions.value.filter(item => !item.evaluated).length)
const evaluatedCount = computed(() => sessions.value.filter(item => item.evaluated).length)

const visibleSessions = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  return sessions.value.filter(item => {
    const matchesTab = activeTab.value === 'pending' ? !item.evaluated : item.evaluated
    if (!matchesTab) return false
    if (!query) return true
    return (
      item.service.toLowerCase().includes(query)
      || item.staff.name.toLowerCase().includes(query)
      || item.code.toLowerCase().includes(query)
    )
  })
})

const selectedSession = computed(() => {
  const direct = sessions.value.find(item => item.id === selectedId.value)
  if (direct) return direct
  return visibleSessions.value[0] ?? sessions.value[0]
})

function switchTab(nextTab) {
  activeTab.value = nextTab
  const firstMatch = sessions.value.find(item => (nextTab === 'pending' ? !item.evaluated : item.evaluated))
  if (firstMatch) selectedId.value = firstMatch.id
}

function submitEvaluation(payload) {
  const index = sessions.value.findIndex(item => item.id === payload.id)
  if (index === -1) return
  sessions.value[index] = {
    ...sessions.value[index],
    scores: payload.scores,
    strengths: payload.strengths,
    improvements: payload.improvements,
    comment: payload.comment,
    anonymous: payload.anonymous,
    evaluated: true,
  }
  const target = sessions.value[index]
  emit('submit', payload)
  feedbackBanner.value = `ส่งแบบประเมิน "${target.service}" (${target.staff.name}) เรียบร้อยแล้ว`

  const nextPending = sessions.value.find(item => !item.evaluated)
  if (nextPending) {
    selectedId.value = nextPending.id
  } else {
    activeTab.value = 'evaluated'
    selectedId.value = target.id
  }
}

function skipToNext() {
  const pool = visibleSessions.value
  if (pool.length <= 1) return
  const idx = pool.findIndex(item => item.id === selectedSession.value.id)
  const next = pool[(idx + 1) % pool.length]
  if (next) selectedId.value = next.id
}
</script>

<template>
  <section class="interpreter-evaluation indigo-theme w-100" aria-label="ระบบประเมินผลงานล่าม">
    <Message v-if="feedbackBanner" severity="success" class="mb-3" closable @close="feedbackBanner = ''">
      {{ feedbackBanner }}
    </Message>

    <div class="row g-3 align-items-stretch">
      <div class="col-12 col-lg-4">
        <MeetingQueuePanel
          :sessions="visibleSessions"
          :active-tab="activeTab"
          :search-query="searchQuery"
          :selected-id="selectedSession.id"
          :pending-count="pendingCount"
          :evaluated-count="evaluatedCount"
          @update:active-tab="switchTab"
          @update:search-query="searchQuery = $event"
          @select="selectedId = $event"
        />
      </div>

      <div class="col-12 col-lg-8">
        <EvaluationFormCard
          :session="selectedSession"
          @submit="submitEvaluation"
          @skip="skipToNext"
        />
      </div>
    </div>
  </section>
</template>
