<script setup>
import { onMounted, ref } from 'vue'
import InterpreterEvaluation from '@/components/interpreter-evaluation/InterpreterEvaluation.vue'
import { evaluationActions, fetchEvaluation } from '@/services/evaluationService.js'

const data = ref(null)
const isLoading = ref(true)
const loadError = ref(false)

onMounted(async () => {
  try {
    data.value = await fetchEvaluation()
  } catch {
    loadError.value = true
  } finally {
    isLoading.value = false
  }
})
</script>

<template>
  <!-- ระยะขอบมาจาก App Shell (ถ้าไม่ใช้ App Shell ให้ใส่ class="container-fluid py-3") -->
  <div>
    <p v-if="loadError" class="alert alert-danger">โหลดข้อมูลไม่สำเร็จ</p>
    <InterpreterEvaluation
      v-else
      :loading="isLoading"
      :initial-sessions="data?.sessions"
      :criteria="data?.criteria"
      :improvement-options="data?.improvements"
      :actions="evaluationActions"
    />
  </div>
</template>
