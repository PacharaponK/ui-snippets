import { evaluationCriteria, improvementOptions } from '../interpreter-evaluation/evaluationSeedData.js'
import { staff } from '../shared/scheduleSeedData.js'

// ข้อมูลตัวอย่างสำหรับพรีวิวในแกลเลอรี ui-snippets เท่านั้น
// คอมโพเนนต์จริง (InterpreterSettings.vue) ไม่ได้ import ไฟล์นี้ จึงไม่ต้องก็อปไปเว็บจริง

// === ตัวเลือกช่วงเวลาพักกลางวัน 3 รอบ (40 นาที) ตามดีไซน์ Penpot ===
export const lunchSlotOptions = [
  { id: 'slot-1', round: 1, start: '11.50', end: '12.30', minutes: 40 },
  { id: 'slot-2', round: 2, start: '12.00', end: '12.40', minutes: 40 },
  { id: 'slot-3', round: 3, start: '12.10', end: '12.50', minutes: 40 },
]

export const defaultLunchSlotId = 'slot-2'

// === ค่าเริ่มต้นของฟอร์มสำหรับพรีวิว demo ===
export const defaultFormValues = {
  holidayDateKey: '2026-12-31',
  delegation: { staffId: 'iris', startDateKey: '2026-12-01', endDateKey: '2026-12-05' },
}

// === วันหยุดพิเศษเริ่มต้น (ปี 2569 / 2026) ===
export const defaultSpecialHolidays = [
  {
    id: 'hol-2026-11-11',
    dateKey: '2026-11-11',
    name: { th: 'วันหยุดพิเศษบริษัท', en: 'Company Special Holiday', ja: '会社特別休日' },
  },
  {
    id: 'hol-2026-11-15',
    dateKey: '2026-11-15',
    name: { th: 'วันหยุดชดเชยประจำปี', en: 'Annual Substitution Holiday', ja: '年次振替休日' },
  },
  {
    id: 'hol-2026-12-05',
    dateKey: '2026-12-05',
    name: { th: 'วันพ่อแห่งชาติ', en: 'National Father’s Day', ja: 'タイ父の日（祝日）' },
  },
  {
    id: 'hol-2026-12-10',
    dateKey: '2026-12-10',
    name: { th: 'วันรัฐธรรมนูญ', en: 'Constitution Day', ja: '憲法記念日' },
  },
]

// === ผู้จัดการชั่วคราวเริ่มต้น ===
export const defaultActiveDelegation = {
  staffId: 'kai',
  startDateKey: '2026-11-25',
  endDateKey: '2026-11-28',
  note: {
    th: 'ผู้จัดการหลักลาพักร้อนและประชุมต่างประเทศ',
    en: 'Primary manager on annual leave & overseas summit',
    ja: '主管理者の年次休暇・海外会議出張のため',
  },
}

// === ข้อมูลโปรไฟล์ผู้จัดการเริ่มต้น ===
export const defaultManagerProfile = {
  displayName: 'Maya Patel',
  email: 'maya.patel@company.co.th',
  role: {
    th: 'ผู้จัดการศูนย์ล่าม (Manager)',
    en: 'Interpreter Center Manager',
    ja: '通訳センター管理者 (Manager)',
  },
  photoUrl: '',
  updatedTimeLabel: {
    th: 'วันนี้ 09:15 น.',
    en: 'Today 09:15',
    ja: '本日 09:15',
  },
}

// === แบบประเมินล่ามเริ่มต้น (ชุดเดียวกับที่หน้าประเมินล่ามใช้) ===
export const defaultEvaluationForm = {
  criteria: evaluationCriteria,
  improvements: improvementOptions,
}

// === ชุด props สำเร็จรูปสำหรับแสดงพรีวิวใน ui-snippets ===
export const settingsDemoProps = {
  initialLunchSlotId: defaultLunchSlotId,
  lunchSlots: lunchSlotOptions,
  initialHolidays: defaultSpecialHolidays,
  initialDelegation: defaultActiveDelegation,
  initialProfile: defaultManagerProfile,
  initialEvaluationForm: defaultEvaluationForm,
  defaultEvaluationForm,
  staffList: staff,
  formDefaults: defaultFormValues,
}
