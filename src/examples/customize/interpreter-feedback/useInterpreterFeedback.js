import { computed, ref } from 'vue'
import { createTranslator, customizeLocale } from '../shared/customizeLocale.js'
import { withStaffDefaults } from '../shared/scheduleHelpers.js'
import {
  belongsTo,
  buildFeedbackCsv,
  formatPeriodRange,
  getScoreLegend,
  normalizePeriod,
  personFor,
} from './feedbackMetrics.js'

const t = createTranslator('useInterpreterFeedback')

// ภาพรวมแสดงความคิดเห็นล่าสุด 4 รายการ ส่วนรายบุคคลแสดงทั้งหมดของคนนั้น
const LATEST_COMMENT_COUNT = 4

/**
 * State ของหน้าสรุปผลประเมิน (อ่านอย่างเดียว ไม่มีการบันทึก)
 * @param {object} props  props ของ InterpreterFeedback.vue
 * @param {{ emit: Function, notify: (severity: 'success', message: string) => void }} options
 */
export function useInterpreterFeedback(props, { emit, notify }) {
  // === ช่วงเวลาที่เลือกและข้อมูลล่าม ===
  const staffById = computed(() =>
    Object.fromEntries(props.staffList.map(person => [person.id, withStaffDefaults(person)])),
  )
  const periodStep = ref(props.initialPeriodIndex)

  const lastPeriodIndex = computed(() => props.periods.length - 1)
  const periodIndex = computed(() => (
    periodStep.value < 0 ? lastPeriodIndex.value : Math.min(periodStep.value, lastPeriodIndex.value)
  ))
  const currentPeriod = computed(() => normalizePeriod(props.periods[periodIndex.value]))
  const periodLabel = computed(() => {
    const { months } = currentPeriod.value
    return months.length
      ? t('periodLabel', { range: formatPeriodRange(months, customizeLocale.value), count: months.length })
      : '–'
  })
  const canPrev = computed(() => periodIndex.value > 0)
  const canNext = computed(() => periodIndex.value < lastPeriodIndex.value)
  const scoreLegend = computed(() => getScoreLegend(customizeLocale.value))

  const enrichedRows = computed(() =>
    currentPeriod.value.rows.map(row => ({ ...row, person: personFor(row, staffById.value) })),
  )

  // === ล่ามที่เลือกจากตาราง (null = ภาพรวมทั้งทีม) ===
  const selectedStaffId = ref(null)
  const selectedRow = computed(() => enrichedRows.value.find(row => belongsTo(row, selectedStaffId.value)) ?? null)

  const visibleComments = computed(() => {
    const comments = currentPeriod.value.comments.map(item => ({ ...item, person: personFor(item, staffById.value) }))
    return selectedRow.value
      ? comments.filter(item => belongsTo(item, selectedRow.value.staffId))
      : comments.slice(0, LATEST_COMMENT_COUNT)
  })

  // === เลื่อนช่วงและส่งออก CSV ===
  function shiftPeriod(step) {
    periodStep.value = Math.min(Math.max(periodIndex.value + step, 0), lastPeriodIndex.value)
    emit('period-change', { index: periodIndex.value, key: currentPeriod.value.key, months: currentPeriod.value.months })
  }

  function exportCsv() {
    const csv = buildFeedbackCsv(currentPeriod.value, staffById.value)
    const fileName = `interpreter-feedback-${currentPeriod.value.key}.csv`
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    link.click()
    URL.revokeObjectURL(url)
    notify('success', t('exportNotice', { fileName, count: enrichedRows.value.length }))
  }

  return {
    state: { selectedStaffId },
    views: {
      currentPeriod,
      periodLabel,
      canPrev,
      canNext,
      scoreLegend,
      enrichedRows,
      selectedRow,
      visibleComments,
    },
    commands: { shiftPeriod, exportCsv },
  }
}
