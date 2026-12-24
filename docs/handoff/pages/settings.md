# หน้า Settings (`interpreter-settings`)

สถานะ: ✅ พร้อมย้าย (อัปเดต 2026-12-24)

## 1. ไฟล์ที่ต้องก็อป (15 ไฟล์ · ไม่มี mock data)

| ต้นทาง (ui-snippets) | ปลายทาง (เว็บ) |
|---|---|
| `src/examples/customize/shared/ConfirmActionDialog.vue` | `src/components/shared/ConfirmActionDialog.vue` |
| `src/examples/customize/shared/customizeLocale.js` | `src/components/shared/customizeLocale.js` |
| `src/examples/customize/shared/dateUtils.js` | `src/components/shared/dateUtils.js` |
| `src/examples/customize/shared/tokens.css` | `src/components/shared/tokens.css` |
| `src/examples/customize/shared/locales/th.json` | `src/components/shared/locales/th.json` |
| `src/examples/customize/shared/locales/en.json` | `src/components/shared/locales/en.json` |
| `src/examples/customize/shared/locales/ja.json` | `src/components/shared/locales/ja.json` |
| `src/examples/customize/interpreter-settings/InterpreterSettings.vue` | `src/components/interpreter-settings/InterpreterSettings.vue` |
| `src/examples/customize/interpreter-settings/LunchSlotCard.vue` | `src/components/interpreter-settings/LunchSlotCard.vue` |
| `src/examples/customize/interpreter-settings/SpecialHolidaysCard.vue` | `src/components/interpreter-settings/SpecialHolidaysCard.vue` |
| `src/examples/customize/interpreter-settings/ActingManagerCard.vue` | `src/components/interpreter-settings/ActingManagerCard.vue` |
| `src/examples/customize/interpreter-settings/ProfileSettingsCard.vue` | `src/components/interpreter-settings/ProfileSettingsCard.vue` |
| `src/examples/customize/interpreter-settings/EvaluationFormSettingsCard.vue` | `src/components/interpreter-settings/EvaluationFormSettingsCard.vue` |
| `src/examples/customize/interpreter-settings/settingsHelpers.js` | `src/components/interpreter-settings/settingsHelpers.js` |
| `src/examples/customize/interpreter-settings/useInterpreterSettings.js` | `src/components/interpreter-settings/useInterpreterSettings.js` |

> ไม่ต้องก็อป `settingsSeedData.js` และ `shared/scheduleData.js` — ทั้งสองไฟล์ใช้เฉพาะพรีวิวใน `ui-snippets` เท่านั้น

## 2. Props

ทุก prop มีค่า default เป็นค่าว่างเปล่า (ไม่มี mock data ภายใน) ใช้งานจริงให้ส่งข้อมูลจาก API เข้าไปผ่าน props

| Prop | ชนิด | ความหมาย |
|---|---|---|
| `loading` | `boolean` | แสดงโครงร่าง PrimeVue Skeleton ทั้ง 5 การ์ดระหว่างดึงข้อมูล เมื่อเปลี่ยนจาก `true → false` จะซิงก์ `initial-*` อัตโนมัติ |
| `initial-lunch-slot-id` | `string` | id ของรอบพักกลางวันที่ใช้งานอยู่ (ต้องตรงกับ id ใน `lunch-slots`) |
| `lunch-slots` | `LunchSlot[]` | ตัวเลือกรอบพักกลางวันทั้งหมด |
| `initial-holidays` | `SpecialHoliday[]` | วันหยุดพิเศษ |
| `initial-delegation` | `ActingDelegation \| null` | ผู้จัดการชั่วคราวที่กำลังมีผล (ส่ง `null` ถ้าไม่มี) |
| `initial-profile` | `ManagerProfile` | โปรไฟล์ผู้ใช้ที่ล็อกอิน |
| `initial-evaluation-form` | `EvaluationForm` | คำถามแบบประเมินล่ามที่ใช้อยู่ (หัวข้อให้ดาว + ตัวเลือกสิ่งที่ควรปรับปรุง) |
| `default-evaluation-form` | `EvaluationForm \| null` | ไม่บังคับ — ชุดคำถามที่ใช้เมื่อกด "รีเซ็ตค่าเริ่มต้น" (ไม่ส่ง = ย้อนกลับเป็นค่าที่บันทึกล่าสุด) |
| `staff-list` | `StaffMember[]` | ล่ามที่เลือกเป็นผู้จัดการชั่วคราวได้ |
| `form-defaults` | `object` | ไม่บังคับ — ค่าเริ่มต้นคือ `{}` (ฟอร์มว่าง, วันหยุดใหม่ = วันนี้) |
| `actions` | `SettingsActions` | ฟังก์ชัน async สำหรับบันทึก (ดูข้อ 3) |

**ข้อควรรู้:** แนะนำให้ส่ง `:loading="isLoading"` ระหว่างดึงข้อมูลจาก API คอมโพเนนต์จะแสดง Skeleton และซิงก์ค่า `initial-*` เข้าสู่ state อัตโนมัติทันทีที่ `isLoading` เปลี่ยนเป็น `false` (หรือถ้าต้องการโหลดข้อมูลใหม่ทั้งหน้า สามารถเปลี่ยน `:key` เพื่อสร้าง component ใหม่ก็ได้)

## 3. `actions`: บันทึกลง API

ส่ง object ที่มีฟังก์ชัน async (ส่งเฉพาะตัวที่ใช้ก็ได้):

| ฟังก์ชัน | ได้รับ | ควรคืนค่า |
|---|---|---|
| `saveLunchSlot` | `{ slotId, start, end, minutes }` | ไม่ต้องคืน |
| `addHoliday` | `{ dateKey, dateThaiIso, dateUtc, name }` | `{ id }` ที่ได้จาก DB (ใช้ตอนลบภายหลัง) |
| `removeHoliday` | `{ id, dateKey, name }` | ไม่ต้องคืน |
| `saveDelegation` | `{ staffId, startDateKey, endDateKey, startAtThaiIso, endAtThaiIso, startAtUtc, endAtUtc, note }` | `{ id }` (ถ้ามี) |
| `revokeDelegation` | delegation เดิมทั้งก้อน (รวม `id`) | ไม่ต้องคืน |
| `saveProfile` | `{ displayName, photoUrl, photoFile, updatedAtUtc, updatedAtThaiIso }` | `{ photoUrl, updatedAt }` เป็น URL และเวลา UTC จากเซิร์ฟเวอร์ |
| `saveEvaluationForm` | `{ criteria: [{ id, title, description }], improvements: [{ id, label }] }` | `{ criteria, improvements }` ที่มี `id` จริงจาก DB |

การทำงานของ component:
- ระหว่างรอ ปุ่มที่เกี่ยวข้องจะแสดง loading และกดซ้ำไม่ได้
- การแจ้งเตือนทั้งหมดแสดงผ่าน PrimeVue `useToast()` (ต้องติดตั้ง `ToastService` และ `<Toast />` ในเว็บ)
- ถ้าฟังก์ชัน **throw** หน้าจอจะไม่เปลี่ยนค่า และแจ้งเตือน Toast "บันทึกไม่สำเร็จ กรุณาลองใหม่อีกครั้ง" (มี 3 ภาษา) พร้อมส่ง event `action-error`
- ถ้าสำเร็จ หน้าจอจะอัปเดตและแจ้งเตือน Toast สำเร็จ
- วันเวลาเชื่อมหลังบ้าน: รับค่า UTC แบบไม่มี offset (เช่น `'2026-12-22T05:30:00'`) → แปลงเป็นเวลาไทย `+07:00` อัตโนมัติ และตอนส่งเข้า server มี `dateUtc` / `startAtUtc` / `endAtUtc` / `updatedAtUtc` (UTC no-offset) พร้อมส่งให้ทันที
- `photoFile` เป็น `File` (หรือ `null` ถ้าไม่ได้เปลี่ยนรูป) ใช้กับ `FormData` ได้เลย ส่วน `photoUrl` ที่เป็น `data:...` ใช้แสดงตัวอย่างอย่างเดียว ไม่ควรบันทึกลง DB
- คำถามแบบประเมินเป็นฉบับร่างจนกว่าจะกด "บันทึกแบบประเมิน" แล้วส่งทั้งชุดในครั้งเดียว รายการที่เพิ่มใหม่ใช้ `id` ชั่วคราวขึ้นต้นด้วย `crit-` / `imp-`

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
| `save-evaluation-form` | `EvaluationForm` ที่บันทึกแล้ว |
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
  photoUrl: '',                     // URL รูป หรือ '' ถ้าไม่มี
  updatedTimeLabel: '20 ธ.ค. 2569 09:15',  // ข้อความเวลาอัปเดตล่าสุด
}

// EvaluationForm (ส่งต่อเป็น :criteria และ :improvement-options ของหน้าประเมินล่ามได้ทันที)
{
  criteria: [{ id: '1', title: 'ความถูกต้องของเนื้อหา', description: 'แปลความหมายได้ครบถ้วน ชัดเจน' }],
  improvements: [{ id: '1', label: 'คำศัพท์เฉพาะทาง' }],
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
import {
  formatServerUtcThaiDateTime,
  fromServerUtcToThaiDateKey,
  fromServerUtcToThaiIso,
} from '@/components/shared/dateUtils.js'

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
  // รับ '2026-12-04T17:00:00' (UTC no offset) หรือ '2026-12-05' → แปลงเป็นเวลาไทย (+07:00)
  return {
    id: row.id,
    dateKey: fromServerUtcToThaiDateKey(row.holiday_date),
    dateThaiIso: fromServerUtcToThaiIso(row.holiday_date),
    name: row.name,
  }
}

export function toDelegation(row) {
  if (!row) return null
  return {
    id: row.id,
    staffId: String(row.interpreter_id),
    startDateKey: fromServerUtcToThaiDateKey(row.start_date),
    endDateKey: fromServerUtcToThaiDateKey(row.end_date),
    startAtThaiIso: fromServerUtcToThaiIso(row.start_date),
    endAtThaiIso: fromServerUtcToThaiIso(row.end_date),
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

export function toEvaluationForm(form) {
  return {
    criteria: form.criteria.map(row => ({ id: String(row.id), title: row.title, description: row.description ?? '' })),
    improvements: form.improvements.map(row => ({ id: String(row.id), label: row.label })),
  }
}

export function toProfile(row) {
  return {
    displayName: row.display_name,
    email: row.email,
    role: row.role_label,
    photoUrl: row.photo_url ?? '',
    updatedAt: row.updated_at ?? '',
    updatedTimeLabel: row.updated_at ? formatServerUtcThaiDateTime(row.updated_at) : '',
  }
}
```

### `src/services/settingsService.js`

```js
import api from '@/config/axios'   // เปลี่ยน path ให้ตรงกับไฟล์ axios config ของคุณ
import { toDelegation, toEvaluationForm, toHoliday, toLunchSlot, toProfile, toStaffMember } from './mappers/settingsMapper.js'

// หมายเหตุ: ถ้า axios interceptor ของคุณ unwrap response.data ไว้แล้ว ให้ตัด .data ออกได้เลย
export async function fetchSettings() {
  const [settings, holidays, delegation, staff, profile, evaluationForm] = await Promise.all([
    api.get('/settings'),
    api.get('/holidays'),
    api.get('/acting-manager/active'),
    api.get('/interpreters'),
    api.get('/me'),
    api.get('/evaluation-form'),
  ])
  return {
    lunchSlots: settings.data.lunch_slots.map(toLunchSlot),
    lunchSlotId: String(settings.data.active_lunch_slot_id),
    holidays: holidays.data.map(toHoliday),
    delegation: toDelegation(delegation.data),
    staff: staff.data.map(toStaffMember),
    profile: toProfile(profile.data),
    evaluationForm: toEvaluationForm(evaluationForm.data),
  }
}

export const settingsActions = {
  async saveLunchSlot({ slotId }) {
    await api.put('/settings/lunch-slot', { lunch_slot_id: Number(slotId) })
  },
  async addHoliday({ dateUtc, name }) {
    // dateUtc เป็น UTC with no offset เช่น '2026-12-24T17:00:00' (หรือใช้ dateKey ถ้า DB เก็บ DATE)
    const res = await api.post('/holidays', { holiday_date: dateUtc, name })
    return { id: res.data.id }
  },
  async removeHoliday({ id }) {
    await api.delete(`/holidays/${id}`)
  },
  async saveDelegation({ staffId, startAtUtc, endAtUtc, note }) {
    // startAtUtc / endAtUtc แปลงเป็น UTC with no offset ให้อัตโนมัติแล้ว
    const res = await api.post('/acting-manager', {
      interpreter_id: Number(staffId),
      start_date: startAtUtc,
      end_date: endAtUtc,
      note,
    })
    return { id: res.data.id }
  },
  async revokeDelegation({ id }) {
    await api.delete(`/acting-manager/${id}`)
  },
  async saveProfile({ displayName, photoUrl, photoFile }) {
    const form = new FormData()
    form.append('display_name', displayName)
    if (photoFile) {
      form.append('photo', photoFile)
    } else if (photoUrl === '') {
      form.append('remove_photo', 'true')
    }
    const res = await api.put('/me', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return { photoUrl: res.data.photo_url ?? '', updatedAt: res.data.updated_at ?? '' }
  },
  async saveEvaluationForm({ criteria, improvements }) {
    // รายการที่เพิ่งเพิ่มมี id ชั่วคราวขึ้นต้นด้วย crit- / imp- → ส่ง null ให้หลังบ้านสร้าง id จริง
    const dbId = id => (/^(crit|imp)-/.test(id) ? null : Number(id))
    const res = await api.put('/evaluation-form', {
      criteria: criteria.map(({ id, title, description }) => ({ id: dbId(id), title, description })),
      improvements: improvements.map(({ id, label }) => ({ id: dbId(id), label })),
    })
    return toEvaluationForm(res.data)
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
const isLoading = ref(true)
const loadError = ref(false)

onMounted(async () => {
  try {
    data.value = await fetchSettings()
  } catch {
    loadError.value = true
  } finally {
    isLoading.value = false
  }
})
</script>

<template>
  <div class="container-fluid py-3">
    <p v-if="loadError" class="text-danger">โหลดข้อมูลไม่สำเร็จ</p>
    <InterpreterSettings
      v-else
      :loading="isLoading"
      :initial-lunch-slot-id="data?.lunchSlotId"
      :lunch-slots="data?.lunchSlots"
      :initial-holidays="data?.holidays"
      :initial-delegation="data?.delegation"
      :initial-profile="data?.profile"
      :initial-evaluation-form="data?.evaluationForm"
      :staff-list="data?.staff"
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

- [ ] เปิด `/settings` แล้วเห็น Skeleton ระหว่างโหลด และแสดงข้อมูลจริงจาก DB ทันทีเมื่อโหลดเสร็จ
- [ ] เปลี่ยนรอบพักกลางวันแล้วกดบันทึก → รีเฟรชแล้วค่ายังอยู่
- [ ] เพิ่มและลบวันหยุดพิเศษ → รีเฟรชแล้วตรงกับ DB
- [ ] มอบหมายและยกเลิกผู้จัดการชั่วคราว
- [ ] กดลบวันหยุดพิเศษ / ยกเลิกผู้จัดการชั่วคราว / ลบรูปโปรไฟล์ → มี Dialog ยืนยันก่อนดำเนินการทุกครั้ง
- [ ] เปลี่ยนชื่อและรูปโปรไฟล์ → รูปแสดงจาก URL จริงหลังรีเฟรช
- [ ] เพิ่ม แก้ไข และลบคำถามแบบประเมินแล้วกดบันทึก → รีเฟรชแล้วตรงกับ DB และหน้าประเมินล่ามแสดงชุดเดียวกัน
- [ ] ปิด API หรือทำให้ API ตอบ error → เห็น Toast แจ้งเตือน "บันทึกไม่สำเร็จ" และค่าบนหน้าจอไม่เปลี่ยน
- [ ] ทดสอบเวลาที่รับจากหลังบ้าน (UTC no offset) แสดงตรงตามเวลาไทย (+07:00) และค่าที่ส่งเข้า API เป็น UTC แบบไม่มี offset
- [ ] สลับภาษา TH / EN / JA และธีมสว่าง / มืดของเว็บ → หน้า Settings เปลี่ยนตาม
