<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import InterpreterSchedule from '@/components/interpreter-schedule/InterpreterSchedule.vue'
import { parseDateKey } from '@/components/shared/dateUtils.js'
import { fetchScheduleOptions, fetchScheduleRange, scheduleActions } from '@/services/scheduleService.js'

const route = useRoute()
// เปิดวันที่จากลิงก์ เช่น /schedule?date=2026-12-24
const initialDate = route.query.date ? parseDateKey(route.query.date) : null

const options = ref(null)
const data = ref(null)
const isLoading = ref(true)
const loadError = ref(false)

// ปฏิทินส่ง range-change ตอนเปิดหน้าและทุกครั้งที่เปลี่ยนเดือน จึงไม่ต้องโหลดใน onMounted
let latest = 0
async function loadRange(range) {
  const request = ++latest   // เลื่อนเดือนเร็ว ๆ แล้วไม่ให้ผลของเดือนก่อนหน้ามาทับ
  isLoading.value = true
  loadError.value = false
  try {
    options.value ??= await fetchScheduleOptions()
    const next = await fetchScheduleRange(range)
    if (request === latest) data.value = next
  } catch {
    if (request === latest) loadError.value = true
  } finally {
    if (request === latest) isLoading.value = false
  }
}
</script>

<template>
  <!-- ระยะขอบมาจาก App Shell (ถ้าไม่ใช้ App Shell ให้ใส่ class="container-fluid py-3") -->
  <div>
    <p v-if="loadError" class="alert alert-danger">โหลดข้อมูลไม่สำเร็จ</p>
    <InterpreterSchedule
      :loading="isLoading"
      :entries="data?.entries"
      :staff-list="data?.staff"
      :holidays="options?.holidays"
      :lunch-break="options?.lunchBreak"
      :topics="options?.topics"
      :departments="options?.departments"
      :current-user="options?.currentUser"
      :initial-role="options?.role ?? 'customer'"
      :initial-date="initialDate"
      :show-role-switch="false"
      :actions="scheduleActions"
      @range-change="loadRange"
    />
  </div>
</template>
