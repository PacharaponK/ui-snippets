// คู่มือย้าย UI ระบบจองล่ามไปเว็บจริง (แสดงในแท็บ Setup สำหรับสมาชิกที่ล็อกอินเท่านั้น)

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
  { order: 1, name: 'Settings', folder: 'interpreter-settings/', ready: true, note: 'พร้อมย้ายแล้ว (13 ไฟล์ · ไม่มี mock data)' },
  { order: 2, name: 'App Shell', folder: 'workspace-app-shell/', ready: false, note: 'ยังดึงข้อมูลแจ้งเตือน/ผู้ใช้จาก seed' },
  { order: 3, name: 'Management', folder: 'interpreter-management/', ready: false, note: 'รอเพิ่ม props และ async actions' },
  { order: 4, name: 'Evaluation', folder: 'interpreter-evaluation/', ready: false, note: 'รอรับรายชื่อล่ามผ่าน props' },
  { order: 4, name: 'Feedback', folder: 'interpreter-feedback/', ready: false, note: 'รอรับรายชื่อล่ามผ่าน props' },
  { order: 5, name: 'Report', folder: 'interpreter-report/', ready: false, note: 'รอรับข้อมูลรายงานและเกณฑ์ผ่าน props' },
  { order: 6, name: 'Schedule', folder: 'interpreter-schedule/ + appointment-calendar/', ready: false, note: 'รอรับคิว, ล่าม, เวลาพักกลางวัน และ actions' },
]

export const handoffChangelog = [
  {
    date: '2026-12-22',
    title: 'แปลงวันเวลา UTC (no offset) ↔ เวลาไทย (+07:00)',
    files: [
      'shared/dateUtils.js',
      'interpreter-settings/useInterpreterSettings.js',
      'appointment-calendar/useCalendarSchedule.js',
      'interpreter-schedule/InterpreterSchedule.vue',
      'mini-calendar/MiniCalendar.vue',
    ],
    highlights: [
      'เพิ่มชุด helper ใน shared/dateUtils.js: รับ UTC แบบไม่มี offset (เช่น 2026-12-22T05:30:00) → แปลงเป็นเวลาไทยมี offset (+07:00) และตอนส่งเข้า server แปลงกลับเป็น UTC แบบไม่มี offset (toServerUtcNoOffset / thaiWallTimeToServerUtcNoOffset)',
      'useInterpreterSettings.js แปลงวันหยุด, ช่วงผู้จัดการชั่วคราว และ profile.updatedAt จาก UTC no-offset เป็นเวลาไทยอัตโนมัติ พร้อมส่ง dateUtc / startAtUtc / endAtUtc / updatedAtUtc ใน payload ของ actions',
      'นาฬิกาเวลาปัจจุบันในตารางนัดหมายและ MiniCalendar อ้างอิงเขตเวลาไทย (Asia/Bangkok, +07:00) เสมอ',
    ],
    webChanges: 'ใช้ helper จาก shared/dateUtils.js ใน settingsMapper.js และส่ง dateUtc / startAtUtc / endAtUtc ใน settingsService.js ตามตัวอย่างด้านล่าง',
  },
  {
    date: '2026-12-22',
    title: 'แจ้งเตือนด้วย useToast(), เพิ่มไอคอนหัวข้อ, ตาราง Sort ได้ทุกตาราง, ป้องกัน CSS ชน และปรับ Dark Theme',
    files: [
      'shared/tokens.css',
      'shared/locales/th.json',
      'shared/locales/en.json',
      'shared/locales/ja.json',
      'interpreter-settings/InterpreterSettings.vue',
      'interpreter-settings/LunchSlotCard.vue',
      'interpreter-settings/SpecialHolidaysCard.vue',
      'interpreter-settings/ActingManagerCard.vue',
      'interpreter-settings/ProfileSettingsCard.vue',
    ],
    highlights: [
      'เปลี่ยนการแจ้งเตือนของทั้ง 6 หน้ามาใช้ useToast() ของ PrimeVue พร้อมหัวข้อ 3 ภาษา (toastSuccess / toastWarn / toastError / toastInfo)',
      'เพิ่มไอคอนหัวข้อ (.cz-section-icon) ในการ์ดตั้งค่าและส่วนสำคัญทุกหน้า (รวมถึง Skeleton)',
      'อัปเกรดตารางทั้งหมด 5 ตาราง (ReportHoursTable, FeedbackTable, DirectoryTabPanel, OtFlexTabPanel, LeaveTabPanel) เป็น PrimeVue DataTable รองรับ Sort ครบทุกคอลัมน์พร้อม removable-sort',
      'ล็อก display / flex-direction บน <section> และ <article> ใน <style scoped> ป้องกัน global CSS จากเว็บปลายทางชนเลย์เอาต์ และปรับ Dark Theme เป็น Neutral Graphite',
    ],
    webChanges: 'ลงทะเบียน ToastService ใน src/plugin/primevue.js และวาง <Toast position="top-right" /> ใน src/App.vue (ถ้ายังไม่มี)',
  },
  {
    date: '2026-12-22',
    title: 'แยก mock data ออกจากหน้า Settings (ลดเหลือ 13 ไฟล์ ไม่มี mock data ติดไปเว็บจริง)',
    files: [
      'interpreter-settings/InterpreterSettings.vue',
      'interpreter-settings/LunchSlotCard.vue',
      'interpreter-settings/SpecialHolidaysCard.vue',
      'interpreter-settings/ActingManagerCard.vue',
      'interpreter-settings/ProfileSettingsCard.vue',
      'interpreter-settings/settingsHelpers.js',
      'interpreter-settings/useInterpreterSettings.js',
    ],
    highlights: [
      'แยกฟังก์ชันคำนวณ/จัดรูปแบบที่ใช้งานจริงไปไว้ที่ settingsHelpers.js แทน settingsSeedData.js',
      'ตัดการ import shared/scheduleData.js และ settingsSeedData.js ออกจากหน้า Settings ทั้งหมด (ไม่ต้องก็อป 2 ไฟล์นี้ไปเว็บจริงแล้ว)',
      'ค่า default ของ props ทั้งหมดเป็นค่าว่างเปล่า ([] / null / "" / {}) เพื่อไม่ให้มีข้อมูลตัวอย่างหลุดไปแสดงในเว็บจริง และไม่จำเป็นต้องส่ง :form-defaults="{}" เองแล้ว',
    ],
    webChanges: 'ถ้าเคยก็อปหน้า Settings ไปก่อนหน้านี้ ให้ก็อป 7 ไฟล์ด้านบนวางทับ แล้วลบ interpreter-settings/settingsSeedData.js (และลบ shared/scheduleData.js ออกได้ถ้ายังไม่ได้ใช้กับหน้าอื่น)',
  },
  {
    date: '2026-12-22',
    title: 'หน้า Settings รองรับ Responsive แบบ Container Queries, ย้ายโปรไฟล์ขึ้นบนสุด และเพิ่ม Skeleton Loading',
    files: [
      'interpreter-settings/InterpreterSettings.vue',
      'interpreter-settings/LunchSlotCard.vue',
      'interpreter-settings/SpecialHolidaysCard.vue',
      'interpreter-settings/ActingManagerCard.vue',
      'interpreter-settings/ProfileSettingsCard.vue',
      'interpreter-settings/useInterpreterSettings.js',
      'shared/tokens.css',
    ],
    highlights: [
      'เปลี่ยนเลย์เอาต์หน้าตั้งค่าทั้ง 5 ไฟล์เป็น CSS Container Queries รองรับทุกขนาดจอและโหมดพรีวิว Tablet / Mobile โดยไม่ล้นขอบ',
      'เมื่อหน้าจอยุบเป็น 1 คอลัมน์ (Tablet / Mobile) การ์ดจัดการโปรไฟล์จะแสดงอยู่บนสุดก่อนการ์ดตั้งค่าระบบ',
      'เพิ่ม prop :loading เพื่อแสดงโครงร่าง PrimeVue Skeleton ครบทั้ง 4 การ์ดทั้ง Light / Dark Mode และซิงก์ค่า initial-* จาก API อัตโนมัติทันทีที่โหลดเสร็จ',
    ],
    webChanges: 'ส่ง :loading="isLoading" เข้า <InterpreterSettings> ได้เลยตามตัวอย่าง SettingsView.vue ด้านล่าง',
  },
  {
    date: '2026-12-22',
    title: 'ปรับปรุง UI หน้า Settings (ช่องระยะเวลา, ปุ่มยกเลิก, ขนาดฟอนต์ input)',
    files: [
      'interpreter-settings/InterpreterSettings.vue',
      'interpreter-settings/ActingManagerCard.vue',
      'interpreter-settings/SpecialHolidaysCard.vue',
      'interpreter-settings/ProfileSettingsCard.vue',
      'interpreter-settings/settingsSeedData.js',
      'interpreter-settings/useInterpreterSettings.js',
      'shared/locales/th.json',
      'shared/locales/en.json',
      'shared/locales/ja.json',
    ],
    highlights: [
      'เปลี่ยนช่อง "ระบุช่วงวันที่" เป็นช่องแสดงผลแบบอ่านอย่างเดียว ("ระยะเวลา" / "ยังไม่ระบุ" / "5 วัน") ไม่ให้ดูเหมือนปุ่มกด',
      'ปรับปุ่ม "ยกเลิกการมอบหมาย" และ "ลบรูปภาพ" เป็นแบบมีขอบชัดเจน ไม่ดูลอย',
      'ปรับขนาดฟอนต์ Input / Select / DatePicker ทั้งหน้าตั้งค่าเป็น 0.82rem (~13px) สูง 38px ให้สมดุลกับหัวข้อการ์ดและช่องอ่านอย่างเดียว',
      'ตัดส่วนเลือกสีอวาตาร์เริ่มต้นออกจากการ์ดโปรไฟล์ (เหลืออัปโหลด/ลบรูปโปรไฟล์ และอักษรย่อพื้นสีเริ่มต้นเมื่อไม่มีรูป)',
    ],
    webChanges: 'ไม่ต้องแก้โค้ดฝั่งเว็บ (ถ้ายังไม่เคยก็อปหน้า Settings ให้ก็อปครบ 14 ไฟล์ได้เลย)',
  },
  {
    date: '2026-12-21',
    title: 'หน้า Settings พร้อมย้าย + ตั้งค่าครั้งแรก (14 ไฟล์)',
    files: [
      'shared/customizeLocale.js',
      'shared/dateUtils.js',
      'shared/scheduleData.js',
      'shared/tokens.css',
      'shared/locales/th.json',
      'shared/locales/en.json',
      'shared/locales/ja.json',
      'interpreter-settings/InterpreterSettings.vue',
      'interpreter-settings/LunchSlotCard.vue',
      'interpreter-settings/SpecialHolidaysCard.vue',
      'interpreter-settings/ActingManagerCard.vue',
      'interpreter-settings/ProfileSettingsCard.vue',
      'interpreter-settings/settingsSeedData.js',
      'interpreter-settings/useInterpreterSettings.js',
    ],
    highlights: [
      'เพิ่ม prop lunchSlots, formDefaults (เว็บจริงส่ง {}), และ actions แบบ async พร้อม loading และข้อความแจ้ง error 3 ภาษา',
      'ส่งไฟล์รูปจริงใน payload.photoFile ให้ actions.saveProfile และ merge ค่า id / photoUrl จาก server',
      'เปลี่ยน localStorage key เป็น interpreter-ui:locale และ interpreter-ui:theme',
    ],
    webChanges: 'ทำตามหัวข้อ "ตั้งค่าครั้งแรกฝั่งเว็บ" และวางโค้ด Mapper / Service / View / Router ตามตัวอย่างด้านล่าง',
  },
]

export const customizeHandoffDocs = {
  'interpreter-settings': {
    status: 'ready',
    updatedAt: '2026-12-22',
    summary: 'พร้อมก็อปไปวางในเว็บจริงแล้วครบทั้ง 13 ไฟล์ (ไม่มีไฟล์ mock data ติดมาด้วย) — กดปุ่ม "เปิดโค้ด" ในแต่ละแถวเพื่อเปิดไฟล์แล้วกด Copy ได้ทันที',
    files: [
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
    ],
    actionNotes: [
      'วันเวลาเชื่อมหลังบ้าน: รับค่า UTC แบบไม่มี offset (เช่น 2026-12-22T05:30:00) → แปลงเป็นเวลาไทย +07:00 อัตโนมัติผ่าน shared/dateUtils.js (fromServerUtcToThaiIso / fromServerUtcToThaiDateKey / formatServerUtcThaiDateTime) และตอนส่งเข้า server ใช้ dateUtc / startAtUtc / endAtUtc / updatedAtUtc (หรือ toServerUtcNoOffset) ที่แปลงเป็น UTC แบบไม่มี offset แล้ว',
      'ส่ง :loading="isLoading" ขณะดึงข้อมูลจาก API เพื่อให้แสดง PrimeVue Skeleton ทั้ง 4 การ์ด และเมื่อ loading เปลี่ยนจาก true → false คอมโพเนนต์จะซิงก์ค่า initial-* ที่ได้รับจาก API เข้าสู่ state ให้อัตโนมัติ',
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
      'ทดสอบกรณี API ล้มเหลว → เห็นข้อความ "บันทึกไม่สำเร็จ" และค่าบนหน้าจอไม่เปลี่ยน',
      'สลับภาษา TH / EN / JA และธีมสว่าง / มืดของเว็บ → หน้า Settings เปลี่ยนตามครบ',
    ],
  },
}
