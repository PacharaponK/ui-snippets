# คู่มือย้าย UI ระบบจองล่ามไปเว็บจริง

เอกสารชุดนี้อยู่ใน ui-snippets เท่านั้น **ไม่ต้องก็อปไปเว็บ** (ในเว็บจะไม่มีคำว่า ui-snippets)

- [CHANGELOG.md](CHANGELOG.md): ไฟล์ไหนเปลี่ยนเมื่อไร ต้องก็อปใหม่อะไรบ้าง
- `pages/<หน้า>.md`: คู่มือของแต่ละหน้า (เนื้อหาเดียวกับแท็บ Setup ในคลัง)
- `web/<หน้า>/`: ตัวอย่างไฟล์ฝั่งเว็บ (mapper, service, view, router) path เดียวกับใน `src/` ของเว็บ

วิธีที่เร็วที่สุดคือเปิดแท็บ **Setup** ของหน้านั้น กด "คัดลอก" ทีละไฟล์แล้ววางตาม path ระบบจำให้ว่าไฟล์ไหนก็อปแล้ว และแจ้งเมื่อต้นฉบับเปลี่ยน

## สถานะความพร้อมของแต่ละหน้า

| ลำดับ | หน้า | โฟลเดอร์ | พร้อมย้าย |
|---|---|---|---|
| 1 | Settings | `interpreter-settings/` | ✅ [คู่มือ](pages/settings.md) |
| 2 | App Shell | `workspace-app-shell/` | ✅ [คู่มือ](pages/app-shell.md) ย้ายก่อนหน้าอื่นเพราะครอบทุกหน้า |
| 3 | Management | `interpreter-management/` | ✅ [คู่มือ](pages/management.md) |
| 4 | Evaluation | `interpreter-evaluation/` | ✅ [คู่มือ](pages/evaluation.md) ใช้ `settingsMapper.js` จากหน้า Settings |
| 4 | Feedback | `interpreter-feedback/` | ✅ [คู่มือ](pages/feedback.md) ต้องมี echarts |
| 5 | Report | `interpreter-report/` | ✅ [คู่มือ](pages/report.md) ต้องมี echarts |
| 6 | Schedule | `interpreter-schedule/` + `appointment-calendar/` + `mini-calendar/` + `schedule-filter-panel/` + `schedule-kpi-cards/` | ✅ [คู่มือ](pages/schedule.md) |

"พร้อมย้าย" หมายถึง ทุกข้อมูลรับผ่าน props, การบันทึกเรียกผ่าน `actions` หรือ event และไม่ต้องแก้ไฟล์ UI ในเว็บ

## โครงสร้างในเว็บ

```
src/
├── components/            ← ก็อปจากที่นี่ทั้งไฟล์ ไม่แก้ในเว็บ
│   ├── README.md          (ข้อความอยู่ด้านล่าง)
│   ├── shared/
│   ├── interpreter-settings/
│   └── ...
├── views/                 ← หน้าเว็บ: ดึงข้อมูลแล้วส่งเข้า component
├── stores/                ← state ที่ใช้หลายหน้า
├── services/              ← เรียก API
│   └── mappers/           ← แปลงข้อมูล API ↔ รูปแบบที่ component ใช้
├── router/  plugin/  locales/  config/  utils/  assets/
├── App.vue
└── main.js
```

ต้นทาง → ปลายทาง: `src/examples/customize/<โฟลเดอร์>/<ไฟล์>` → `src/components/<โฟลเดอร์>/<ไฟล์>` (ชื่อโฟลเดอร์และไฟล์ต้องตรงทุกตัว)

## ตั้งค่าครั้งแรก (ทำครั้งเดียว)

### 1. แพ็กเกจ

| แพ็กเกจ | เวอร์ชัน | หมายเหตุ |
|---|---|---|
| `vue` | ^3.5 | |
| `primevue` | ^4.5 | |
| `@primeuix/themes` | ^2.0 | |
| `bootstrap` | ^5.3 | |
| `bootstrap-icons` | ^1.13 | |
| `primeicons` | ^7.0 | |
| `echarts` | ^6.1 | ใช้เฉพาะหน้า Report และ Feedback |
| `vite` | ^7 | `shared/customizeLocale.js` ใช้ `import ... with { type: 'json' }` ถ้า build ไม่ผ่านที่บรรทัดนี้ ให้แจ้งแก้ที่ต้นฉบับ |

### 2. `src/plugin/primevue.js`

```js
import PrimeVue from 'primevue/config'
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
}
```

### 3. `src/main.js`

```js
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
import 'primeicons/primeicons.css'
import installPrimeVue from './plugin/primevue.js'

// หลัง createApp(App)
installPrimeVue(app)
```

ไม่ต้อง import `tokens.css` เอง เพราะ component import ให้แล้ว

### 4. `src/App.vue`: ซิงก์ภาษา, ธีม และวาง `<Toast />`

```vue
<script setup>
import { watch } from 'vue'
import Toast from 'primevue/toast'
import { setCustomizeLocale, setCustomizeTheme } from '@/components/shared/customizeLocale.js'

// webLocale / webTheme คือ state ภาษาและธีมของเว็บคุณ (เช่นจาก vue-i18n หรือ store)
watch(webLocale, value => setCustomizeLocale(value), { immediate: true })   // 'th' | 'en' | 'ja'
watch(webTheme, value => {                                                  // 'light' | 'dark'
  setCustomizeTheme(value)
  // เปิดโหมดมืดทั้งหน้า รวม Dialog และ Toast (ถ้าขาดบรรทัดใดบรรทัดหนึ่ง ตัวอักษรบางส่วนจะจม)
  document.documentElement.classList.toggle('customize-dark', value === 'dark') // PrimeVue + คอมโพเนนต์
  document.documentElement.setAttribute('data-bs-theme', value)                 // Bootstrap
}, { immediate: true })
</script>

<template>
  <RouterView />
  <Toast position="top-right" />
</template>
```

ข้อความของ component อยู่ใน `components/shared/locales/{th,en,ja}.json` อย่าย้ายไปรวมกับ `src/locales/`

ค่าที่ผู้ใช้เลือกจะถูกเก็บใน localStorage ด้วย key `interpreter-ui:locale` และ `interpreter-ui:theme`

### 5. `src/components/README.md`

```markdown
# Components: UI ระบบจองล่าม

## หน้าที่
- โฟลเดอร์นี้มีเฉพาะ UI (แสดงผล) ไม่เรียก API เอง
- component รับข้อมูลผ่าน props และบันทึกผ่าน prop `actions` (ฟังก์ชัน async) หรือ events

## ส่วนอื่นอยู่ที่ไหน
- เรียก API: src/services/
- แปลงข้อมูล API ↔ รูปแบบของ component: src/services/mappers/
- หน้าเว็บที่ประกอบ component กับข้อมูล: src/views/
- state ที่ใช้หลายหน้า: src/stores/

## โฟลเดอร์ shared/
ใช้เฉพาะ component ชุดนี้: ข้อความ 3 ภาษา (shared/locales/), ธีมสว่าง/มืด,
ฟังก์ชันวันที่ และ CSS tokens (shared/tokens.css)

## ไฟล์ .js ในแต่ละโฟลเดอร์
- `use*.js` เก็บ state และขั้นตอนบันทึกของหน้านั้น
- `*Helpers.js`, `*Metrics.js`, `*Layout.js` เป็นฟังก์ชันคำนวณ/จัดรูปแบบ ไม่มีข้อมูลจำลอง

## ชื่อ customize / cz
คำว่า customize (เช่น customizeLocale.js, class .customize-dark) และ prefix --cz-*
เป็นชื่อเรียกชุด UI นี้ ใช้แยก style ไม่ให้ชนกับส่วนอื่นของเว็บ

## กติกา
- อย่าใส่การเรียก API หรือ business logic ในโฟลเดอร์นี้
- ข้อความใหม่ต้องเพิ่มให้ครบทั้ง th.json, en.json และ ja.json
```

## กติกาการก็อป

1. ก็อปทั้งไฟล์เสมอ: Ctrl+A ในไฟล์เดิมแล้ววางทับ (ไฟล์ `.json` ก็เช่นกัน)
2. ไม่แก้ไฟล์ใน `src/components/` ของเว็บ ถ้าต้องแก้ UI ให้แก้ที่นี่แล้วก็อปไปใหม่
3. component ใหม่ก็ทำที่นี่ แล้วก็อปไป
4. แท็บ Setup จำสถานะไฟล์ไว้ในเบราว์เซอร์ ถ้าใช้หลายเครื่องให้จดวันที่ก็อปล่าสุดแล้วเทียบกับ [CHANGELOG.md](CHANGELOG.md)
5. ไม่ต้องก็อปไฟล์ `*SeedData.js` (ข้อมูลตัวอย่างของพรีวิวเท่านั้น และไม่อยู่ในรายการไฟล์)

## การไหลของข้อมูล

```
API ─► services/ ─► mappers/ ─► stores/ (ถ้าใช้หลายหน้า) ─► views/ ─► components/
 ▲                                                            │
 └───────────── actions (async) / events ◄────────────────────┘
```

## รอบอัปเดต

1. เปิดแท็บ Setup ดูไฟล์ที่ขึ้น "มีเวอร์ชันใหม่" หรือดู [CHANGELOG.md](CHANGELOG.md) หลังวันที่ก็อปครั้งล่าสุด
2. ก็อปเฉพาะไฟล์ในรายการ (วางทับทั้งไฟล์)
3. ทำตามหัวข้อ "ต้องแก้ฝั่งเว็บ" ของรายการนั้น (ถ้ามี)
4. เปิดหน้านั้นในเว็บเพื่อเช็ก แล้วจดวันที่ก็อปใหม่
