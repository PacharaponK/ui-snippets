# Changelog: ไฟล์ที่ต้องก็อปใหม่

รายการใหม่อยู่บนสุด ก็อปทุกไฟล์ในรายการที่ใหม่กว่าวันที่คุณก็อปครั้งล่าสุด (วางทับทั้งไฟล์)
path ในรายการเทียบจาก `src/components/` ของเว็บ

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
