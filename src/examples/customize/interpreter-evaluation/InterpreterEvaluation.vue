<script setup>
import { computed, ref } from 'vue'
import Skeleton from 'primevue/skeleton'
import { useToast } from 'primevue/usetoast'
import { createTranslator } from '../shared/customizeLocale.js'
import { getLocalizedMeetingService } from '../shared/scheduleData.js'
import '../shared/tokens.css'
import EvaluationFormCard from './EvaluationFormCard.vue'
import MeetingQueuePanel from './MeetingQueuePanel.vue'
import { evaluationCriteria, improvementOptions as defaultImprovementOptions, initialEvaluationSessions } from './evaluationSeedData.js'

const props = defineProps({
  /** รายการประชุมเริ่มต้นสำหรับแสดงในคิวประเมิน */
  initialSessions: { type: Array, default: () => initialEvaluationSessions },
  /** หัวข้อประเมินรายด้าน ({ id, title, description }[]) รูปแบบเดียวกับที่หน้าตั้งค่าบันทึก */
  criteria: { type: Array, default: () => evaluationCriteria },
  /** ตัวเลือกสิ่งที่ควรปรับปรุง ({ id, label }[]) รูปแบบเดียวกับที่หน้าตั้งค่าบันทึก */
  improvementOptions: { type: Array, default: () => defaultImprovementOptions },
  /** แสดงโครงร่าง Skeleton ระหว่างรอโหลดคิวประเมินจาก API */
  loading: { type: Boolean, default: false },
})

const emit = defineEmits(['submit'])

const t = createTranslator('InterpreterEvaluation')
const toast = useToast()

// === สถานะรายการประชุมและการส่งผลประเมิน ===
const sessions = ref(props.initialSessions.map(item => ({ ...item, scores: { ...item.scores } })))
const activeTab = ref('pending')
const searchQuery = ref('')
const selectedId = ref(sessions.value[0].id)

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
    improvements: payload.improvements,
    comment: payload.comment,
    commentI18n: keepSeedComment ? current.commentI18n : null,
    anonymous: payload.anonymous,
    evaluated: true,
  }
  const target = sessions.value[index]
  emit('submit', payload)
  toast.add({
    severity: 'success',
    summary: t('toastSuccess'),
    detail: t('submittedBanner', {
      service: getLocalizedMeetingService(target.service),
      staff: target.staff.name,
    }),
    life: 3500,
  })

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
  <section class="interpreter-evaluation indigo-theme w-100" :aria-label="t('sectionAria')" :aria-busy="loading">
    <template v-if="loading">
      <div class="eval-layout">
        <div class="eval-skeleton-card rounded-3 border bg-white p-3 d-flex flex-column gap-3 min-w-0">
          <div class="d-flex align-items-center justify-content-between">
            <Skeleton width="8rem" height="1.05rem" border-radius="0.35rem" />
            <Skeleton width="4.5rem" height="1.4rem" border-radius="999px" />
          </div>
          <Skeleton width="100%" height="2.1rem" border-radius="0.45rem" />
          <Skeleton width="100%" height="2.2rem" border-radius="0.45rem" />
          <div class="d-flex flex-column gap-2">
            <div v-for="n in 4" :key="n" class="rounded-3 border p-3 d-flex flex-column gap-2" style="border-color: var(--cz-border, #e2e8f0) !important">
              <div class="d-flex align-items-center justify-content-between gap-2">
                <Skeleton width="58%" height="0.9rem" border-radius="0.35rem" />
                <Skeleton width="3.5rem" height="1.25rem" border-radius="999px" />
              </div>
              <div class="d-flex align-items-center gap-2">
                <Skeleton shape="circle" size="1.5rem" />
                <Skeleton width="45%" height="0.75rem" border-radius="0.3rem" />
              </div>
              <Skeleton width="65%" height="0.72rem" border-radius="0.3rem" />
            </div>
          </div>
        </div>

        <div class="eval-skeleton-card rounded-3 border bg-white p-3 p-sm-4 d-flex flex-column gap-4 min-w-0">
          <div class="d-flex align-items-center justify-content-between flex-wrap gap-3 pb-3 border-bottom">
            <div class="d-flex align-items-center gap-3 flex-grow-1 min-w-0">
              <Skeleton shape="circle" size="3rem" class="flex-shrink-0" />
              <div class="d-flex flex-column gap-2 flex-grow-1 min-w-0">
                <Skeleton width="min(15rem, 80%)" height="1.1rem" border-radius="0.35rem" />
                <Skeleton width="min(19rem, 90%)" height="0.8rem" border-radius="0.3rem" />
              </div>
            </div>
            <Skeleton width="5.5rem" height="2.2rem" border-radius="0.5rem" />
          </div>

          <div class="d-flex flex-column gap-3">
            <div v-for="c in criteria.length || 4" :key="c" class="d-flex align-items-center justify-content-between flex-wrap gap-2">
              <div class="d-flex flex-column gap-1">
                <Skeleton width="9rem" height="0.88rem" border-radius="0.35rem" />
                <Skeleton width="13rem" height="0.7rem" border-radius="0.3rem" />
              </div>
              <div class="d-flex align-items-center gap-1">
                <Skeleton v-for="s in 5" :key="s" shape="circle" size="1.75rem" />
              </div>
            </div>
          </div>

          <div class="d-flex flex-column gap-2">
            <Skeleton width="8.5rem" height="0.85rem" border-radius="0.35rem" />
            <div class="d-flex flex-wrap gap-2">
              <Skeleton v-for="tIdx in 5" :key="tIdx" width="6.2rem" height="1.8rem" border-radius="999px" />
            </div>
          </div>

          <div class="d-flex flex-column gap-2">
            <Skeleton width="10rem" height="0.85rem" border-radius="0.35rem" />
            <Skeleton width="100%" height="5rem" border-radius="0.5rem" />
          </div>

          <div class="pt-3 border-top d-flex align-items-center justify-content-between flex-wrap gap-2">
            <Skeleton width="11rem" height="1.5rem" border-radius="0.4rem" />
            <div class="d-flex align-items-center gap-2 ms-auto">
              <Skeleton width="5rem" height="2.2rem" border-radius="0.5rem" />
              <Skeleton width="8.5rem" height="2.2rem" border-radius="0.5rem" />
            </div>
          </div>
        </div>
      </div>
    </template>

    <template v-else>
      <div class="eval-layout">
        <div class="min-w-0">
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

        <div class="min-w-0">
          <EvaluationFormCard
            :session="selectedSession"
            :criteria="criteria"
            :improvement-options="improvementOptions"
            @submit="submitEvaluation"
            @skip="skipToNext"
          />
        </div>
      </div>
    </template>
  </section>
</template>

<style scoped>
section.interpreter-evaluation {
  display: block;
  min-width: 0;
  container-type: inline-size;
  container-name: eval-page;
}

.eval-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
  align-items: stretch;
}

.eval-skeleton-card {
  border-color: var(--cz-border, #e2e8f0) !important;
  background: var(--cz-bg, #ffffff) !important;
}

@container eval-page (min-width: 860px) {
  .eval-layout {
    grid-template-columns: minmax(18rem, 1fr) minmax(0, 2fr);
  }
}
</style>
