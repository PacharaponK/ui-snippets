import { customizeLocale, pickLocale } from '../shared/customizeLocale.js'
import { staff } from '../shared/scheduleData.js'

const staffById = Object.fromEntries(staff.map(person => [person.id, person]))

// === เกณฑ์ประเมินและแท็กตัวเลือกตาม FYP Penpot ===
export const evaluationCriteria = [
  {
    key: 'accuracy',
    title: '1. ความถูกต้องของเนื้อหา',
    titleI18n: {
      th: '1. ความถูกต้องของเนื้อหา',
      en: '1. Content Accuracy',
      ja: '1. 内容の正確さ',
    },
    description: 'แปลความหมายได้ครบถ้วน ชัดเจน ไม่คลาดเคลื่อน',
    descriptionI18n: {
      th: 'แปลความหมายได้ครบถ้วน ชัดเจน ไม่คลาดเคลื่อน',
      en: 'Conveys meaning completely, clearly, and without distortion',
      ja: '意味を漏れなく明確かつ正確に伝えられている',
    },
  },
  {
    key: 'fluency',
    title: '2. ความคล่องแคล่วในการสื่อสาร',
    titleI18n: {
      th: '2. ความคล่องแคล่วในการสื่อสาร',
      en: '2. Communication Fluency',
      ja: '2. コミュニケーションの流暢さ',
    },
    description: 'ถ่ายทอดได้ลื่นไหล น้ำเสียงเหมาะสม คุมจังหวะประชุมได้ดี',
    descriptionI18n: {
      th: 'ถ่ายทอดได้ลื่นไหล น้ำเสียงเหมาะสม คุมจังหวะประชุมได้ดี',
      en: 'Delivers smoothly with appropriate tone and steady meeting pacing',
      ja: '滑らかな伝達、適切なトーン、会議のテンポ調整ができている',
    },
  },
  {
    key: 'terminology',
    title: '3. ความเข้าใจศัพท์เฉพาะทาง',
    titleI18n: {
      th: '3. ความเข้าใจศัพท์เฉพาะทาง',
      en: '3. Domain Terminology',
      ja: '3. 専門用語の理解',
    },
    description: 'เข้าใจบริบทธุรกิจและคำศัพท์เฉพาะของแผนก',
    descriptionI18n: {
      th: 'เข้าใจบริบทธุรกิจและคำศัพท์เฉพาะของแผนก',
      en: 'Understands business context and department-specific terms',
      ja: 'ビジネス文脈や各部署特有の専門用語を理解している',
    },
  },
  {
    key: 'punctuality',
    title: '4. ความตรงต่อเวลาและมารยาท',
    titleI18n: {
      th: '4. ความตรงต่อเวลาและมารยาท',
      en: '4. Punctuality & Etiquette',
      ja: '4. 時間厳守とマナー',
    },
    description: 'เข้าประชุมตรงเวลา เตรียมพร้อม และรักษาความลับได้ดี',
    descriptionI18n: {
      th: 'เข้าประชุมตรงเวลา เตรียมพร้อม และรักษาความลับได้ดี',
      en: 'Joins on time, comes prepared, and upholds confidentiality',
      ja: '時間通りに参加し、事前準備と守秘義務を徹底している',
    },
  },
]

export const strengthTags = [
  'แปลแม่นยำ',
  'ตรงต่อเวลา',
  'สุภาพเป็นมืออาชีพ',
  'เข้าใจศัพท์เทคนิค',
  'สื่อสารเป็นธรรมชาติ',
  'แก้ไขสถานการณ์ได้ดี',
]

export const improvementTags = [
  'คำศัพท์เฉพาะทาง',
  'ความเร็วในการแปล',
  'การเตรียมตัวก่อนประชุม',
  'น้ำเสียงและความชัดเจน',
]

const EVALUATION_TAGS_I18N = {
  'แปลแม่นยำ': { th: 'แปลแม่นยำ', en: 'Accurate translation', ja: '正確な通訳' },
  'ตรงต่อเวลา': { th: 'ตรงต่อเวลา', en: 'Punctual', ja: '時間厳守' },
  'สุภาพเป็นมืออาชีพ': { th: 'สุภาพเป็นมืออาชีพ', en: 'Polite & professional', ja: '丁寧でプロフェッショナル' },
  'เข้าใจศัพท์เทคนิค': { th: 'เข้าใจศัพท์เทคนิค', en: 'Strong technical terms', ja: '技術用語に精通' },
  'สื่อสารเป็นธรรมชาติ': { th: 'สื่อสารเป็นธรรมชาติ', en: 'Natural communication', ja: '自然なコミュニケーション' },
  'แก้ไขสถานการณ์ได้ดี': { th: 'แก้ไขสถานการณ์ได้ดี', en: 'Great problem-solving', ja: '臨機応変な対応' },
  'คำศัพท์เฉพาะทาง': { th: 'คำศัพท์เฉพาะทาง', en: 'Specialized terminology', ja: '専門用語の強化' },
  'ความเร็วในการแปล': { th: 'ความเร็วในการแปล', en: 'Interpreting pace', ja: '通訳スピード' },
  'การเตรียมตัวก่อนประชุม': { th: 'การเตรียมตัวก่อนประชุม', en: 'Pre-meeting preparation', ja: '会議前の準備' },
  'น้ำเสียงและความชัดเจน': { th: 'น้ำเสียงและความชัดเจน', en: 'Tone & clarity', ja: '声のトーンと明瞭さ' },
}

export function localizeEvaluationTag(tag, locale = customizeLocale.value) {
  const entry = EVALUATION_TAGS_I18N[tag]
  return entry ? pickLocale(entry, locale) : tag
}

export function localizeCriterionTitle(criterion, locale = customizeLocale.value) {
  if (!criterion) return ''
  return criterion.titleI18n ? pickLocale(criterion.titleI18n, locale) : (criterion.title ?? '')
}

export function localizeCriterionDescription(criterion, locale = customizeLocale.value) {
  if (!criterion) return ''
  return criterion.descriptionI18n ? pickLocale(criterion.descriptionI18n, locale) : (criterion.description ?? '')
}

export function localizeSessionDateLabel(session, locale = customizeLocale.value) {
  if (!session) return ''
  return session.dateLabelI18n ? pickLocale(session.dateLabelI18n, locale) : (session.dateLabel ?? '')
}

export function localizeSessionShortDate(session, locale = customizeLocale.value) {
  if (!session) return ''
  return session.shortDateI18n ? pickLocale(session.shortDateI18n, locale) : (session.shortDate ?? '')
}

export function localizeSessionDuration(session, locale = customizeLocale.value) {
  if (!session) return ''
  return session.durationI18n ? pickLocale(session.durationI18n, locale) : (session.duration ?? '')
}

export function localizeSessionComment(session, locale = customizeLocale.value) {
  if (!session) return ''
  if (session.commentI18n) return pickLocale(session.commentI18n, locale)
  return session.comment ?? ''
}

// === รายการประชุมรอประเมิน (3) และประเมินแล้ว (5) ===
export const initialEvaluationSessions = [
  {
    id: 'eval-842',
    code: '#INT-2026-0842',
    staffId: 'maya',
    staff: staffById.maya,
    service: 'ประชุมแผนการตลาด',
    department: 'Marketing',
    room: 'ROOM101',
    dateLabel: 'วันอังคารที่ 24 พ.ย. 2569',
    dateLabelI18n: {
      th: 'วันอังคารที่ 24 พ.ย. 2569',
      en: 'Tuesday, Nov 24, 2026',
      ja: '2026年11月24日（火）',
    },
    shortDate: 'วันนี้',
    shortDateI18n: { th: 'วันนี้', en: 'Today', ja: '今日' },
    timeRange: '09:30 – 10:30',
    duration: '60 นาที',
    durationI18n: { th: '60 นาที', en: '60 min', ja: '60分' },
    evaluated: false,
    scores: { accuracy: 5, fluency: 5, terminology: 4, punctuality: 5 },
    strengths: ['แปลแม่นยำ', 'ตรงต่อเวลา', 'สุภาพเป็นมืออาชีพ'],
    improvements: ['คำศัพท์เฉพาะทาง'],
    comment: 'ล่ามเตรียมตัวมาดีมาก เข้าใจสไลด์แผนการตลาด Q4 และช่วยสรุปประเด็นสำคัญกับคู่ค้าได้ชัดเจนครับ',
    commentI18n: {
      th: 'ล่ามเตรียมตัวมาดีมาก เข้าใจสไลด์แผนการตลาด Q4 และช่วยสรุปประเด็นสำคัญกับคู่ค้าได้ชัดเจนครับ',
      en: 'Very well prepared—understood the Q4 marketing slides thoroughly and summarized key points clearly for our partner.',
      ja: '事前準備がとても丁寧で、Q4マーケティング計画のスライドをしっかり理解し、取引先へ要点を明確に伝えてくれました。',
    },
    anonymous: true,
  },
  {
    id: 'eval-835',
    code: '#INT-2026-0835',
    staffId: 'leo',
    staff: staffById.leo,
    service: 'ตรวจเยี่ยมโรงงาน',
    department: 'Operations',
    room: 'Plant A',
    dateLabel: 'วันจันทร์ที่ 23 พ.ย. 2569',
    dateLabelI18n: {
      th: 'วันจันทร์ที่ 23 พ.ย. 2569',
      en: 'Monday, Nov 23, 2026',
      ja: '2026年11月23日（月）',
    },
    shortDate: 'เมื่อวาน',
    shortDateI18n: { th: 'เมื่อวาน', en: 'Yesterday', ja: '昨日' },
    timeRange: '14:00 – 15:00',
    duration: '60 นาที',
    durationI18n: { th: '60 นาที', en: '60 min', ja: '60分' },
    evaluated: false,
    scores: { accuracy: 5, fluency: 4, terminology: 5, punctuality: 5 },
    strengths: ['เข้าใจศัพท์เทคนิค', 'ตรงต่อเวลา'],
    improvements: [],
    comment: '',
    anonymous: true,
  },
  {
    id: 'eval-821',
    code: '#INT-2026-0821',
    staffId: 'nia',
    staff: staffById.nia,
    service: 'เจรจาสัญญาคู่ค้า',
    department: 'Legal',
    room: 'ROOM401',
    dateLabel: 'วันศุกร์ที่ 20 พ.ย. 2569',
    dateLabelI18n: {
      th: 'วันศุกร์ที่ 20 พ.ย. 2569',
      en: 'Friday, Nov 20, 2026',
      ja: '2026年11月20日（金）',
    },
    shortDate: '20 พ.ย.',
    shortDateI18n: { th: '20 พ.ย.', en: 'Nov 20', ja: '11月20日' },
    timeRange: '10:30 – 11:30',
    duration: '60 นาที',
    durationI18n: { th: '60 นาที', en: '60 min', ja: '60分' },
    evaluated: false,
    scores: { accuracy: 4, fluency: 5, terminology: 4, punctuality: 5 },
    strengths: ['สุภาพเป็นมืออาชีพ'],
    improvements: [],
    comment: '',
    anonymous: true,
  },
  {
    id: 'eval-814',
    code: '#INT-2026-0814',
    staffId: 'kai',
    staff: staffById.kai,
    service: 'ประชุมทีมวิศวกรรม',
    department: 'Engineering',
    room: 'ROOM302',
    dateLabel: 'วันพฤหัสบดีที่ 19 พ.ย. 2569',
    dateLabelI18n: {
      th: 'วันพฤหัสบดีที่ 19 พ.ย. 2569',
      en: 'Thursday, Nov 19, 2026',
      ja: '2026年11月19日（木）',
    },
    shortDate: '19 พ.ย.',
    shortDateI18n: { th: '19 พ.ย.', en: 'Nov 19', ja: '11月19日' },
    timeRange: '13:00 – 14:00',
    duration: '60 นาที',
    durationI18n: { th: '60 นาที', en: '60 min', ja: '60分' },
    evaluated: true,
    scores: { accuracy: 5, fluency: 5, terminology: 5, punctuality: 5 },
    strengths: ['แปลแม่นยำ', 'เข้าใจศัพท์เทคนิค'],
    improvements: [],
    comment: 'เข้าใจศัพท์สายผลิตและเครื่องจักรเป็นอย่างดี',
    commentI18n: {
      th: 'เข้าใจศัพท์สายผลิตและเครื่องจักรเป็นอย่างดี',
      en: 'Strong command of production line and machinery terminology.',
      ja: '製造ラインや機械に関する専門用語をしっかり理解していました。',
    },
    anonymous: true,
  },
  {
    id: 'eval-809',
    code: '#INT-2026-0809',
    staffId: 'iris',
    staff: staffById.iris,
    service: 'ประชุมออนไลน์',
    department: 'Sales',
    room: 'Online',
    dateLabel: 'วันพุธที่ 18 พ.ย. 2569',
    dateLabelI18n: {
      th: 'วันพุธที่ 18 พ.ย. 2569',
      en: 'Wednesday, Nov 18, 2026',
      ja: '2026年11月18日（水）',
    },
    shortDate: '18 พ.ย.',
    shortDateI18n: { th: '18 พ.ย.', en: 'Nov 18', ja: '11月18日' },
    timeRange: '15:00 – 16:00',
    duration: '60 นาที',
    durationI18n: { th: '60 นาที', en: '60 min', ja: '60分' },
    evaluated: true,
    scores: { accuracy: 5, fluency: 4, terminology: 4, punctuality: 5 },
    strengths: ['สื่อสารเป็นธรรมชาติ', 'ตรงต่อเวลา'],
    improvements: [],
    comment: 'ประสานงานกับลูกค้าญี่ปุ่นได้ราบรื่นมาก',
    commentI18n: {
      th: 'ประสานงานกับลูกค้าญี่ปุ่นได้ราบรื่นมาก',
      en: 'Very smooth coordination with our Japanese client.',
      ja: '日本のクライアントとの連携が非常にスムーズでした。',
    },
    anonymous: false,
  },
  {
    id: 'eval-802',
    code: '#INT-2026-0802',
    staffId: 'rosa',
    staff: staffById.rosa,
    service: 'เจรจาสัญญาคู่ค้า',
    department: 'Legal',
    room: 'ROOM402',
    dateLabel: 'วันอังคารที่ 17 พ.ย. 2569',
    dateLabelI18n: {
      th: 'วันอังคารที่ 17 พ.ย. 2569',
      en: 'Tuesday, Nov 17, 2026',
      ja: '2026年11月17日（火）',
    },
    shortDate: '17 พ.ย.',
    shortDateI18n: { th: '17 พ.ย.', en: 'Nov 17', ja: '11月17日' },
    timeRange: '09:00 – 10:00',
    duration: '60 นาที',
    durationI18n: { th: '60 นาที', en: '60 min', ja: '60分' },
    evaluated: true,
    scores: { accuracy: 5, fluency: 5, terminology: 4, punctuality: 4 },
    strengths: ['แปลแม่นยำ', 'แก้ไขสถานการณ์ได้ดี'],
    improvements: [],
    comment: '',
    anonymous: true,
  },
  {
    id: 'eval-796',
    code: '#INT-2026-0796',
    staffId: 'owen',
    staff: staffById.owen,
    service: 'ประชุมแผนการตลาด',
    department: 'Marketing',
    room: 'ROOM104',
    dateLabel: 'วันจันทร์ที่ 16 พ.ย. 2569',
    dateLabelI18n: {
      th: 'วันจันทร์ที่ 16 พ.ย. 2569',
      en: 'Monday, Nov 16, 2026',
      ja: '2026年11月16日（月）',
    },
    shortDate: '16 พ.ย.',
    shortDateI18n: { th: '16 พ.ย.', en: 'Nov 16', ja: '11月16日' },
    timeRange: '14:00 – 15:00',
    duration: '60 นาที',
    durationI18n: { th: '60 นาที', en: '60 min', ja: '60分' },
    evaluated: true,
    scores: { accuracy: 4, fluency: 4, terminology: 4, punctuality: 5 },
    strengths: ['ตรงต่อเวลา'],
    improvements: ['ความเร็วในการแปล'],
    comment: '',
    anonymous: true,
  },
  {
    id: 'eval-788',
    code: '#INT-2026-0788',
    staffId: 'theo',
    staff: staffById.theo,
    service: 'ประชุมด่วนทีมขาย',
    department: 'Sales',
    room: 'ROOM204',
    dateLabel: 'วันศุกร์ที่ 13 พ.ย. 2569',
    dateLabelI18n: {
      th: 'วันศุกร์ที่ 13 พ.ย. 2569',
      en: 'Friday, Nov 13, 2026',
      ja: '2026年11月13日（金）',
    },
    shortDate: '13 พ.ย.',
    shortDateI18n: { th: '13 พ.ย.', en: 'Nov 13', ja: '11月13日' },
    timeRange: '11:00 – 11:30',
    duration: '30 นาที',
    durationI18n: { th: '30 นาที', en: '30 min', ja: '30分' },
    evaluated: true,
    scores: { accuracy: 5, fluency: 5, terminology: 5, punctuality: 5 },
    strengths: ['แปลแม่นยำ', 'สื่อสารเป็นธรรมชาติ', 'ตรงต่อเวลา'],
    improvements: [],
    comment: 'สรุปข้อตกลงได้ไวและแม่นยำ',
    commentI18n: {
      th: 'สรุปข้อตกลงได้ไวและแม่นยำ',
      en: 'Summarized the agreements quickly and accurately.',
      ja: '合意事項を素早く正確にまとめてくれました。',
    },
    anonymous: true,
  },
]
