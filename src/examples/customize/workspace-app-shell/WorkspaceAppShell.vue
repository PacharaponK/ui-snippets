<script setup>
import { computed, ref, watch } from 'vue'
import Avatar from 'primevue/avatar'
import Badge from 'primevue/badge'
import Button from 'primevue/button'
import Card from 'primevue/card'
import Dialog from 'primevue/dialog'
import SelectButton from 'primevue/selectbutton'
import Skeleton from 'primevue/skeleton'
import Tag from 'primevue/tag'
import { useToast } from 'primevue/usetoast'
import { createTranslator, overlayThemeClass, pickLocale } from '../shared/customizeLocale.js'
import { useActionRunner, useHydrate } from '../shared/usePageData.js'
import NotificationPopover from './NotificationPopover.vue'
import { getNavItems, getShortcuts } from './shellNavigation.js'
import '../shared/tokens.css'

const t = createTranslator('WorkspaceAppShell')
const toast = useToast()

const props = defineProps({
  /** ผู้ใช้ที่ล็อกอิน ({ name, photoUrl? }) */
  user: { type: Object, default: null },
  /** บทบาทที่ใช้งาน ('manager' | 'customer') เปลี่ยนค่าแล้วเมนูเปลี่ยนตาม */
  role: { type: String, default: 'manager' },
  /** แสดงปุ่มสลับบทบาท (เปิดเฉพาะผู้ใช้ที่มีทั้งสองบทบาท) */
  showRoleSwitch: { type: Boolean, default: false },
  /** รหัสเมนูที่กำลังเปิด ('schedule' | 'manage' | 'reports' | 'feedback' | 'settings' | 'bookings' | 'evaluate') */
  activeNav: { type: String, default: 'schedule' },
  /** รหัสเมนูที่ให้แสดง เช่น ['schedule', 'settings'] (null = แสดงทุกเมนูของบทบาทนั้น) */
  visibleNav: { type: Array, default: null },
  /** ตัวเลขบนไอคอนเมนู เช่น { evaluate: 3 } */
  navBadges: { type: Object, default: () => ({}) },
  /** รายการแจ้งเตือน ({ id, title, sub, tagLabel, severity, unread, navId? }[]) ข้อความเป็น string หรือ { th, en, ja } */
  notifications: { type: Array, default: () => [] },
  /** ข้อความสถานะด้านซ้ายของ Footer (ว่าง = ไม่แสดง) */
  statusText: { type: [String, Object], default: '' },
  /** เลขเวอร์ชันที่แสดงใน Footer (ว่าง = ไม่แสดง) */
  version: { type: String, default: '' },
  /** แสดงเต็มหน้าจอแบบ layout ของเว็บ (ปิด = แสดงเป็นกรอบมุมมน) */
  fullPage: { type: Boolean, default: false },
  /** ฟังก์ชันบันทึกแบบ async ({ markNotificationRead, markAllNotificationsRead }) */
  actions: { type: Object, default: null },
  /** แสดงโครงร่าง Skeleton ระหว่างรอโหลดข้อมูลผู้ใช้/แจ้งเตือนจาก API */
  loading: { type: Boolean, default: false },
})

const emit = defineEmits(['navigate', 'role-change', 'open-notification', 'view-all-notifications', 'action-error'])

const { pending, runAction } = useActionRunner(
  () => props.actions,
  ['markNotificationRead', 'markAllNotificationsRead'],
  detail => {
    toast.add({ severity: 'error', summary: t('toastError'), detail: t('actionFailedNotice'), life: 4000 })
    emit('action-error', detail)
  },
)

// === บทบาทและเมนูหลัก (ซิงก์ตาม props เมื่อ router เปลี่ยนหน้า) ===
const roleOptions = computed(() => [
  { id: 'manager', label: t('roleManager') },
  { id: 'customer', label: t('roleCustomer') },
])

const roleMode = ref(props.role)
const activeNavId = ref(props.activeNav)
watch(() => props.role, next => { roleMode.value = next })
watch(() => props.activeNav, next => { activeNavId.value = next })

const navItems = computed(() => getNavItems(roleMode.value, { visible: props.visibleNav, badges: props.navBadges }))
const currentNav = computed(() => (
  navItems.value.find(item => item.id === activeNavId.value) ?? navItems.value[0] ?? { id: '', label: '', breadcrumb: '' }
))
const roleLabel = computed(() => (roleMode.value === 'manager' ? t('profileRoleManager') : t('profileRoleCustomer')))

function selectNav(id) {
  if (id === activeNavId.value) return
  activeNavId.value = id
  emit('navigate', id)
}

function switchRole(next) {
  roleMode.value = next
  emit('role-change', next)
  selectNav('schedule')
}

// === การแจ้งเตือน ===
const notificationItems = ref([])
const notificationPopover = ref(null)
const unreadCount = computed(() => notificationItems.value.filter(item => item.unread).length)

function hydrate() {
  notificationItems.value = (props.notifications ?? []).map(item => ({ ...item }))
}
hydrate()
useHydrate(props, ['notifications'], hydrate)

function toggleNotifications(event) {
  notificationPopover.value?.toggle(event)
}

async function openNotification(id) {
  const target = notificationItems.value.find(item => item.id === id)
  if (!target) return
  emit('open-notification', { ...target })
  if (target.navId) selectNav(target.navId)
  if (!target.unread) return
  const { ok } = await runAction('markNotificationRead', { id })
  if (ok) target.unread = false
}

async function markAllRead() {
  const ids = notificationItems.value.filter(item => item.unread).map(item => item.id)
  if (!ids.length) return
  const { ok } = await runAction('markAllNotificationsRead', { ids })
  if (!ok) return
  notificationItems.value.forEach(item => {
    if (ids.includes(item.id)) item.unread = false
  })
}

function viewAllNotifications() {
  emit('view-all-notifications')
  const target = roleMode.value === 'manager' ? 'manage' : 'bookings'
  if (navItems.value.some(item => item.id === target)) selectNav(target)
}

// === คีย์ลัดและศูนย์ช่วยเหลือ ===
const helpDialogVisible = ref(false)
const shortcuts = computed(() => getShortcuts())
</script>

<template>
  <section class="workspace-app-shell indigo-theme bg-body-tertiary w-100" :class="fullPage ? 'is-full-page' : 'border rounded-3 overflow-hidden'" :aria-label="t('sectionAria')" :aria-busy="loading">
    <!-- Global Topbar -->
    <header class="shell-topbar d-flex align-items-center justify-content-between gap-2 text-white pe-3" style="background: #0f172a; min-height: 4rem">
      <div class="d-flex align-items-center gap-3 min-w-0">
        <div
          class="d-flex align-items-center justify-content-center fw-bold text-white flex-shrink-0"
          style="width: 4.5rem; height: 4rem; background: #4f46e5"
        >
          AM
        </div>
        <Skeleton v-if="loading" width="11rem" height="1.1rem" border-radius="0.35rem" style="background: rgba(148, 163, 184, 0.25)" />
        <span v-else class="fw-semibold text-truncate" style="font-size: 1rem">{{ currentNav.breadcrumb }}</span>
      </div>

      <div v-if="loading" class="d-flex align-items-center gap-2">
        <Skeleton width="7.5rem" height="1.9rem" border-radius="0.45rem" style="background: rgba(148, 163, 184, 0.25)" />
        <Skeleton shape="circle" size="2rem" style="background: rgba(148, 163, 184, 0.25)" />
        <Skeleton width="6.5rem" height="2rem" border-radius="999px" style="background: rgba(148, 163, 184, 0.25)" />
      </div>

      <div v-else class="d-flex align-items-center justify-content-end gap-2" :class="showRoleSwitch ? 'flex-wrap' : 'flex-shrink-0'">
        <SelectButton
          v-if="showRoleSwitch"
          :model-value="roleMode"
          :options="roleOptions"
          option-label="label"
          option-value="id"
          :allow-empty="false"
          size="small"
          class="role-switch"
          :aria-label="t('roleSwitchAria')"
          @update:model-value="switchRole"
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

        <!-- slot "profile": ใส่เมนูผู้ใช้ของเว็บ เช่น ปุ่มออกจากระบบ แทนกล่องชื่อผู้ใช้ -->
        <slot name="profile" :user="user" :role-label="roleLabel">
          <div v-if="user" class="topbar-profile d-flex align-items-center gap-2 px-2" :title="roleLabel">
            <Avatar v-if="user.photoUrl" :image="user.photoUrl" shape="circle" class="topbar-profile-avatar" aria-hidden="true" />
            <Avatar v-else icon="bi bi-people" shape="circle" class="topbar-profile-avatar" aria-hidden="true" />
            <span class="text-white d-none d-sm-inline" style="font-size: 0.75rem">{{ user.name }}</span>
          </div>
        </slot>
      </div>
    </header>

    <!-- Body: App Sidebar + Workspace Canvas -->
    <div class="shell-body d-flex">
      <nav class="shell-sidebar d-flex flex-column align-items-center gap-2 bg-white py-3 flex-shrink-0" :aria-label="t('mainNavAria')">
        <template v-if="loading">
          <Skeleton v-for="n in 5" :key="n" width="2.8rem" height="2.8rem" border-radius="0.55rem" />
        </template>
        <template v-else>
          <button
            v-for="item in navItems"
            :key="item.id"
            type="button"
            class="rail-item position-relative d-flex flex-column align-items-center justify-content-center gap-1"
            :class="{ 'is-active': activeNavId === item.id }"
            :aria-current="activeNavId === item.id ? 'page' : undefined"
            @click="selectNav(item.id)"
          >
            <i class="bi" :class="item.icon" aria-hidden="true"></i>
            <span class="rail-label">{{ item.label }}</span>
            <Badge v-if="item.badgeCount" :value="item.badgeCount" class="rail-count" />
          </button>
        </template>
      </nav>

      <main class="flex-fill min-w-0 p-3 p-md-4">
        <!-- slot หลัก: วาง <RouterView /> หรือเนื้อหาของหน้า (ไม่ส่งมา = แสดงกล่องตัวอย่าง) -->
        <slot v-if="$slots.default" />
        <Card v-else class="border shadow-none h-100">
          <template #content>
            <template v-if="loading">
              <div class="d-flex align-items-start justify-content-between flex-wrap gap-2 mb-3">
                <div class="d-flex flex-column gap-2 flex-grow-1 min-w-0">
                  <Skeleton width="6.5rem" height="1.4rem" border-radius="999px" />
                  <Skeleton width="min(16rem, 75%)" height="1.35rem" border-radius="0.4rem" />
                  <Skeleton width="min(24rem, 90%)" height="0.85rem" border-radius="0.35rem" />
                </div>
                <Skeleton width="7.5rem" height="2rem" border-radius="0.45rem" />
              </div>

              <div class="row g-3 mt-1">
                <div v-for="n in 2" :key="n" class="col-md-6">
                  <div class="border rounded-3 bg-body-tertiary p-3 h-100 d-flex flex-column gap-2">
                    <Skeleton width="7rem" height="0.9rem" border-radius="0.35rem" />
                    <Skeleton width="90%" height="0.78rem" border-radius="0.3rem" />
                    <Skeleton width="65%" height="0.78rem" border-radius="0.3rem" />
                  </div>
                </div>
              </div>
            </template>

            <template v-else>
              <div class="d-flex align-items-start justify-content-between flex-wrap gap-2 mb-3">
                <div>
                  <Tag :value="roleLabel" class="status-pill mb-2 px-3" data-tone="primary" data-variant="soft" data-dot="false" />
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
                      {{ user?.name ?? '–' }} ({{ roleMode === 'manager' ? t('managerCapabilities') : t('customerCapabilities') }})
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
          </template>
        </Card>
      </main>
    </div>

    <!-- App Footer -->
    <footer class="shell-footer d-flex align-items-center justify-content-between flex-wrap gap-2 px-3 py-1" style="min-height: 2.25rem; background: #0f172a; color: #94a3b8; font-size: 0.69rem">
      <div class="d-flex align-items-center gap-2">
        <template v-if="pickLocale(statusText)">
          <span class="rounded-circle" style="width: 0.45rem; height: 0.45rem; background: #22c55e"></span>
          <span>{{ pickLocale(statusText) }}</span>
        </template>
      </div>
      <div class="d-flex align-items-center gap-2">
        <button type="button" class="btn btn-link btn-sm p-0 text-decoration-none" style="color: #94a3b8; font-size: 0.69rem" @click="helpDialogVisible = true">
          {{ t('footerShortcuts') }}
        </button>
        <span>·</span>
        <span>{{ t('footerHelpCenter') }}</span>
        <template v-if="version">
          <span>·</span>
          <span>{{ version }}</span>
        </template>
      </div>
    </footer>

    <NotificationPopover
      ref="notificationPopover"
      :notifications="notificationItems"
      :marking-all="pending.markAllNotificationsRead"
      @open-item="openNotification"
      @mark-all-read="markAllRead"
      @open-all="viewAllNotifications"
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
          v-for="shortcut in shortcuts"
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
section.workspace-app-shell {
  display: block;
  min-width: 0;
}
.shell-body { min-height: 22rem; }

/* เต็มหน้าจอ: Topbar และเมนูซ้ายอยู่กับที่ เลื่อนเฉพาะเนื้อหา */
section.workspace-app-shell.is-full-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
}
.is-full-page .shell-topbar,
.is-full-page .shell-footer { flex-shrink: 0; }
.is-full-page .shell-body { flex: 1 1 auto; min-height: 0; }
.is-full-page .shell-body > main { overflow: auto; }
.is-full-page .shell-sidebar { overflow-y: auto; }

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
