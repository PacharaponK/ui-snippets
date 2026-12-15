# Penpot → Figma Local Plugin Bridge

ย้ายดีไซน์จาก **Penpot** ไปยัง **Figma Desktop** แบบไม่เสียโควตา Figma MCP (ฟรี 100%, ไม่จำกัดจำนวนครั้ง) โดยส่งออกโครงสร้างจาก Penpot เป็นไฟล์ `.json` แล้วนำเข้าผ่าน Local Development Plugin ใน Figma Desktop

---

## ไฟล์ในชุดเครื่องมือ (`tools/penpot-to-figma/`)

- `manifest.json` — ไฟล์ config ของ Local Figma Plugin
- `code.js` — โค้ดสร้าง Frame, Auto Layout, Text, Shapes, Gradients, Shadows, Blurs, SVGs และ Color Variables ใน Figma
- `ui.html` — หน้าต่าง UI สำหรับวาง JSON / ลากไฟล์ `.json` / ทดลอง Sample Demo
- `penpot-extractor.js` — สคริปต์สำหรับดึงข้อมูลบอร์ดจาก Penpot เป็น JSON (รองรับทั้ง Penpot MCP และ Penpot Plugin/DevTools)

---

## ขั้นตอนที่ 1: ติดตั้ง Plugin ลงใน Figma Desktop (ทำครั้งเดียว)

1. เปิดโปรแกรม **Figma Desktop** (ต้องใช้แอป Desktop ไม่ใช่บนเว็บเบราว์เซอร์ เพื่อโหลด Local Dev Plugin)
2. เปิดไฟล์ Figma ที่ต้องการนำเข้าดีไซน์
3. ไปที่เมนู **Plugins → Development → Import plugin from manifest...**
4. เลือกไฟล์ `d:\web-portal\tools\penpot-to-figma\manifest.json`
5. กดรันจาก **Plugins → Development → Penpot to Figma Importer**

> 💡 **ลองทดสอบทันที:** ในหน้าต่าง Plugin กดปุ่ม **Load Sample Demo** แล้วกด **Import to Figma** เพื่อดูตัวอย่าง Card พร้อม Auto Layout, Gradient, Shadow, SVG และ Color Variables

---

## ขั้นตอนที่ 2: Export ข้อมูลจาก Penpot เป็น JSON

### วิธี A: ให้ผู้ช่วย AI (ผ่าน Penpot MCP) ดึงให้
1. เปิดโปรเจกต์ใน Penpot และเปิดใช้งาน **Penpot MCP Plugin**
2. เลือก Board ที่ต้องการใน Penpot (หรือบอกชื่อ Board) แล้วสั่งผู้ช่วยว่า:
   > "รัน `tools/penpot-to-figma/penpot-extractor.js` เพื่อ export บอร์ดนี้เป็นไฟล์ JSON"
3. นำไฟล์ `.json` ที่ได้มาวาง/ลากใส่ในหน้าต่าง **Penpot to Figma Importer** บน Figma Desktop แล้วกด **Import to Figma**

### วิธี B: รัน `penpot-extractor.js` เอง
1. เปิดไฟล์ใน Penpot และเลือก Board ที่ต้องการย้าย (ถ้าไม่เลือก จะ export ทุก Board บนหน้าปัจจุบัน)
2. รันโค้ดใน `penpot-extractor.js` ผ่าน Penpot Plugin / MCP `execute_code` (รองรับการระบุ `storage.targetBoardId = "<board-id>"`)
3. คัดลอกผลลัพธ์ JSON หรือบันทึกเป็นไฟล์ `.json` แล้วนำไปวางใน Figma Plugin UI

---

## สิ่งที่รองรับในการแปลง (Supported Mapping)

| Penpot | Figma |
| :--- | :--- |
| `board` + `flex` (row / column / reverse / wrap / gap / padding) | `Frame` + **Auto Layout** (`HORIZONTAL` / `VERTICAL` / `WRAP`) |
| `layoutChild` (`fill` / `auto` / `fix` / `absolute`) | `layoutSizingHorizontal/Vertical` (`FILL` / `HUG` / `FIXED`) & `ABSOLUTE` |
| `group` | Transparent `Frame` (ไม่ตัดขอบ) |
| `rectangle`, `ellipse` | `Rectangle`, `Ellipse` พร้อม border radius รายมุม |
| `text` (font family, weight, italic, line-height, letter-spacing, align) | `TextNode` พร้อมระบบ fallback font อัตโนมัติถ้าเครื่องไม่มีฟอนต์นั้น |
| `path`, `boolean`, `svg-raw` | `figma.createNodeFromSvg()` เป็น Vector Layer |
| Solid fills, Linear / Radial Gradients, Per-side Strokes | Figma Paints & Individual Stroke Weights |
| Drop Shadow, Inner Shadow, Layer Blur, Background Blur | Figma Effects |
| Local Library Colors | Figma Color Variables (Collection: `"Penpot Colors"`) |
