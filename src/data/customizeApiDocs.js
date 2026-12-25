const STAFF_SHAPE = {
  name: 'StaffMember',
  file: 'shared/scheduleHelpers.js',
  summary: 'ข้อมูลล่าม 1 คน ส่งแค่ id และ name ก็แสดงผลได้ (ค่าอื่นเติมให้ใน withStaffDefaults)',
  example: `{
  id: 1,                      // ตัวเลขหรือข้อความก็ได้
  name: 'Maya Patel',
  // --- ไม่บังคับ ---
  code: '#INT-001',
  shiftStart: '08:00',        // หรือนาทีตั้งแต่ 00:00 (480)
  shiftEnd: '17:00',
  initials: 'MP',             // ไม่ส่ง = ตัวย่อจากชื่อ
  color: '#dcfce7',           // ไม่ส่ง = เลือกสีจาก id ให้
  textColor: '#166534',
  dot: '#10b981',
}`,
}

const STATUS_ITEM_SHAPE = {
  name: 'StatusOption',
  file: 'shared/scheduleHelpers.js',
  summary: 'ตัวเลือกสถานะพร้อมจุดสี (ไม่ส่ง label = ใช้ข้อความ 3 ภาษาให้, ไม่ส่ง count = ไม่แสดงตัวเลข)',
  example: `{
  key: 'confirmed',           // 'confirmed' | 'pending' | 'completed' | 'blocked'
  dot: '#059669',
  count: 13,
}`,
}

const BOOKING_SHAPE = {
  name: 'BookingEntry',
  file: 'appointment-calendar/scheduleLayout.js',
  summary: 'คิวนัดหมาย 1 รายการใน prop entries',
  example: `{
  id: 842,
  code: '#INT-2026-0842',
  dateKey: '2026-12-24',      // วันที่ตามเวลาไทย
  staffId: 1,                 // ตรงกับ id ใน staffList
  start: '09:30',             // หรือนาทีตั้งแต่ 00:00 (570)
  end: '10:30',
  status: 'confirmed',        // 'confirmed' | 'pending' | 'completed' | 'blocked'
  name: 'Jordan Lee',         // ชื่อผู้จอง (blocked ใช้เป็นเหตุผล)
  service: 'ประชุมแผนการตลาด',
  department: 'Marketing',
  location: 'ROOM101',
  phone: '',
  note: '',
  isPrivate: false,           // ซ่อนรายละเอียดจากผู้ใช้คนอื่น
  isOt: false,
  requesterId: 77,            // ใช้หาคิวของผู้ใช้ที่ล็อกอิน (currentUser.id)
}`,
}

const ACTION_ERROR = { payload: '{ action, payload, error }', description: 'ฟังก์ชันใน actions โยน error (หน้าจอแจ้ง "บันทึกไม่สำเร็จ" ให้แล้ว)' }
const LOADING = { type: 'boolean', defaultLabel: 'false' }

const SCHEDULE_DATA_PROPS = {
  entries: { type: 'BookingEntry[]', defaultLabel: '[]' },
  staffList: { type: 'StaffMember[]', defaultLabel: '[]' },
  holidays: { type: '{ dateKey, name }[]', defaultLabel: '[]' },
  lunchBreak: { type: '{ start, end } | null', defaultLabel: '12:00–13:00' },
  topics: { type: '{ id, service }[]', defaultLabel: '[]' },
  departments: { type: '(string | { id, name })[]', defaultLabel: '[]' },
  currentUser: { type: '{ id, name, phone, department } | null', defaultLabel: 'null' },
}

const SCHEDULE_SAVE_EMITS = {
  'entry-created': { payload: 'EntryPayload & { id, code }', description: 'จองใหม่หรือปิดช่วงเวลาสำเร็จ' },
  'entry-updated': { payload: 'EntryPayload', description: 'แก้ไขรายการสำเร็จ' },
  'entry-approved': { payload: '{ id }', description: 'อนุมัติคำขอสำเร็จ' },
  'entry-rejected': { payload: '{ id }', description: 'ปฏิเสธคำขอสำเร็จ' },
  'entry-deleted': { payload: '{ id }', description: 'ลบรายการสำเร็จ' },
  'moves-saved': { payload: "{ moves, source: 'drag' | 'balance' }", description: 'บันทึกการย้ายคิวสำเร็จ' },
  'action-error': ACTION_ERROR,
}

const SCHEDULE_ACTIONS = '{ createEntry, updateEntry, approveEntry, rejectEntry, deleteEntry, saveMoves } | null'

export const customizeApiDocs = {
  'interpreter-schedule': {
    mode: 'props',
    modeNote: 'ส่งรายการจอง ล่าม วันหยุด และเวลาพักผ่าน props แล้วรับ @range-change เพื่อโหลดเดือนที่เปิด KPI และจำนวนในตัวกรองคำนวณให้เอง',
    props: {
      ...SCHEDULE_DATA_PROPS,
      previousMonthHours: { type: 'number', defaultLabel: '0' },
      initialRole: { type: "'manager' | 'customer'" },
      initialView: { type: "'day' | 'week' | 'month' | 'overview'" },
      initialDate: { type: 'Date | null', defaultLabel: 'null' },
      showKpi: { type: 'boolean' },
      showRoleSwitch: { type: 'boolean' },
      initialSidebarOpen: { type: 'boolean' },
      balancePastEntries: { type: 'boolean' },
      actions: { type: SCHEDULE_ACTIONS, defaultLabel: 'null' },
      loading: LOADING,
    },
    emits: {
      'range-change': { payload: '{ startDateKey, endDateKey }', description: 'ส่งตอนเปิดหน้าและเมื่อเปลี่ยนเดือน (ครอบคลุม 6 สัปดาห์ของเดือนนั้น)' },
      ...SCHEDULE_SAVE_EMITS,
    },
    usageWithProps: `<script setup>
import { ref } from 'vue'
import InterpreterSchedule from './interpreter-schedule/InterpreterSchedule.vue'
import { fetchScheduleRange, scheduleActions } from './services/scheduleService.js'

const data = ref(null)
async function loadRange(range) {
  data.value = await fetchScheduleRange(range)
}
</script>

<template>
  <InterpreterSchedule
    :loading="!data"
    :entries="data?.entries"
    :staff-list="data?.staff"
    :show-role-switch="false"
    :actions="scheduleActions"
    @range-change="loadRange"
  />
</template>`,
    notes: [
      'แถบ KPI Cards แสดงเฉพาะโหมดผู้จัดการ และซิงก์ช่วง วัน/สัปดาห์/เดือน ตามปฏิทิน',
      'ส่ง :show-role-switch="false" ในเว็บจริงที่บทบาทมาจากผู้ใช้ที่ล็อกอิน',
      'คลิกวันที่ใน MiniCalendar หรือเปลี่ยนตัวกรอง จะอัปเดตตารางหลักทันทีทุกมุมมอง',
      'ถ้าไม่ส่ง :actions หน้าจอจะเปลี่ยนค่าในเครื่องอย่างเดียว และยังส่ง events ตามปกติ',
    ],
    dataShapes: [BOOKING_SHAPE, STAFF_SHAPE],
  },

  'appointment-calendar': {
    mode: 'props',
    modeNote: 'ตารางนัดหมายอย่างเดียว (ไม่มี KPI และแถบซ้าย) รับข้อมูลชุดเดียวกับ InterpreterSchedule และควบคุมวันที่กับตัวกรองจากภายนอกได้',
    props: {
      ...SCHEDULE_DATA_PROPS,
      initialRole: { type: "'manager' | 'customer'" },
      initialView: { type: "'day' | 'week' | 'month' | 'overview'" },
      showRoleSwitch: { type: 'boolean' },
      date: { type: 'Date | null' },
      filters: { type: '{ searchQuery?, selectedStatuses?, selectedStaffIds? } | null' },
      balancePastEntries: { type: 'boolean' },
      actions: { type: SCHEDULE_ACTIONS, defaultLabel: 'null' },
      loading: LOADING,
    },
    emits: {
      'update:date': { payload: 'Date', description: 'วันที่ที่เลือกเปลี่ยน' },
      'update:role': { payload: "'manager' | 'customer'", description: 'สลับบทบาทผู้จัดการ/ลูกค้า' },
      'update:view': { payload: "'day' | 'week' | 'month' | 'overview'", description: 'สลับมุมมองปฏิทิน' },
      'update:entries': { payload: 'BookingEntry[]', description: 'รายการล่าสุดหลังบันทึกสำเร็จ' },
      'update:balance-preview': { payload: 'boolean', description: 'เปิดหรือปิดตัวอย่างการปรับสมดุล' },
      ...SCHEDULE_SAVE_EMITS,
    },
    usageWithProps: `<script setup>
import AppointmentCalendar from './appointment-calendar/AppointmentCalendar.vue'

const staffList = [{ id: 1, name: 'Maya Patel' }]
const entries = [
  { id: 1, staffId: 1, dateKey: '2026-12-24', start: '09:30', end: '10:30', status: 'confirmed', name: 'Jordan Lee', service: 'ประชุมแผนการตลาด' },
]
</script>

<template>
  <AppointmentCalendar :entries="entries" :staff-list="staffList" initial-view="week" :show-role-switch="false" />
</template>`,
    notes: [
      'เวลาส่งเป็น \'09:30\' หรือนาทีตั้งแต่ 00:00 (570) ก็ได้',
      'ช่วงเวลาทำงาน (07:00–18:00) และช่วงละ 30 นาที กำหนดไว้ใน scheduleConstants.js',
      'โหมดผู้จัดการลากย้ายคิวและปรับสมดุลอัตโนมัติ (ก่อน/หลัง) ได้ในมุมมอง Day',
      'โหมดลูกค้าเห็นรายละเอียดเฉพาะคิวที่ requesterId ตรงกับ currentUser.id',
    ],
    dataShapes: [BOOKING_SHAPE, STAFF_SHAPE],
  },

  'schedule-kpi-cards': {
    mode: 'props',
    modeNote: 'ส่งข้อมูล KPI เข้าผ่าน prop :periods (หน้า InterpreterSchedule คำนวณให้จากรายการจอง)',
    props: {
      periods: { type: 'KpiPeriod[]', defaultLabel: '[]' },
      initialPeriod: { type: "'day' | 'week' | 'month' | 'management'" },
      period: { type: "'day' | 'week' | 'month' | 'management' | ''" },
      showPeriodSwitch: { type: 'boolean' },
      loading: LOADING,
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
      "bookingBadgeTone และ hoursBadgeTone รองรับ 4 ค่า: 'green', 'neutral', 'indigo', 'amber'",
      'แถบ ProgressBar จะเปลี่ยนสีเตือนอัตโนมัติเมื่อ utilization ≥ 85',
    ],
    dataShapes: [
      {
        name: 'KpiPeriod',
        file: 'schedule-kpi-cards/ScheduleKpiCards.vue',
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
      modelValue: { type: 'Date', defaultLabel: 'วันนี้ (เวลาไทย)' },
    },
    props: {
      holidays: { type: '{ dateKey, name }[]', defaultLabel: '[]' },
      initialMode: { type: "'date' | 'month'" },
      mode: { type: "'date' | 'month' | ''" },
      showModeSwitch: { type: 'boolean' },
      showFooter: { type: 'boolean' },
      loading: LOADING,
    },
    usageWithProps: `<script setup>
import { ref } from 'vue'
import MiniCalendar from './mini-calendar/MiniCalendar.vue'

const pickedDate = ref(new Date())
const holidays = [{ dateKey: '2026-12-31', name: 'วันสิ้นปี' }]
</script>

<template>
  <MiniCalendar v-model="pickedDate" :holidays="holidays" initial-mode="date" />
</template>`,
    notes: [
      'ค่าที่ผูกกับ v-model เป็น JavaScript Date (เวลา 00:00:00 ของวันที่เลือก)',
    ],
    dataShapes: [],
  },

  'schedule-filter-panel': {
    mode: 'props',
    modeNote: 'ส่งรายชื่อล่ามและตัวเลือกสถานะผ่าน props ได้ และรับค่า filter ล่าสุดผ่าน event @change',
    props: {
      initialRole: { type: "'manager' | 'customer'" },
      staffList: { type: 'StaffMember[]', defaultLabel: '[]' },
      statuses: { type: 'StatusOption[]', defaultLabel: 'statusItems' },
      role: { type: "'manager' | 'customer' | ''" },
      showRoleSwitch: { type: 'boolean' },
      loading: LOADING,
    },
    emits: {
      change: {
        payload: '{ roleMode, searchQuery, selectedStatuses, selectedStaffIds }',
        description: 'ส่งค่าตัวกรองปัจจุบันทุกครั้งที่ผู้ใช้เปลี่ยนบทบาท ค้นหา หรือติ๊กเลือก',
      },
    },
    usageWithProps: `<script setup>
import ScheduleFilterPanel from './schedule-filter-panel/ScheduleFilterPanel.vue'

const staffList = [{ id: 1, name: 'Maya Patel' }, { id: 2, name: 'Leo Brooks' }]

function onFilterChange(filters) {
  console.log(filters.selectedStaffIds, filters.selectedStatuses)
}
</script>

<template>
  <ScheduleFilterPanel :staff-list="staffList" initial-role="manager" @change="onFilterChange" />
</template>`,
    notes: [
      "เมื่อบทบาทเป็น 'customer' ป้ายของสถานะ 'blocked' จะแสดงเป็น 'ปิดช่วงเวลา' อัตโนมัติ",
      'หากส่ง :staff-list หรือ :statuses ใหม่ ค่าเริ่มต้นจะติ๊กเลือกรายการทั้งหมดให้',
    ],
    dataShapes: [STATUS_ITEM_SHAPE, STAFF_SHAPE],
  },

  'workspace-app-shell': {
    mode: 'props',
    modeNote: 'ส่งผู้ใช้ บทบาท เมนูที่เปิดอยู่ และการแจ้งเตือนผ่าน props แล้ววาง <RouterView /> ใน slot หลัก — คลิกเมนูรับผ่าน event @navigate',
    props: {
      user: { type: '{ name, photoUrl? } | null', defaultLabel: 'null' },
      role: { type: "'manager' | 'customer'" },
      showRoleSwitch: { type: 'boolean', defaultLabel: 'false' },
      activeNav: { type: 'string', defaultLabel: "'schedule'" },
      visibleNav: { type: 'string[] | null', defaultLabel: 'null' },
      navBadges: { type: 'Record<string, number>', defaultLabel: '{}' },
      notifications: { type: 'NotificationItem[]', defaultLabel: '[]' },
      statusText: { type: 'string | { th, en, ja }', defaultLabel: "''" },
      version: { type: 'string', defaultLabel: "''" },
      fullPage: { type: 'boolean', defaultLabel: 'false' },
      actions: { type: '{ markNotificationRead, markAllNotificationsRead } | null', defaultLabel: 'null' },
      loading: LOADING,
    },
    emits: {
      navigate: { payload: 'string', description: 'ส่ง id ของเมนูที่ผู้ใช้เลือก ใช้คู่กับ router.push()' },
      'role-change': { payload: "'manager' | 'customer'", description: 'ผู้ใช้สลับบทบาท (มีเมื่อ :show-role-switch="true")' },
      'open-notification': { payload: 'NotificationItem', description: 'ผู้ใช้กดการ์ดแจ้งเตือน' },
      'view-all-notifications': { payload: '—', description: 'ผู้ใช้กด "ดูทั้งหมด" ใน Popover' },
      'action-error': { payload: '{ action, payload, error }', description: 'ฟังก์ชันใน actions โยน error' },
    },
    usageWithProps: `<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import WorkspaceAppShell from './workspace-app-shell/WorkspaceAppShell.vue'

const route = useRoute()
const router = useRouter()
const activeNav = computed(() => route.meta.nav ?? 'schedule')
</script>

<template>
  <WorkspaceAppShell
    full-page
    :user="{ name: 'Maya Patel' }"
    role="manager"
    :active-nav="activeNav"
    @navigate="navId => router.push({ name: navId })"
  >
    <RouterView />
  </WorkspaceAppShell>
</template>`,
    notes: [
      'รายการเมนูของแต่ละบทบาทอยู่ใน shellNavigation.js (NAV_ITEMS) — ซ่อนเมนูที่ยังไม่มีหน้าได้ด้วย :visible-nav โดยไม่ต้องแก้ไฟล์',
      'slot "profile" ใช้ใส่เมนูผู้ใช้ของเว็บ เช่น ปุ่มออกจากระบบ แทนกล่องชื่อผู้ใช้',
      'ใส่ navId ในรายการแจ้งเตือนเพื่อให้กดแล้วเปิดเมนูนั้นทันที',
    ],
    dataShapes: [
      {
        name: 'NavItem',
        file: 'workspace-app-shell/shellNavigation.js',
        summary: 'โครงสร้างเมนู Sidebar 1 รายการใน NAV_ITEMS (ข้อความอยู่ใน locales → WorkspaceAppShell)',
        example: `{
  id: 'evaluate',              // ส่งออกทาง @navigate และเทียบกับ :active-nav
  icon: 'bi-star-fill',        // Bootstrap Icons class
  labelKey: 'navEvaluate',
  breadcrumbKey: 'crumbEvaluate',
}`,
      },
      {
        name: 'NotificationItem',
        file: 'workspace-app-shell/NotificationPopover.vue',
        summary: 'โครงสร้างการ์ดแจ้งเตือนใน Popover (ข้อความเป็น string หรือ { th, en, ja })',
        example: `{
  id: 101,
  title: 'คำขอจองล่ามใหม่ · นำเที่ยวชมเมือง',
  sub: 'Elena Rossi · Maya Patel · 13:00–14:00',
  tagLabel: 'รออนุมัติ',
  severity: 'warn',           // 'warn' = รออนุมัติ · 'danger' = วันลา · 'info'
  unread: true,
  navId: 'schedule',          // ไม่บังคับ: เมนูที่เปิดเมื่อกด
}`,
      },
    ],
  },

  'interpreter-evaluation': {
    mode: 'props',
    modeNote: 'ส่งการประชุมที่จบแล้วผ่าน :initial-sessions คำถามผ่าน :criteria / :improvement-options และบันทึกผ่าน actions.submitEvaluation',
    props: {
      initialSessions: { type: 'EvaluationSession[]', defaultLabel: '[]' },
      criteria: { type: 'EvaluationCriterion[]', defaultLabel: '[]' },
      improvementOptions: { type: 'ImprovementOption[]', defaultLabel: '[]' },
      today: { type: "'YYYY-MM-DD'", defaultLabel: 'วันนี้ (เวลาไทย)' },
      actions: { type: '{ submitEvaluation } | null', defaultLabel: 'null' },
      loading: LOADING,
    },
    emits: {
      submit: {
        payload: '{ id, isUpdate, scores, improvements, comment, anonymous }',
        description: 'ส่งแบบประเมินสำเร็จ (key ของ scores = id หัวข้อ, improvements = id ตัวเลือก)',
      },
      'action-error': ACTION_ERROR,
    },
    usageWithProps: `<script setup>
import InterpreterEvaluation from './interpreter-evaluation/InterpreterEvaluation.vue'

const sessions = [
  { id: 1, code: '#INT-2026-0842', staff: { id: 1, name: 'Maya Patel' }, service: 'ประชุมแผนการตลาด', dateKey: '2026-12-24', startTime: '09:30', endTime: '10:30', evaluated: false },
]
const criteria = [{ id: 1, title: 'ความถูกต้องของเนื้อหา' }]
const improvements = [{ id: 1, label: 'ความเร็วในการแปล' }]

async function submitEvaluation(payload) {
  const res = await fetch(\`/api/bookings/\${payload.id}/evaluation\`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error('save failed')   // throw = หน้าจอแจ้ง "บันทึกไม่สำเร็จ"
}
</script>

<template>
  <InterpreterEvaluation
    :initial-sessions="sessions"
    :criteria="criteria"
    :improvement-options="improvements"
    :actions="{ submitEvaluation }"
  />
</template>`,
    notes: [
      'ส่งสำเร็จแล้วรายการจะย้ายไปแท็บ "ประเมินแล้ว" ให้เอง',
      'criteria และ improvementOptions ใช้รูปแบบเดียวกับที่หน้าตั้งค่าบันทึก (saveEvaluationForm)',
      'ปุ่มส่งแบบประเมินกดได้เมื่อให้คะแนนครบทุกหัวข้อ',
    ],
    dataShapes: [
      {
        name: 'EvaluationSession',
        file: 'interpreter-evaluation/InterpreterEvaluation.vue',
        summary: 'การประชุม 1 รายการในคิวประเมิน (ข้อความวันที่และระยะเวลาสร้างให้ตามภาษา)',
        example: `{
  id: 842,
  code: '#INT-2026-0842',
  staff: { id: 1, name: 'Maya Patel' },
  service: 'ประชุมแผนการตลาด',
  department: 'Marketing',
  room: 'ROOM101',
  dateKey: '2026-12-24',
  startTime: '09:30',
  endTime: '10:30',
  evaluated: true,
  // --- เฉพาะรายการที่ประเมินแล้ว ---
  scores: { 1: 5, 2: 4 },     // key = id ของหัวข้อ
  improvements: [2],          // id ของตัวเลือก
  comment: '',
  anonymous: true,
}`,
      },
      {
        name: 'EvaluationCriterion / ImprovementOption',
        file: 'interpreter-evaluation/InterpreterEvaluation.vue',
        summary: 'คำถามในแบบประเมิน (ข้อความเป็น string ธรรมดา หรือ { th, en, ja } ก็ได้)',
        example: `// EvaluationCriterion
{ id: 1, title: 'ความถูกต้องของเนื้อหา', description: 'แปลความหมายได้ครบถ้วน ชัดเจน ไม่คลาดเคลื่อน' }

// ImprovementOption
{ id: 1, label: 'ความเร็วในการแปล' }`,
      },
    ],
  },

  'interpreter-management': {
    mode: 'props',
    modeNote: 'ส่งล่าม OT / Flex วันลา และคิววันนี้ผ่าน props แล้วบันทึกผ่าน actions สถานะ โควต้า และการ์ดสรุปคำนวณให้เอง',
    props: {
      initialTab: { type: "'directory' | 'ot-flex' | 'leave'" },
      initialInterpreters: { type: 'StaffMember[]', defaultLabel: '[]' },
      initialOtFlex: { type: 'ShiftAdjustment[]', defaultLabel: '[]' },
      initialLeaves: { type: 'LeaveRecord[]', defaultLabel: '[]' },
      todayQueues: { type: 'Record<staffId, TodayQueue[]>', defaultLabel: '{}' },
      weeklyOtLimit: { type: 'number', defaultLabel: '20' },
      today: { type: "'YYYY-MM-DD'", defaultLabel: 'วันนี้ (เวลาไทย)' },
      actions: { type: '{ saveInterpreter, deleteInterpreter, saveShift } | null', defaultLabel: 'null' },
      loading: LOADING,
    },
    emits: {
      'interpreter-saved': { payload: '{ id, code, name, startTime, endTime, note, … }', description: 'เพิ่มหรือแก้ไขล่ามสำเร็จ' },
      'interpreter-deleted': { payload: '{ id, name }', description: 'ลบล่ามสำเร็จ' },
      'shift-saved': { payload: "{ id, type: 'ot' | 'flex' | 'leave', staffId, dateKey, … }", description: 'บันทึก OT / Flex / วันลาสำเร็จ' },
      'view-schedule': { payload: '{ dateKey? }', description: 'ผู้ใช้กดดูตารางจองล่าม' },
      'action-error': ACTION_ERROR,
    },
    usageWithProps: `<script setup>
import { onMounted, ref } from 'vue'
import InterpreterManagement from './interpreter-management/InterpreterManagement.vue'
import { fetchManagement, managementActions } from './services/managementService.js'

const data = ref(null)
onMounted(async () => { data.value = await fetchManagement() })
</script>

<template>
  <InterpreterManagement
    :loading="!data"
    :initial-interpreters="data?.interpreters"
    :initial-ot-flex="data?.otFlex"
    :initial-leaves="data?.leaves"
    :today-queues="data?.todayQueues"
    :actions="managementActions"
  />
</template>`,
    notes: [
      'saveInterpreter และ saveShift ได้ id เป็น null เมื่อเพิ่มใหม่ ให้คืน { id } จาก DB (ล่ามคืน code ได้ด้วย)',
      'saveShift ส่ง startAtUtc / endAtUtc ที่แปลงจากเวลาไทยมาให้แล้ว',
    ],
    dataShapes: [
      STAFF_SHAPE,
      {
        name: 'ShiftAdjustment / LeaveRecord / TodayQueue',
        file: 'interpreter-management/managementHelpers.js',
        summary: 'รายการ OT / Flex วันลา และคิววันนี้',
        example: `// ShiftAdjustment
{ id: 1, staffId: 1, kind: 'ot', dateKey: '2026-12-24', start: '17:00', end: '18:00', note: '' }   // kind: 'ot' | 'flex'

// LeaveRecord
{ id: 1, staffId: 6, leaveType: 'ลาพักร้อน', dateKey: '2026-12-24', endDateKey: '2026-12-25', period: 'full', note: '' }

// TodayQueue
{ start: '09:30', end: '10:30', service: 'ประชุมแผนการตลาด', customer: 'Jordan Lee', status: 'confirmed' }`,
      },
    ],
  },

  'interpreter-report': {
    mode: 'props',
    modeNote: 'ส่งชั่วโมงดิบผ่าน :report-data หน้าจอคำนวณผลรวม ค่าเฉลี่ย WL% สี และกราฟให้เอง',
    props: {
      reportData: { type: '{ weekly, monthly, allTime } | null', defaultLabel: 'null' },
      staffList: { type: 'StaffMember[]', defaultLabel: '[]' },
      movableQueues: { type: 'MovableQueue[]', defaultLabel: '[]' },
      thresholds: { type: 'Partial<Thresholds> | null', defaultLabel: 'null' },
      initialPeriod: { type: "'daily' | 'weekly' | 'monthly' | 'all'" },
      navigable: { type: 'boolean', defaultLabel: 'false' },
      today: { type: "'YYYY-MM-DD'", defaultLabel: 'วันนี้ (เวลาไทย)' },
      actions: { type: '{ reassignQueue } | null', defaultLabel: 'null' },
      loading: LOADING,
    },
    emits: {
      'range-change': { payload: "{ period, startDateKey, endDateKey }", description: 'ผู้ใช้เลื่อนไปช่วงที่ยังไม่ได้โหลด (ใช้คู่กับ navigable)' },
      'queue-reassigned': { payload: '{ queueId, fromStaffId, toStaffId, hours }', description: 'ย้ายคิวสำเร็จ' },
      'open-shift': { payload: '{ staffId }', description: 'ผู้ใช้กดจัดการกะ / OT / ลา' },
      'open-schedule': { payload: '{ dateKey, staffId }', description: 'ผู้ใช้กดเปิดตารางของวันนั้น' },
      'action-error': ACTION_ERROR,
    },
    usageWithProps: `<script setup>
import InterpreterReport from './interpreter-report/InterpreterReport.vue'

const staffList = [{ id: 1, name: 'Maya Patel' }, { id: 2, name: 'Leo Brooks' }]
const reportData = {
  weekly: {
    days: ['2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25'],
    hours: { 1: [6, 5.5, 7, 4, 6], 2: [5, 5, null, 6, 5] },   // null = ลาทั้งวัน
    queues: { 1: [4, 4, 5, 3, 4], 2: [3, 3, 0, 4, 3] },
  },
}
</script>

<template>
  <InterpreterReport :report-data="reportData" :staff-list="staffList" initial-period="weekly" />
</template>`,
    notes: [
      'เกณฑ์สีเริ่มต้น: รายวัน < 5 ชม. (เหลือง), 5–<7 ชม. (เขียว), ≥ 7 ชม. (แดง) และ WL/Week ≥ 80% จากฐาน 40 ชม./สัปดาห์',
      'ชั่วโมงเป็น null หมายถึงลาทั้งวัน (ไม่นำมาคิดค่าเฉลี่ย)',
      'ส่งออก CSV เป็น UTF-8 BOM เปิดภาษาไทยใน Excel ได้โดยไม่เพี้ยน',
    ],
    dataShapes: [
      {
        name: 'ReportData',
        file: 'interpreter-report/reportHelpers.js',
        summary: 'ชั่วโมงดิบแต่ละช่วง (key ของ hours = id ล่าม) ช่วงที่ยังไม่โหลดไม่ต้องส่ง',
        example: `{
  weekly: {
    days: ['2026-12-21', '2026-12-22', …],
    hours: { 1: [6, 5.5, …] },            // เรียงตาม days
    queues: { 1: [4, 4, …] },
  },
  monthly: {
    monthKey: '2026-12',
    workingDays: 21,
    weeks: [{ start: '2026-12-01', end: '2026-12-04' }, …],
    hours: { 1: [22, 30, …] },            // เรียงตาม weeks
    previousMonthHours: 500,
  },
  allTime: {
    workingDays: 250,
    parts: ['Q1', 'Q2', 'Q3', 'Q4'],
    hours: { 1: [310, 320, …] },          // เรียงตาม parts
    monthlyTotals: [{ monthKey: '2026-11', hours: 620 }, …],
  },
}`,
      },
      {
        name: 'MovableQueue',
        file: 'interpreter-report/reportHelpers.js',
        summary: 'คิวที่ย้ายให้ล่ามคนอื่นได้ (ไม่รวมคิวที่เสร็จแล้วและ OT)',
        example: `{
  id: 458,
  staffId: 3,
  dateKey: '2026-12-24',
  service: 'ประชุมแผนการตลาด',
  customer: 'Avery Shaw',
  start: '13:00',
  end: '14:30',
  status: 'confirmed',
  candidates: [1, 2],         // id ล่ามที่ว่างช่วงนั้น
}`,
      },
      {
        name: 'Thresholds',
        file: 'interpreter-report/reportHelpers.js',
        summary: 'เกณฑ์ภาระงานที่ใช้ร่วมกันทั้งตาราง KPI และกราฟ (ค่าเริ่มต้น)',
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
    modeNote: 'ส่งข้อมูลผลประเมินแยกตามช่วง (เช่น ช่วงละ 6 เดือน) ผ่าน prop :periods ได้ทันที และรายชื่อล่ามผ่าน :staff-list (จับคู่ด้วย staffId)',
    props: {
      periods: { type: 'FeedbackPeriod[]', defaultLabel: '[]' },
      staffList: { type: '{ id, name }[]', defaultLabel: '[]' },
      initialPeriodIndex: { type: 'number', defaultLabel: '-1 (ช่วงล่าสุด)' },
      loading: LOADING,
    },
    emits: {
      'period-change': { payload: '{ index, key, months }', description: 'ผู้ใช้เลื่อนไปช่วงอื่น ใช้โหลดข้อมูลช่วงที่ยังมีแค่ months' },
    },
    usageWithProps: `<script setup>
import InterpreterFeedback from './interpreter-feedback/InterpreterFeedback.vue'
</script>

<template>
  <!-- เรียง periods จากเก่าไปใหม่ ถ้าไม่ส่ง :initial-period-index จะเปิดช่วงล่าสุด -->
  <InterpreterFeedback :periods="myPeriods" :staff-list="myStaff" />
</template>`,
    notes: [
      'เกณฑ์สีคะแนนใน feedbackMetrics.js: ≥ 4.5 (ดีมาก), 4.0–4.4 (ดี), < 4.0 (ติดตาม)',
      'ความคิดเห็นที่ตั้ง anonymous: true จะซ่อนชื่อผู้ประเมินและรหัสงานอัตโนมัติ',
      'แต่ละแถวต้องมี staffId ที่ตรงกับ id ใน staffList เพื่อแสดงชื่อและ Avatar',
      'monthlyAvg และ monthly.* ต้องเรียงและมีจำนวนเท่ากับ months (เดือนที่ไม่มีแบบประเมินให้ใส่ null)',
      'กราฟใช้แพ็กเกจ echarts ผ่าน interpreter-report/ReportChart.vue (ตัวเดียวกับหน้ารายงาน)',
    ],
    dataShapes: [
      {
        name: 'FeedbackPeriod',
        file: 'interpreter-feedback/feedbackMetrics.js',
        summary: 'ข้อมูลผลประเมิน 1 ช่วง (ตารางรายคน, สรุปทีม, แนวโน้มรายเดือน และคอมเมนต์)',
        example: `{
  months: ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'],
  totalReviews: 812,          // ไม่ส่งก็ได้ คำนวณให้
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
      loading: LOADING,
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
