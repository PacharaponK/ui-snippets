import { computed, ref } from 'vue'
import { staff } from '../shared/scheduleData'
import { buildCsv, buildReport, dailyTone, formatNumber } from './reportMetrics'
import { initialDailyMovableQueues, reportStaffOrder, weeklyReport } from './reportSeedData'

// === Composable หลักของหน้ารายงานชั่วโมงปฏิบัติงานล่าม ===
export function useInterpreterReport({ initialPeriod = 'daily' } = {}) {
  const staffById = Object.fromEntries(staff.map((person) => [person.id, person]))
  const interpreterOptions = reportStaffOrder.map((id) => staffById[id]).filter(Boolean)

  // === State ===
  const period = ref(initialPeriod)
  const dayIndex = ref(weeklyReport.defaultDayIndex)
  const selectedIds = ref(interpreterOptions.map((person) => person.id))
  const feedbackMessage = ref('')
  const drawerVisible = ref(false)
  const activePersonId = ref(null)
  const movableQueues = ref(initialDailyMovableQueues.map((item) => ({ ...item, candidates: [...item.candidates] })))
  const adjustments = ref({})

  // === Views ===
  const report = computed(() => buildReport(period.value, {
    staffById,
    selectedIds: selectedIds.value,
    dayIndex: dayIndex.value,
    adjustments: dayIndex.value === weeklyReport.defaultDayIndex ? adjustments.value : {},
  }))

  // ข้อมูลตัวอย่างเลื่อนได้เฉพาะรายวัน (จ.–ศ. ของสัปดาห์ที่ 48)
  const canPrev = computed(() => period.value === 'daily' && dayIndex.value > 0)
  const canNext = computed(() => period.value === 'daily' && dayIndex.value < weeklyReport.days.length - 1)

  function currentHoursFor(personId) {
    const raw = weeklyReport.hours[personId]?.[dayIndex.value]
    if (raw == null) return 0
    const delta = dayIndex.value === weeklyReport.defaultDayIndex ? (adjustments.value[personId]?.hoursDelta ?? 0) : 0
    return Math.max(0, raw + delta)
  }

  const activePersonSummary = computed(() => {
    const id = activePersonId.value
    const person = id ? staffById[id] : null
    if (!person) return null
    const raw = weeklyReport.hours[id]?.[dayIndex.value]
    const onLeave = raw == null
    const hours = currentHoursFor(id)
    const baseQueues = weeklyReport.queues[id]?.[dayIndex.value] ?? 0
    const qDelta = dayIndex.value === weeklyReport.defaultDayIndex ? (adjustments.value[id]?.queuesDelta ?? 0) : 0
    const totalQueues = onLeave ? 0 : Math.max(0, baseQueues + qDelta)
    const note = weeklyReport.shiftNotes[id]?.[dayIndex.value]
    let shiftTag = null
    if (onLeave) shiftTag = { text: weeklyReport.leaveLabel, className: 'tone-load-high' }
    else if (note?.kind === 'ot') shiftTag = { text: note.label, className: 'tone-ot' }
    else if (person.shiftType === 'flex') shiftTag = { text: 'Flex Shift', className: 'tone-info' }

    const otCount = note?.kind === 'ot' ? 1 : 0
    const movableCount = dayIndex.value === weeklyReport.defaultDayIndex
      ? movableQueues.value.filter((q) => q.staffId === id).length
      : 0
    const completedCount = id === 'kai' && dayIndex.value === weeklyReport.defaultDayIndex
      ? 2
      : Math.max(0, totalQueues - movableCount - otCount)
    const upcomingCount = Math.max(0, totalQueues - completedCount - otCount)
    const breakdownParts = [`${totalQueues} คิวทั้งหมด`, `เสร็จสิ้น ${completedCount}`, `กำลังจะเริ่ม ${upcomingCount}`]
    if (otCount) breakdownParts.push(`OT ${otCount}`)

    return {
      id,
      person,
      hours,
      onLeave,
      tone: dailyTone(hours),
      shiftTag,
      breakdownText: breakdownParts.join(' · '),
    }
  })

  const activePersonQueues = computed(() => {
    if (!activePersonId.value || dayIndex.value !== weeklyReport.defaultDayIndex) return []
    return movableQueues.value
      .filter((queue) => queue.staffId === activePersonId.value)
      .map((queue) => ({
        ...queue,
        candidateOptions: queue.candidates
          .filter((cid) => cid !== activePersonId.value && staffById[cid] && weeklyReport.hours[cid]?.[dayIndex.value] != null)
          .map((cid) => ({ person: staffById[cid], currentHours: currentHoursFor(cid) }))
          .sort((a, b) => a.currentHours - b.currentHours),
      }))
  })

  // === Actions ===
  function shiftRange(step) {
    if (period.value !== 'daily') return
    dayIndex.value = Math.min(Math.max(dayIndex.value + step, 0), weeklyReport.days.length - 1)
  }

  function setSelectedIds(ids) {
    // ป้องกันรายงานว่าง: ถ้าเอาออกหมดให้กลับไปเลือกทุกคน
    selectedIds.value = ids.length ? ids : interpreterOptions.map((person) => person.id)
  }

  function openDrawer(personId) {
    activePersonId.value = personId
    drawerVisible.value = true
  }

  function reassignQueue({ queueId, toStaffId }) {
    const queue = movableQueues.value.find((item) => item.id === queueId)
    if (!queue || !staffById[toStaffId]) return
    const fromId = queue.staffId
    const next = { ...adjustments.value }
    next[fromId] = {
      hoursDelta: (next[fromId]?.hoursDelta ?? 0) - queue.hours,
      queuesDelta: (next[fromId]?.queuesDelta ?? 0) - 1,
    }
    next[toStaffId] = {
      hoursDelta: (next[toStaffId]?.hoursDelta ?? 0) + queue.hours,
      queuesDelta: (next[toStaffId]?.queuesDelta ?? 0) + 1,
    }
    adjustments.value = next
    movableQueues.value = movableQueues.value.filter((item) => item.id !== queueId)
    feedbackMessage.value = `ย้ายคิว "${queue.service}" (${formatNumber(queue.hours)} ชม.) จาก ${staffById[fromId]?.name} ให้ ${staffById[toStaffId]?.name} แล้ว`
  }

  function balanceSchedule() {
    // เปิด Drawer ของล่ามที่ชั่วโมงมากที่สุด หรือแจ้งเตือนเมื่อสมดุลแล้ว
    const overloaded = report.value.table.rows.find((row) => row.cells.action?.highlight)
    if (overloaded) {
      openDrawer(overloaded.id)
      feedbackMessage.value = `เปิดหน้าต่างปรับสมดุลคิวของ ${staffById[overloaded.id]?.name} แล้ว`
    } else {
      feedbackMessage.value = 'ตารางปฏิบัติงานอยู่ในเกณฑ์สมดุลแล้ว (ไม่มีล่ามภาระงานสูงเกิน 7 ชม.)'
    }
  }

  function handleQuickAction(kind) {
    const name = staffById[activePersonId.value]?.name ?? ''
    drawerVisible.value = false
    feedbackMessage.value = kind === 'shift'
      ? `ไปยังหน้าจัดการกะ / OT / วันลาของ ${name}`
      : `เปิดตารางรายวันเต็มจอสำหรับ ${report.value.rangeLabel}`
  }

  function exportCsv() {
    const csv = buildCsv(report.value.table)
    const fileName = `interpreter-report-${period.value}.csv`
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    link.click()
    URL.revokeObjectURL(url)
    feedbackMessage.value = `ส่งออก ${fileName} แล้ว (${report.value.table.rows.length} แถว)`
  }

  return {
    state: { period, dayIndex, selectedIds, feedbackMessage, drawerVisible },
    views: { report, canPrev, canNext, interpreterOptions, activePersonSummary, activePersonQueues },
    actions: { shiftRange, setSelectedIds, openDrawer, reassignQueue, balanceSchedule, handleQuickAction, exportCsv },
  }
}
