import { computed, ref } from 'vue'
import { createTranslator, customizeLocale } from '../shared/customizeLocale.js'
import { getLocalizedMeetingService, staff } from '../shared/scheduleData.js'
import { buildCsv, buildReport, dailyTone, formatNumber } from './reportMetrics.js'
import { getLocalizedWeeklyMeta, initialDailyMovableQueues, reportStaffOrder, weeklyReport } from './reportSeedData.js'

const t = createTranslator({
  flexShift: { th: 'Flex Shift', en: 'Flex Shift', ja: 'フレックス' },
  totalQueues: { th: '{count} คิวทั้งหมด', en: '{count} total queues', ja: '全{count}件' },
  completedQueues: { th: 'เสร็จสิ้น {count}', en: '{count} completed', ja: '完了 {count}' },
  upcomingQueues: { th: 'กำลังจะเริ่ม {count}', en: '{count} upcoming', ja: '予定 {count}' },
  reassignedMsg: {
    th: 'ย้ายคิว "{service}" ({hours} ชม.) จาก {from} ให้ {to} แล้ว',
    en: 'Reassigned "{service}" ({hours} hrs) from {from} to {to}',
    ja: '「{service}」({hours}時間) を {from} から {to} に引き継ぎました',
  },
  openedBalanceMsg: {
    th: 'เปิดหน้าต่างปรับสมดุลคิวของ {name} แล้ว',
    en: 'Opened workload balancer for {name}',
    ja: '{name} の負荷調整パネルを開きました',
  },
  alreadyBalancedMsg: {
    th: 'ตารางปฏิบัติงานอยู่ในเกณฑ์สมดุลแล้ว (ไม่มีล่ามภาระงานสูงเกิน 7 ชม.)',
    en: 'Schedule is already balanced (no interpreter above 7 hrs)',
    ja: 'スケジュールはすでに均衡しています (7時間超の通訳者なし)',
  },
  quickShiftMsg: {
    th: 'ไปยังหน้าจัดการกะ / OT / วันลาของ {name}',
    en: 'Navigated to Shift / OT / Leave settings for {name}',
    ja: '{name} のシフト・残業・休暇管理へ移動しました',
  },
  quickScheduleMsg: {
    th: 'เปิดตารางรายวันเต็มจอสำหรับ {range}',
    en: 'Opened full-screen daily schedule for {range}',
    ja: '{range} の日次スケジュールを全画面で開きました',
  },
  exportedMsg: {
    th: 'ส่งออก {fileName} แล้ว ({rows} แถว)',
    en: 'Exported {fileName} ({rows} rows)',
    ja: '{fileName} を出力しました ({rows}行)',
  },
})

// === Composable หลักของหน้ารายงานชั่วโมงปฏิบัติงานล่าม ===
export function useInterpreterReport({ initialPeriod = 'daily' } = {}) {
  const staffById = Object.fromEntries(staff.map((person) => [person.id, person]))
  const interpreterOptions = reportStaffOrder.map((id) => staffById[id]).filter(Boolean)

  // === State ===
  const period = ref(initialPeriod)
  const dayIndex = ref(weeklyReport.defaultDayIndex)
  const selectedIds = ref(interpreterOptions.map((person) => person.id))
  const feedbackState = ref(null)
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
    locale: customizeLocale.value,
  }))

  const feedbackMessage = computed({
    get() {
      const state = feedbackState.value
      if (!state) return ''
      const params = { ...state.params }
      if (state.rawService) {
        params.service = getLocalizedMeetingService(state.rawService, customizeLocale.value)
      }
      if (state.useRange) {
        params.range = report.value.rangeLabel
      }
      return t(state.key, params)
    },
    set(value) {
      if (!value) feedbackState.value = null
    },
  })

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
    const locale = customizeLocale.value
    const weeklyMeta = getLocalizedWeeklyMeta(locale)
    const raw = weeklyReport.hours[id]?.[dayIndex.value]
    const onLeave = raw == null
    const hours = currentHoursFor(id)
    const baseQueues = weeklyReport.queues[id]?.[dayIndex.value] ?? 0
    const qDelta = dayIndex.value === weeklyReport.defaultDayIndex ? (adjustments.value[id]?.queuesDelta ?? 0) : 0
    const totalQueues = onLeave ? 0 : Math.max(0, baseQueues + qDelta)
    const note = weeklyReport.shiftNotes[id]?.[dayIndex.value]
    let shiftTag = null
    if (onLeave) shiftTag = { text: weeklyMeta.leaveLabel, className: 'tone-load-high' }
    else if (note?.kind === 'ot') shiftTag = { text: note.label, className: 'tone-ot' }
    else if (person.shiftType === 'flex') shiftTag = { text: t('flexShift', null, locale), className: 'tone-info' }

    const otCount = note?.kind === 'ot' ? 1 : 0
    const movableCount = dayIndex.value === weeklyReport.defaultDayIndex
      ? movableQueues.value.filter((q) => q.staffId === id).length
      : 0
    const completedCount = id === 'kai' && dayIndex.value === weeklyReport.defaultDayIndex
      ? 2
      : Math.max(0, totalQueues - movableCount - otCount)
    const upcomingCount = Math.max(0, totalQueues - completedCount - otCount)
    const breakdownParts = [
      t('totalQueues', { count: totalQueues }, locale),
      t('completedQueues', { count: completedCount }, locale),
      t('upcomingQueues', { count: upcomingCount }, locale),
    ]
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
    const locale = customizeLocale.value
    return movableQueues.value
      .filter((queue) => queue.staffId === activePersonId.value)
      .map((queue) => ({
        ...queue,
        service: getLocalizedMeetingService(queue.service, locale),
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
    feedbackState.value = {
      key: 'reassignedMsg',
      rawService: queue.service,
      params: {
        hours: formatNumber(queue.hours),
        from: staffById[fromId]?.name,
        to: staffById[toStaffId]?.name,
      },
    }
  }

  function balanceSchedule() {
    // เปิด Drawer ของล่ามที่ชั่วโมงมากที่สุด หรือแจ้งเตือนเมื่อสมดุลแล้ว
    const overloaded = report.value.table.rows.find((row) => row.cells.action?.highlight)
    if (overloaded) {
      openDrawer(overloaded.id)
      feedbackState.value = {
        key: 'openedBalanceMsg',
        params: { name: staffById[overloaded.id]?.name },
      }
    } else {
      feedbackState.value = { key: 'alreadyBalancedMsg', params: {} }
    }
  }

  function handleQuickAction(kind) {
    const name = staffById[activePersonId.value]?.name ?? ''
    drawerVisible.value = false
    feedbackState.value = kind === 'shift'
      ? { key: 'quickShiftMsg', params: { name } }
      : { key: 'quickScheduleMsg', useRange: true, params: {} }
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
    feedbackState.value = {
      key: 'exportedMsg',
      params: { fileName, rows: report.value.table.rows.length },
    }
  }

  return {
    state: { period, dayIndex, selectedIds, feedbackMessage, drawerVisible },
    views: { report, canPrev, canNext, interpreterOptions, activePersonSummary, activePersonQueues },
    actions: { shiftRange, setSelectedIds, openDrawer, reassignQueue, balanceSchedule, handleQuickAction, exportCsv },
  }
}
