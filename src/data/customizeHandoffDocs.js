// คู่มือย้าย UI ระบบจองล่ามไปเว็บจริง (แสดงในแท็บ Setup สำหรับสมาชิกที่ล็อกอินเท่านั้น)
import changelogDiffMap from 'virtual:customize-changelog-diffs'
import { handoffChangelogSpecs } from './handoffChangelogSpecs.js'

export const handoffFirstTimeSetup = {
  packages: [
    { name: 'vue', version: '^3.5', note: '' },
    { name: 'primevue', version: '^4.5', note: '' },
    { name: '@primeuix/themes', version: '^2.0', note: '' },
    { name: 'bootstrap', version: '^5.3', note: '' },
    { name: 'bootstrap-icons', version: '^1.13', note: '' },
    { name: 'primeicons', version: '^7.0', note: '' },
    { name: 'echarts', version: '^6.1', note: 'ใช้เฉพาะหน้า Report' },
    { name: 'vite', version: '^7', note: 'shared/customizeLocale.js ใช้ import ... with { type: "json" } ถ้า build ไม่ผ่านให้แจ้งแก้ต้นฉบับ' },
  ],
  copyRules: [
    'ก็อปทั้งไฟล์เสมอ (Ctrl+A แล้ววางทับทั้งไฟล์ รวมไฟล์ .json ด้วย)',
    'วางที่ src/components/<โฟลเดอร์เดิม>/<ไฟล์เดิม> โดยไม่ครอบโฟลเดอร์เพิ่ม และไม่แก้ไฟล์ใน src/components/ ฝั่งเว็บ',
    'แยกโค้ดเรียก API ไว้ที่ src/services/, แปลงข้อมูลไว้ที่ src/services/mappers/, และหน้าเว็บไว้ที่ src/views/',
    'จดวันที่ก็อปล่าสุดไว้ แล้วตรวจ Changelog ด้านล่างเมื่อต้องการอัปเดตเฉพาะไฟล์ที่เปลี่ยน',
  ],
  snippets: [
    {
      id: 'primevue-plugin',
      title: 'src/plugin/primevue.js',
      summary: 'ตั้งค่า PrimeVue v4 preset สี Indigo, darkModeSelector (.customize-dark) และลงทะเบียน ToastService',
      code: `import PrimeVue from 'primevue/config'
import ToastService from 'primevue/toastservice'
import Aura from '@primeuix/themes/aura'
import { definePreset } from '@primeuix/themes'

const InterpreterPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: '{indigo.50}',
      100: '{indigo.100}',
      200: '{indigo.200}',
      300: '{indigo.300}',
      400: '{indigo.400}',
      500: '{indigo.500}',
      600: '{indigo.600}',
      700: '{indigo.700}',
      800: '{indigo.800}',
      900: '{indigo.900}',
      950: '{indigo.950}',
    },
    colorScheme: {
      light: {
        primary: {
          color: '{primary.600}',
          hoverColor: '{primary.700}',
          activeColor: '{primary.800}',
        },
      },
    },
  },
  components: {
    button: {
      colorScheme: {
        light: {
          root: {
            success: {
              background: '{green.700}',
              borderColor: '{green.700}',
              hoverBackground: '{green.800}',
              hoverBorderColor: '{green.800}',
              activeBackground: '{green.900}',
              activeBorderColor: '{green.900}',
            },
            danger: {
              background: '{red.700}',
              borderColor: '{red.700}',
              hoverBackground: '{red.800}',
              hoverBorderColor: '{red.800}',
              activeBackground: '{red.900}',
              activeBorderColor: '{red.900}',
            },
          },
        },
      },
    },
  },
})

export default function installPrimeVue(app) {
  app.use(PrimeVue, {
    theme: {
      preset: InterpreterPreset,
      options: { darkModeSelector: '.customize-dark' },
    },
  })
  app.use(ToastService)
}`,
    },
    {
      id: 'main-js',
      title: 'src/main.js',
      summary: 'นำเข้า Bootstrap / Icons และลงทะเบียน PrimeVue (ไม่ต้อง import tokens.css เอง)',
      code: `import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
import 'primeicons/primeicons.css'
import installPrimeVue from './plugin/primevue.js'

// หลัง createApp(App)
installPrimeVue(app)`,
    },
    {
      id: 'app-vue',
      title: 'src/App.vue (ซิงก์ภาษา, ธีม และวาง Toast)',
      summary: 'เชื่อมภาษา (th/en/ja), ธีม (light/dark) และวาง <Toast /> สำหรับการแจ้งเตือนจาก useToast() ทุกหน้า',
      code: `<script setup>
import { watch } from 'vue'
import Toast from 'primevue/toast'
import { setCustomizeLocale, setCustomizeTheme } from '@/components/shared/customizeLocale.js'

// webLocale / webTheme คือ state ภาษาและธีมของเว็บคุณ (เช่นจาก vue-i18n หรือ store)
watch(webLocale, value => setCustomizeLocale(value), { immediate: true })   // 'th' | 'en' | 'ja'
watch(webTheme, value => setCustomizeTheme(value), { immediate: true })     // 'light' | 'dark'
</script>

<template>
  <RouterView />
  <Toast position="top-right" />
</template>`,
    },
    {
      id: 'components-readme',
      title: 'src/components/README.md',
      summary: 'คำอธิบายโฟลเดอร์สำหรับทีมพัฒนาฝั่งเว็บ',
      code: `# Components: UI ระบบจองล่าม

## หน้าที่
- โฟลเดอร์นี้มีเฉพาะ UI (แสดงผล) ไม่เรียก API เอง
- component รับข้อมูลผ่าน props และบันทึกผ่าน prop \`actions\` (ฟังก์ชัน async) หรือ events

## ส่วนอื่นอยู่ที่ไหน
- เรียก API: src/services/
- แปลงข้อมูล API ↔ รูปแบบของ component: src/services/mappers/
- หน้าเว็บที่ประกอบ component กับข้อมูล: src/views/
- state ที่ใช้หลายหน้า: src/stores/

## โฟลเดอร์ shared/
ใช้เฉพาะ component ชุดนี้: ข้อความ 3 ภาษา (shared/locales/), ธีมสว่าง/มืด,
ฟังก์ชันวันที่ และ CSS tokens (shared/tokens.css)

## ไฟล์ *Helpers.js / *SeedData.js
- หน้าที่แยก mock data ออกแล้ว (เช่น Settings) ใช้ \`*Helpers.js\` สำหรับฟังก์ชันคำนวณ/จัดรูปแบบโดยไม่มีข้อมูลจำลองติดมาด้วย
- หน้าที่ยังมี \`*SeedData.js\` เป็นค่าตั้งต้นและตัวเลือกสำหรับพรีวิว ใช้งานจริงให้ส่งข้อมูลจาก API ผ่าน props แทน

## ชื่อ customize / cz
คำว่า customize (เช่น customizeLocale.js, class .customize-dark) และ prefix --cz-*
เป็นชื่อเรียกชุด UI นี้ ใช้แยก style ไม่ให้ชนกับส่วนอื่นของเว็บ

## กติกา
- อย่าใส่การเรียก API หรือ business logic ในโฟลเดอร์นี้
- ข้อความใหม่ต้องเพิ่มให้ครบทั้ง th.json, en.json และ ja.json`,
    },
  ],
}

export const handoffPageStatus = [
  { order: 1, name: 'Settings', folder: 'interpreter-settings/', ready: true, note: 'พร้อมย้ายแล้ว (15 ไฟล์ · ไม่มี mock data)' },
  { order: 2, name: 'App Shell', folder: 'workspace-app-shell/', ready: false, note: 'ยังดึงข้อมูลแจ้งเตือน/ผู้ใช้จาก seed' },
  { order: 3, name: 'Management', folder: 'interpreter-management/', ready: false, note: 'รอเพิ่ม props และ async actions' },
  { order: 4, name: 'Evaluation', folder: 'interpreter-evaluation/', ready: false, note: 'รอรับรายชื่อล่ามผ่าน props' },
  { order: 4, name: 'Feedback', folder: 'interpreter-feedback/', ready: false, note: 'รอรับรายชื่อล่ามผ่าน props' },
  { order: 5, name: 'Report', folder: 'interpreter-report/', ready: false, note: 'รอรับข้อมูลรายงานและเกณฑ์ผ่าน props' },
  { order: 6, name: 'Schedule', folder: 'interpreter-schedule/ + appointment-calendar/', ready: false, note: 'รอรับคิว, ล่าม, เวลาพักกลางวัน และ actions' },
]

export const handoffChangelog = handoffChangelogSpecs.map(entry => ({
  ...entry,
  fileDiffs: changelogDiffMap?.[entry.id] ?? {},
}))

export const customizeHandoffDocs = {
  'interpreter-settings': {
    status: 'ready',
    updatedAt: '2026-12-24',
    summary: 'พร้อมก็อปไปวางในเว็บจริงแล้วครบทั้ง 15 ไฟล์ (ไม่มีไฟล์ mock data ติดมาด้วย) — กดปุ่ม "เปิดโค้ด" ในแต่ละแถวเพื่อเปิดไฟล์แล้วกด Copy ได้ทันที',
    files: [
      { sourcePath: 'shared/ConfirmActionDialog.vue', destPath: 'src/components/shared/ConfirmActionDialog.vue' },
      { sourcePath: 'shared/customizeLocale.js', destPath: 'src/components/shared/customizeLocale.js' },
      { sourcePath: 'shared/dateUtils.js', destPath: 'src/components/shared/dateUtils.js' },
      { sourcePath: 'shared/tokens.css', destPath: 'src/components/shared/tokens.css' },
      { sourcePath: 'shared/locales/th.json', destPath: 'src/components/shared/locales/th.json' },
      { sourcePath: 'shared/locales/en.json', destPath: 'src/components/shared/locales/en.json' },
      { sourcePath: 'shared/locales/ja.json', destPath: 'src/components/shared/locales/ja.json' },
      { sourcePath: 'interpreter-settings/InterpreterSettings.vue', destPath: 'src/components/interpreter-settings/InterpreterSettings.vue' },
      { sourcePath: 'interpreter-settings/LunchSlotCard.vue', destPath: 'src/components/interpreter-settings/LunchSlotCard.vue' },
      { sourcePath: 'interpreter-settings/SpecialHolidaysCard.vue', destPath: 'src/components/interpreter-settings/SpecialHolidaysCard.vue' },
      { sourcePath: 'interpreter-settings/ActingManagerCard.vue', destPath: 'src/components/interpreter-settings/ActingManagerCard.vue' },
      { sourcePath: 'interpreter-settings/ProfileSettingsCard.vue', destPath: 'src/components/interpreter-settings/ProfileSettingsCard.vue' },
      { sourcePath: 'interpreter-settings/EvaluationFormSettingsCard.vue', destPath: 'src/components/interpreter-settings/EvaluationFormSettingsCard.vue' },
      { sourcePath: 'interpreter-settings/settingsHelpers.js', destPath: 'src/components/interpreter-settings/settingsHelpers.js' },
      { sourcePath: 'interpreter-settings/useInterpreterSettings.js', destPath: 'src/components/interpreter-settings/useInterpreterSettings.js' },
    ],
    actions: [
      { name: 'saveLunchSlot', receives: '{ slotId, start, end, minutes }', returns: 'ไม่ต้องคืน' },
      { name: 'addHoliday', receives: '{ dateKey, dateThaiIso, dateUtc, name }', returns: '{ id } ที่ได้จาก DB (ใช้ตอนลบภายหลัง)' },
      { name: 'removeHoliday', receives: '{ id, dateKey, name }', returns: 'ไม่ต้องคืน' },
      { name: 'saveDelegation', receives: '{ staffId, startDateKey, endDateKey, startAtThaiIso, endAtThaiIso, startAtUtc, endAtUtc, note }', returns: '{ id } (ถ้ามี)' },
      { name: 'revokeDelegation', receives: 'delegation เดิมทั้งก้อน (รวม id)', returns: 'ไม่ต้องคืน' },
      { name: 'saveProfile', receives: '{ displayName, photoUrl, photoFile, updatedAtUtc, updatedAtThaiIso }', returns: '{ photoUrl, updatedAt } เป็น URL และเวลา UTC จากเซิร์ฟเวอร์' },
      { name: 'saveEvaluationForm', receives: '{ criteria: [{ id, title, description }], improvements: [{ id, label }] }', returns: '{ criteria, improvements } ที่มี id จริงจาก DB (ใช้แทน id ชั่วคราวของรายการใหม่)' },
    ],
    actionNotes: [
      'วันเวลาเชื่อมหลังบ้าน: รับค่า UTC แบบไม่มี offset (เช่น 2026-12-22T05:30:00) → แปลงเป็นเวลาไทย +07:00 อัตโนมัติผ่าน shared/dateUtils.js (fromServerUtcToThaiIso / fromServerUtcToThaiDateKey / formatServerUtcThaiDateTime) และตอนส่งเข้า server ใช้ dateUtc / startAtUtc / endAtUtc / updatedAtUtc (หรือ toServerUtcNoOffset) ที่แปลงเป็น UTC แบบไม่มี offset แล้ว',
      'ส่ง :loading="isLoading" ขณะดึงข้อมูลจาก API เพื่อให้แสดง PrimeVue Skeleton ทั้ง 5 การ์ด และเมื่อ loading เปลี่ยนจาก true → false คอมโพเนนต์จะซิงก์ค่า initial-* ที่ได้รับจาก API เข้าสู่ state ให้อัตโนมัติ',
      'ระบบแจ้งเตือนใช้ PrimeVue useToast() (ต้องติดตั้ง ToastService ใน main.js และวาง <Toast /> ใน App.vue)',
      'ค่า default ของ props ทั้งหมดเป็นค่าว่างเปล่า (ไม่มี mock data ภายใน และ formDefaults เริ่มเป็น {} อยู่แล้ว จึงไม่จำเป็นต้องส่ง :form-defaults="{}" เอง)',
      'ระหว่างรอ async action ปุ่มจะแสดง loading และกดซ้ำไม่ได้ ถ้าฟังก์ชัน throw หน้าจอจะไม่เปลี่ยนค่า แสดงข้อความ "บันทึกไม่สำเร็จ" และส่ง @action-error',
      'photoFile เป็นอ็อบเจกต์ File (หรือ null ถ้าไม่ได้เปลี่ยนรูป) ใช้กับ FormData ได้เลย ส่วน photoUrl ที่ขึ้นต้นด้วย data:... ใช้แสดงตัวอย่างเท่านั้น ไม่ควรบันทึกลง DB',
      'staffId ใน initial-delegation ต้องมีชนิดข้อมูลตรงกับ id ใน staff-list (เช่น แปลงเป็น String ทั้งสองฝั่งใน mapper)',
    ],
    webExamples: [
      {
        id: 'settings-mapper',
        title: 'src/services/mappers/settingsMapper.js',
        summary: 'แปลงข้อมูล API (UTC with no offset) ↔ เวลาไทย (+07:00) สำหรับหน้า Settings',
        code: `import {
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
  const initials = row.full_name.split(/\\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase()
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
}`,
      },
      {
        id: 'settings-service',
        title: 'src/services/settingsService.js',
        summary: 'ดึงข้อมูลตั้งต้นและส่งค่ากลับไปหลังบ้านแบบ UTC with no offset ด้วย Axios instance',
        code: `import api from '@/config/axios'   // เปลี่ยน path ให้ตรงกับไฟล์ axios config ของคุณ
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
    await api.delete(\`/holidays/\${id}\`)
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
    await api.delete(\`/acting-manager/\${id}\`)
  },
  async saveProfile({ displayName, photoUrl, photoFile }) {
    const form = new FormData()
    form.append('display_name', displayName)
    if (photoFile) {
      form.append('photo', photoFile)
    } else if (photoUrl === '') {
      form.append('remove_photo', 'true')
    }
    // ถ้า axios instance ตั้ง default Content-Type: application/json ไว้ ให้ override เพื่อให้ส่ง multipart boundary ได้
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
}`,
      },
      {
        id: 'settings-view',
        title: 'src/views/SettingsView.vue',
        summary: 'หน้า View ฝั่งเว็บที่ดึงข้อมูลและประกอบเข้ากับ InterpreterSettings',
        code: `<script setup>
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
</template>`,
      },
      {
        id: 'settings-router',
        title: 'src/router/index.js',
        summary: 'เพิ่ม route หน้า Settings ใน router ของเว็บจริง',
        code: `{ path: '/settings', name: 'settings', component: () => import('@/views/SettingsView.vue') }`,
      },
    ],
    checklist: [
      'เปิด /settings แล้วเห็น Skeleton ระหว่างโหลด และแสดงข้อมูลจริงจาก DB ทันทีเมื่อโหลดเสร็จ',
      'เปลี่ยนรอบพักกลางวันแล้วกดบันทึก → รีเฟรชแล้วค่ายังอยู่',
      'เพิ่มและลบวันหยุดพิเศษ → รีเฟรชแล้วตรงกับ DB',
      'มอบหมายและยกเลิกผู้จัดการชั่วคราว',
      'เปลี่ยนชื่อและรูปโปรไฟล์ → รูปแสดงจาก URL จริงหลังรีเฟรช',
      'เพิ่ม แก้ไข และลบคำถามแบบประเมินแล้วกดบันทึก → รีเฟรชแล้วตรงกับ DB และหน้าประเมินล่ามแสดงชุดเดียวกัน',
      'ทดสอบกรณี API ล้มเหลว → เห็นข้อความ "บันทึกไม่สำเร็จ" และค่าบนหน้าจอไม่เปลี่ยน',
      'สลับภาษา TH / EN / JA และธีมสว่าง / มืดของเว็บ → หน้า Settings เปลี่ยนตามครบ',
    ],
  },
}
