import { computed, ref } from 'vue'
import { customerSwatches, initialsFor } from '../shared/scheduleData'
import {
  buildInitialInterpreters,
  initialActiveOtFlex,
  initialApprovedLeaves,
  initialLeaveRequests,
  initialOtRequests,
  staffTodayQueues,
} from './managementSeedData'

export function useInterpreterManagement() {
  // === สถานะหลักของข้อมูลล่าม OT/Flex และวันลา ===
  const interpreters = ref(buildInitialInterpreters())
  const activeTab = ref('directory')
  const searchQuery = ref('')
  const shiftFilter = ref('all')
  const statusFilter = ref('all')
  const selectedId = ref('kai')

  const otRequests = ref(initialOtRequests.map(item => ({ ...item })))
  const activeOtFlex = ref(initialActiveOtFlex.map(item => ({ ...item })))
  const leaveRequests = ref(initialLeaveRequests.map(item => ({ ...item })))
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
      title: `คิวงานล่าม (${target.langPair || 'EN ↔ TH'})`,
    }))
  })

  const otHoursApproved = computed(() =>
    activeOtFlex.value
      .filter(item => item.kind === 'ot')
      .reduce((sum, item) => sum + (item.hours || 0), 0),
  )

  const otHoursPending = computed(() =>
    otRequests.value.reduce((sum, item) => sum + (item.hours || 0), 0),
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
    return rows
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
      langPair: 'EN ↔ TH',
      roleLabel: 'ล่ามภาษาอังกฤษ–ไทย',
      annualLeave: { left: 10, total: 10 },
      personalLeave: { left: 6, total: 6 },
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
    otRequests.value = otRequests.value.filter(item => item.staffId !== id)
    activeOtFlex.value = activeOtFlex.value.filter(item => item.staffId !== id)
    leaveRequests.value = leaveRequests.value.filter(item => item.staffId !== id)
    approvedLeaves.value = approvedLeaves.value.filter(item => item.staffId !== id)
    if (selectedId.value === id) {
      selectedId.value = interpreters.value[0]?.id ?? ''
    }
    if (target) {
      feedbackMessage.value = `นำรายชื่อ ${target.name} ออกจากศูนย์ล่ามเรียบร้อยแล้ว`
    }
  }

  // === จัดการ OT / Flex และวันลา ===
  function approveOtRequest(reqId) {
    const req = otRequests.value.find(item => item.id === reqId)
    if (!req) return
    otRequests.value = otRequests.value.filter(item => item.id !== reqId)
    activeOtFlex.value.unshift({
      id: `active-${nextActionSeq++}`,
      staffId: req.staffId,
      kind: 'ot',
      badgeLabel: 'OT ล่วงเวลา',
      dateLabel: req.dateLabel,
      timeLabel: req.timeLabel,
      note: req.reason,
      hours: req.hours,
    })
    const target = interpreterMap.value[req.staffId]
    if (target) {
      target.shiftType = 'ot'
      target.otInfo = { start: 1020, end: 1140, title: 'OT · ล่วงเวลา', note: req.reason, hours: req.hours }
      feedbackMessage.value = `อนุมัติ OT ของ ${target.name} (${req.timeLabel}) เรียบร้อยแล้ว`
    }
  }

  function approveLeaveRequest(reqId) {
    const req = leaveRequests.value.find(item => item.id === reqId)
    if (!req) return
    leaveRequests.value = leaveRequests.value.filter(item => item.id !== reqId)
    approvedLeaves.value.unshift({
      id: `leave-app-${nextActionSeq++}`,
      staffId: req.staffId,
      leaveType: req.leaveType,
      dateLabel: req.dateLabel,
      shortDay: req.shortDay,
      shortMonth: req.shortMonth,
      scheduleStatus: 'บล็อกตารางตามช่วงเวลาแล้ว',
      note: req.reason,
    })
    const target = interpreterMap.value[req.staffId]
    if (target) {
      feedbackMessage.value = `อนุมัติวันลาของ ${target.name} (${req.dateLabel}) เรียบร้อยแล้ว`
    }
  }

  function rejectLeaveRequest(reqId) {
    const req = leaveRequests.value.find(item => item.id === reqId)
    leaveRequests.value = leaveRequests.value.filter(item => item.id !== reqId)
    const target = req ? interpreterMap.value[req.staffId] : null
    if (target) {
      feedbackMessage.value = `ปฏิเสธคำขอวันลาของ ${target.name} แล้ว`
    }
  }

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
      otRequests,
      activeOtFlex,
      leaveRequests,
      approvedLeaves,
      feedbackMessage,
      teamOtLimit,
    },
    views: {
      filteredInterpreters,
      selectedInterpreter,
      selectedQueues,
      otHoursApproved,
      otHoursPending,
      otTimelineRows,
    },
    actions: {
      saveInterpreter,
      deleteInterpreter,
      approveOtRequest,
      approveLeaveRequest,
      rejectLeaveRequest,
      saveShiftOrLeave,
    },
  }
}
