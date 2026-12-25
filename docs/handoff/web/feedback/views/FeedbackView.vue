<script setup>
import { computed, onMounted, ref } from 'vue'
import InterpreterFeedback from '@/components/interpreter-feedback/InterpreterFeedback.vue'
import { buildPeriods, fetchFeedbackPeriod, fetchStaff } from '@/services/feedbackService.js'

const periods = ref(buildPeriods())
const staff = ref([])
const current = ref(periods.value.length - 1)
const loadError = ref(false)
const isLoading = computed(() => !periods.value[current.value].rows && !loadError.value)

// โหลดช่วงที่เปิดดู (ช่วงที่โหลดแล้วไม่โหลดซ้ำ)
async function loadPeriod(index) {
  current.value = index
  loadError.value = false
  if (periods.value[index].rows) return
  try {
    periods.value[index] = await fetchFeedbackPeriod(periods.value[index].months)
  } catch {
    if (index === current.value) loadError.value = true
  }
}

onMounted(async () => {
  staff.value = await fetchStaff().catch(() => [])
  await loadPeriod(current.value)
})
</script>

<template>
  <!-- ระยะขอบมาจาก App Shell (ถ้าไม่ใช้ App Shell ให้ใส่ class="container-fluid py-3") -->
  <div>
    <p v-if="loadError" class="alert alert-danger">โหลดข้อมูลไม่สำเร็จ</p>
    <InterpreterFeedback
      :loading="isLoading"
      :periods="periods"
      :staff-list="staff"
      @period-change="({ index }) => loadPeriod(index)"
    />
  </div>
</template>
