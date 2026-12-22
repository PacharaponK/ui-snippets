# หน้า Settings (`interpreter-settings`)

สถานะ: ✅ พร้อมย้าย (อัปเดต 2026-12-21)

## 1. ไฟล์ที่ต้องก็อป (14 ไฟล์)

| ต้นทาง (ui-snippets) | ปลายทาง (เว็บ) |
|---|---|
| `src/examples/customize/shared/customizeLocale.js` | `src/components/shared/customizeLocale.js` |
| `src/examples/customize/shared/dateUtils.js` | `src/components/shared/dateUtils.js` |
| `src/examples/customize/shared/scheduleData.js` | `src/components/shared/scheduleData.js` |
| `src/examples/customize/shared/tokens.css` | `src/components/shared/tokens.css` |
| `src/examples/customize/shared/locales/th.json` | `src/components/shared/locales/th.json` |
| `src/examples/customize/shared/locales/en.json` | `src/components/shared/locales/en.json` |
| `src/examples/customize/shared/locales/ja.json` | `src/components/shared/locales/ja.json` |
| `src/examples/customize/interpreter-settings/InterpreterSettings.vue` | `src/components/interpreter-settings/InterpreterSettings.vue` |
| `src/examples/customize/interpreter-settings/LunchSlotCard.vue` | `src/components/interpreter-settings/LunchSlotCard.vue` |
| `src/examples/customize/interpreter-settings/SpecialHolidaysCard.vue` | `src/components/interpreter-settings/SpecialHolidaysCard.vue` |
| `src/examples/customize/interpreter-settings/ActingManagerCard.vue` | `src/components/interpreter-settings/ActingManagerCard.vue` |
| `src/examples/customize/interpreter-settings/ProfileSettingsCard.vue` | `src/components/interpreter-settings/ProfileSettingsCard.vue` |
| `src/examples/customize/interpreter-settings/settingsSeedData.js` | `src/components/interpreter-settings/settingsSeedData.js` |
| `src/examples/customize/interpreter-settings/useInterpreterSettings.js` | `src/components/interpreter-settings/useInterpreterSettings.js` |

## 2. Props

ทุก prop มีค่า default เป็นข้อมูล demo ใช้งานจริงให้ส่งข้อมูลจาก API เข้าไปทุกตัว

| Prop | ชนิด | ความหมาย |
|---|---|---|
| `initial-lunch-slot-id` | `string` | id ของรอบพักกลางวันที่ใช้งานอยู่ (ต้องตรงกับ id ใน `lunch-slots`) |
| `lunch-slots` | `LunchSlot[]` | ตัวเลือกรอบพักกลางวันทั้งหมด |
| `initial-holidays` | `SpecialHoliday[]` | วันหยุดพิเศษ |
| `initial-delegation` | `ActingDelegation \| null` | ผู้จัดการชั่วคราวที่กำลังมีผล (ส่ง `null` ถ้าไม่มี) |
| `initial-profile` | `ManagerProfile` | โปรไฟล์ผู้ใช้ที่ล็อกอิน |
| `staff-list` | `StaffMember[]` | ล่ามที่เลือกเป็นผู้จัดการชั่วคราวได้ |
| `form-defaults` | `object` | **ส่ง `{}` เสมอ** (ฟอร์มเริ่มว่าง, วันหยุดใหม่ = วันนี้) ค่า default เป็นข้อมูล demo |
| `actions` | `SettingsActions` | ฟังก์ชัน async สำหรับบันทึก (ดูข้อ 3) |

**ข้อควรรู้:** component อ่านค่า `initial-*` แค่ตอนสร้างครั้งแรก ต้องรอข้อมูลจาก API มาครบก่อนแล้วค่อยแสดง (`v-if="data"`) ถ้าต้องการโหลดข้อมูลใหม่ทั้งหน้า ให้เปลี่ยน `:key` เพื่อสร้าง component ใหม่

## 3. `actions`: บันทึกลง API

ส่ง object ที่มีฟังก์ชัน async (ส่งเฉพาะตัวที่ใช้ก็ได้):

| ฟังก์ชัน | ได้รับ | ควรคืนค่า |
|---|---|---|
| `saveLunchSlot` | `{ slotId, start, end, minutes }` | ไม่ต้องคืน |
| `addHoliday` | `{ dateKey, name }` | `{ id }` ที่ได้จาก DB (ใช้ตอนลบภายหลัง) |
| `removeHoliday` | `{ id, dateKey, name }` | ไม่ต้องคืน |
| `saveDelegation` | `{ staffId, startDateKey, endDateKey, note }` | `{ id }` (ถ้ามี) |
| `revokeDelegation` | delegation เดิมทั้งก้อน (รวม `id`) | ไม่ต้องคืน |
| `saveProfile` | `{ displayName, avatarColorId, photoUrl, photoFile }` | `{ photoUrl }` เป็น URL จริงหลังอัปโหลด (ถ้ามีรูป) |

การทำงานของ component:
- ระหว่างรอ ปุ่มที่เกี่ยวข้องจะแสดง loading และกดซ้ำไม่ได้
- ถ้าฟังก์ชัน **throw** หน้าจอจะไม่เปลี่ยนค่า และแสดงข้อความ "บันทึกไม่สำเร็จ กรุณาลองใหม่อีกครั้ง" (มี 3 ภาษา) พร้อมส่ง event `action-error`
- ถ้าสำเร็จ หน้าจอจะอัปเดตและแสดงข้อความสำเร็จ
- `photoFile` เป็น `File` (หรือ `null` ถ้าไม่ได้เปลี่ยนรูป) ใช้กับ `FormData` ได้เลย ส่วน `photoUrl` ที่เป็น `data:...` ใช้แสดงตัวอย่างอย่างเดียว ไม่ควรบันทึกลง DB

## 4. Events (ไม่บังคับใช้)

ส่งหลังบันทึกสำเร็จเท่านั้น ใช้ถ้าต้องอัปเดต store หรือส่วนอื่นของเว็บ

| Event | Payload |
|---|---|
| `save-lunch-slot` | `{ slotId, start, end, minutes }` |
| `add-holiday` / `remove-holiday` | `SpecialHoliday` |
| `change-holidays` | `SpecialHoliday[]` (รายการล่าสุด) |
| `save-delegation` | `ActingDelegation` หรือ `null` เมื่อยกเลิก |
| `revoke-delegation` | `ActingDelegation` ที่ถูกยกเลิก |
| `save-profile` | `ManagerProfile` ที่บันทึกแล้ว |
| `action-error` | `{ action, payload, error }` |

## 5. รูปแบบข้อมูลที่ mapper ต้องแปลงให้

วันที่ทั้งหมดเป็น string `'YYYY-MM-DD'` ข้อความที่มีหลายภาษาส่งเป็น string ธรรมดา หรือ `{ th, en, ja }` ก็ได้

```js
// LunchSlot
{ id: 'slot-2', round: 2, start: '12.00', end: '12.40', minutes: 40 }

// SpecialHoliday
{ id: 15, dateKey: '2026-12-05', name: 'วันพ่อแห่งชาติ' }

// ActingDelegation
{ id: 3, staffId: 'kai', startDateKey: '2026-11-25', endDateKey: '2026-11-28', note: 'ลาพักร้อน' }

// ManagerProfile
{
  displayName: 'Maya Patel',
  email: 'maya.patel@company.co.th',
  role: 'ผู้จัดการศูนย์ล่าม',      // string หรือ { th, en, ja }
  avatarColorId: 'emerald',         // 'emerald' | 'indigo' | 'sky' | 'amber' | 'rose' | 'violet'
  photoUrl: '',                     // URL รูป หรือ '' ถ้าไม่มี
  updatedTimeLabel: '20 ธ.ค. 2569 09:15',  // ข้อความเวลาอัปเดตล่าสุด
}

// StaffMember (เฉพาะฟิลด์ที่หน้า Settings ใช้)
{
  id: 'kai',              // ตรงกับ delegation.staffId
  name: 'Kai Tanaka',
  initials: 'KT',
  color: '#dbeafe',       // พื้นหลังอวาตาร์
  textColor: '#1e40af',   // สีตัวอักษรอวาตาร์
}
```

`id` จะเป็นตัวเลขหรือ string ก็ได้ แต่ `staffId` ใน delegation ต้องตรงกับ `id` ใน `staff-list` (ถ้า DB ใช้ตัวเลข ให้ mapper แปลงทั้งสองฝั่งเป็นชนิดเดียวกัน)

## 6. ตัวอย่างโค้ดฝั่งเว็บ

ชื่อ endpoint และชื่อฟิลด์ API เป็นตัวอย่าง ให้แก้ตามที่ออกแบบไว้

### `src/services/mappers/settingsMapper.js`

```js
export function toLunchSlot(row, index) {
  return {
    id: String(row.id),
    round: index + 1,
    start: row.start_time.slice(0, 5).replace(':', '.'),   // '12:00:00' → '12.00'
    end: row.end_time.slice(0, 5).replace(':', '.'),
    minutes: row.duration_minutes,
  }
}

export function toHoliday(row) {
  return { id: row.id, dateKey: row.holiday_date, name: row.name }
}

export function toDelegation(row) {
  if (!row) return null
  return {
    id: row.id,
    staffId: String(row.interpreter_id),
    startDateKey: row.start_date,
    endDateKey: row.end_date,
    note: row.note ?? '',
  }
}

export function toStaffMember(row) {
  const initials = row.full_name.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase()
  return {
    id: String(row.id),
    name: row.full_name,
    initials,
    color: row.avatar_bg ?? '#e0e7ff',
    textColor: row.avatar_text ?? '#3730a3',
  }
}

export function toProfile(row) {
  return {
    displayName: row.display_name,
    email: row.email,
    role: row.role_label,
    avatarColorId: row.avatar_color ?? 'emerald',
    photoUrl: row.photo_url ?? '',
    updatedTimeLabel: new Date(row.updated_at).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' }),
  }
}
```

### `src/services/settingsService.js`

```js
import api from '@/config/axios'   // เปลี่ยน path ให้ตรงกับไฟล์ axios config ของคุณ
import { toDelegation, toHoliday, toLunchSlot, toProfile, toStaffMember } from './mappers/settingsMapper.js'

// หมายเหตุ: ถ้า axios interceptor ของคุณ unwrap response.data ไว้แล้ว ให้ตัด .data ออกได้เลย
export async function fetchSettings() {
  const [settings, holidays, delegation, staff, profile] = await Promise.all([
    api.get('/settings'),
    api.get('/holidays'),
    api.get('/acting-manager/active'),
    api.get('/interpreters'),
    api.get('/me'),
  ])
  return {
    lunchSlots: settings.data.lunch_slots.map(toLunchSlot),
    lunchSlotId: String(settings.data.active_lunch_slot_id),
    holidays: holidays.data.map(toHoliday),
    delegation: toDelegation(delegation.data),
    staff: staff.data.map(toStaffMember),
    profile: toProfile(profile.data),
  }
}

export const settingsActions = {
  async saveLunchSlot({ slotId }) {
    await api.put('/settings/lunch-slot', { lunch_slot_id: Number(slotId) })
  },
  async addHoliday({ dateKey, name }) {
    const res = await api.post('/holidays', { holiday_date: dateKey, name })
    return { id: res.data.id }
  },
  async removeHoliday({ id }) {
    await api.delete(`/holidays/${id}`)
  },
  async saveDelegation({ staffId, startDateKey, endDateKey, note }) {
    const res = await api.post('/acting-manager', {
      interpreter_id: Number(staffId),
      start_date: startDateKey,
      end_date: endDateKey,
      note,
    })
    return { id: res.data.id }
  },
  async revokeDelegation({ id }) {
    await api.delete(`/acting-manager/${id}`)
  },
  async saveProfile({ displayName, avatarColorId, photoUrl, photoFile }) {
    const form = new FormData()
    form.append('display_name', displayName)
    form.append('avatar_color', avatarColorId)
    if (photoFile) {
      form.append('photo', photoFile)
    } else if (photoUrl === '') {
      form.append('remove_photo', 'true')
    }
    const res = await api.put('/me', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return { photoUrl: res.data.photo_url ?? '' }
  },
}
```

(ถ้าผู้ใช้กด "ลบรูป" แล้วบันทึก `photoUrl` จะเป็น `''` และ `photoFile` เป็น `null` ถ้า API ต้องรู้ว่าให้ลบรูป ให้เช็ก `photoUrl === ''` แล้วส่ง flag ไปด้วย)

### `src/views/SettingsView.vue`

```vue
<script setup>
import { onMounted, ref } from 'vue'
import InterpreterSettings from '@/components/interpreter-settings/InterpreterSettings.vue'
import { fetchSettings, settingsActions } from '@/services/settingsService.js'

const data = ref(null)
const loadError = ref(false)

onMounted(async () => {
  try {
    data.value = await fetchSettings()
  } catch {
    loadError.value = true
  }
})
</script>

<template>
  <div class="container-fluid py-3">
    <p v-if="loadError" class="text-danger">โหลดข้อมูลไม่สำเร็จ</p>
    <InterpreterSettings
      v-else-if="data"
      :initial-lunch-slot-id="data.lunchSlotId"
      :lunch-slots="data.lunchSlots"
      :initial-holidays="data.holidays"
      :initial-delegation="data.delegation"
      :initial-profile="data.profile"
      :staff-list="data.staff"
      :form-defaults="{}"
      :actions="settingsActions"
    />
  </div>
</template>
```

### `src/router/index.js`

```js
{ path: '/settings', name: 'settings', component: () => import('@/views/SettingsView.vue') }
```

## 7. เช็กลิสต์หลังก็อป

- [ ] เปิด `/settings` แล้วเห็นข้อมูลจริงจาก DB (ไม่ใช่ Maya Patel / Kai)
- [ ] เปลี่ยนรอบพักกลางวันแล้วกดบันทึก → รีเฟรชแล้วค่ายังอยู่
- [ ] เพิ่มและลบวันหยุดพิเศษ → รีเฟรชแล้วตรงกับ DB
- [ ] มอบหมายและยกเลิกผู้จัดการชั่วคราว
- [ ] เปลี่ยนชื่อ สี และรูปโปรไฟล์ → รูปแสดงจาก URL จริงหลังรีเฟรช
- [ ] ปิด API หรือทำให้ API ตอบ error → เห็นข้อความ "บันทึกไม่สำเร็จ" และค่าบนหน้าจอไม่เปลี่ยน
- [ ] สลับภาษา TH / EN / JA และธีมสว่าง / มืดของเว็บ → หน้า Settings เปลี่ยนตาม
