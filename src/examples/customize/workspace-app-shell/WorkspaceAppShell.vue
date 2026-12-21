<script setup>
import { computed, ref, watch } from 'vue'
import Avatar from 'primevue/avatar'
import Badge from 'primevue/badge'
import Button from 'primevue/button'
import Card from 'primevue/card'
import Dialog from 'primevue/dialog'
import SelectButton from 'primevue/selectbutton'
import Tag from 'primevue/tag'
import { createTranslator, customizeLocale, overlayThemeClass } from '../shared/customizeLocale'
import NotificationPopover from './NotificationPopover.vue'
import {
  getLocalizedNavItems,
  getLocalizedShortcuts,
  initialNotifications,
} from './shellSeedData'
import '../shared/tokens.css'

const t = createTranslator({
  sectionAria: { th: 'โครงสร้างระบบหลัก', en: 'Workspace application shell', ja: 'ワークスペースアプリシェル' },
  roleSwitchAria: { th: 'สลับบทบาทผู้ใช้งาน', en: 'Switch user role', ja: 'ユーザーロール切替' },
  roleManager: { th: 'ผู้จัดการ', en: 'Manager', ja: '管理者' },
  roleCustomer: { th: 'ลูกค้า', en: 'Customer', ja: '顧客' },
  profileRoleManager: { th: 'ผู้จัดการศูนย์ล่าม', en: 'Interpreter Center Manager', ja: '通訳センター管理者' },
  profileRoleCustomer: { th: 'ผู้จองบริการ', en: 'Service Requester', ja: '予約依頼者' },
  notifAriaUnread: {
    th: 'การแจ้งเตือน ({count} รายการยังไม่อ่าน)',
    en: 'Notifications ({count} unread)',
    ja: '通知 (未読{count}件)',
  },
  notifAria: { th: 'การแจ้งเตือน', en: 'Notifications', ja: '通知' },
  helpTitle: { th: 'คีย์ลัดและศูนย์ช่วยเหลือ', en: 'Keyboard Shortcuts & Help Center', ja: 'ショートカットとヘルプセンター' },
  mainNavAria: { th: 'เมนูหลัก', en: 'Main navigation', ja: 'メインナビゲーション' },
  canvasDesc: {
    th: 'พื้นที่แสดงผลหลักของระบบจองและจัดการล่าม · รองรับทั้งมุมมองผู้จัดการและลูกค้า',
    en: 'Main workspace canvas for interpreter booking and management · Supports both manager and customer views',
    ja: '通訳予約・管理システムのメイン表示エリア · 管理者ビューと顧客ビューの両方に対応',
  },
  unreadBtn: {
    th: 'แจ้งเตือนยังไม่อ่าน ({count})',
    en: 'Unread notifications ({count})',
    ja: '未読通知 ({count})',
  },
  activeRoleHeading: { th: 'บทบาทที่กำลังใช้งาน', en: 'Active role', ja: '現在のロール' },
  managerCapabilities: {
    th: 'จัดการตาราง, อนุมัติคำขอ, OT & วันลา',
    en: 'Manage schedules, approve requests, OT & leave',
    ja: 'スケジュール管理・申請承認・OT/休暇管理',
  },
  customerCapabilities: {
    th: 'ดูตารางว่าง, จองล่าม, ประเมินผลงาน',
    en: 'Check availability, book interpreters, submit evaluations',
    ja: '空き状況確認・通訳予約・評価提出',
  },
  selectedMenuHeading: { th: 'เมนูที่เลือกอยู่', en: 'Selected menu', ja: '選択中のメニュー' },
  selectedMenuHint: {
    th: '{label} — คลิกไอคอนแถบด้านซ้ายหรือกระดิ่งแจ้งเตือนด้านบนเพื่อทดสอบการสลับหน้า',
    en: '{label} — Click icons on the left rail or the notification bell above to test navigation',
    ja: '{label} — 左サイドバーのアイコンまたは上部の通知ベルをクリックして画面切替を試せます',
  },
  footerSync: {
    th: 'ซิงค์ข้อมูลอัตโนมัติ · อัปเดตเมื่อ 2 วินาทีก่อน · ศูนย์ล่ามสำนักงานใหญ่',
    en: 'Auto-synced · Updated 2s ago · HQ Interpreter Center',
    ja: '自動同期中 · 2秒前に更新 · 本社通訳センター',
  },
  footerShortcuts: { th: 'คีย์ลัด (?)', en: 'Shortcuts (?)', ja: 'ショートカット (?)' },
  footerHelpCenter: { th: 'ศูนย์ช่วยเหลือ', en: 'Help Center', ja: 'ヘルプセンター' },
})

// === สถานะบทบาท เมนูหลัก และการแจ้งเตือน ===
const roleOptions = computed(() => [
  { id: 'manager', label: t('roleManager') },
  { id: 'customer', label: t('roleCustomer') },
])

const props = defineProps({
  /** บทบาทเริ่มต้น ('manager' | 'customer') */
  initialRole: { type: String, default: 'manager' },
  /** รหัสเมนูเริ่มต้นที่เลือก (เช่น 'schedule', 'manage', 'reports') */
  initialNav: { type: String, default: 'schedule' },
})

const emit = defineEmits(['navigate'])

const roleMode = ref(props.initialRole)
const activeNavId = ref(props.initialNav)
watch(activeNavId, id => emit('navigate', id))
const notifications = ref(initialNotifications.map(item => ({ ...item })))
const helpDialogVisible = ref(false)
const notificationPopover = ref(null)

const navItems = computed(() => getLocalizedNavItems(roleMode.value, customizeLocale.value))
const currentNav = computed(() => navItems.value.find(item => item.id === activeNavId.value) ?? navItems.value[0])
const localizedShortcuts = computed(() => getLocalizedShortcuts(customizeLocale.value))
const unreadCount = computed(() => notifications.value.filter(item => item.unread).length)

const profileUser = computed(() => (
  roleMode.value === 'manager'
    ? { name: 'Maya Patel', initials: 'MP', color: '#dcfce7', textColor: '#166534', role: t('profileRoleManager') }
    : { name: 'Jordan Lee', initials: 'JL', color: '#e0e7ff', textColor: '#3730a3', role: t('profileRoleCustomer') }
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
  <section class="workspace-app-shell indigo-theme border rounded-3 overflow-hidden bg-body-tertiary w-100" :aria-label="t('sectionAria')">
    <!-- Global Topbar -->
    <header class="shell-topbar d-flex align-items-center justify-content-between gap-2 text-white pe-3" style="background: #0f172a; min-height: 4rem">
      <div class="d-flex align-items-center gap-3 min-w-0">
        <div
          class="d-flex align-items-center justify-content-center fw-bold text-white flex-shrink-0"
          style="width: 4.5rem; height: 4rem; background: #4f46e5"
        >
          AM
        </div>
        <span class="fw-semibold text-truncate" style="font-size: 1rem">{{ currentNav.breadcrumb }}</span>
      </div>

      <div class="d-flex align-items-center flex-wrap gap-2">
        <SelectButton
          v-model="roleMode"
          :options="roleOptions"
          option-label="label"
          option-value="id"
          :allow-empty="false"
          size="small"
          class="role-switch"
          :aria-label="t('roleSwitchAria')"
        />

        <div class="position-relative">
          <Button
            type="button"
            class="topbar-icon-button"
            :aria-label="unreadCount ? t('notifAriaUnread', { count: unreadCount }) : t('notifAria')"
            @click="toggleNotifications"
          >
            <template #icon><i class="bi bi-bell" aria-hidden="true"></i></template>
          </Button>
          <Badge v-if="unreadCount" :value="unreadCount" class="topbar-count" aria-hidden="true" />
        </div>

        <Button
          type="button"
          class="topbar-icon-button"
          :aria-label="t('helpTitle')"
          @click="helpDialogVisible = true"
        >
          <template #icon><i class="bi bi-question-circle" aria-hidden="true"></i></template>
        </Button>

        <div class="topbar-profile d-flex align-items-center gap-2 px-2">
          <Avatar icon="bi bi-people" shape="circle" class="topbar-profile-avatar" aria-hidden="true" />
          <span class="text-white d-none d-sm-inline" style="font-size: 0.75rem">{{ profileUser.name }}</span>
        </div>
      </div>
    </header>

    <!-- Body: App Sidebar + Workspace Canvas -->
    <div class="d-flex" style="min-height: 22rem">
      <nav class="shell-sidebar d-flex flex-column align-items-center gap-2 bg-white py-3 flex-shrink-0" :aria-label="t('mainNavAria')">
        <button
          v-for="item in navItems"
          :key="item.id"
          type="button"
          class="rail-item position-relative d-flex flex-column align-items-center justify-content-center gap-1"
          :class="{ 'is-active': activeNavId === item.id }"
          :aria-current="activeNavId === item.id ? 'page' : undefined"
          @click="activeNavId = item.id"
        >
          <i class="bi" :class="item.icon" aria-hidden="true"></i>
          <span class="rail-label">{{ item.label }}</span>
          <Badge v-if="item.badgeCount" :value="item.badgeCount" class="rail-count" />
        </button>
      </nav>

      <div class="flex-fill min-w-0 p-3 p-md-4">
        <Card class="border shadow-none h-100">
          <template #content>
            <div class="d-flex align-items-start justify-content-between flex-wrap gap-2 mb-3">
              <div>
                <Tag :value="profileUser.role" class="status-pill mb-2 px-3" data-tone="primary" data-variant="soft" data-dot="false" />
                <h3 class="fs-5 fw-bold mb-1">{{ currentNav.breadcrumb }}</h3>
                <p class="small text-body-secondary mb-0">
                  {{ t('canvasDesc') }}
                </p>
              </div>
              <Button
                v-if="unreadCount"
                outlined
                size="small"
                :label="t('unreadBtn', { count: unreadCount })"
                @click="toggleNotifications"
              >
                <template #icon><i class="bi bi-bell me-1" aria-hidden="true"></i></template>
              </Button>
            </div>

            <div class="row g-3 mt-1">
              <div class="col-md-6">
                <div class="border rounded-3 bg-body-tertiary p-3 h-100">
                  <div class="small fw-bold mb-1">{{ t('activeRoleHeading') }}</div>
                  <div class="small text-body-secondary">
                    {{ profileUser.name }} ({{ roleMode === 'manager' ? t('managerCapabilities') : t('customerCapabilities') }})
                  </div>
                </div>
              </div>
              <div class="col-md-6">
                <div class="border rounded-3 bg-body-tertiary p-3 h-100">
                  <div class="small fw-bold mb-1">{{ t('selectedMenuHeading') }}</div>
                  <div class="small text-body-secondary">
                    {{ t('selectedMenuHint', { label: currentNav.label }) }}
                  </div>
                </div>
              </div>
            </div>
          </template>
        </Card>
      </div>
    </div>

    <!-- App Footer -->
    <footer class="shell-footer d-flex align-items-center justify-content-between flex-wrap gap-2 px-3 py-1" style="min-height: 2.25rem; background: #0f172a; color: #94a3b8; font-size: 0.69rem">
      <div class="d-flex align-items-center gap-2">
        <span class="rounded-circle" style="width: 0.45rem; height: 0.45rem; background: #22c55e"></span>
        <span>{{ t('footerSync') }}</span>
      </div>
      <div class="d-flex align-items-center gap-2">
        <button type="button" class="btn btn-link btn-sm p-0 text-decoration-none" style="color: #94a3b8; font-size: 0.69rem" @click="helpDialogVisible = true">
          {{ t('footerShortcuts') }}
        </button>
        <span>·</span>
        <span>{{ t('footerHelpCenter') }}</span>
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

    <Dialog
      v-model:visible="helpDialogVisible"
      modal
      :header="t('helpTitle')"
      :class="['sched-dialog', 'indigo-theme', overlayThemeClass()]"
      :pt="{ root: { class: overlayThemeClass() } }"
      :style="{ width: 'min(26rem, 92vw)' }"
    >
      <div class="d-grid gap-2">
        <div
          v-for="shortcut in localizedShortcuts"
          :key="shortcut.key"
          class="shortcut-row d-flex align-items-center justify-content-between gap-2 border rounded-2 px-3 py-2 bg-body-tertiary"
        >
          <span class="small">{{ shortcut.label }}</span>
          <kbd class="shortcut-kbd px-2 py-1 rounded border small fw-bold">{{ shortcut.key }}</kbd>
        </div>
      </div>
    </Dialog>
  </section>
</template>

<style scoped>
/* === Topbar: ปุ่มไอคอน 36px พื้น #1e293b ขอบ #cbd5e1 === */
.topbar-icon-button.p-button {
  width: 2.25rem;
  height: 2.25rem;
  padding: 0;
  border: 1px solid #cbd5e1;
  border-radius: 0.375rem;
  background: #1e293b;
  color: #f1f5f9;
}
.topbar-icon-button.p-button:not(:disabled):hover { border-color: #e2e8f0; background: #334155; color: #fff; }
.topbar-count.p-badge {
  position: absolute;
  top: 0.25rem;
  right: 0.2rem;
  min-width: 0.8rem;
  height: 0.8rem;
  padding: 0 0.15rem;
  background: #ef4444;
  font-size: 0.55rem;
  line-height: 0.8rem;
  pointer-events: none;
}
.topbar-profile { height: 2.25rem; border: 1px solid #cbd5e1; border-radius: 0.375rem; background: #1e293b; }
.topbar-profile-avatar.p-avatar { width: 1.375rem; height: 1.375rem; background: #4f46e5; color: #fff; font-size: 0.75rem; }

/* สวิตช์บทบาท (เดโม) โทนเข้มให้กลืนกับ Topbar */
.role-switch.p-selectbutton { padding: 0.15rem; border: 1px solid #334155; border-radius: 0.375rem; background: #1e293b; }
.role-switch :deep(.p-togglebutton) { border: 0; background: transparent; color: #cbd5e1; font-size: 0.72rem; }
.role-switch :deep(.p-togglebutton-content) { background: transparent; box-shadow: none; }
.role-switch :deep(.p-togglebutton-checked) { color: #fff; font-weight: 600; }
.role-switch :deep(.p-togglebutton-checked .p-togglebutton-content) { background: #4f46e5; }

/* === แถบเมนูซ้าย: ปุ่ม 56×52 มุม 6px === */
.shell-sidebar {
  width: 4.5rem;
  border-right: 1px solid var(--cz-border, #e2e8f0);
}
.rail-item {
  width: 3.5rem;
  height: 3.25rem;
  padding: 0;
  border: 0;
  border-radius: 0.375rem;
  background: transparent;
  color: var(--cz-text-muted, #64748b);
}
.rail-item .bi { font-size: 1.125rem; line-height: 1; }
.rail-label { font-size: 0.63rem; font-weight: 500; }
.rail-item:hover { background: var(--cz-bg-hover, #f8fafc); color: var(--cz-text-body, #334155); }
.rail-item.is-active { background: var(--cz-accent-soft, #eef2ff); color: var(--cz-accent-text, #4338ca); }
.rail-item.is-active .rail-label { font-weight: 600; }
.rail-item:focus-visible { outline: 2px solid #4f46e5; outline-offset: 2px; }
.rail-count.p-badge {
  position: absolute;
  top: 0.25rem;
  right: 0.75rem;
  min-width: 0.95rem;
  height: 0.875rem;
  padding: 0 0.2rem;
  background: #f59e0b;
  font-size: 0.56rem;
  line-height: 0.875rem;
}

.shortcut-kbd {
  background: var(--cz-bg, #fff);
  border-color: var(--cz-border-strong, #cbd5e1);
  color: var(--cz-text, #0f172a);
}

:global(.customize-dark .shell-topbar) { border-bottom: 1px solid var(--cz-border); }
:global(.customize-dark .shell-footer) { border-top: 1px solid var(--cz-border); }
:global(.customize-dark .topbar-icon-button.p-button),
:global(.customize-dark .topbar-profile) { border-color: #3b4c68; }
:global(.customize-dark .shortcut-kbd) {
  background: #1e293b;
  border-color: #475569;
  color: #f1f5f9;
}
</style>
