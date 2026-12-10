<script setup>
import { computed, ref, watch } from 'vue'
import Avatar from 'primevue/avatar'
import Badge from 'primevue/badge'
import Button from 'primevue/button'
import Card from 'primevue/card'
import Dialog from 'primevue/dialog'
import SelectButton from 'primevue/selectbutton'
import Tag from 'primevue/tag'
import NotificationPopover from './NotificationPopover.vue'
import {
  customerNavItems,
  initialNotifications,
  keyboardShortcuts,
  managerNavItems,
} from './shellSeedData'

// === สถานะบทบาท เมนูหลัก และการแจ้งเตือน ===
const roleOptions = [
  { id: 'manager', label: 'ผู้จัดการ' },
  { id: 'customer', label: 'ลูกค้า' },
]

const roleMode = ref('manager')
const activeNavId = ref('schedule')
const notifications = ref(initialNotifications.map(item => ({ ...item })))
const helpDialogVisible = ref(false)
const notificationPopover = ref(null)

const navItems = computed(() => (roleMode.value === 'manager' ? managerNavItems : customerNavItems))
const currentNav = computed(() => navItems.value.find(item => item.id === activeNavId.value) ?? navItems.value[0])
const unreadCount = computed(() => notifications.value.filter(item => item.unread).length)

const profileUser = computed(() => (
  roleMode.value === 'manager'
    ? { name: 'Maya Patel', initials: 'MP', color: '#dcfce7', textColor: '#166534', role: 'ผู้จัดการศูนย์ล่าม' }
    : { name: 'Jordan Lee', initials: 'JL', color: '#e0e7ff', textColor: '#3730a3', role: 'ผู้จองบริการ' }
))

watch(roleMode, () => {
  activeNavId.value = 'schedule'
})

function toggleNotifications(event) {
  notificationPopover.value?.toggle(event)
}

function markNotificationRead(id) {
  const target = notifications.value.find(item => item.id === id)
  if (target) target.unread = false
}

function markAllRead() {
  notifications.value.forEach(item => {
    item.unread = false
  })
}

function openManagementFromNotifications() {
  roleMode.value = 'manager'
  activeNavId.value = 'manage'
}
</script>

<template>
  <section class="workspace-app-shell border rounded-3 overflow-hidden bg-body-tertiary w-100" aria-label="โครงสร้างระบบหลัก">
    <!-- Global Topbar -->
    <header class="shell-topbar d-flex align-items-center justify-content-between gap-2 text-white pe-3" style="background: #0f172a; min-height: 3.75rem">
      <div class="d-flex align-items-center gap-3 min-w-0">
        <div
          class="d-flex align-items-center justify-content-center fw-bold text-white flex-shrink-0"
          style="width: 4.5rem; height: 3.75rem; background: #4f46e5"
        >
          AM
        </div>
        <span class="fw-semibold text-truncate" style="font-size: 0.95rem">{{ currentNav.breadcrumb }}</span>
      </div>

      <div class="d-flex align-items-center flex-wrap gap-2">
        <SelectButton
          v-model="roleMode"
          :options="roleOptions"
          option-label="label"
          option-value="id"
          :allow-empty="false"
          size="small"
          aria-label="สลับบทบาทผู้ใช้งาน"
        />

        <div class="position-relative">
          <Button
            type="button"
            size="small"
            severity="secondary"
            class="border-0 text-white"
            style="background: #1e293b"
            aria-label="การแจ้งเตือน"
            @click="toggleNotifications"
          >
            <template #icon><i class="bi bi-bell" aria-hidden="true"></i></template>
          </Button>
          <Badge
            v-if="unreadCount"
            :value="unreadCount"
            severity="danger"
            size="small"
            class="position-absolute top-0 start-100 translate-middle"
          />
        </div>

        <Button
          type="button"
          size="small"
          severity="secondary"
          class="border-0 text-white"
          style="background: #1e293b"
          aria-label="คีย์ลัดและศูนย์ช่วยเหลือ"
          @click="helpDialogVisible = true"
        >
          <template #icon><i class="bi bi-question-circle" aria-hidden="true"></i></template>
        </Button>

        <div class="d-flex align-items-center gap-2 rounded-2 px-2 py-1" style="background: #1e293b">
          <Avatar
            :label="profileUser.initials"
            shape="circle"
            :style="{ width: '1.65rem', height: '1.65rem', fontSize: '0.62rem', fontWeight: '700', backgroundColor: profileUser.color, color: profileUser.textColor }"
          />
          <span class="small fw-medium text-white d-none d-sm-inline">{{ profileUser.name }}</span>
        </div>
      </div>
    </header>

    <!-- Body: App Sidebar + Workspace Canvas -->
    <div class="d-flex" style="min-height: 22rem">
      <nav class="shell-sidebar d-flex flex-column align-items-center gap-2 bg-white border-end py-3 flex-shrink-0" style="width: 4.5rem" aria-label="เมนูหลัก">
        <button
          v-for="item in navItems"
          :key="item.id"
          type="button"
          class="position-relative d-flex flex-column align-items-center justify-content-center gap-1 border-0 rounded-3 px-1 py-2 w-75"
          :class="activeNavId === item.id ? 'bg-primary-subtle text-primary fw-semibold' : 'bg-transparent text-body-secondary'"
          @click="activeNavId = item.id"
        >
          <i class="bi fs-6" :class="item.icon" aria-hidden="true"></i>
          <span style="font-size: 0.65rem">{{ item.label }}</span>
          <Badge
            v-if="item.badgeCount"
            :value="item.badgeCount"
            severity="danger"
            size="small"
            class="position-absolute top-0 end-0"
          />
        </button>
      </nav>

      <div class="flex-fill p-3 p-md-4">
        <Card class="border shadow-none h-100">
          <template #content>
            <div class="d-flex align-items-start justify-content-between flex-wrap gap-2 mb-3">
              <div>
                <Tag :value="profileUser.role" severity="info" rounded class="mb-2" />
                <h3 class="fs-5 fw-bold mb-1">{{ currentNav.breadcrumb }}</h3>
                <p class="small text-body-secondary mb-0">
                  พื้นที่แสดงผลหลักของระบบจองและจัดการล่าม · รองรับทั้งมุมมองผู้จัดการและลูกค้า
                </p>
              </div>
              <Button
                v-if="unreadCount"
                outlined
                size="small"
                :label="`แจ้งเตือนยังไม่อ่าน (${unreadCount})`"
                @click="toggleNotifications"
              >
                <template #icon><i class="bi bi-bell me-1" aria-hidden="true"></i></template>
              </Button>
            </div>

            <div class="row g-3 mt-1">
              <div class="col-md-6">
                <div class="border rounded-3 bg-body-tertiary p-3 h-100">
                  <div class="small fw-bold mb-1">บทบาทที่กำลังใช้งาน</div>
                  <div class="small text-body-secondary">
                    {{ profileUser.name }} ({{ roleMode === 'manager' ? 'จัดการตาราง, อนุมัติคำขอ, OT & วันลา' : 'ดูตารางว่าง, จองล่าม, ประเมินผลงาน' }})
                  </div>
                </div>
              </div>
              <div class="col-md-6">
                <div class="border rounded-3 bg-body-tertiary p-3 h-100">
                  <div class="small fw-bold mb-1">เมนูที่เลือกอยู่</div>
                  <div class="small text-body-secondary">
                    {{ currentNav.label }} — คลิกไอคอนแถบด้านซ้ายหรือกระดิ่งแจ้งเตือนด้านบนเพื่อทดสอบการสลับหน้า
                  </div>
                </div>
              </div>
            </div>
          </template>
        </Card>
      </div>
    </div>

    <!-- App Footer -->
    <footer class="shell-footer d-flex align-items-center justify-content-between flex-wrap gap-2 px-3 py-2 text-white-50" style="background: #0f172a; font-size: 0.72rem">
      <div class="d-flex align-items-center gap-2">
        <span class="rounded-circle bg-success" style="width: 0.45rem; height: 0.45rem"></span>
        <span>ซิงค์ข้อมูลอัตโนมัติ · อัปเดตเมื่อ 2 วินาทีก่อน · ศูนย์ล่ามสำนักงานใหญ่</span>
      </div>
      <div class="d-flex align-items-center gap-2">
        <button type="button" class="btn btn-link btn-sm p-0 text-white-50 text-decoration-none" style="font-size: 0.72rem" @click="helpDialogVisible = true">
          คีย์ลัด (?)
        </button>
        <span>·</span>
        <span>ศูนย์ช่วยเหลือ</span>
        <span>·</span>
        <span>v2.4</span>
      </div>
    </footer>

    <NotificationPopover
      ref="notificationPopover"
      :notifications="notifications"
      @mark-read="markNotificationRead"
      @mark-all-read="markAllRead"
      @open-all="openManagementFromNotifications"
    />

    <Dialog v-model:visible="helpDialogVisible" modal header="คีย์ลัดและศูนย์ช่วยเหลือ" :style="{ width: 'min(26rem, 92vw)' }">
      <div class="d-grid gap-2">
        <div
          v-for="shortcut in keyboardShortcuts"
          :key="shortcut.key"
          class="d-flex align-items-center justify-content-between gap-2 border rounded-2 px-3 py-2 bg-body-tertiary"
        >
          <span class="small">{{ shortcut.label }}</span>
          <kbd class="px-2 py-1 rounded bg-white border text-dark small fw-bold">{{ shortcut.key }}</kbd>
        </div>
      </div>
    </Dialog>
  </section>
</template>
