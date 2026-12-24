const STAFF_SHAPE = {
  name: 'StaffMember',
  file: 'shared/scheduleData.js',
  summary: 'ข้อมูลล่าม 1 คนที่ใช้ร่วมกันข้ามหลาย component',
  example: `{
  id: 'maya',
  code: '#INT-001',
  name: 'Maya Patel',
  initials: 'MP',
  color: '#dcfce7',           // พื้นหลัง Avatar
  textColor: '#166534',       // สีตัวอักษร Avatar
  dot: '#10b981',             // จุดสีประจำตัว
  shiftStart: 480,            // นาทีตั้งแต่ 00:00 (480 = 08:00)
  shiftEnd: 1020,             // 1020 = 17:00
  shiftType: 'regular',       // 'regular' | 'flex' | 'ot' | 'leave'
  shiftLabel: '08:00 – 17:00',
  status: 'available',        // 'available' | 'leave'
  roleLabel: 'ล่ามภาษาอังกฤษ–ไทย',
}`,
}

const STATUS_ITEM_SHAPE = {
  name: 'StatusOption',
  file: 'shared/scheduleData.js',
  summary: 'ตัวเลือกสถานะพร้อมจุดสีและตัวเลขจำนวน',
  example: `{
  key: 'confirmed',           // 'confirmed' | 'pending' | 'completed' | 'blocked'
  label: 'ยืนยันแล้ว',
  dot: '#059669',
  count: 13,
}`,
}

export const customizeApiDocs = {
  'interpreter-schedule': {
    mode: 'hybrid',
    modeNote: 'รวม 4 ชิ้นส่วน (KPI Cards, MiniCalendar, ScheduleFilterPanel, AppointmentCalendar) และซิงก์ interaction ให้แล้ว — เปลี่ยนข้อมูลคิว/ล่ามเต็มชุดได้ที่ calendarSeedData.js และ shared/scheduleData.js',
    props: {
      initialRole: { type: "'manager' | 'customer'" },
      initialView: { type: "'day' | 'week' | 'month' | 'overview'" },
      showKpi: { type: 'boolean' },
      showRoleSwitch: { type: 'boolean' },
      initialSidebarOpen: { type: 'boolean' },
      loading: { type: 'boolean', defaultLabel: 'false' },
    },
    usageWithProps: `<script setup>
import InterpreterSchedule from './interpreter-schedule/InterpreterSchedule.vue'
</script>

<template>
  <InterpreterSchedule
    initial-role="manager"
    initial-view="day"
    :show-kpi="true"
    :show-role-switch="false"
  />
</template>`,
    notes: [
      'แถบ KPI Cards จะแสดงเฉพาะในโหมดผู้จัดการ (ซ่อนอัตโนมัติเมื่อสลับเป็นลูกค้าหรือส่ง :show-kpi="false") และซิงก์ช่วง วัน/สัปดาห์/เดือน ตามปฏิทิน',
      'ส่ง :show-role-switch="false" ในเว็บจริงที่บทบาทมาจากผู้ใช้ที่ล็อกอิน ระบบจะซ่อนแท็บ ผู้จัดการ/ลูกค้า และยุบแถบเครื่องมือปฏิทินเป็น 1 แถวสมดุลบนจอใหญ่ให้อัตโนมัติ',
      'คลิกเลือกวันที่ใน MiniCalendar หรือกรองคำค้นหา/สถานะ/รายชื่อล่ามใน Filter Panel จะอัปเดตตารางหลักทันทีทุกมุมมอง',
      'ตัวสลับบทบาทใน Filter Panel และตัวสลับช่วงเวลาใน KPI Cards ถูกซ่อนไว้เพื่อไม่ให้ซ้ำกับ Toolbar ของปฏิทิน',
      'ปุ่ม Download ZIP จะรวมทุกโฟลเดอร์ย่อยที่เรียกใช้ (interpreter-schedule, appointment-calendar, mini-calendar, schedule-filter-panel, schedule-kpi-cards, shared) ให้อัตโนมัติ',
    ],
    dataShapes: [STAFF_SHAPE, STATUS_ITEM_SHAPE],
  },

  'appointment-calendar': {
    mode: 'hybrid',
    modeNote: 'รับค่าเริ่มต้นผ่าน props — หากต้องการเปลี่ยนข้อมูลคิวหรือรายชื่อล่ามทั้งหมดให้เชื่อมผ่าน useCalendarSchedule.js และ shared/scheduleData.js',
    props: {
      initialRole: { type: "'manager' | 'customer'" },
      initialView: { type: "'day' | 'week' | 'month' | 'overview'" },
      showRoleSwitch: { type: 'boolean' },
      date: { type: 'Date | null' },
      filters: { type: '{ searchQuery?, selectedStatuses?, selectedStaffIds? } | null' },
      loading: { type: 'boolean', defaultLabel: 'false' },
    },
    emits: {
      'update:date': { payload: 'Date', description: 'ส่งเมื่อวันที่ที่เลือกเปลี่ยน' },
      'update:role': { payload: "'manager' | 'customer'", description: 'ส่งเมื่อสลับบทบาทผู้จัดการ/ลูกค้า' },
      'update:view': { payload: "'day' | 'week' | 'month' | 'overview'", description: 'ส่งเมื่อสลับมุมมองปฏิทิน' },
    },
    usageWithProps: `<script setup>
import AppointmentCalendar from './appointment-calendar/AppointmentCalendar.vue'
</script>

<template>
  <AppointmentCalendar initial-role="customer" initial-view="week" :show-role-switch="false" />
</template>`,
    notes: [
      'ส่ง :show-role-switch="false" ในเว็บจริงเพื่อซ่อนปุ่มสลับ ผู้จัดการ/ลูกค้า และยุบแถบเครื่องมือเป็น 1 แถวสมดุลบนจอใหญ่โดยอัตโนมัติ',
      'เวลา start, end, shiftStart และ shiftEnd เก็บเป็นตัวเลขนาทีตั้งแต่ 00:00 (เช่น 480 = 08:00, 720 = 12:00)',
      'ช่วงเวลาทำงาน (07:00–18:00), slot 30 นาที และพักเที่ยง กำหนดไว้ใน calendarSeedData.js',
      'โหมดผู้จัดการสามารถลากวางย้ายคิวและกดปรับสมดุลอัตโนมัติ (ก่อน/หลัง) ได้ในมุมมอง Day',
      'shared/tokens.css ถูก import อัตโนมัติแล้ว ใช้ควบคุมสีสถานะ [data-status]',
    ],
    dataShapes: [
      {
        name: 'BookingEntry',
        file: 'appointment-calendar/calendarSeedData.js',
        summary: 'โครงสร้างคิวนัดหมาย 1 รายการที่สร้างจาก buildInitialEntries()',
        example: `{
  id: 842,
  code: '#INT-2026-0842',
  date: '2026-12-18',         // YYYY-MM-DD
  staffId: 'maya',            // อ้างอิง id ใน staff
  start: 570,                 // 09:30 (นาทีตั้งแต่ 00:00)
  end: 630,                   // 10:30
  name: 'Jordan Lee',         // ชื่อผู้จอง
  service: 'ประชุมแผนการตลาด',
  status: 'confirmed',        // 'confirmed' | 'pending' | 'completed' | 'blocked'
  department: 'Marketing',
  location: 'ROOM101',
  phone: '089-412-8831',
  note: '',
  isPrivate: false,           // ซ่อนรายละเอียดเมื่อดูในโหมดลูกค้าคนอื่น
  isOt: false,
}`,
      },
      STAFF_SHAPE,
    ],
  },

  'schedule-kpi-cards': {
    mode: 'props',
    modeNote: 'ส่งข้อมูล KPI เข้าผ่าน prop :periods ได้ทันที (ถ้าไม่ส่งจะใช้ defaultKpiPeriods)',
    props: {
      periods: { type: 'KpiPeriod[]', defaultLabel: 'defaultKpiPeriods' },
      initialPeriod: { type: "'day' | 'week' | 'month' | 'management'" },
      period: { type: "'day' | 'week' | 'month' | 'management' | ''" },
      showPeriodSwitch: { type: 'boolean' },
      loading: { type: 'boolean', defaultLabel: 'false' },
    },
    emits: {
      change: { payload: 'string', description: 'ส่ง id ของช่วงเวลาใหม่เมื่อผู้ใช้สลับ SelectButton' },
    },
    usageWithProps: `<script setup>
import ScheduleKpiCards from './schedule-kpi-cards/ScheduleKpiCards.vue'

const myPeriods = [
  {
    id: 'day',
    label: 'วัน',
    bookingTitle: 'การจองล่ามวันนี้',
    bookingCount: 31,
    bookingBadge: '+12%',
    bookingBadgeTone: 'green',
    bookingSub: 'ยืนยัน 13 · รอยืนยัน 7 · เสร็จสิ้น 11',
    utilTitle: 'อัตราการใช้งานล่าม',
    utilization: 40,
    utilBadge: 'พร้อม 9 / 10 คน',
    hoursTitle: 'ชั่วโมงล่ามรวมวันนี้',
    totalHours: '28.5 ชม.',
    hoursBadge: '+8.4%',
    avgText: 'เฉลี่ย 55 นาทีต่อรอบ',
    pendingTitle: 'รายการรอยืนยัน',
    pendingValue: '7 รายการ',
    pendingBadge: 'เร่งด่วน 3',
    pendingSub: 'เริ่มใน 2 ชม.',
  },
]
</script>

<template>
  <ScheduleKpiCards
    :periods="myPeriods"
    initial-period="day"
    @change="(id) => console.log('period:', id)"
  />
</template>`,
    notes: [
      "bookingBadgeTone รองรับ 4 ค่า: 'green', 'neutral', 'indigo', 'amber'",
      'แถบ ProgressBar จะเปลี่ยนสีเตือนอัตโนมัติเมื่อ utilization ≥ 85',
    ],
    dataShapes: [
      {
        name: 'KpiPeriod',
        file: 'schedule-kpi-cards/kpiSeedData.js',
        summary: 'ข้อมูลการ์ด KPI 4 ใบสำหรับ 1 ช่วงเวลา',
        example: `{
  id: 'day',
  label: 'วัน',
  bookingTitle: 'การจองล่ามวันนี้',
  bookingCount: 31,
  bookingBadge: '+12% จากอังคารก่อน',
  bookingBadgeTone: 'green',  // 'green' | 'neutral' | 'indigo' | 'amber'
  bookingSub: 'ยืนยัน 13 · รอยืนยัน 7 · เสร็จสิ้น 11',
  utilTitle: 'อัตราการใช้งานล่าม',
  utilization: 40,            // 0–100 (≥ 85 เปลี่ยนสีเตือน)
  utilBadge: 'พร้อมปฏิบัติงาน 9 / 10 คน · ลา 1',
  hoursTitle: 'ชั่วโมงล่ามรวมวันนี้',
  totalHours: '28.5 ชม.',
  hoursBadge: '+8.4% จากอังคารก่อน',
  avgText: 'เฉลี่ย 55 นาทีต่อรอบ · จาก 72 ชม.',
  pendingTitle: 'รายการรอยืนยันวันนี้',
  pendingValue: '7 รายการ',
  pendingBadge: 'เร่งด่วน 3 รายการ',
  pendingSub: '3 รายการเริ่มใน 2 ชม. · รอจัดสรร 2',
}`,
      },
    ],
  },

  'mini-calendar': {
    mode: 'props',
    modeNote: 'รองรับ v-model สำหรับวันที่ที่เลือก (Date) แบบสองทาง ใช้งานร่วมกับหน้าตารางได้ทันที',
    models: {
      modelValue: { type: 'Date', defaultLabel: 'new Date()' },
    },
    props: {
      initialMode: { type: "'date' | 'month'" },
      mode: { type: "'date' | 'month' | ''" },
      showModeSwitch: { type: 'boolean' },
      showFooter: { type: 'boolean' },
      loading: { type: 'boolean', defaultLabel: 'false' },
    },
    usageWithProps: `<script setup>
import { ref } from 'vue'
import MiniCalendar from './mini-calendar/MiniCalendar.vue'

const pickedDate = ref(new Date())
</script>

<template>
  <MiniCalendar v-model="pickedDate" initial-mode="date" />
</template>`,
    notes: [
      'ค่าที่ผูกกับ v-model เป็น JavaScript Date (เวลา 00:00:00 ของวันที่เลือก)',
      'รายการวันหยุดพิเศษคำนวณจาก getSpecialHolidayKeys() ใน shared/dateUtils.js',
    ],
    dataShapes: [],
  },

  'schedule-filter-panel': {
    mode: 'props',
    modeNote: 'ส่งรายชื่อล่ามและตัวเลือกสถานะผ่าน props ได้ และรับค่า filter ล่าสุดผ่าน event @change',
    props: {
      initialRole: { type: "'manager' | 'customer'" },
      staffList: { type: 'StaffMember[]', defaultLabel: 'staff' },
      statuses: { type: 'StatusOption[]', defaultLabel: 'statusItems' },
      role: { type: "'manager' | 'customer' | ''" },
      showRoleSwitch: { type: 'boolean' },
      loading: { type: 'boolean', defaultLabel: 'false' },
    },
    emits: {
      change: {
        payload: '{ roleMode, searchQuery, selectedStatuses, selectedStaffIds }',
        description: 'ส่งค่าตัวกรองปัจจุบันทุกครั้งที่ผู้ใช้เปลี่ยนบทบาท ค้นหา หรือติ๊กเลือก',
      },
    },
    usageWithProps: `<script setup>
import ScheduleFilterPanel from './schedule-filter-panel/ScheduleFilterPanel.vue'

function onFilterChange(filters) {
  console.log(filters.selectedStaffIds, filters.selectedStatuses)
}
</script>

<template>
  <ScheduleFilterPanel initial-role="manager" @change="onFilterChange" />
</template>`,
    notes: [
      "เมื่อบทบาทเป็น 'customer' ป้ายของสถานะ 'blocked' จะแสดงเป็น 'ปิดช่วงเวลา' อัตโนมัติ",
      'หากส่ง :staff-list หรือ :statuses ใหม่ ค่าเริ่มต้นจะติ๊กเลือกรายการทั้งหมดให้',
    ],
    dataShapes: [STATUS_ITEM_SHAPE, STAFF_SHAPE],
  },

  'workspace-app-shell': {
    mode: 'hybrid',
    modeNote: 'กำหนดบทบาท/เมนูเริ่มต้นผ่าน props และรับ event @navigate เมื่อคลิกเมนู — รายการเมนูและแจ้งเตือนอยู่ใน shellSeedData.js',
    props: {
      initialRole: { type: "'manager' | 'customer'" },
      initialNav: { type: 'string' },
      loading: { type: 'boolean', defaultLabel: 'false' },
    },
    emits: {
      navigate: { payload: 'string', description: 'ส่ง id ของเมนู Sidebar ที่ผู้ใช้คลิกเลือก' },
    },
    usageWithProps: `<script setup>
import WorkspaceAppShell from './workspace-app-shell/WorkspaceAppShell.vue'

function handleNavigate(navId) {
  console.log('go to:', navId)
}
</script>

<template>
  <WorkspaceAppShell
    initial-role="manager"
    initial-nav="schedule"
    @navigate="handleNavigate"
  />
</template>`,
    notes: [
      'เมนูฝั่งผู้จัดการและลูกค้าแยกกันใน managerNavItems และ customerNavItems (shellSeedData.js)',
      'รายการแจ้งเตือนใน Popover เริ่มต้นจาก initialNotifications สามารถเปลี่ยนให้ดึงจาก store/API ใน WorkspaceAppShell.vue',
    ],
    dataShapes: [
      {
        name: 'NavItem',
        file: 'workspace-app-shell/shellSeedData.js',
        summary: 'โครงสร้างเมนู Sidebar 1 รายการ',
        example: `{
  id: 'evaluate',
  label: 'ประเมินล่าม',
  icon: 'bi-star-fill',       // Bootstrap Icons class
  badgeCount: 3,              // optional ตัวเลขแจ้งเตือน
  breadcrumb: 'หน้าหลัก / ประเมินล่าม',
}`,
      },
      {
        name: 'NotificationItem',
        file: 'workspace-app-shell/shellSeedData.js',
        summary: 'โครงสร้างการ์ดแจ้งเตือนใน Popover',
        example: `{
  id: 'notif-1',
  title: 'คำขอจองล่ามใหม่ · นำเที่ยวชมเมือง',
  sub: 'Elena Rossi · Maya Patel · 13:00–14:00',
  tagLabel: 'รออนุมัติ',
  severity: 'warn',           // PrimeVue Tag severity
  unread: true,
}`,
      },
    ],
  },

  'interpreter-evaluation': {
    mode: 'props',
    modeNote: 'ส่งรายการประชุมผ่าน :initial-sessions และคำถามแบบประเมินผ่าน :criteria / :improvement-options แล้วรับผลที่ผู้ใช้ส่งผ่าน event @submit',
    props: {
      initialSessions: { type: 'EvaluationSession[]', defaultLabel: 'initialEvaluationSessions' },
      criteria: { type: 'EvaluationCriterion[]', defaultLabel: 'evaluationCriteria' },
      improvementOptions: { type: 'ImprovementOption[]', defaultLabel: 'improvementOptions' },
      loading: { type: 'boolean', defaultLabel: 'false' },
    },
    emits: {
      submit: {
        payload: '{ id, scores, improvements, comment, commentCustom, anonymous }',
        description: 'ส่งผลคะแนน (key = id ของหัวข้อ) และ improvements (id ของตัวเลือก) เมื่อผู้ใช้กดส่งแบบประเมิน',
      },
    },
    usageWithProps: `<script setup>
import InterpreterEvaluation from './interpreter-evaluation/InterpreterEvaluation.vue'

async function onSubmit(payload) {
  await fetch('/api/evaluations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}
</script>

<template>
  <InterpreterEvaluation @submit="onSubmit" />
</template>`,
    notes: [
      'component จะ copy array initialSessions มาเก็บเป็น state ภายใน และย้ายรายการไปยังแท็บ "ประเมินแล้ว" อัตโนมัติเมื่อกดส่ง',
      'criteria และ improvementOptions ใช้รูปแบบเดียวกับที่หน้าตั้งค่าบันทึก (saveEvaluationForm) จึงส่งต่อเข้ามาได้ทันที ถ้าไม่ส่งจะใช้ค่าใน evaluationSeedData.js',
      'ปุ่มส่งแบบประเมินจะกดได้เมื่อให้คะแนนครบทุกหัวข้อ คะแนนรวมเฉลี่ยจากหัวข้อที่ให้คะแนนแล้ว',
    ],
    dataShapes: [
      {
        name: 'EvaluationSession',
        file: 'interpreter-evaluation/evaluationSeedData.js',
        summary: 'ข้อมูลรอบประชุมสำหรับคิวประเมิน 1 รายการ',
        example: `{
  id: 'eval-842',
  code: '#INT-2026-0842',
  staffId: 'maya',
  staff: { id: 'maya', name: 'Maya Patel', initials: 'MP', color: '#dcfce7', textColor: '#166534' },
  service: 'ประชุมแผนการตลาด',
  department: 'Marketing',
  room: 'ROOM101',
  dateLabel: 'วันอังคารที่ 24 พ.ย. 2569',
  shortDate: 'วันนี้',
  timeRange: '09:30 – 10:30',
  duration: '60 นาที',
  evaluated: false,
  scores: { accuracy: 5, fluency: 5, terminology: 4, punctuality: 5 },
  improvements: ['terminology', 'preparation'],   // id ของ ImprovementOption
  comment: '',
  anonymous: true,
}`,
      },
      {
        name: 'EvaluationCriterion / ImprovementOption',
        file: 'interpreter-evaluation/evaluationSeedData.js',
        summary: 'คำถามในแบบประเมิน (ข้อความเป็น string ธรรมดา หรือ { th, en, ja } ก็ได้)',
        example: `// EvaluationCriterion
{ id: 'accuracy', title: 'ความถูกต้องของเนื้อหา', description: 'แปลความหมายได้ครบถ้วน ชัดเจน ไม่คลาดเคลื่อน' }

// ImprovementOption
{ id: 'pace', label: 'ความเร็วในการแปล' }`,
      },
    ],
  },

  'interpreter-management': {
    mode: 'hybrid',
    modeNote: 'กำหนดแท็บเริ่มต้นผ่าน prop :initial-tab — ข้อมูลล่าม OT/Flex และวันลาจัดการใน useInterpreterManagement.js',
    props: {
      initialTab: { type: "'directory' | 'ot-flex' | 'leave'" },
      loading: { type: 'boolean', defaultLabel: 'false' },
    },
    usageWithProps: `<script setup>
import InterpreterManagement from './interpreter-management/InterpreterManagement.vue'
</script>

<template>
  <InterpreterManagement initial-tab="ot-flex" />
</template>`,
    notes: [
      'โควต้า OT ทีม (teamOtLimit = 20 ชม.) และฟังก์ชันบันทึก OT/Flex/วันลาอยู่ใน useInterpreterManagement.js',
      'แชร์รายชื่อล่ามตั้งต้นจาก shared/scheduleData.js และสีสถานะจาก shared/tokens.css',
    ],
    dataShapes: [STAFF_SHAPE],
  },

  'interpreter-report': {
    mode: 'hybrid',
    modeNote: 'กำหนดช่วงรายงานเริ่มต้นผ่าน prop :initial-period — ตัวเลขชั่วโมงดิบและเกณฑ์ภาระงานอยู่ใน reportSeedData.js',
    props: {
      initialPeriod: { type: "'daily' | 'weekly' | 'monthly' | 'all'" },
      loading: { type: 'boolean', defaultLabel: 'false' },
    },
    usageWithProps: `<script setup>
import InterpreterReport from './interpreter-report/InterpreterReport.vue'
</script>

<template>
  <InterpreterReport initial-period="weekly" />
</template>`,
    notes: [
      'เกณฑ์สีเริ่มต้น: รายวัน < 5 ชม. (เหลือง), 5–<7 ชม. (เขียว), ≥ 7 ชม. (แดง) และ WL/Week ≥ 80% จากฐาน 40 ชม./สัปดาห์',
      'ในตารางชั่วโมงดิบ ค่า null หมายถึงลางานทั้งวัน (ไม่นำมาคิดค่าเฉลี่ย)',
      'ส่งออก CSV ใช้ UTF-8 BOM เพื่อเปิดภาษาไทยใน Excel ได้โดยไม่เพี้ยน และตัดคอลัมน์ "จัดการ" ออกอัตโนมัติ',
    ],
    dataShapes: [
      {
        name: 'Thresholds',
        file: 'interpreter-report/reportSeedData.js',
        summary: 'ค่าเกณฑ์ภาระงานที่ใช้ร่วมกันทั้งตาราง KPI และกราฟ ECharts',
        example: `{
  dailyLow: 5,                // < 5 ชม./วัน = ต่ำกว่าเกณฑ์
  dailyHigh: 7,               // ≥ 7 ชม./วัน = ภาระงานสูง
  wlHigh: 80,                 // ≥ 80% = ภาระงานสูง
  hoursPerDay: 8,
  hoursPerWeek: 40,
}`,
      },
    ],
  },

  'interpreter-feedback': {
    mode: 'props',
    modeNote: 'ส่งข้อมูลผลประเมินแยกตามช่วง (เช่น ช่วงละ 6 เดือน) ผ่าน prop :periods ได้ทันที (จับคู่ข้อมูลล่ามด้วย staffId จาก shared/scheduleData.js)',
    props: {
      periods: { type: 'FeedbackPeriod[]', defaultLabel: 'feedbackPeriods' },
      initialPeriodIndex: { type: 'number', defaultLabel: '-1 (ช่วงล่าสุด)' },
      loading: { type: 'boolean', defaultLabel: 'false' },
    },
    usageWithProps: `<script setup>
import InterpreterFeedback from './interpreter-feedback/InterpreterFeedback.vue'
</script>

<template>
  <!-- เรียง periods จากเก่าไปใหม่ ถ้าไม่ส่ง :initial-period-index จะเปิดช่วงล่าสุด -->
  <InterpreterFeedback :periods="myPeriods" />
</template>`,
    notes: [
      'เกณฑ์สีคะแนนใน feedbackMetrics.js: ≥ 4.5 (ดีมาก), 4.0–4.4 (ดี), < 4.0 (ติดตาม)',
      'ความคิดเห็นที่ตั้ง anonymous: true จะซ่อนชื่อผู้ประเมินและรหัสงานอัตโนมัติ',
      'แต่ละแถวต้องมี staffId ที่ตรงกับ id ใน shared/scheduleData.js เพื่อแสดงชื่อและ Avatar',
      'monthlyAvg และ monthly.* ต้องเรียงและมีจำนวนเท่ากับ months (เดือนที่ไม่มีแบบประเมินให้ใส่ null)',
      'กราฟใช้แพ็กเกจ echarts ผ่าน interpreter-report/ReportChart.vue (ตัวเดียวกับหน้ารายงาน)',
    ],
    dataShapes: [
      {
        name: 'FeedbackPeriod',
        file: 'interpreter-feedback/feedbackSeedData.js',
        summary: 'ข้อมูลผลประเมิน 1 ช่วง (ตารางรายคน, สรุปทีม, แนวโน้มรายเดือน และคอมเมนต์)',
        example: `{
  key: '2026-06_2026-11',
  months: ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'],
  totalReviews: 812,
  summary: { avg: 4.68, accuracy: 4.69, fluency: 4.64, terminology: 4.47, punctuality: 4.85 },
  monthlyAvg: [4.52, 4.56, 4.61, 4.64, 4.66, 4.68],            // เรียงตาม months
  improvements: [{ label: 'คำศัพท์เฉพาะทาง', count: 96 }],        // เรียงจากมากไปน้อย
  rows: [
    {
      staffId: 'maya',
      reviews: 108,
      avg: 4.88,
      accuracy: 4.9,
      fluency: 4.9,
      terminology: 4.7,
      punctuality: 5.0,
      improvements: [{ label: 'คำศัพท์เฉพาะทาง', count: 9 }],
      monthly: {
        avg: [4.80, 4.86, 4.88, 4.88, 4.91, 4.96],
        accuracy: [4.8, 4.9, 4.9, 4.9, 4.9, 5.0],
        fluency: [4.8, 4.9, 4.9, 4.9, 4.9, 5.0],
        terminology: [4.6, 4.6, 4.7, 4.7, 4.8, 4.8],
        punctuality: [5.0, 5.0, 5.0, 5.0, 5.0, 5.0],
      },
    },
  ],
  comments: [
    {
      id: 'fb-1',
      staffId: 'maya',
      service: 'ประชุมแผนการตลาด',
      code: '#INT-2026-0842',
      score: 5.0,
      text: 'เข้าใจสไลด์ได้ดีมาก',
      anonymous: false,
      evaluator: 'Jordan Lee',        // null เมื่อ anonymous
      department: 'Marketing',
      date: '2026-11-24',
      improvement: 'คำศัพท์เฉพาะทาง',   // null ถ้าไม่ได้เลือก
    },
  ],
}`,
      },
    ],
  },

  'interpreter-settings': {
    mode: 'props',
    modeNote: 'ส่งข้อมูลจริงทั้ง 5 ส่วนผ่าน props และส่งฟังก์ชันบันทึก (เรียก API) ผ่าน :actions — หน้าจอจะรอผลก่อนอัปเดต และแสดง "บันทึกไม่สำเร็จ" ถ้าฟังก์ชัน throw',
    props: {
      initialLunchSlotId: { type: 'string', defaultLabel: "''" },
      lunchSlots: { type: 'LunchSlot[]', defaultLabel: '[]' },
      initialHolidays: { type: 'SpecialHoliday[]', defaultLabel: '[]' },
      initialDelegation: { type: 'ActingDelegation | null', defaultLabel: 'null' },
      initialProfile: { type: 'ManagerProfile', defaultLabel: "{ displayName: '', email: '', ... }" },
      initialEvaluationForm: { type: 'EvaluationForm', defaultLabel: '{ criteria: [], improvements: [] }' },
      defaultEvaluationForm: { type: 'EvaluationForm | null', defaultLabel: 'null' },
      staffList: { type: 'StaffMember[]', defaultLabel: '[]' },
      formDefaults: { type: '{ holidayDateKey?, delegation? }', defaultLabel: '{}' },
      actions: { type: 'SettingsActions | null', defaultLabel: 'null' },
      loading: { type: 'boolean', defaultLabel: 'false' },
    },
    emits: {
      'save-lunch-slot': {
        payload: '{ slotId, start, end, minutes }',
        description: 'บันทึกช่วงเวลาพักกลางวันสำเร็จ',
      },
      'add-holiday': {
        payload: 'SpecialHoliday',
        description: 'เพิ่มวันหยุดพิเศษสำเร็จ (รวม id ที่ actions.addHoliday คืนมา)',
      },
      'remove-holiday': {
        payload: 'SpecialHoliday',
        description: 'ลบวันหยุดพิเศษสำเร็จ',
      },
      'change-holidays': {
        payload: 'SpecialHoliday[]',
        description: 'รายการวันหยุดพิเศษล่าสุดทุกครั้งที่เพิ่มหรือลบ',
      },
      'save-delegation': {
        payload: 'ActingDelegation | null',
        description: 'บันทึกการมอบหมายผู้จัดการชั่วคราวสำเร็จ (null เมื่อยกเลิก)',
      },
      'revoke-delegation': {
        payload: 'ActingDelegation',
        description: 'ยกเลิกการมอบหมายสำเร็จ (ส่งข้อมูลเดิมที่ถูกยกเลิก)',
      },
      'save-profile': {
        payload: 'ManagerProfile',
        description: 'บันทึกโปรไฟล์สำเร็จ (ชื่อแสดงผล, สีอวาตาร์, รูปโปรไฟล์)',
      },
      'save-evaluation-form': {
        payload: 'EvaluationForm',
        description: 'บันทึกแบบประเมินล่ามสำเร็จ (หัวข้อให้ดาวและตัวเลือกสิ่งที่ควรปรับปรุงชุดล่าสุด)',
      },
      'action-error': {
        payload: '{ action, payload, error }',
        description: 'ฟังก์ชันใน actions throw (ใช้ log หรือแจ้งเตือนเพิ่มเติม)',
      },
    },
    usageWithProps: `<script setup>
import { ref, onMounted } from 'vue'
import InterpreterSettings from './interpreter-settings/InterpreterSettings.vue'
import * as settingsService from './services/settingsService.js'

const data = ref(null)
const isLoading = ref(true)
onMounted(async () => {
  try {
    data.value = await settingsService.fetchSettings()
  } finally {
    isLoading.value = false
  }
})

// แต่ละฟังก์ชันเรียก API และ throw เมื่อผิดพลาด
const actions = {
  saveLunchSlot: settingsService.saveLunchSlot,
  addHoliday: settingsService.addHoliday,       // คืน { id } ที่ได้จาก DB
  removeHoliday: settingsService.removeHoliday,
  saveDelegation: settingsService.saveDelegation,
  revokeDelegation: settingsService.revokeDelegation,
  saveProfile: settingsService.saveProfile,     // payload มี photoFile, คืน { photoUrl }
  saveEvaluationForm: settingsService.saveEvaluationForm, // คืน { criteria, improvements } พร้อม id จริง
}
</script>

<template>
  <!-- ส่ง :loading="isLoading" เพื่อแสดง Skeleton และซิงก์ค่า initial-* อัตโนมัติเมื่อโหลดเสร็จ -->
  <InterpreterSettings
    :loading="isLoading"
    :initial-lunch-slot-id="data?.lunchSlotId"
    :lunch-slots="data?.lunchSlots"
    :initial-holidays="data?.holidays"
    :initial-delegation="data?.delegation"
    :initial-profile="data?.profile"
    :initial-evaluation-form="data?.evaluationForm"
    :staff-list="data?.staff"
    :actions="actions"
  />
</template>`,
    notes: [
      'ไม่มี mock data ภายในคอมโพเนนต์ — ค่า default ของทุก prop เป็นค่าว่างเปล่า ([] / null / "" / {}) เพื่อความปลอดภัยบนเว็บจริง',
      'ระหว่างรอ actions ปุ่มที่เกี่ยวข้องจะแสดง loading และกดซ้ำไม่ได้',
      'เลือกรูปโปรไฟล์แล้วแสดงตัวอย่างทันที (Data URL) และส่งไฟล์จริงไปที่ actions.saveProfile ใน payload.photoFile',
      'การเพิ่ม/แก้ไข/ลบ/รีเซ็ตคำถามแบบประเมินเป็นฉบับร่าง จะมีผลเมื่อกด "บันทึกแบบประเมิน" เท่านั้น',
      'defaultEvaluationForm คือชุดคำถามที่ใช้เมื่อกด "รีเซ็ตค่าเริ่มต้น" ถ้าไม่ส่งจะย้อนกลับเป็นค่าที่บันทึกล่าสุด',
      'รองรับ Dark Theme (.customize-dark) และ 3 ภาษา (TH / EN / JA) เต็มรูปแบบ',
    ],
    dataShapes: [
      {
        name: 'LunchSlot',
        file: 'interpreter-settings/settingsHelpers.js',
        summary: 'ตัวเลือกช่วงเวลาพักกลางวัน 1 รอบ',
        example: `{
  id: 'slot-2',
  round: 2,
  start: '12.00',
  end: '12.40',
  minutes: 40,
}`,
      },
      {
        name: 'SettingsActions',
        file: 'interpreter-settings/useInterpreterSettings.js',
        summary: 'ฟังก์ชัน async สำหรับบันทึกจริง (ส่งค่าวันเวลา UTC no offset มาให้พร้อมใช้) — throw เมื่อผิดพลาด',
        example: `{
  saveLunchSlot: async ({ slotId, start, end, minutes }) => {},
  addHoliday: async ({ dateKey, dateThaiIso, dateUtc, name }) => ({ id }),        // dateUtc: '2026-12-24T17:00:00'
  removeHoliday: async ({ id, dateKey, name }) => {},
  saveDelegation: async ({ staffId, startDateKey, endDateKey, startAtUtc, endAtUtc, note }) => ({ id }),
  revokeDelegation: async (delegation) => {},
  saveProfile: async ({ displayName, photoUrl, photoFile, updatedAtUtc }) => ({ photoUrl, updatedAt }),
  saveEvaluationForm: async ({ criteria, improvements }) => ({ criteria, improvements }),
}`,
      },
      {
        name: 'EvaluationForm',
        file: 'interpreter-settings/useInterpreterSettings.js',
        summary: 'คำถามแบบประเมินล่าม (ส่งต่อเป็น :criteria และ :improvement-options ของหน้าประเมินล่ามได้ทันที)',
        example: `{
  criteria: [
    { id: 'accuracy', title: 'ความถูกต้องของเนื้อหา', description: 'แปลความหมายได้ครบถ้วน ชัดเจน' },
    { id: 'crit-1766566800000-1', title: 'การจัดการเวลา', description: '' },   // รายการใหม่ใช้ id ชั่วคราวขึ้นต้นด้วย crit- / imp-
  ],
  improvements: [
    { id: 'pace', label: 'ความเร็วในการแปล' },
  ],
}`,
      },
      {
        name: 'SpecialHoliday',
        file: 'interpreter-settings/InterpreterSettings.vue',
        summary: 'ข้อมูลวันหยุดพิเศษ 1 รายการ',
        example: `{
  id: 'hol-2026-12-05',
  dateKey: '2026-12-05',
  name: 'วันพ่อแห่งชาติ',
}`,
      },
      {
        name: 'ActingDelegation',
        file: 'interpreter-settings/InterpreterSettings.vue',
        summary: 'ข้อมูลการมอบหมายผู้จัดการชั่วคราว',
        example: `{
  staffId: 'kai',
  startDateKey: '2026-11-25',
  endDateKey: '2026-11-28',
  note: 'ผู้จัดการหลักลาพักร้อน',
}`,
      },
    ],
  },
}
