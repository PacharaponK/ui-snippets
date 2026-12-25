<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import InterpreterManagement from '@/components/interpreter-management/InterpreterManagement.vue'
import { fetchManagement, managementActions } from '@/services/managementService.js'

const router = useRouter()
const data = ref(null)
const isLoading = ref(true)
const loadError = ref(false)

onMounted(async () => {
  try {
    data.value = await fetchManagement()
  } catch {
    loadError.value = true
  } finally {
    isLoading.value = false
  }
})

// ปุ่ม "ดูตารางจองล่าม" → เปิดหน้าตารางนัดหมาย (ย้ายหน้านั้นมาแล้วจึงจะเปิดได้)
function openSchedule({ dateKey }) {
  if (router.hasRoute('schedule')) router.push({ name: 'schedule', query: dateKey ? { date: dateKey } : {} })
}
</script>

<template>
  <!-- ระยะขอบมาจาก App Shell (ถ้าไม่ใช้ App Shell ให้ใส่ class="container-fluid py-3") -->
  <div>
    <p v-if="loadError" class="alert alert-danger">โหลดข้อมูลไม่สำเร็จ</p>
    <InterpreterManagement
      v-else
      :loading="isLoading"
      :initial-interpreters="data?.interpreters"
      :initial-ot-flex="data?.otFlex"
      :initial-leaves="data?.leaves"
      :today-queues="data?.todayQueues"
      :weekly-ot-limit="data?.weeklyOtLimit"
      :actions="managementActions"
      @view-schedule="openSchedule"
    />
  </div>
</template>
