# Changelog: ไฟล์ที่ต้องก็อปใหม่

รายการใหม่อยู่บนสุด ก็อปทุกไฟล์ในรายการที่ใหม่กว่าวันที่คุณก็อปครั้งล่าสุด (วางทับทั้งไฟล์)
path ในรายการเทียบจาก `src/components/` ของเว็บ

## 2026-12-22: แปลงวันเวลา UTC (no offset) ↔ เวลาไทย (+07:00)

**ไฟล์ที่เปลี่ยน (5 ไฟล์)**

- `shared/dateUtils.js`
- `interpreter-settings/useInterpreterSettings.js`
- `appointment-calendar/useCalendarSchedule.js`
- `interpreter-schedule/InterpreterSchedule.vue`
- `mini-calendar/MiniCalendar.vue`

**มีอะไรใหม่**

- เพิ่มชุด helper ใน `shared/dateUtils.js` สำหรับแปลงข้อมูลจากหลังบ้านที่เป็น UTC แบบไม่มี offset (`'2026-12-22T05:30:00'`) → เวลาไทยแบบมี offset (`'2026-12-22T12:30:00+07:00'`) และแปลงกลับก่อนส่งเข้า server เป็น UTC แบบไม่มี offset (`toServerUtcNoOffset`, `thaiWallTimeToServerUtcNoOffset`)
- `useInterpreterSettings.js` แปลงวันหยุด, ช่วงผู้จัดการชั่วคราว และ `profile.updatedAt` จาก UTC no-offset เป็นเวลาไทยอัตโนมัติ พร้อมแนบ `dateUtc` / `startAtUtc` / `endAtUtc` / `updatedAtUtc` (UTC no-offset) และ `*ThaiIso` (`+07:00`) ใน payload ของ `actions`
- นาฬิกาเวลาปัจจุบันในหน้าตารางและ MiniCalendar อ้างอิงเวลาไทย (`Asia/Bangkok`, `+07:00`) เสมอ

**ต้องแก้ฝั่งเว็บ:** ใช้ helper จาก `shared/dateUtils.js` ใน `settingsMapper.js` และส่ง `dateUtc` / `startAtUtc` / `endAtUtc` ใน `settingsService.js` ตามตัวอย่างใน [pages/settings.md](pages/settings.md)

## 2026-12-22: แจ้งเตือนด้วย PrimeVue `useToast()`, เพิ่มไอคอนหัวข้อ, ตาราง Sort ได้ทุกตาราง, ป้องกัน CSS ชน และปรับ Dark Theme

**ไฟล์ที่เปลี่ยน (สำหรับหน้า Settings: 9 ไฟล์)**

- `shared/tokens.css`
- `shared/locales/th.json`
- `shared/locales/en.json`
- `shared/locales/ja.json`
- `interpreter-settings/InterpreterSettings.vue`
- `interpreter-settings/LunchSlotCard.vue`
- `interpreter-settings/SpecialHolidaysCard.vue`
- `interpreter-settings/ActingManagerCard.vue`
- `interpreter-settings/ProfileSettingsCard.vue`

**ไฟล์ที่เปลี่ยนเพิ่มเติม (หน้าอื่นใน Customize: 22 ไฟล์)**

- `appointment-calendar/AppointmentCalendar.vue`, `appointment-calendar/CalendarOverviewView.vue`
- `interpreter-schedule/InterpreterSchedule.vue`, `mini-calendar/MiniCalendar.vue`, `schedule-filter-panel/ScheduleFilterPanel.vue`, `schedule-kpi-cards/ScheduleKpiCards.vue`
- `interpreter-management/InterpreterManagement.vue`, `ManagementTabs.vue`, `DirectoryTabPanel.vue`, `OtFlexTabPanel.vue`, `LeaveTabPanel.vue`
- `interpreter-evaluation/InterpreterEvaluation.vue`, `MeetingQueuePanel.vue`, `EvaluationFormCard.vue`
- `interpreter-report/InterpreterReport.vue`, `ReportHoursTable.vue`, `ReportInsightPanel.vue`, `reportMetrics.js`
- `interpreter-feedback/InterpreterFeedback.vue`, `FeedbackTable.vue`, `FeedbackCriteriaPanel.vue`, `FeedbackCommentsPanel.vue`
- `workspace-app-shell/WorkspaceAppShell.vue`

**มีอะไรใหม่**

- เปลี่ยนการแจ้งเตือนของทั้ง 6 หน้ามาใช้ `useToast()` จาก `primevue/usetoast` พร้อมหัวข้อ 3 ภาษา (`toastSuccess` / `toastWarn` / `toastError` / `toastInfo`)
- เพิ่มไอคอน Bootstrap Icons (`.cz-section-icon`) ในหัวข้อและส่วนสำคัญของหน้า Settings และทุกหน้าอื่น (รวมถึง Skeleton)
- อัปเกรดตารางทั้งหมด 5 ตาราง (`ReportHoursTable`, `FeedbackTable`, `DirectoryTabPanel`, `OtFlexTabPanel`, `LeaveTabPanel`) ให้ใช้ PrimeVue `DataTable` รองรับการ Sort ครบทุกคอลัมน์ข้อมูลพร้อม `removable-sort`
- ล็อก `display` / `flex-direction` บน `<section>` และ `<article>` ใน `<style scoped>` ป้องกัน global CSS ของเว็บปลายทาง (เช่น `section { display: flex; }`) ทำให้การ์ดวางซ้อนแนวนอนผิดรูปแบบ
- ปรับโทน Dark Theme (`.customize-dark`) เป็น Neutral Graphite ที่อ่านสบายตาและคอนทราสต์คมชัดขึ้น

**ต้องแก้ฝั่งเว็บ:** ตรวจสอบว่าได้ลงทะเบียน `ToastService` ใน `src/plugin/primevue.js` และวาง `<Toast position="top-right" />` ใน `src/App.vue` แล้วตาม [README.md](README.md)

## 2026-12-22: แยก mock data ออกจากหน้า Settings (ลดเหลือ 13 ไฟล์ ไม่มี mock data ติดไปเว็บจริง)

**ไฟล์ที่เปลี่ยน / เพิ่มใหม่ (7 ไฟล์)**

- `interpreter-settings/InterpreterSettings.vue`
- `interpreter-settings/LunchSlotCard.vue`
- `interpreter-settings/SpecialHolidaysCard.vue`
- `interpreter-settings/ActingManagerCard.vue`
- `interpreter-settings/ProfileSettingsCard.vue`
- `interpreter-settings/settingsHelpers.js` (ใหม่ — แยก pure helpers ออกจาก `settingsSeedData.js`)
- `interpreter-settings/useInterpreterSettings.js`

**มีอะไรใหม่**

- แยกฟังก์ชันคำนวณ/จัดรูปแบบที่ใช้งานจริงไปไว้ที่ `settingsHelpers.js` และตัดการ import `settingsSeedData.js` กับ `shared/scheduleData.js` ออกจากหน้า Settings ทั้งหมด
- ค่า default ของ props ทั้งหมดเป็นค่าว่างเปล่า (`[]` / `null` / `''` / `{}`) ไม่มีข้อมูลจำลองติดไปเว็บจริง และไม่จำเป็นต้องส่ง `:form-defaults="{}"` เองแล้ว

**ต้องแก้ฝั่งเว็บ:** ถ้าเคยก็อปหน้า Settings ไปก่อนหน้านี้ ให้ก็อป 7 ไฟล์ด้านบนวางทับ แล้วลบ `interpreter-settings/settingsSeedData.js` (และลบ `shared/scheduleData.js` ออกได้ถ้ายังไม่ได้ใช้กับหน้าอื่น) — ถ้าเพิ่งเริ่มก็อปครั้งแรก ให้ก็อปครบ 13 ไฟล์ตาม [pages/settings.md](pages/settings.md) ได้เลย

## 2026-12-22: หน้า Settings รองรับ Responsive แบบ Container Queries, ย้ายโปรไฟล์ขึ้นบนสุด และเพิ่ม Skeleton Loading

**ไฟล์ที่เปลี่ยน (7 ไฟล์)**

- `interpreter-settings/InterpreterSettings.vue`
- `interpreter-settings/LunchSlotCard.vue`
- `interpreter-settings/SpecialHolidaysCard.vue`
- `interpreter-settings/ActingManagerCard.vue`
- `interpreter-settings/ProfileSettingsCard.vue`
- `interpreter-settings/useInterpreterSettings.js`
- `shared/tokens.css`

**มีอะไรใหม่**

- เปลี่ยนเลย์เอาต์หน้าตั้งค่าทั้ง 5 ไฟล์เป็น CSS Container Queries รองรับทุกขนาดจอและโหมดพรีวิว Tablet / Mobile โดยไม่ล้นขอบ
- เมื่อหน้าจอยุบเป็น 1 คอลัมน์ (Tablet / Mobile) การ์ดจัดการโปรไฟล์จะแสดงอยู่บนสุดก่อนการ์ดตั้งค่าระบบ
- เพิ่ม prop `:loading` เพื่อแสดงโครงร่าง PrimeVue Skeleton ครบทั้ง 4 การ์ดทั้ง Light / Dark Mode และซิงก์ค่า `initial-*` จาก API อัตโนมัติทันทีที่โหลดเสร็จ

**ต้องแก้ฝั่งเว็บ:** ส่ง `:loading="isLoading"` เข้า `<InterpreterSettings>` ตามตัวอย่างใน [pages/settings.md](pages/settings.md)

## 2026-12-22: ปรับปรุง UI หน้า Settings (ช่องระยะเวลา, ปุ่มยกเลิก, ขนาดฟอนต์ input)

**ไฟล์ที่เปลี่ยน (9 ไฟล์)**

- `interpreter-settings/InterpreterSettings.vue`
- `interpreter-settings/ActingManagerCard.vue`
- `interpreter-settings/SpecialHolidaysCard.vue`
- `interpreter-settings/ProfileSettingsCard.vue`
- `interpreter-settings/settingsSeedData.js`
- `interpreter-settings/useInterpreterSettings.js`
- `shared/locales/th.json`
- `shared/locales/en.json`
- `shared/locales/ja.json`

**มีอะไรใหม่**

- เปลี่ยนช่อง "ระบุช่วงวันที่" เป็นช่องแสดงผลแบบอ่านอย่างเดียว ("ระยะเวลา" / "ยังไม่ระบุ" / "5 วัน")
- ปรับปุ่ม "ยกเลิกการมอบหมาย" และ "ลบรูปภาพ" เป็นแบบมีขอบชัดเจนไม่ลอย
- ปรับขนาดฟอนต์ Input / Select / DatePicker ทั้งหน้าตั้งค่าเป็น `0.82rem` (~13px) สูง `38px`
- ตัดส่วนเลือกสีอวาตาร์เริ่มต้นออกจากการ์ดโปรไฟล์ (เหลืออัปโหลด/ลบรูปโปรไฟล์ และอักษรย่อพื้นสีเริ่มต้นเมื่อไม่มีรูป)

**ต้องแก้ฝั่งเว็บ:** ไม่ต้องแก้โค้ดฝั่งเว็บ (ถ้าเพิ่งเริ่มก็อปครั้งแรก ให้ก็อปครบ 14 ไฟล์ตาม [pages/settings.md](pages/settings.md) ได้เลย)

## 2026-12-21: หน้า Settings พร้อมย้าย + ตั้งค่าครั้งแรก

**ก็อปครั้งแรก (ทั้งหมด 14 ไฟล์)**

- `shared/customizeLocale.js`
- `shared/dateUtils.js`
- `shared/scheduleData.js`
- `shared/tokens.css`
- `shared/locales/th.json`
- `shared/locales/en.json`
- `shared/locales/ja.json`
- `interpreter-settings/InterpreterSettings.vue`
- `interpreter-settings/LunchSlotCard.vue`
- `interpreter-settings/SpecialHolidaysCard.vue`
- `interpreter-settings/ActingManagerCard.vue`
- `interpreter-settings/ProfileSettingsCard.vue`
- `interpreter-settings/settingsSeedData.js`
- `interpreter-settings/useInterpreterSettings.js`

**มีอะไรใหม่**

- Settings รับตัวเลือกเวลาพักกลางวันผ่าน prop `lunchSlots` (ไม่ fix 3 รอบในโค้ดแล้ว)
- เพิ่ม prop `actions` (ฟังก์ชัน async สำหรับเรียก API) หน้าจอจะรอผลก่อนอัปเดต ปุ่มแสดง loading และแสดง "บันทึกไม่สำเร็จ" ถ้า API ล้มเหลว
- เพิ่ม prop `formDefaults` (ส่ง `{}` เพื่อเริ่มฟอร์มว่าง)
- เพิ่ม events `add-holiday`, `remove-holiday`, `revoke-delegation` และ `action-error`
- รูปโปรไฟล์: ส่งไฟล์จริงใน `payload.photoFile` ให้ `actions.saveProfile`
- key ที่เก็บภาษาและธีมใน localStorage เปลี่ยนเป็น `interpreter-ui:locale` และ `interpreter-ui:theme`

**ต้องแก้ฝั่งเว็บ:** ทำตาม [README.md](README.md) หัวข้อ "ตั้งค่าครั้งแรก" และ [pages/settings.md](pages/settings.md)
