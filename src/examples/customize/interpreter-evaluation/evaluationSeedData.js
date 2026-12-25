import { staff } from '../shared/scheduleSeedData.js'

// === ข้อมูลตัวอย่างสำหรับพรีวิวเท่านั้น (ไม่ต้องก็อปไปเว็บจริง) ===
const TODAY = '2026-11-24'

const staffById = Object.fromEntries(staff.map(person => [person.id, person]))

// === หัวข้อประเมินรายด้าน (ให้คะแนน 1–5 ดาว) ===
// แสดงเลขลำดับตามตำแหน่งในรายการ และใช้ id เป็น key ของ scores
// title / description / label ใส่เป็นข้อความธรรมดา หรือ { th, en, ja } ก็ได้
export const evaluationCriteria = [
  {
    id: 'accuracy',
    title: { th: 'ความถูกต้องของเนื้อหา', en: 'Content Accuracy', ja: '内容の正確さ' },
    description: {
      th: 'แปลความหมายได้ครบถ้วน ชัดเจน ไม่คลาดเคลื่อน',
      en: 'Conveys meaning completely, clearly, and without distortion',
      ja: '意味を漏れなく明確かつ正確に伝えられている',
    },
  },
  {
    id: 'fluency',
    title: { th: 'ความคล่องแคล่วในการสื่อสาร', en: 'Communication Fluency', ja: 'コミュニケーションの流暢さ' },
    description: {
      th: 'ถ่ายทอดได้ลื่นไหล น้ำเสียงเหมาะสม คุมจังหวะประชุมได้ดี',
      en: 'Delivers smoothly with appropriate tone and steady meeting pacing',
      ja: '滑らかな伝達、適切なトーン、会議のテンポ調整ができている',
    },
  },
  {
    id: 'terminology',
    title: { th: 'ความเข้าใจศัพท์เฉพาะทาง', en: 'Domain Terminology', ja: '専門用語の理解' },
    description: {
      th: 'เข้าใจบริบทธุรกิจและคำศัพท์เฉพาะของแผนก',
      en: 'Understands business context and department-specific terms',
      ja: 'ビジネス文脈や各部署特有の専門用語を理解している',
    },
  },
  {
    id: 'punctuality',
    title: { th: 'ความตรงต่อเวลาและมารยาท', en: 'Punctuality & Etiquette', ja: '時間厳守とマナー' },
    description: {
      th: 'เข้าประชุมตรงเวลา เตรียมพร้อม และรักษาความลับได้ดี',
      en: 'Joins on time, comes prepared, and upholds confidentiality',
      ja: '時間通りに参加し、事前準備と守秘義務を徹底している',
    },
  },
]

// === ตัวเลือกสิ่งที่ควรปรับปรุง (แบบประเมินเก็บเป็น id) ===
export const improvementOptions = [
  { id: 'terminology', label: { th: 'คำศัพท์เฉพาะทาง', en: 'Specialized terminology', ja: '専門用語の強化' } },
  { id: 'pace', label: { th: 'ความเร็วในการแปล', en: 'Interpreting pace', ja: '通訳スピード' } },
  { id: 'preparation', label: { th: 'การเตรียมตัวก่อนประชุม', en: 'Pre-meeting preparation', ja: '会議前の準備' } },
  { id: 'clarity', label: { th: 'น้ำเสียงและความชัดเจน', en: 'Tone & clarity', ja: '声のトーンと明瞭さ' } },
]

// === รายการประชุมรอประเมิน (3) และประเมินแล้ว (5) ===
const sessions = [
  {
    id: 842,
    code: '#INT-2026-0842',
    staff: staffById.maya,
    service: 'ประชุมแผนการตลาด',
    department: 'Marketing',
    room: 'ROOM101',
    dateKey: '2026-11-24',
    startTime: '09:30',
    endTime: '10:30',
    evaluated: false,
    scores: { accuracy: 5, fluency: 5, terminology: 4, punctuality: 5 },
    improvements: ['terminology', 'preparation'],
    comment: {
      th: 'ล่ามเตรียมตัวมาดีมาก เข้าใจสไลด์แผนการตลาด Q4 และช่วยสรุปประเด็นสำคัญกับคู่ค้าได้ชัดเจนครับ',
      en: 'Very well prepared—understood the Q4 marketing slides thoroughly and summarized key points clearly for our partner.',
      ja: '事前準備がとても丁寧で、Q4マーケティング計画のスライドをしっかり理解し、取引先へ要点を明確に伝えてくれました。',
    },
    anonymous: true,
  },
  {
    id: 835,
    code: '#INT-2026-0835',
    staff: staffById.leo,
    service: 'ตรวจเยี่ยมโรงงาน',
    department: 'Operations',
    room: 'Plant A',
    dateKey: '2026-11-23',
    startTime: '14:00',
    endTime: '15:00',
    evaluated: false,
    scores: { accuracy: 5, fluency: 4, terminology: 5, punctuality: 5 },
    improvements: [],
    comment: '',
    anonymous: true,
  },
  {
    id: 821,
    code: '#INT-2026-0821',
    staff: staffById.nia,
    service: 'เจรจาสัญญาคู่ค้า',
    department: 'Legal',
    room: 'ROOM401',
    dateKey: '2026-11-20',
    startTime: '10:30',
    endTime: '11:30',
    evaluated: false,
    scores: { accuracy: 4, fluency: 5, terminology: 4, punctuality: 5 },
    improvements: [],
    comment: '',
    anonymous: true,
  },
  {
    id: 814,
    code: '#INT-2026-0814',
    staff: staffById.kai,
    service: 'ประชุมทีมวิศวกรรม',
    department: 'Engineering',
    room: 'ROOM302',
    dateKey: '2026-11-19',
    startTime: '13:00',
    endTime: '14:00',
    evaluated: true,
    scores: { accuracy: 5, fluency: 5, terminology: 5, punctuality: 5 },
    improvements: [],
    comment: {
      th: 'เข้าใจศัพท์สายผลิตและเครื่องจักรเป็นอย่างดี',
      en: 'Strong command of production line and machinery terminology.',
      ja: '製造ラインや機械に関する専門用語をしっかり理解していました。',
    },
    anonymous: true,
  },
  {
    id: 809,
    code: '#INT-2026-0809',
    staff: staffById.iris,
    service: 'ประชุมออนไลน์',
    department: 'Sales',
    room: 'Online',
    dateKey: '2026-11-18',
    startTime: '15:00',
    endTime: '16:00',
    evaluated: true,
    scores: { accuracy: 5, fluency: 4, terminology: 4, punctuality: 5 },
    improvements: [],
    comment: {
      th: 'ประสานงานกับลูกค้าญี่ปุ่นได้ราบรื่นมาก',
      en: 'Very smooth coordination with our Japanese client.',
      ja: '日本のクライアントとの連携が非常にスムーズでした。',
    },
    anonymous: false,
  },
  {
    id: 802,
    code: '#INT-2026-0802',
    staff: staffById.rosa,
    service: 'เจรจาสัญญาคู่ค้า',
    department: 'Legal',
    room: 'ROOM402',
    dateKey: '2026-11-17',
    startTime: '09:00',
    endTime: '10:00',
    evaluated: true,
    scores: { accuracy: 5, fluency: 5, terminology: 4, punctuality: 4 },
    improvements: [],
    comment: '',
    anonymous: true,
  },
  {
    id: 796,
    code: '#INT-2026-0796',
    staff: staffById.owen,
    service: 'ประชุมแผนการตลาด',
    department: 'Marketing',
    room: 'ROOM104',
    dateKey: '2026-11-16',
    startTime: '14:00',
    endTime: '15:00',
    evaluated: true,
    scores: { accuracy: 4, fluency: 4, terminology: 4, punctuality: 5 },
    improvements: ['pace'],
    comment: '',
    anonymous: true,
  },
  {
    id: 788,
    code: '#INT-2026-0788',
    staff: staffById.theo,
    service: 'ประชุมด่วนทีมขาย',
    department: 'Sales',
    room: 'ROOM204',
    dateKey: '2026-11-13',
    startTime: '11:00',
    endTime: '11:30',
    evaluated: true,
    scores: { accuracy: 5, fluency: 5, terminology: 5, punctuality: 5 },
    improvements: [],
    comment: {
      th: 'สรุปข้อตกลงได้ไวและแม่นยำ',
      en: 'Summarized the agreements quickly and accurately.',
      ja: '合意事項を素早く正確にまとめてくれました。',
    },
    anonymous: true,
  },
]

export const evaluationDemoProps = {
  today: TODAY,
  initialSessions: sessions,
  criteria: evaluationCriteria,
  improvementOptions,
}
