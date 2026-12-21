# Changelog: ไฟล์ที่ต้องก็อปใหม่

รายการใหม่อยู่บนสุด ก็อปทุกไฟล์ในรายการที่ใหม่กว่าวันที่คุณก็อปครั้งล่าสุด (วางทับทั้งไฟล์)
path ในรายการเทียบจาก `src/components/` ของเว็บ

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
