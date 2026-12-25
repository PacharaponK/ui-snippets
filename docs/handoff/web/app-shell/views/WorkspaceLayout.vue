<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import WorkspaceAppShell from '@/components/workspace-app-shell/WorkspaceAppShell.vue'
import { fetchShell, shellActions } from '@/services/shellService.js'

const route = useRoute()
const router = useRouter()

// ชื่อ route ตั้งให้ตรงกับรหัสเมนู จึงแสดงเฉพาะเมนูของหน้าที่มี route แล้ว (เพิ่ม route = เมนูขึ้นเอง)
const navIds = ['schedule', 'manage', 'reports', 'feedback', 'settings', 'bookings', 'evaluate']
const visibleNav = navIds.filter(id => router.hasRoute(id))
const activeNav = computed(() => String(route.name ?? ''))

const data = ref(null)
const isLoading = ref(true)

onMounted(async () => {
  try {
    data.value = await fetchShell()
  } catch {
    data.value = null   // โหลดไม่สำเร็จ: ยังเปิดหน้าได้ แต่ไม่มีชื่อผู้ใช้และแจ้งเตือน
  } finally {
    isLoading.value = false
  }
})
</script>

<template>
  <WorkspaceAppShell
    full-page
    :loading="isLoading"
    :user="data?.user"
    :role="data?.role ?? 'customer'"
    :active-nav="activeNav"
    :visible-nav="visibleNav"
    :notifications="data?.notifications"
    :actions="shellActions"
    @navigate="id => router.push({ name: id })"
  >
    <RouterView />
  </WorkspaceAppShell>
</template>
