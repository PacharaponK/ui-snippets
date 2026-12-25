<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import InterpreterReport from '@/components/interpreter-report/InterpreterReport.vue'
import { fetchMonth, fetchReport, fetchWeek, reportActions } from '@/services/reportService.js'

const router = useRouter()
const data = ref(null)
const isLoading = ref(true)
const loadError = ref(false)

const reportData = computed(() => data.value && {
  weekly: data.value.weekly,
  monthly: data.value.monthly,
  allTime: data.value.allTime,
})

let latest = 0
async function load(fetcher) {
  const request = ++latest   // กดเลื่อนเร็ว ๆ แล้วไม่ให้ผลของช่วงก่อนหน้ามาทับ
  isLoading.value = true
  loadError.value = false
  try {
    const next = await fetcher()
    if (request === latest) data.value = { ...data.value, ...next }
  } catch {
    if (request === latest) loadError.value = true
  } finally {
    if (request === latest) isLoading.value = false
  }
}

onMounted(() => load(fetchReport))

// กดเลื่อนสัปดาห์ / เดือน → โหลดเฉพาะช่วงนั้น
function changeRange({ period, startDateKey, endDateKey }) {
  load(period === 'monthly'
    ? async () => ({ monthly: await fetchMonth(startDateKey.slice(0, 7)) })
    : () => fetchWeek({ startDateKey, endDateKey }))
}

function open(name, query) {
  if (router.hasRoute(name)) router.push({ name, query })
}
</script>

<template>
  <!-- ระยะขอบมาจาก App Shell (ถ้าไม่ใช้ App Shell ให้ใส่ class="container-fluid py-3") -->
  <div>
    <p v-if="loadError" class="alert alert-danger">โหลดข้อมูลไม่สำเร็จ</p>
    <InterpreterReport
      navigable
      :loading="isLoading"
      :report-data="reportData"
      :staff-list="data?.staff"
      :movable-queues="data?.movableQueues"
      :actions="reportActions"
      @range-change="changeRange"
      @open-shift="open('manage')"
      @open-schedule="({ dateKey }) => open('schedule', { date: dateKey })"
    />
  </div>
</template>
