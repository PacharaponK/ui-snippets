# หน้า App Shell (`workspace-app-shell`)

สถานะ: ✅ พร้อมย้าย (อัปเดต 2026-12-24)

โครงหน้าเว็บ (Topbar, เมนูซ้าย, แจ้งเตือน, Footer) แนะนำให้ย้ายก่อนหน้าอื่น เพราะทุกหน้าจะแสดงอยู่ข้างใน

> สร้างอัตโนมัติจาก `src/data/handoffPages.js` และ `docs/handoff/web/` ด้วยคำสั่ง `node scripts/build-handoff-pages.mjs`

## 1. ไฟล์ที่ต้องก็อป (9 ไฟล์ · ไม่มี mock data)

ไฟล์ที่ก็อปไปแล้วจากหน้าอื่นและยังไม่เปลี่ยน ไม่ต้องก็อปซ้ำ (แท็บ Setup จำให้)

| ต้นทาง (ui-snippets) | ปลายทาง (เว็บ) |
|---|---|
| `src/examples/customize/shared/customizeLocale.js` | `src/components/shared/customizeLocale.js` |
| `src/examples/customize/shared/usePageData.js` | `src/components/shared/usePageData.js` |
| `src/examples/customize/shared/tokens.css` | `src/components/shared/tokens.css` |
| `src/examples/customize/shared/locales/en.json` | `src/components/shared/locales/en.json` |
| `src/examples/customize/shared/locales/ja.json` | `src/components/shared/locales/ja.json` |
| `src/examples/customize/shared/locales/th.json` | `src/components/shared/locales/th.json` |
| `src/examples/customize/workspace-app-shell/shellNavigation.js` | `src/components/workspace-app-shell/shellNavigation.js` |
| `src/examples/customize/workspace-app-shell/NotificationPopover.vue` | `src/components/workspace-app-shell/NotificationPopover.vue` |
| `src/examples/customize/workspace-app-shell/WorkspaceAppShell.vue` | `src/components/workspace-app-shell/WorkspaceAppShell.vue` |

## 2. ข้อมูลที่ส่งเข้าและการบันทึก

### Props

| Prop | รูปแบบ (? = ไม่บังคับ) | หมายเหตุ |
|---|---|---|
| `user` | `{ name, photoUrl? }` | ผู้ใช้ที่ล็อกอิน |
| `role` | `'manager' \| 'customer'` | เมนูเปลี่ยนตามบทบาท |
| `activeNav` | `'schedule' \| 'manage' \| 'reports' \| 'feedback' \| 'settings' \| 'bookings' \| 'evaluate'` | ใช้ชื่อ route ปัจจุบันได้เลย |
| `visibleNav` | `string[]` | เมนูที่ให้แสดง (ไม่ส่ง = แสดงครบทุกเมนู) |
| `notifications` | `{ id, title, sub, tagLabel, severity, unread, navId? }[]` | severity: 'warn' \| 'danger' \| 'info' |

### ฟังก์ชันใน `actions`

| ฟังก์ชัน | ได้รับ | ควรคืนค่า |
|---|---|---|
| `markNotificationRead` | `{ id }` | ไม่ต้องคืน |
| `markAllNotificationsRead` | `{ ids }` | ไม่ต้องคืน |

### Events

| Event | ได้รับ | ใช้ทำอะไร |
|---|---|---|
| `@navigate` | `รหัสเมนู` | เรียก router.push({ name: id }) |
| `@open-notification` | `รายการแจ้งเตือน` | ไม่บังคับ ถ้าใส่ navId ในรายการ เมนูนั้นจะเปิดให้เอง |

### ข้อควรรู้

- ตั้งชื่อ route ให้ตรงกับรหัสเมนู แล้วเมนูจะขึ้นเองเมื่อย้ายหน้านั้นเสร็จ (ดู WorkspaceLayout.vue)
- ใส่ปุ่มออกจากระบบได้ผ่าน slot "profile" โดยไม่ต้องแก้ไฟล์ใน src/components/
- เมนู "การจองของฉัน" (bookings) ยังไม่มีหน้าในชุดนี้ จึงไม่แสดงจนกว่าจะมี route ชื่อ bookings
- App Shell มีระยะขอบให้แล้ว: เอา class "container-fluid py-3" ออกจาก SettingsView.vue ที่ย้ายไปก่อนหน้านี้ และจาก layout เดิมที่ครอบ RouterView (ถ้ามี)

## 3. ตัวอย่างโค้ดฝั่งเว็บ

ปรับ endpoint และชื่อฟิลด์ให้ตรงกับ API จริง

### `src/services/mappers/notificationMapper.js`

แปลงแจ้งเตือนจาก API เป็นการ์ดใน Popover

```js
// ชนิดแจ้งเตือนของหลังบ้าน → สีของการ์ด และเมนูที่เปิดเมื่อกด
const TYPES = {
  booking_request: { severity: 'warn', navId: 'schedule' },
  leave: { severity: 'danger', navId: 'manage' },
  evaluation: { severity: 'info', navId: 'feedback' },
}

export function toNotification(row) {
  const type = TYPES[row.type] ?? { severity: 'info' }
  return {
    id: row.id,
    title: row.title,
    sub: row.detail ?? '',
    tagLabel: row.type_label ?? '',
    unread: !row.read_at,
    ...type,
  }
}
```

### `src/services/shellService.js`

ดึงผู้ใช้ บทบาท และแจ้งเตือน พร้อมฟังก์ชันทำเครื่องหมายว่าอ่านแล้ว

```js
import api from '@/config/axios'   // เปลี่ยน path ให้ตรงกับไฟล์ axios config ของคุณ
import { toNotification } from './mappers/notificationMapper.js'

// หมายเหตุ: ถ้า axios interceptor ของคุณ unwrap response.data ไว้แล้ว ให้ตัด .data ออกได้เลย
export async function fetchShell() {
  const [me, notifications] = await Promise.all([
    api.get('/me'),
    api.get('/notifications'),
  ])
  return {
    user: { name: me.data.display_name, photoUrl: me.data.photo_url ?? '' },
    role: me.data.role,   // ต้องเป็น 'manager' หรือ 'customer'
    notifications: notifications.data.map(toNotification),
  }
}

export const shellActions = {
  async markNotificationRead({ id }) {
    await api.put(`/notifications/${id}/read`)
  },
  async markAllNotificationsRead({ ids }) {
    await api.put('/notifications/read', { ids })
  },
}
```

### `src/views/WorkspaceLayout.vue`

Layout ที่ครอบทุกหน้าและเชื่อมเมนูกับ Vue Router

```vue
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
```

### `src/router/index.js`

ย้าย route ทุกหน้ามาเป็น children ของ Layout

```js
// ย้าย route ของทุกหน้ามาอยู่ใน children เพื่อให้แสดงข้างใน App Shell
{
  path: '/',
  component: () => import('@/views/WorkspaceLayout.vue'),
  children: [
    { path: '', redirect: { name: 'settings' } },   // เปลี่ยนเป็น 'schedule' เมื่อย้ายหน้าตารางนัดหมายแล้ว
    { path: '/settings', name: 'settings', component: () => import('@/views/SettingsView.vue') },
  ],
}
```

## 4. เช็กลิสต์หลังก็อป

- [ ] เปิดเว็บแล้วเห็นแถบบน เมนูซ้าย และหน้าเดิมแสดงอยู่ข้างใน
- [ ] คลิกเมนู → URL และแถบเมนูที่เลือกเปลี่ยนตรงกัน รวมถึงตอนกดย้อนกลับในเบราว์เซอร์
- [ ] กดกระดิ่ง → เปิดรายการแจ้งเตือน กดการ์ดแล้วตัวเลขลดลง รีเฟรชแล้วยังเป็นอ่านแล้ว
- [ ] ล็อกอินเป็นลูกค้า → เห็นเฉพาะเมนูของลูกค้า
- [ ] สลับภาษา TH / EN / JA และธีมสว่าง / มืดของเว็บ → เปลี่ยนตามครบทั้งหน้า
