<script setup>
import { computed, ref } from 'vue'
import Message from 'primevue/message'
import { createTranslator } from '../shared/customizeLocale.js'
import { getLocalizedMeetingService } from '../shared/scheduleData.js'
import '../shared/tokens.css'
import EvaluationFormCard from './EvaluationFormCard.vue'
import MeetingQueuePanel from './MeetingQueuePanel.vue'
import { initialEvaluationSessions } from './evaluationSeedData.js'

const props = defineProps({
  /** รายการประชุมเริ่มต้นสำหรับแสดงในคิวประเมิน */
  initialSessions: { type: Array, default: () => initialEvaluationSessions },
})

const emit = defineEmits(['submit'])

const t = createTranslator({
  sectionAria: {
    th: 'ระบบประเมินผลงานล่าม',
    en: 'Interpreter evaluation system',
    ja: '通訳評価システム',
  },
  submittedBanner: {
    th: 'ส่งแบบประเมิน "{service}" ({staff}) เรียบร้อยแล้ว',
    en: 'Submitted evaluation for "{service}" ({staff})',
    ja: '「{service}」（{staff}）の評価を送信しました',
  },
})

// === สถานะรายการประชุมและการส่งผลประเมิน ===
const sessions = ref(props.initialSessions.map(item => ({ ...item, scores: { ...item.scores } })))
const activeTab = ref('pending')
const searchQuery = ref('')
const selectedId = ref(sessions.value[0].id)
const lastSubmitted = ref(null)

const feedbackBanner = computed(() => (
  lastSubmitted.value
    ? t('submittedBanner', {
        service: getLocalizedMeetingService(lastSubmitted.value.service),
        staff: lastSubmitted.value.staffName,
      })
    : ''
))

const pendingCount = computed(() => sessions.value.filter(item => !item.evaluated).length)
const evaluatedCount = computed(() => sessions.value.filter(item => item.evaluated).length)

const visibleSessions = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  return sessions.value.filter(item => {
    const matchesTab = activeTab.value === 'pending' ? !item.evaluated : item.evaluated
    if (!matchesTab) return false
    if (!query) return true
    const localizedService = getLocalizedMeetingService(item.service).toLowerCase()
    return (
      item.service.toLowerCase().includes(query)
      || localizedService.includes(query)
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
  const current = sessions.value[index]
  const keepSeedComment = !payload.commentCustom && current.commentI18n
  sessions.value[index] = {
    ...current,
    scores: payload.scores,
    strengths: payload.strengths,
    improvements: payload.improvements,
    comment: payload.comment,
    commentI18n: keepSeedComment ? current.commentI18n : null,
    anonymous: payload.anonymous,
    evaluated: true,
  }
  const target = sessions.value[index]
  emit('submit', payload)
  lastSubmitted.value = { service: target.service, staffName: target.staff.name }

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
  <section class="interpreter-evaluation indigo-theme w-100" :aria-label="t('sectionAria')">
    <Message v-if="feedbackBanner" severity="success" class="mb-3" closable @close="lastSubmitted = null">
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
