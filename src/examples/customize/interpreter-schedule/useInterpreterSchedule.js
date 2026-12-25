import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { normalizeEntry, normalizeLunch } from '../appointment-calendar/scheduleLayout.js'
import { getThaiNow } from '../shared/dateUtils.js'
import { statusItems, withStaffDefaults } from '../shared/scheduleHelpers.js'
import { buildSchedulePeriod, countEntries, monthGridRange } from './scheduleStats.js'

/**
 * State ที่ใช้ร่วมกันระหว่าง KPI, ปฏิทินย่อ, ตัวกรอง และตารางหลัก (การบันทึกอยู่ใน useCalendarSchedule)
 * @param {object} props  props ของ InterpreterSchedule.vue
 * @param {{ emit: Function }} options
 */
export function useInterpreterSchedule(props, { emit }) {
  const now = ref(getThaiNow().date)
  let clock
  onMounted(() => {
    clock = setInterval(() => { now.value = getThaiNow().date }, 60_000)
  })
  onUnmounted(() => clearInterval(clock))

  const startDate = props.initialDate ?? now.value
  const selectedDate = ref(new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate()))
  const roleMode = ref(props.initialRole)
  const viewMode = ref(props.initialView)
  const activeFilters = ref(null)
  const sidebarOpen = ref(props.initialSidebarOpen)
  const isBalancePreview = ref(false)

  watch(() => props.initialRole, next => {
    if (next && next !== roleMode.value) roleMode.value = next
  })

  watch(() => props.initialSidebarOpen, next => {
    sidebarOpen.value = next
  })

  // === ช่วงวันที่ที่ต้องโหลด: แจ้งตอนเปิดหน้าและทุกครั้งที่เปลี่ยนเดือน ===
  const loadRange = computed(() => monthGridRange(selectedDate.value))
  watch(() => loadRange.value.startDateKey, () => emit('range-change', { ...loadRange.value }), { immediate: true })

  // === ข้อมูลล่าสุด (รวมรายการที่เพิ่งบันทึก) ใช้คำนวณ KPI และจำนวนในตัวกรอง ===
  const liveEntries = ref(props.entries)
  watch(() => props.entries, next => { liveEntries.value = next })

  const people = computed(() => props.staffList.map(withStaffDefaults))
  const normalizedEntries = computed(() => {
    const staffMap = Object.fromEntries(people.value.map(person => [person.id, person]))
    return liveEntries.value.map(entry => normalizeEntry(entry, { staffMap, currentUser: props.currentUser }))
  })

  // ช่วงเวลา KPI ตามมุมมองปฏิทิน (overview แสดงสรุปรายเดือน)
  const kpiPeriod = computed(() => (viewMode.value === 'overview' ? 'month' : viewMode.value))
  const showKpiRow = computed(() => props.showKpi && roleMode.value === 'manager')

  const kpiPeriods = computed(() => (showKpiRow.value
    ? [buildSchedulePeriod(kpiPeriod.value, {
        entries: normalizedEntries.value,
        staffList: people.value,
        holidayKeys: new Set(props.holidays.map(item => item?.dateKey ?? item)),
        date: selectedDate.value,
        now: now.value,
        lunch: normalizeLunch(props.lunchBreak),
        previousMonthHours: props.previousMonthHours,
      })]
    : []))

  // === ตัวกรองด้านซ้าย ===
  const entryCounts = computed(() => countEntries(normalizedEntries.value, {
    period: kpiPeriod.value,
    date: selectedDate.value,
    now: now.value,
  }))
  const filterStatuses = computed(() => statusItems.map(item => ({ ...item, count: entryCounts.value.byStatus[item.key] ?? 0 })))
  const filterStaff = computed(() => people.value.map(person => ({ ...person, count: entryCounts.value.byStaff[person.id] ?? 0 })))

  // นับจำนวนตัวกรองที่กำลังใช้งานอยู่ เพื่อแสดงป้ายแจ้งเตือนเมื่อพับแถบซ้าย
  const activeFilterCount = computed(() => {
    if (!activeFilters.value) return 0
    let count = 0
    if (activeFilters.value.searchQuery?.trim()) count += 1
    if (activeFilters.value.selectedStatuses.length < statusItems.length) count += 1
    if (activeFilters.value.selectedStaffIds.length < people.value.length) count += 1
    return count
  })

  function handleFilterChange(payload) {
    activeFilters.value = {
      searchQuery: payload.searchQuery,
      selectedStatuses: payload.selectedStatuses,
      selectedStaffIds: payload.selectedStaffIds,
    }
  }

  function toggleSidebar() {
    sidebarOpen.value = !sidebarOpen.value
  }

  return {
    state: { selectedDate, roleMode, viewMode, activeFilters, sidebarOpen, isBalancePreview, liveEntries },
    views: { kpiPeriod, showKpiRow, kpiPeriods, filterStatuses, filterStaff, activeFilterCount },
    commands: { handleFilterChange, toggleSidebar },
  }
}
