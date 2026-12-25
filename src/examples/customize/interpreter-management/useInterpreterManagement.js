import { computed, ref } from 'vue'
import { createTranslator } from '../shared/customizeLocale.js'
import { getThaiNow, thaiWallTimeToServerUtcNoOffset } from '../shared/dateUtils.js'
import { sameId, toMinutes } from '../shared/scheduleHelpers.js'
import { useActionRunner, useHydrate } from '../shared/usePageData.js'
import {
  buildInterpreter,
  describeLeave,
  describeOtFlex,
  describeQueue,
  isActiveOn,
  monthRangeKeys,
  normalizeLeave,
  normalizeOtFlex,
  overlapsRange,
  weekRangeKeys,
} from './managementHelpers.js'

const t = createTranslator('useInterpreterManagement')

/**
 * State และการบันทึกของหน้าจัดการล่าม
 * @param {object} props  props ของ InterpreterManagement.vue
 * @param {{ emit: Function, notify: (severity: 'success' | 'error', message: string) => void }} options
 */
export function useInterpreterManagement(props, { emit, notify }) {
  // === ข้อมูลจาก API (คัดลอกเข้า state แล้วอัปเดตเมื่อบันทึกสำเร็จ) ===
  const people = ref([])
  const otFlexRecords = ref([])
  const leaveRecords = ref([])

  function hydrate() {
    people.value = (props.initialInterpreters ?? []).map(person => ({ ...person }))
    otFlexRecords.value = (props.initialOtFlex ?? []).map(normalizeOtFlex)
    leaveRecords.value = (props.initialLeaves ?? []).map(normalizeLeave)
  }
  hydrate()
  useHydrate(props, ['initialInterpreters', 'initialOtFlex', 'initialLeaves'], hydrate)

  const { pending, runAction } = useActionRunner(
    () => props.actions,
    ['saveInterpreter', 'deleteInterpreter', 'saveShift'],
    detail => {
      notify('error', t('actionFailedNotice'))
      emit('action-error', detail)
    },
  )

  // === ตัวกรองและล่ามที่เลือก ===
  const activeTab = ref(props.initialTab)
  const searchQuery = ref('')
  const shiftFilter = ref('all')
  const statusFilter = ref('all')
  const selectedId = ref(null)

  const todayKey = computed(() => props.today || getThaiNow().dateKey)

  function queuesFor(id) {
    return props.todayQueues?.[id] ?? []
  }

  const interpreters = computed(() =>
    people.value.map(person => buildInterpreter(person, {
      otFlex: otFlexRecords.value,
      leaves: leaveRecords.value,
      queues: queuesFor(person.id),
      todayKey: todayKey.value,
    })),
  )
  const interpreterMap = computed(() =>
    Object.fromEntries(interpreters.value.map(person => [person.id, person])),
  )

  const filteredInterpreters = computed(() => {
    const query = searchQuery.value.trim().toLowerCase()
    return interpreters.value.filter(person => {
      if (shiftFilter.value !== 'all' && person.shiftType !== shiftFilter.value) return false
      if (statusFilter.value !== 'all' && person.status !== statusFilter.value) return false
      if (!query) return true
      return person.name.toLowerCase().includes(query) || String(person.code).toLowerCase().includes(query)
    })
  })

  const selectedInterpreter = computed(() =>
    interpreterMap.value[selectedId.value] ?? filteredInterpreters.value[0] ?? interpreters.value[0] ?? null,
  )

  const selectedQueues = computed(() => {
    const target = selectedInterpreter.value
    if (!target) return []
    const isFullDayLeave = target.status === 'leave' && (target.leavePeriod ?? 'full') === 'full'
    return isFullDayLeave ? [] : queuesFor(target.id).map(describeQueue)
  })

  // === รายการ OT / Flex และวันลา ===
  const activeOtFlex = computed(() => otFlexRecords.value.map(describeOtFlex))
  const approvedLeaves = computed(() => leaveRecords.value.map(describeLeave))

  const weekOtItems = computed(() => {
    const [start, end] = weekRangeKeys(todayKey.value)
    return activeOtFlex.value.filter(item => item.kind === 'ot' && overlapsRange(item, start, end))
  })
  const weekOtHours = computed(() => weekOtItems.value.reduce((sum, item) => sum + item.hours, 0))

  const monthLeaves = computed(() => {
    const [start, end] = monthRangeKeys(todayKey.value)
    return approvedLeaves.value
      .filter(item => overlapsRange(item, start, end))
      .map(item => {
        const onLeave = new Set(
          leaveRecords.value.filter(record => isActiveOn(record, item.dateKey)).map(record => String(record.staffId)),
        )
        return { ...item, availableCount: Math.max(0, people.value.length - onLeave.size) }
      })
  })

  // === ไทม์ไลน์เวลาทำงานวันนี้ (กะปกติ → Flex → OT) ===
  const otTimelineRows = computed(() => {
    const rows = []
    for (const person of interpreters.value) {
      const row = {
        id: person.id,
        label: person.name,
        start: person.shiftStart,
        end: person.shiftEnd,
        otEnd: null,
      }
      if (person.shiftType === 'flex') {
        rows.push({ ...row, timeLabel: t('flexSuffix', { shift: person.shiftLabel }), tone: 'flex' })
      } else if (person.shiftType === 'ot' && person.otInfo) {
        rows.push({ ...row, timeLabel: t('otSuffix', { shift: person.shiftLabel }), otEnd: person.otInfo.end, tone: 'ot' })
      }
    }
    const toneOrder = { flex: 0, ot: 1 }
    rows.sort((a, b) => toneOrder[a.tone] - toneOrder[b.tone] || a.start - b.start)

    const regularCount = interpreters.value.filter(item => item.shiftType === 'regular').length
    return [
      {
        id: 'regular-group',
        label: t('regularGroupLabel', { count: regularCount }),
        timeLabel: '08:00–17:00',
        start: 8 * 60,
        end: 17 * 60,
        otEnd: null,
        tone: 'regular',
      },
      ...rows,
    ]
  })

  // === บันทึกรายชื่อล่าม (คืนค่า true เมื่อสำเร็จ) ===
  let localSeq = 0
  function localId() {
    localSeq += 1
    return `local-${localSeq}`
  }

  async function saveInterpreter(form) {
    const payload = {
      id: form.id ?? null,
      name: form.name.trim(),
      pattern: form.pattern,
      shiftType: form.pattern === 'regular' ? 'regular' : 'flex',
      startTime: form.startTime,
      endTime: form.endTime,
      note: form.note.trim(),
    }
    const { ok, result } = await runAction('saveInterpreter', payload)
    if (!ok) return false

    const changes = {
      name: payload.name,
      shiftType: payload.shiftType,
      shiftStart: toMinutes(payload.startTime),
      shiftEnd: toMinutes(payload.endTime),
      note: payload.note,
      // ให้คำนวณใหม่จากชื่อและเวลากะล่าสุด
      initials: undefined,
      shiftLabel: undefined,
    }
    let saved
    if (payload.id != null) {
      const index = people.value.findIndex(item => sameId(item.id, payload.id))
      saved = { ...people.value[index], ...changes, ...result, id: payload.id }
      if (index !== -1) people.value[index] = saved
    } else {
      saved = { ...changes, ...result, id: result?.id ?? localId() }
      people.value.push(saved)
      selectedId.value = saved.id
    }
    notify('success', t(payload.id != null ? 'updatedInterpreter' : 'addedInterpreter', { name: payload.name }))
    emit('interpreter-saved', { ...payload, id: saved.id, code: saved.code ?? '' })
    return true
  }

  async function deleteInterpreter(id) {
    const target = interpreterMap.value[id]
    if (!target) return false
    const payload = { id: target.id, name: target.name }
    const { ok } = await runAction('deleteInterpreter', payload)
    if (!ok) return false

    people.value = people.value.filter(item => !sameId(item.id, id))
    otFlexRecords.value = otFlexRecords.value.filter(item => !sameId(item.staffId, id))
    leaveRecords.value = leaveRecords.value.filter(item => !sameId(item.staffId, id))
    if (sameId(selectedId.value, id)) selectedId.value = null
    notify('success', t('deletedInterpreter', { name: target.name }))
    emit('interpreter-deleted', payload)
    return true
  }

  // === บันทึก OT / Flex / วันลา (id = null คือเพิ่มใหม่) ===
  async function saveShift(form) {
    const target = interpreterMap.value[form.staffId]
    if (!target) return false
    const endDateKey = form.endDateKey || form.dateKey
    const payload = {
      ...form,
      staffId: target.id,
      endDateKey,
      reason: form.reason.trim(),
      startAtUtc: thaiWallTimeToServerUtcNoOffset(form.dateKey, form.startTime),
      endAtUtc: thaiWallTimeToServerUtcNoOffset(endDateKey, form.endTime),
    }
    const { ok, result } = await runAction('saveShift', payload)
    if (!ok) return false

    const isLeave = payload.type === 'leave'
    const list = isLeave ? leaveRecords : otFlexRecords
    const existing = payload.id == null ? null : list.value.find(item => sameId(item.id, payload.id))
    const raw = {
      ...existing,
      id: payload.id ?? result?.id ?? localId(),
      staffId: target.id,
      dateKey: payload.dateKey,
      endDateKey,
      note: payload.reason,
      ...(isLeave
        ? { period: payload.period }
        : { kind: payload.type, start: payload.startTime, end: payload.endTime, hours: payload.hours }),
    }
    const record = isLeave ? normalizeLeave(raw) : normalizeOtFlex(raw)
    list.value = existing
      ? list.value.map(item => (item === existing ? record : item))
      : [record, ...list.value]

    const noticeKey = { ot: 'savedOt', flex: 'savedFlex', leave: 'savedLeave' }[payload.type]
    notify('success', t(noticeKey, { name: target.name }))
    emit('shift-saved', { ...payload, id: record.id })
    return true
  }

  return {
    state: { activeTab, searchQuery, shiftFilter, statusFilter, selectedId, todayKey, pending },
    views: {
      interpreters,
      interpreterMap,
      filteredInterpreters,
      selectedInterpreter,
      selectedQueues,
      activeOtFlex,
      approvedLeaves,
      weekOtItems,
      weekOtHours,
      monthLeaves,
      otTimelineRows,
    },
    commands: { saveInterpreter, deleteInterpreter, saveShift },
  }
}
