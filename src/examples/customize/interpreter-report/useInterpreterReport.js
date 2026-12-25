import { computed, ref } from 'vue'
import { createTranslator, customizeLocale } from '../shared/customizeLocale.js'
import { addDays, dateKey, getThaiNow, parseDateKey, startOfWeek } from '../shared/dateUtils.js'
import { getLocalizedMeetingService, sameId, toClock, withStaffDefaults } from '../shared/scheduleHelpers.js'
import { useActionRunner, useHydrate } from '../shared/usePageData.js'
import { defaultThresholds, normalizeMovableQueue, normalizeReportData } from './reportHelpers.js'
import { buildCsv, buildReport, dailyLoad, dailyTone, formatNumber, shiftTagFor } from './reportMetrics.js'

const t = createTranslator('useInterpreterReport')

const shiftKey = (key, days) => dateKey(addDays(parseDateKey(key), days))

/**
 * State และการบันทึกของหน้ารายงานชั่วโมงปฏิบัติงานล่าม
 * @param {object} props  props ของ InterpreterReport.vue
 * @param {{ emit: Function, notify: (severity: 'success' | 'info' | 'error', message: string) => void }} options
 */
export function useInterpreterReport(props, { emit, notify }) {
  // === ข้อมูลจาก API (คัดลอกเข้า state แล้วอัปเดตเมื่อย้ายคิวสำเร็จ) ===
  const people = ref([])
  const data = ref(normalizeReportData(null))
  const movableQueues = ref([])
  const dayKey = ref('')
  const selectedIds = ref([])

  const todayKey = computed(() => props.today || getThaiNow().dateKey)
  const thresholds = computed(() => ({ ...defaultThresholds, ...props.thresholds }))

  // วันที่จะเปิดหลังโหลดสัปดาห์ใหม่ ('first' | 'last') เมื่อเลื่อนวันข้ามสัปดาห์
  let pendingDay = null

  function pickDay(days) {
    if (pendingDay === 'first') return days[0] ?? ''
    if (pendingDay === 'last') return days.at(-1) ?? ''
    if (days.includes(dayKey.value)) return dayKey.value
    return days.includes(todayKey.value) ? todayKey.value : days.at(-1) ?? ''
  }

  function hydrate() {
    const hadAllSelected = selectedIds.value.length === people.value.length
    people.value = (props.staffList ?? []).map(withStaffDefaults)
    data.value = normalizeReportData(props.reportData)
    movableQueues.value = (props.movableQueues ?? []).map(normalizeMovableQueue)
    dayKey.value = pickDay(data.value.weekly.days)
    pendingDay = null
    const allIds = people.value.map(person => person.id)
    const kept = selectedIds.value.filter(id => allIds.includes(id))
    selectedIds.value = hadAllSelected || !kept.length ? allIds : kept
  }
  hydrate()
  useHydrate(props, ['staffList', 'reportData', 'movableQueues'], hydrate)

  const { pending, runAction } = useActionRunner(
    () => props.actions,
    ['reassignQueue'],
    detail => {
      notify('error', t('actionFailedNotice'))
      emit('action-error', detail)
    },
  )

  // === ช่วงเวลาและตัวรายงาน ===
  const period = ref(props.initialPeriod)
  const days = computed(() => data.value.weekly.days)
  const dayIndex = computed(() => days.value.indexOf(dayKey.value))

  const report = computed(() => buildReport(period.value, {
    data: data.value,
    staffList: people.value,
    selectedIds: selectedIds.value,
    dayKey: dayKey.value,
    todayKey: todayKey.value,
    thresholds: thresholds.value,
    locale: customizeLocale.value,
  }))

  /** ช่วงวันที่ก่อนหน้า / ถัดไปของรายงานที่กำลังเปิด */
  function rangeAt(step) {
    if (period.value === 'monthly') {
      const base = parseDateKey(`${data.value.monthly.monthKey || todayKey.value.slice(0, 7)}-01`)
      const start = new Date(base.getFullYear(), base.getMonth() + step, 1)
      const end = new Date(base.getFullYear(), base.getMonth() + step + 1, 0)
      return { startDateKey: dateKey(start), endDateKey: dateKey(end) }
    }
    const monday = dateKey(startOfWeek(parseDateKey(days.value[0] ?? todayKey.value)))
    const lastDay = days.value.at(-1) ?? shiftKey(monday, 4)
    return { startDateKey: shiftKey(monday, step * 7), endDateKey: shiftKey(lastDay, step * 7) }
  }

  const hasDayAt = step => period.value === 'daily' && Boolean(days.value[dayIndex.value + step])
  const canPrev = computed(() => hasDayAt(-1) || (props.navigable && period.value !== 'all'))
  const canNext = computed(() => hasDayAt(1)
    || (props.navigable && period.value !== 'all' && rangeAt(1).startDateKey <= todayKey.value))

  function shiftRange(step) {
    if (hasDayAt(step)) {
      dayKey.value = days.value[dayIndex.value + step]
      return
    }
    if (!(step < 0 ? canPrev.value : canNext.value)) return
    pendingDay = step < 0 ? 'last' : 'first'
    emit('range-change', { period: period.value, ...rangeAt(step) })
  }

  function setSelectedIds(ids) {
    // ป้องกันรายงานว่าง: ถ้าเอาออกหมดให้กลับไปเลือกทุกคน
    selectedIds.value = ids.length ? ids : people.value.map(person => person.id)
  }

  // === Drawer จัดการคิวของล่ามที่เลือก ===
  const drawerVisible = ref(false)
  const activePersonId = ref(null)

  const findPerson = id => people.value.find(person => sameId(person.id, id)) ?? null
  const loadOf = person => dailyLoad(person, { weekly: data.value.weekly, dayIndex: dayIndex.value, dayKey: dayKey.value })
  const queuesOf = id => movableQueues.value.filter(queue => sameId(queue.staffId, id) && queue.dateKey === dayKey.value)

  const activePersonSummary = computed(() => {
    const person = findPerson(activePersonId.value)
    if (!person) return null
    const load = loadOf(person)
    const tag = shiftTagFor(person, load)
    const otCount = load.ot ? 1 : 0
    const isFuture = dayKey.value > todayKey.value
    const provided = data.value.weekly.completedQueues[person.id]?.[dayIndex.value]
    const completed = provided ?? (isFuture ? 0 : Math.max(0, load.queues - queuesOf(person.id).length - otCount))
    const parts = [
      t('totalQueues', { count: load.queues }),
      t('completedQueues', { count: completed }),
      t('upcomingQueues', { count: Math.max(0, load.queues - completed - otCount) }),
    ]
    if (otCount) parts.push(`OT ${otCount}`)
    return {
      id: person.id,
      person,
      hours: load.hours,
      onLeave: load.onLeave,
      tone: dailyTone(load.hours, thresholds.value),
      shiftTag: tag.isRegular ? null : tag,
      breakdownText: parts.join(' · '),
    }
  })

  function candidatesFor(queue) {
    const allowed = queue.candidates
    return people.value
      .filter(person => !sameId(person.id, queue.staffId))
      .filter(person => !allowed || allowed.some(id => sameId(id, person.id)))
      .map(person => ({ person, load: loadOf(person) }))
      .filter(({ load }) => !load.onLeave)
      .map(({ person, load }) => ({ person, currentHours: load.hours }))
      .sort((a, b) => a.currentHours - b.currentHours)
  }

  const activePersonQueues = computed(() => (
    activePersonId.value == null
      ? []
      : queuesOf(activePersonId.value).map(queue => ({
        ...queue,
        service: getLocalizedMeetingService(queue.service, customizeLocale.value),
        timeRange: `${toClock(queue.start)} – ${toClock(queue.end)}`,
        candidateOptions: candidatesFor(queue),
      }))
  ))

  function openDrawer(personId) {
    activePersonId.value = personId
    drawerVisible.value = true
  }

  // === ย้ายคิว ===
  /** ย้ายชั่วโมงของคิวจากล่ามเดิมไปล่ามใหม่ ให้ตัวเลขทุกตารางตรงกันโดยไม่ต้องโหลดใหม่ */
  function moveHours(queue, toStaffId) {
    const { weekly, monthly } = data.value
    const add = (map, id, index, delta) => {
      if (index < 0) return
      map[id] ??= []
      map[id][index] = Math.max(0, (Number(map[id][index]) || 0) + delta)
    }
    const dayAt = weekly.days.indexOf(queue.dateKey)
    const weekAt = monthly.weeks.findIndex(week => week.start <= queue.dateKey && queue.dateKey <= week.end)
    for (const [id, sign] of [[queue.staffId, -1], [toStaffId, 1]]) {
      add(weekly.hours, id, dayAt, sign * queue.hours)
      add(weekly.queues, id, dayAt, sign)
      add(monthly.hours, id, weekAt, sign * queue.hours)
    }
  }

  async function reassignQueue({ queueId, toStaffId }) {
    const queue = movableQueues.value.find(item => sameId(item.id, queueId))
    const from = findPerson(queue?.staffId)
    const to = findPerson(toStaffId)
    if (!queue || !to) return
    const payload = { queueId: queue.id, fromStaffId: queue.staffId, toStaffId: to.id, hours: queue.hours }
    const { ok } = await runAction('reassignQueue', payload)
    if (!ok) return
    moveHours(queue, to.id)
    movableQueues.value = movableQueues.value.map(item => (item.id === queue.id ? { ...item, staffId: to.id } : item))
    notify('success', t('reassignedMsg', {
      service: getLocalizedMeetingService(queue.service, customizeLocale.value),
      hours: formatNumber(queue.hours),
      from: from?.name ?? '–',
      to: to.name,
    }))
    emit('queue-reassigned', payload)
  }

  /** เปิด Drawer ของล่ามที่ชั่วโมงมากที่สุด หรือแจ้งเตือนเมื่อสมดุลแล้ว */
  function balanceSchedule() {
    const overloaded = report.value.table.rows.find(row => row.cells.action?.highlight)
    if (overloaded) openDrawer(overloaded.id)
    else notify('info', t('alreadyBalancedMsg', { max: thresholds.value.dailyHigh }))
  }

  function handleQuickAction(kind) {
    drawerVisible.value = false
    if (kind === 'shift') emit('open-shift', { staffId: activePersonId.value })
    else emit('open-schedule', { dateKey: dayKey.value, staffId: activePersonId.value })
  }

  // === ส่งออก CSV ===
  function csvRange() {
    if (period.value === 'daily') return dayKey.value
    if (period.value === 'weekly') return [days.value[0], days.value.at(-1)].filter(Boolean).join('_')
    if (period.value === 'monthly') return data.value.monthly.monthKey
    const months = data.value.allTime.monthlyTotals
    return [months[0]?.monthKey, months.at(-1)?.monthKey].filter(Boolean).join('_')
  }

  function exportCsv() {
    const fileName = `${['interpreter-report', period.value, csvRange()].filter(Boolean).join('-')}.csv`
    const url = URL.createObjectURL(new Blob([buildCsv(report.value.table)], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    link.click()
    URL.revokeObjectURL(url)
    notify('success', t('exportedMsg', { fileName, rows: report.value.table.rows.length }))
  }

  return {
    state: { period, dayKey, selectedIds, drawerVisible, pending },
    views: { report, thresholds, canPrev, canNext, people, activePersonSummary, activePersonQueues },
    commands: { shiftRange, setSelectedIds, openDrawer, reassignQueue, balanceSchedule, handleQuickAction, exportCsv },
  }
}
