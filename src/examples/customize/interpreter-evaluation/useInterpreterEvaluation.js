import { computed, ref } from 'vue'
import { createTranslator } from '../shared/customizeLocale.js'
import { getThaiNow } from '../shared/dateUtils.js'
import { getLocalizedMeetingService, sameId } from '../shared/scheduleHelpers.js'
import { useActionRunner, useHydrate } from '../shared/usePageData.js'
import { normalizeSession } from './evaluationHelpers.js'

const t = createTranslator('useInterpreterEvaluation')

const isInTab = (item, tab) => (tab === 'pending' ? !item.evaluated : item.evaluated)

/**
 * State และการส่งผลประเมินของหน้าประเมินล่าม
 * @param {object} props  props ของ InterpreterEvaluation.vue
 * @param {{ emit: Function, notify: (severity: 'success' | 'error', message: string) => void }} options
 */
export function useInterpreterEvaluation(props, { emit, notify }) {
  // === ข้อมูลจาก API (คัดลอกเข้า state แล้วอัปเดตเมื่อส่งแบบประเมินสำเร็จ) ===
  const sessions = ref([])
  const activeTab = ref('pending')
  const searchQuery = ref('')
  const selectedId = ref(null)

  function hydrate() {
    sessions.value = (props.initialSessions ?? []).map(normalizeSession)
    if (!sessions.value.some(item => sameId(item.id, selectedId.value))) {
      selectedId.value = sessions.value.find(item => isInTab(item, activeTab.value))?.id ?? null
    }
  }
  hydrate()
  useHydrate(props, ['initialSessions'], hydrate)

  const { pending, runAction } = useActionRunner(
    () => props.actions,
    ['submitEvaluation'],
    detail => {
      notify('error', t('actionFailedNotice'))
      emit('action-error', detail)
    },
  )

  // === รายการตามแท็บ คำค้นหา และรอบประชุมที่เลือก ===
  const todayKey = computed(() => props.today || getThaiNow().dateKey)
  const pendingCount = computed(() => sessions.value.filter(item => !item.evaluated).length)
  const evaluatedCount = computed(() => sessions.value.filter(item => item.evaluated).length)

  const visibleSessions = computed(() => {
    const query = searchQuery.value.trim().toLowerCase()
    return sessions.value.filter(item => {
      if (!isInTab(item, activeTab.value)) return false
      if (!query) return true
      return [getLocalizedMeetingService(item.service), item.service, item.staff.name, item.code]
        .some(text => typeof text === 'string' && text.toLowerCase().includes(query))
    })
  })

  const selectedSession = computed(() => (
    sessions.value.find(item => sameId(item.id, selectedId.value)) ?? visibleSessions.value[0] ?? null
  ))

  function switchTab(nextTab) {
    activeTab.value = nextTab
    const firstMatch = sessions.value.find(item => isInTab(item, nextTab))
    if (firstMatch) selectedId.value = firstMatch.id
  }

  function skipToNext() {
    const pool = visibleSessions.value
    if (pool.length <= 1) return
    const index = pool.findIndex(item => item.id === selectedSession.value.id)
    selectedId.value = pool[(index + 1) % pool.length].id
  }

  // === ส่งแบบประเมิน (บันทึกไม่สำเร็จ = ค่าบนหน้าจอไม่เปลี่ยน) ===
  async function submitEvaluation({ commentEdited, ...payload }) {
    const { ok } = await runAction('submitEvaluation', payload)
    if (!ok) return

    const index = sessions.value.findIndex(item => sameId(item.id, payload.id))
    if (index === -1) return
    const current = sessions.value[index]
    const saved = {
      ...current,
      scores: payload.scores,
      improvements: payload.improvements,
      comment: commentEdited ? payload.comment : current.comment,
      anonymous: payload.anonymous,
      evaluated: true,
    }
    sessions.value[index] = saved
    emit('submit', payload)
    notify('success', t('submittedBanner', {
      service: getLocalizedMeetingService(saved.service),
      staff: saved.staff.name,
    }))
    if (payload.isUpdate) return

    const nextPending = sessions.value.find(item => !item.evaluated)
    if (!nextPending) activeTab.value = 'evaluated'
    selectedId.value = (nextPending ?? saved).id
  }

  return {
    state: { activeTab, searchQuery, selectedId, todayKey, pending },
    views: { pendingCount, evaluatedCount, visibleSessions, selectedSession },
    commands: { switchTab, skipToNext, submitEvaluation },
  }
}
