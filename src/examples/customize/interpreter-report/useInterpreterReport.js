import { computed, ref } from 'vue'
import { staff } from '../shared/scheduleData'
import { buildCsv, buildReport } from './reportMetrics'
import { reportStaffOrder, weeklyReport } from './reportSeedData'

// === Composable หลักของหน้ารายงานชั่วโมงปฏิบัติงานล่าม ===
export function useInterpreterReport({ initialPeriod = 'daily' } = {}) {
  const staffById = Object.fromEntries(staff.map((person) => [person.id, person]))
  const interpreterOptions = reportStaffOrder.map((id) => staffById[id]).filter(Boolean)

  // === State ===
  const period = ref(initialPeriod)
  const dayIndex = ref(weeklyReport.defaultDayIndex)
  const selectedIds = ref(interpreterOptions.map((person) => person.id))
  const feedbackMessage = ref('')

  // === Views ===
  const report = computed(() => buildReport(period.value, {
    staffById,
    selectedIds: selectedIds.value,
    dayIndex: dayIndex.value,
  }))

  // ข้อมูลตัวอย่างเลื่อนได้เฉพาะรายวัน (จ.–ศ. ของสัปดาห์ที่ 48)
  const canPrev = computed(() => period.value === 'daily' && dayIndex.value > 0)
  const canNext = computed(() => period.value === 'daily' && dayIndex.value < weeklyReport.days.length - 1)

  // === Actions ===
  function shiftRange(step) {
    if (period.value !== 'daily') return
    dayIndex.value = Math.min(Math.max(dayIndex.value + step, 0), weeklyReport.days.length - 1)
  }

  function setSelectedIds(ids) {
    // ป้องกันรายงานว่าง: ถ้าเอาออกหมดให้กลับไปเลือกทุกคน
    selectedIds.value = ids.length ? ids : interpreterOptions.map((person) => person.id)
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
    state: { period, dayIndex, selectedIds, feedbackMessage },
    views: { report, canPrev, canNext, interpreterOptions },
    actions: { shiftRange, setSelectedIds, exportCsv },
  }
}
