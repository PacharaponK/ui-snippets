import { computed, ref } from 'vue'
import { customerSwatches, initialsFor } from '../shared/scheduleData'
import {
  buildInitialInterpreters,
  initialActiveOtFlex,
  initialApprovedLeaves,
  staffTodayQueues,
} from './managementSeedData'

export function useInterpreterManagement({ initialTab = 'directory' } = {}) {
  // === สถานะหลักของข้อมูลล่าม OT/Flex และวันลา ===
  const interpreters = ref(buildInitialInterpreters())
  const activeTab = ref(initialTab)
  const searchQuery = ref('')
  const shiftFilter = ref('all')
  const statusFilter = ref('all')
  const selectedId = ref('kai')

  const activeOtFlex = ref(initialActiveOtFlex.map(item => ({ ...item })))
  const approvedLeaves = ref(initialApprovedLeaves.map(item => ({ ...item })))
  const feedbackMessage = ref('')
  const teamOtLimit = 20

  let nextCodeSeq = interpreters.value.length + 1
  let nextActionSeq = 100

  const interpreterMap = computed(() =>
    Object.fromEntries(interpreters.value.map(person => [person.id, person])),
  )

  const filteredInterpreters = computed(() => {
    const query = searchQuery.value.trim().toLowerCase()
    return interpreters.value.filter(person => {
      if (shiftFilter.value !== 'all' && person.shiftType !== shiftFilter.value) return false
      if (statusFilter.value !== 'all' && person.status !== statusFilter.value) return false
      if (!query) return true
      return person.name.toLowerCase().includes(query) || person.code.toLowerCase().includes(query)
    })
  })

  const selectedInterpreter = computed(() =>
    interpreterMap.value[selectedId.value] ?? filteredInterpreters.value[0] ?? interpreters.value[0] ?? null,
  )

  const selectedQueues = computed(() => {
    const target = selectedInterpreter.value
    if (!target) return []
    if (target.status === 'leave') return []
    if (staffTodayQueues[target.id]) return staffTodayQueues[target.id]
    return Array.from({ length: Math.min(3, target.count || 0) }, (_, idx) => ({
      time: ['09:00 – 10:00', '13:30 – 14:30', '15:00 – 16:00'][idx],
      title: ['ประชุมแผนการตลาด', 'ประชุมด่วนทีมขาย', 'เจรจาสัญญาคู่ค้า'][idx],
    }))
  })

  const otHoursApproved = computed(() =>
    activeOtFlex.value
      .filter(item => item.kind === 'ot')
      .reduce((sum, item) => sum + (item.hours || 0), 0),
  )

  const otTimelineRows = computed(() => {
    const regularCount = interpreters.value.filter(item => item.shiftType === 'regular').length
    const rows = [
      {
        id: 'regular-group',
        label: `กะปกติ (${regularCount} คน)`,
        timeLabel: '08:00–17:00',
        startHour: 8,
        endHour: 17,
        otEndHour: null,
        tone: 'regular',
      },
    ]
    for (const person of interpreters.value) {
      if (person.shiftType === 'flex') {
        const startHour = Math.round((person.shiftStart ?? 480) / 60)
        const endHour = Math.round((person.shiftEnd ?? 1020) / 60)
        rows.push({
          id: person.id,
          label: person.name,
          timeLabel: `${person.shiftLabel} (Flex)`,
          startHour,
          endHour,
          otEndHour: null,
          tone: 'flex',
        })
      } else if (person.otInfo) {
        rows.push({
          id: person.id,
          label: person.name,
          timeLabel: `${person.shiftLabel} + OT`,
          startHour: 8,
          endHour: 17,
          otEndHour: 18,
          tone: 'ot',
        })
      }
    }
    // เรียงตามแบบ: กะปกติ → Flex (เริ่มเช้าก่อน) → OT
    const toneOrder = { regular: 0, flex: 1, ot: 2 }
    return rows.sort((a, b) => toneOrder[a.tone] - toneOrder[b.tone] || a.startHour - b.startHour)
  })

  // === จัดการรายชื่อล่าม ===
  function saveInterpreter(payload) {
    const cleanName = payload.name.trim()
    if (!cleanName) return

    const shiftType = payload.pattern === 'regular' ? 'regular' : 'flex'
    const shiftLabel = `${payload.startTime} – ${payload.endTime}`
    const [sh] = payload.startTime.split(':').map(Number)
    const [eh] = payload.endTime.split(':').map(Number)

    if (payload.id) {
      const idx = interpreters.value.findIndex(item => item.id === payload.id)
      if (idx !== -1) {
        interpreters.value[idx] = {
          ...interpreters.value[idx],
          name: cleanName,
          initials: initialsFor(cleanName),
          shiftType: interpreters.value[idx].otInfo ? 'ot' : shiftType,
          shiftLabel,
          shiftStart: sh * 60,
          shiftEnd: eh * 60,
          note: payload.note || '',
        }
        feedbackMessage.value = `อัปเดตข้อมูลของ ${cleanName} เรียบร้อยแล้ว`
      }
      return
    }

    const id = `int-${nextCodeSeq}`
    const color = customerSwatches[nextCodeSeq % customerSwatches.length]
    const created = {
      id,
      code: `#INT-${String(nextCodeSeq).padStart(3, '0')}`,
      name: cleanName,
      initials: initialsFor(cleanName),
      color,
      textColor: '#0f172a',
      dot: '#4f46e5',
      count: 0,
      shiftStart: sh * 60,
      shiftEnd: eh * 60,
      shiftType,
      shiftLabel,
      status: 'available',
      hoursToday: 0,
      roleLabel: 'ล่ามภาษาอังกฤษ–ไทย',
      note: payload.note || '',
    }
    nextCodeSeq += 1
    interpreters.value.push(created)
    selectedId.value = created.id
    feedbackMessage.value = `เพิ่มรายชื่อล่าม "${cleanName}" เข้าระบบแล้ว`
  }

  function deleteInterpreter(id) {
    const target = interpreterMap.value[id]
    interpreters.value = interpreters.value.filter(item => item.id !== id)
    activeOtFlex.value = activeOtFlex.value.filter(item => item.staffId !== id)
    approvedLeaves.value = approvedLeaves.value.filter(item => item.staffId !== id)
    if (selectedId.value === id) {
      selectedId.value = interpreters.value[0]?.id ?? ''
    }
    if (target) {
      feedbackMessage.value = `นำรายชื่อ ${target.name} ออกจากศูนย์ล่ามเรียบร้อยแล้ว`
    }
  }

  // === จัดการ OT / Flex และวันลาโดยผู้จัดการ ===
  function saveShiftOrLeave(payload) {
    const target = interpreterMap.value[payload.staffId]
    if (!target) return

    if (payload.type === 'ot') {
      target.shiftType = 'ot'
      target.status = 'available'
      target.otInfo = {
        start: 1020,
        end: 1080,
        title: 'OT · ล่วงเวลา',
        note: payload.reason || 'อนุมัติงานล่วงเวลา',
        hours: 1,
      }
      activeOtFlex.value.unshift({
        id: `active-${nextActionSeq++}`,
        staffId: target.id,
        kind: 'ot',
        badgeLabel: 'OT ล่วงเวลา',
        dateLabel: payload.dateLabel,
        timeLabel: payload.timeRange,
        note: payload.reason || 'งานล่วงเวลา',
        hours: 1,
      })
      feedbackMessage.value = `บันทึก OT ล่วงเวลาให้ ${target.name} แล้ว`
    } else if (payload.type === 'flex') {
      target.shiftType = 'flex'
      target.status = 'available'
      target.shiftLabel = payload.timeRange.includes('07:00') ? '07:00 – 16:00' : '09:00 – 18:00'
      target.shiftStart = payload.timeRange.includes('07:00') ? 420 : 540
      target.shiftEnd = payload.timeRange.includes('07:00') ? 960 : 1080
      activeOtFlex.value.unshift({
        id: `active-${nextActionSeq++}`,
        staffId: target.id,
        kind: 'flex',
        badgeLabel: 'Flex Shift',
        dateLabel: payload.dateLabel,
        timeLabel: target.shiftLabel,
        note: payload.reason || 'ปรับกะเวลาทำงานยืดหยุ่น',
        hours: 0,
      })
      feedbackMessage.value = `บันทึก Flex Shift ให้ ${target.name} แล้ว`
    } else {
      target.shiftType = 'leave'
      target.status = 'leave'
      target.leaveLabel = 'ลางาน'
      approvedLeaves.value.unshift({
        id: `leave-app-${nextActionSeq++}`,
        staffId: target.id,
        leaveType: 'ลางานที่ผู้จัดการบันทึก',
        dateLabel: payload.dateLabel,
        shortDay: '24',
        shortMonth: 'พ.ย.',
        scheduleStatus: 'บล็อกตารางตามช่วงเวลาแล้ว',
        note: payload.reason || 'บันทึกโดยผู้จัดการ',
      })
      feedbackMessage.value = `บันทึกวันลาของ ${target.name} และบล็อกตารางแล้ว`
    }
  }

  return {
    state: {
      interpreters,
      interpreterMap,
      activeTab,
      searchQuery,
      shiftFilter,
      statusFilter,
      selectedId,
      activeOtFlex,
      approvedLeaves,
      feedbackMessage,
      teamOtLimit,
    },
    views: {
      filteredInterpreters,
      selectedInterpreter,
      selectedQueues,
      otHoursApproved,
      otTimelineRows,
    },
    actions: {
      saveInterpreter,
      deleteInterpreter,
      saveShiftOrLeave,
    },
  }
}
