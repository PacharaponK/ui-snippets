// ข้อมูลคู่มือย้ายหน้าไปเว็บจริง แยกตามหน้า (ใช้ทั้งแท็บ Setup และ docs/handoff/pages/*.md)
// - รายการไฟล์ที่ต้องก็อปสร้างจาก import จริงใน src/utils/handoffFiles.js
// - ตัวอย่างโค้ดฝั่งเว็บเป็นไฟล์จริงใน docs/handoff/web/<slug>/ (path เดียวกับใน src/ ของเว็บ)
// แก้ไฟล์นี้หรือตัวอย่างโค้ดแล้วรัน node scripts/build-handoff-pages.mjs เพื่ออัปเดตเอกสาร

const UTC_NOTE = 'วันเวลาจากหลังบ้านเป็น UTC แบบไม่มี offset (เช่น 2026-12-24T02:30:00) → mapper แปลงเป็นเวลาไทยด้วย fromServerUtcToThaiDateKey และ formatServerUtcThaiTime ส่วนตอนบันทึกใช้ startAtUtc / endAtUtc ที่แปลงให้แล้วได้ทันที'
const SAVE_NOTE = 'ระหว่างรอ async action ปุ่มจะแสดง loading และกดซ้ำไม่ได้ ถ้าฟังก์ชัน throw หน้าจอจะไม่เปลี่ยนค่า แสดงข้อความ "บันทึกไม่สำเร็จ" และส่ง @action-error'
const STAFF_NOTE = 'รายชื่อล่ามส่งแค่ { id, name } ก็แสดงผลได้ ตัวย่อ สีอวาตาร์ และกะ 08:00–17:00 เติมให้เอง (id เป็นตัวเลขหรือข้อความก็ได้)'
const LANGUAGE_CHECK = 'สลับภาษา TH / EN / JA และธีมสว่าง / มืดของเว็บ → เปลี่ยนตามครบทั้งหน้า'
const FAILURE_CHECK = 'ทดสอบกรณี API ล้มเหลว → เห็นข้อความ "บันทึกไม่สำเร็จ" และค่าบนหน้าจอไม่เปลี่ยน'

const ROUTER_FILE = {
  path: 'router/index.js',
  summary: 'เพิ่ม route นี้ใน children ของ App Shell (ตั้งชื่อ route ให้ตรงกับรหัสเมนู)',
}

export const handoffPages = {
  'workspace-app-shell': {
    slug: 'app-shell',
    title: 'App Shell',
    updatedAt: '2026-12-24',
    summary: 'โครงหน้าเว็บ (Topbar, เมนูซ้าย, แจ้งเตือน, Footer) แนะนำให้ย้ายก่อนหน้าอื่น เพราะทุกหน้าจะแสดงอยู่ข้างใน',
    data: [
      { prop: 'user', shape: '{ name, photoUrl? }', note: 'ผู้ใช้ที่ล็อกอิน' },
      { prop: 'role', shape: "'manager' | 'customer'", note: 'เมนูเปลี่ยนตามบทบาท' },
      { prop: 'activeNav', shape: "'schedule' | 'manage' | 'reports' | 'feedback' | 'settings' | 'bookings' | 'evaluate'", note: 'ใช้ชื่อ route ปัจจุบันได้เลย' },
      { prop: 'visibleNav', shape: 'string[]', note: 'เมนูที่ให้แสดง (ไม่ส่ง = แสดงครบทุกเมนู)' },
      { prop: 'notifications', shape: '{ id, title, sub, tagLabel, severity, unread, navId? }[]', note: "severity: 'warn' | 'danger' | 'info'" },
    ],
    actions: [
      { name: 'markNotificationRead', receives: '{ id }', returns: 'ไม่ต้องคืน' },
      { name: 'markAllNotificationsRead', receives: '{ ids }', returns: 'ไม่ต้องคืน' },
    ],
    events: [
      { name: '@navigate', payload: 'รหัสเมนู', usage: 'เรียก router.push({ name: id })' },
      { name: '@open-notification', payload: 'รายการแจ้งเตือน', usage: 'ไม่บังคับ ถ้าใส่ navId ในรายการ เมนูนั้นจะเปิดให้เอง' },
    ],
    actionNotes: [
      'ตั้งชื่อ route ให้ตรงกับรหัสเมนู แล้วเมนูจะขึ้นเองเมื่อย้ายหน้านั้นเสร็จ (ดู WorkspaceLayout.vue)',
      'ใส่ปุ่มออกจากระบบได้ผ่าน slot "profile" โดยไม่ต้องแก้ไฟล์ใน src/components/',
      'เมนู "การจองของฉัน" (bookings) ยังไม่มีหน้าในชุดนี้ จึงไม่แสดงจนกว่าจะมี route ชื่อ bookings',
      'App Shell มีระยะขอบให้แล้ว: เอา class "container-fluid py-3" ออกจาก SettingsView.vue ที่ย้ายไปก่อนหน้านี้ และจาก layout เดิมที่ครอบ RouterView (ถ้ามี)',
    ],
    webFiles: [
      { path: 'services/mappers/notificationMapper.js', summary: 'แปลงแจ้งเตือนจาก API เป็นการ์ดใน Popover' },
      { path: 'services/shellService.js', summary: 'ดึงผู้ใช้ บทบาท และแจ้งเตือน พร้อมฟังก์ชันทำเครื่องหมายว่าอ่านแล้ว' },
      { path: 'views/WorkspaceLayout.vue', summary: 'Layout ที่ครอบทุกหน้าและเชื่อมเมนูกับ Vue Router' },
      { path: 'router/index.js', summary: 'ย้าย route ทุกหน้ามาเป็น children ของ Layout' },
    ],
    checklist: [
      'เปิดเว็บแล้วเห็นแถบบน เมนูซ้าย และหน้าเดิมแสดงอยู่ข้างใน',
      'คลิกเมนู → URL และแถบเมนูที่เลือกเปลี่ยนตรงกัน รวมถึงตอนกดย้อนกลับในเบราว์เซอร์',
      'กดกระดิ่ง → เปิดรายการแจ้งเตือน กดการ์ดแล้วตัวเลขลดลง รีเฟรชแล้วยังเป็นอ่านแล้ว',
      'ล็อกอินเป็นลูกค้า → เห็นเฉพาะเมนูของลูกค้า',
      LANGUAGE_CHECK,
    ],
  },

  'interpreter-management': {
    slug: 'management',
    title: 'Management',
    updatedAt: '2026-12-24',
    summary: 'จัดการรายชื่อล่าม OT / Flex และวันลา บันทึกผ่าน 3 ฟังก์ชัน',
    data: [
      { prop: 'initialInterpreters', shape: '{ id, name, code?, shiftStart?, shiftEnd?, annualLeave?, personalLeave?, note? }[]', note: "เวลากะเป็น '08:00' · โควต้าลาเป็น { left, total }" },
      { prop: 'initialOtFlex', shape: "{ id, staffId, kind: 'ot' | 'flex', dateKey, endDateKey?, start, end, note? }[]", note: 'ชั่วโมง OT คำนวณจาก start / end ให้' },
      { prop: 'initialLeaves', shape: "{ id, staffId, leaveType?, dateKey, endDateKey?, period: 'full' | 'am' | 'pm', note? }[]", note: '' },
      { prop: 'todayQueues', shape: '{ [staffId]: { start, end, service, customer, status }[] }', note: 'คิววันนี้ของแต่ละคน ใช้คำนวณภาระงานวันนี้' },
      { prop: 'weeklyOtLimit', shape: 'number', note: 'โควต้า OT ทีมต่อสัปดาห์ (ค่าเริ่มต้น 20 ชม.)' },
    ],
    actions: [
      { name: 'saveInterpreter', receives: '{ id | null, name, pattern, shiftType, startTime, endTime, note }', returns: '{ id, code } จาก DB (id เป็น null = เพิ่มใหม่)' },
      { name: 'deleteInterpreter', receives: '{ id, name }', returns: 'ไม่ต้องคืน' },
      { name: 'saveShift', receives: "{ id | null, type: 'ot' | 'flex' | 'leave', staffId, dateKey, endDateKey, startTime, endTime, hours, period, reason, startAtUtc, endAtUtc }", returns: '{ id } จาก DB' },
    ],
    events: [
      { name: '@view-schedule', payload: '{ dateKey? }', usage: 'เปิดหน้าตารางนัดหมาย' },
    ],
    actionNotes: [
      SAVE_NOTE,
      UTC_NOTE,
      STAFF_NOTE,
      'สถานะวันนี้ของล่าม (OT / Flex / ลา) คำนวณจาก initialOtFlex และ initialLeaves ไม่ต้องส่งแยก',
      'ลบล่ามแล้ว OT / Flex / วันลาของคนนั้นจะหายจากหน้าจอด้วย หลังบ้านควรจัดการข้อมูลที่ผูกกันให้ตรงกัน',
    ],
    webFiles: [
      { path: 'services/mappers/managementMapper.js', summary: 'แปลงล่าม OT / Flex วันลา และคิววันนี้' },
      { path: 'services/managementService.js', summary: 'ดึงข้อมูล 5 ชุดพร้อมกัน และฟังก์ชันบันทึก 3 ตัว' },
      { path: 'views/ManagementView.vue', summary: 'หน้า View ที่ส่งข้อมูลเข้า InterpreterManagement' },
      ROUTER_FILE,
    ],
    checklist: [
      'เปิด /manage แล้วเห็น Skeleton ก่อน แล้วแสดงรายชื่อล่ามจาก DB',
      'เพิ่ม แก้ไข และลบล่าม → รีเฟรชแล้วตรงกับ DB',
      'บันทึก OT, Flex และวันลาของวันนี้ → สถานะในตารางและการ์ดด้านบนเปลี่ยนทันที รีเฟรชแล้วยังอยู่',
      'ตรวจเวลาใน DB: OT 17:00–18:00 ต้องเก็บเป็น 10:00–11:00 UTC',
      FAILURE_CHECK,
      LANGUAGE_CHECK,
    ],
  },

  'interpreter-evaluation': {
    slug: 'evaluation',
    title: 'Evaluation',
    updatedAt: '2026-12-24',
    summary: 'หน้าประเมินล่ามของลูกค้า ใช้คำถามชุดเดียวกับที่บันทึกในหน้า Settings',
    data: [
      { prop: 'initialSessions', shape: '{ id, code, staff: { id, name }, service, department, room, dateKey, startTime, endTime, evaluated, scores?, improvements?, comment?, anonymous? }[]', note: 'เฉพาะการประชุมที่จบแล้วของผู้ใช้ที่ล็อกอิน' },
      { prop: 'criteria', shape: '{ id, title, description? }[]', note: 'จากหน้า Settings' },
      { prop: 'improvementOptions', shape: '{ id, label }[]', note: 'จากหน้า Settings' },
    ],
    actions: [
      { name: 'submitEvaluation', receives: '{ id, isUpdate, scores: { [criterionId]: 1–5 }, improvements: id[], comment, anonymous }', returns: 'ไม่ต้องคืน' },
    ],
    actionNotes: [
      SAVE_NOTE,
      UTC_NOTE,
      'isUpdate เป็น true เมื่อผู้ใช้แก้ไขแบบประเมินที่ส่งไปแล้ว',
      'ถ้า anonymous เป็น true หลังบ้านต้องไม่ส่งชื่อผู้ประเมินและรหัสงานกลับไปที่หน้าสรุปผลของผู้จัดการ',
      'ต้องมี src/services/mappers/settingsMapper.js จากหน้า Settings (ใช้ toEvaluationForm ร่วมกัน)',
    ],
    webFiles: [
      { path: 'services/mappers/evaluationMapper.js', summary: 'แปลงการประชุมและแบบประเมินที่เคยส่ง' },
      { path: 'services/evaluationService.js', summary: 'ดึงการประชุมกับคำถาม และส่งแบบประเมิน' },
      { path: 'views/EvaluationView.vue', summary: 'หน้า View ที่ส่งข้อมูลเข้า InterpreterEvaluation' },
      ROUTER_FILE,
    ],
    checklist: [
      'เปิด /evaluate แล้วเห็นเฉพาะการประชุมที่จบแล้วของผู้ใช้คนนั้น',
      'ให้ดาวครบทุกข้อแล้วส่ง → รายการย้ายไปแท็บ "ประเมินแล้ว" รีเฟรชแล้วยังอยู่',
      'แก้ไขแบบประเมินที่ส่งแล้ว → บันทึกทับรายการเดิม ไม่สร้างซ้ำ',
      'เปลี่ยนคำถามในหน้า Settings → หน้านี้แสดงชุดใหม่',
      FAILURE_CHECK,
      LANGUAGE_CHECK,
    ],
  },

  'interpreter-feedback': {
    slug: 'feedback',
    title: 'Feedback',
    updatedAt: '2026-12-24',
    summary: 'หน้าสรุปผลประเมินของผู้จัดการ อ่านอย่างเดียว ไม่มีการบันทึก (ต้องติดตั้ง echarts)',
    data: [
      { prop: 'periods', shape: '{ months: string[], rows, comments, monthlyAvg, improvements }[]', note: "เรียงเก่าไปใหม่ · months เป็น 'YYYY-MM' · ช่วงที่ยังไม่โหลดส่งแค่ { months } ได้" },
      { prop: 'periods[].rows', shape: '{ staffId, reviews, avg?, accuracy, fluency, terminology, punctuality, improvements: { label, count }[], monthly }[]', note: 'monthly = { avg, accuracy, fluency, terminology, punctuality } แต่ละค่าเป็น array เรียงตาม months' },
      { prop: 'periods[].comments', shape: '{ id, staffId, service, code, score, text, anonymous, evaluator, department, date, improvement }[]', note: "เรียงใหม่ไปเก่า · date เป็น 'YYYY-MM-DD'" },
      { prop: 'staffList', shape: '{ id, name }[]', note: '' },
    ],
    events: [
      { name: '@period-change', payload: '{ index, key, months }', usage: 'โหลดข้อมูลของช่วงที่เปิดดู' },
    ],
    actionNotes: [
      'ตารางและกราฟใช้ 4 ด้านตายตัว: accuracy, fluency, terminology, punctuality → จับคู่กับ id หัวข้อใน DB ที่ตัวแปร ASPECTS ใน feedbackMapper.js (หัวข้อที่เพิ่มเองในหน้า Settings จะรวมในคะแนนเฉลี่ย avg แต่ไม่มีคอลัมน์แยก)',
      'ยอดรวมทีม (totalReviews, summary) ไม่ส่งก็ได้ หน้าจอคำนวณแบบถ่วงน้ำหนักตามจำนวนรีวิวให้',
      'เดือนที่ไม่มีแบบประเมินให้ใส่ null กราฟจะเว้นช่องให้',
      'ความคิดเห็นแบบไม่ระบุตัวตน: หลังบ้านไม่ควรส่งชื่อและรหัสงานมาตั้งแต่แรก (หน้าจอซ่อนให้อีกชั้น)',
      'ใช้ ReportChart.vue และ reportChartOptions.js จากโฟลเดอร์ interpreter-report/ ร่วมกัน (อยู่ในรายการไฟล์แล้ว)',
    ],
    webFiles: [
      { path: 'services/mappers/feedbackMapper.js', summary: 'แปลงผลสรุปรายช่วงเป็นตาราง กราฟ และความคิดเห็น' },
      { path: 'services/feedbackService.js', summary: 'สร้างช่วงละ 6 เดือน และดึงข้อมูลทีละช่วง' },
      { path: 'views/FeedbackView.vue', summary: 'หน้า View ที่โหลดเพิ่มเมื่อเลื่อนดูช่วงก่อนหน้า' },
      ROUTER_FILE,
    ],
    checklist: [
      'ติดตั้ง echarts แล้ว (npm install echarts)',
      'เปิด /feedback แล้วเห็นช่วง 6 เดือนล่าสุด คะแนนตรงกับ DB',
      'กดเลื่อนไปช่วงก่อนหน้า → เห็น Skeleton แล้วแสดงข้อมูลช่วงนั้น',
      'คลิกชื่อล่าม → กราฟและความคิดเห็นเปลี่ยนเป็นของคนนั้น',
      'ความคิดเห็นแบบไม่ระบุตัวตนไม่แสดงชื่อและรหัสงาน',
      'ส่งออก CSV แล้วเปิดใน Excel ภาษาไทยไม่เพี้ยน',
      LANGUAGE_CHECK,
    ],
  },

  'interpreter-report': {
    slug: 'report',
    title: 'Report',
    updatedAt: '2026-12-24',
    summary: 'รายงานชั่วโมงปฏิบัติงาน ส่งแค่ชั่วโมงดิบ หน้าจอคำนวณผลรวม ค่าเฉลี่ย WL% และสีให้เอง (ต้องติดตั้ง echarts)',
    data: [
      { prop: 'reportData.weekly', shape: '{ days: string[], hours, queues, completedQueues?, ot?, leaves? }', note: 'hours / queues = { [staffId]: ค่าเรียงตาม days } · ชั่วโมงเป็น null = ลาทั้งวัน · ใช้ทั้งรายวันและรายสัปดาห์' },
      { prop: 'reportData.monthly', shape: '{ monthKey, workingDays, weeks: { start, end }[], hours, previousMonthHours? }', note: 'hours เรียงตาม weeks' },
      { prop: 'reportData.allTime', shape: '{ workingDays, parts?, hours, monthlyTotals: { monthKey, hours }[], teamMonthlyTarget? }', note: "parts เช่น ['Q1', 'Q2'] · hours เรียงตาม parts" },
      { prop: 'staffList', shape: '{ id, name, shiftStart?, shiftEnd? }[]', note: '' },
      { prop: 'movableQueues', shape: '{ id, staffId, dateKey, service, customer, start, end, status, candidates? }[]', note: 'candidates = id ล่ามที่ว่างช่วงนั้น' },
      { prop: 'thresholds', shape: '{ dailyLow, dailyHigh, wlHigh, hoursPerDay, hoursPerWeek }', note: 'ไม่ส่ง = 5 / 7 ชม., 80%, 8 และ 40 ชม.' },
    ],
    actions: [
      { name: 'reassignQueue', receives: '{ queueId, fromStaffId, toStaffId, hours }', returns: 'ไม่ต้องคืน' },
    ],
    events: [
      { name: '@range-change', payload: "{ period: 'daily' | 'weekly' | 'monthly', startDateKey, endDateKey }", usage: 'โหลดสัปดาห์หรือเดือนที่เลือก (ต้องใส่ navigable)' },
      { name: '@open-shift', payload: '{ staffId }', usage: 'เปิดหน้าจัดการล่าม' },
      { name: '@open-schedule', payload: '{ dateKey, staffId }', usage: 'เปิดหน้าตารางนัดหมายของวันนั้น' },
    ],
    actionNotes: [
      'ใส่ navigable เมื่อหน้าเว็บรับ @range-change แล้วเท่านั้น ถ้าไม่ใส่ ปุ่มเลื่อนจะใช้ได้เฉพาะวันที่อยู่ในสัปดาห์ที่โหลดมา',
      SAVE_NOTE,
      'หลังย้ายคิว ชั่วโมงรายวัน รายสัปดาห์ และรายเดือนเปลี่ยนทันที ส่วนแท็บ "ทั้งหมด" จะอัปเดตเมื่อโหลดหน้าใหม่',
      'หลังบ้านต้องตรวจซ้ำว่าล่ามใหม่ว่างจริงก่อนย้ายคิว ถ้าไม่ว่างให้ตอบ error',
      STAFF_NOTE,
    ],
    webFiles: [
      { path: 'services/mappers/reportMapper.js', summary: 'จัดแถวจาก API เป็นตารางล่าม × วัน / สัปดาห์ / ไตรมาส' },
      { path: 'services/reportService.js', summary: 'ดึงรายงานแต่ละช่วง และย้ายคิว' },
      { path: 'views/ReportView.vue', summary: 'หน้า View ที่โหลดเฉพาะช่วงที่เลื่อนไป' },
      ROUTER_FILE,
    ],
    checklist: [
      'ติดตั้ง echarts แล้ว (npm install echarts)',
      'เปิด /reports แล้วชั่วโมงรวมของแต่ละแท็บตรงกับ DB',
      'กดเลื่อนวัน สัปดาห์ และเดือน → โหลดข้อมูลช่วงนั้น',
      'วันที่มีล่ามลาทั้งวัน → แสดงป้ายลา และไม่นับในค่าเฉลี่ย',
      'กด "จัดการ" → ย้ายคิวไปล่ามอื่น ชั่วโมงของทั้งสองคนเปลี่ยน และหน้าตารางนัดหมายตรงกัน',
      'ส่งออก CSV แล้วเปิดใน Excel ภาษาไทยไม่เพี้ยน',
      FAILURE_CHECK,
      LANGUAGE_CHECK,
    ],
  },

  'interpreter-schedule': {
    slug: 'schedule',
    title: 'Schedule',
    updatedAt: '2026-12-24',
    summary: 'หน้าตารางนัดหมายครบชุด รวมปฏิทินย่อ ตัวกรอง KPI และตารางหลักไว้แล้ว ก็อปครั้งเดียวได้ทั้ง 5 โฟลเดอร์',
    data: [
      { prop: 'entries', shape: "{ id, code, staffId, dateKey, start, end, status, name, service, department, location, phone, note, isPrivate, isOt, requesterId }[]", note: "status: 'confirmed' | 'pending' | 'completed' | 'blocked' · blocked ใช้ name เป็นเหตุผล" },
      { prop: 'staffList', shape: '{ id, name, shiftStart?, shiftEnd?, dayShifts? }[]', note: "dayShifts['YYYY-MM-DD'] = { start, end, isOt? } หรือ { onLeave: true }" },
      { prop: 'holidays', shape: '{ dateKey, name }[]', note: 'ชุดเดียวกับหน้า Settings' },
      { prop: 'lunchBreak', shape: "{ start: '12:00', end: '12:40' } | null", note: 'รอบพักที่เลือกในหน้า Settings' },
      { prop: 'topics', shape: '{ id, service }[]', note: 'หัวข้อประชุมในฟอร์มจอง' },
      { prop: 'departments', shape: '{ id, name }[]', note: '' },
      { prop: 'currentUser', shape: '{ id, name, phone, department }', note: 'เติมฟอร์มจอง และใช้หาคิวของตัวเอง' },
      { prop: 'initialRole', shape: "'manager' | 'customer'", note: 'บทบาทของผู้ใช้ที่ล็อกอิน' },
      { prop: 'previousMonthHours', shape: 'number', note: 'ไม่บังคับ: ชั่วโมงรวมเดือนก่อน ใช้เทียบใน KPI รายเดือน' },
    ],
    actions: [
      { name: 'createEntry', receives: '{ id: null, staffId, dateKey, startTime, endTime, startAtUtc, endAtUtc, status, name, service, topicId, department, departmentId, location, phone, note, isPrivate, isOt }', returns: '{ id, code } จาก DB' },
      { name: 'updateEntry', receives: 'เหมือน createEntry แต่มี id', returns: 'ไม่ต้องคืน' },
      { name: 'approveEntry', receives: '{ id }', returns: 'ไม่ต้องคืน' },
      { name: 'rejectEntry', receives: '{ id }', returns: 'ไม่ต้องคืน' },
      { name: 'deleteEntry', receives: '{ id }', returns: 'ไม่ต้องคืน' },
      { name: 'saveMoves', receives: "{ moves: { id, fromStaffId, staffId, dateKey, startTime, endTime, startAtUtc, endAtUtc }[], source: 'drag' | 'balance' }", returns: 'ไม่ต้องคืน' },
    ],
    events: [
      { name: '@range-change', payload: '{ startDateKey, endDateKey }', usage: 'โหลดข้อมูล 6 สัปดาห์ของเดือนที่เปิด (ส่งตอนเปิดหน้าด้วย จึงไม่ต้องโหลดใน onMounted)' },
    ],
    actionNotes: [
      UTC_NOTE,
      SAVE_NOTE,
      'ส่ง :show-role-switch="false" เสมอในเว็บจริง บทบาทมาจากผู้ใช้ที่ล็อกอิน และหลังบ้านต้องตรวจสิทธิ์ซ้ำ',
      'ถ้าผู้ใช้เป็นลูกค้า หลังบ้านไม่ควรส่งชื่อ หัวข้อ เบอร์โทร และหมายเหตุของคิวคนอื่นมา ส่งแค่เวลา ล่าม และสถานะก็พอ (หน้าจอแสดงว่า "ไม่ว่าง" ให้)',
      'saveMoves ส่งหลายคิวพร้อมกัน หลังบ้านควรบันทึกใน transaction เดียว ถ้าคิวไหนชนกันให้ตอบ error ทั้งชุด',
      'ถ้าล่ามทำงานนอกช่วง 07:00–18:00 ให้แก้ firstMinute / lastMinute ที่ต้นฉบับ appointment-calendar/scheduleConstants.js แล้วก็อปไฟล์นั้นใหม่ ตารางจะขยายตามให้',
      'KPI และจำนวนในตัวกรองคำนวณจาก entries ให้ ไม่ต้องมี API แยก',
      'อย่าส่ง balancePastEntries ในเว็บจริง (ใช้เฉพาะพรีวิว)',
    ],
    webFiles: [
      { path: 'services/mappers/scheduleMapper.js', summary: 'แปลงรายการจองและกะรายวัน และแปลงฟอร์มกลับเป็นข้อมูลของ API' },
      { path: 'services/scheduleService.js', summary: 'ดึงตัวเลือก ดึงข้อมูลตามช่วง และฟังก์ชันบันทึก 6 ตัว' },
      { path: 'views/ScheduleView.vue', summary: 'หน้า View ที่โหลดใหม่เมื่อเปลี่ยนเดือน' },
      ROUTER_FILE,
    ],
    checklist: [
      'เปิด /schedule แล้วเห็นคิวของวันนี้ และ KPI ตรงกับ DB',
      'เปลี่ยนเดือนในปฏิทินย่อ → เห็น Skeleton แล้วแสดงคิวของเดือนนั้น โดยวันที่ มุมมอง และตัวกรองไม่หาย',
      'จองใหม่ แก้ไข ปิดช่วงเวลา และลบ → รีเฟรชแล้วตรงกับ DB',
      'อนุมัติและปฏิเสธคำขอที่รอยืนยัน',
      'ลากย้ายคิวแล้วกดบันทึก และลองปรับสมดุลอัตโนมัติ → รีเฟรชแล้วคิวอยู่ตำแหน่งใหม่',
      'ล็อกอินเป็นลูกค้า → เห็นรายละเอียดเฉพาะคิวของตัวเอง และจองใหม่แล้วขึ้นสถานะรอยืนยัน',
      'วันหยุดและเวลาพักกลางวันตรงกับหน้า Settings',
      FAILURE_CHECK,
      LANGUAGE_CHECK,
    ],
  },
}
