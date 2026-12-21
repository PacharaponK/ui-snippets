import { customizeLocale, pickLocale } from '../shared/customizeLocale.js'

// === Seed data หน้าสรุปผลประเมินและ Feedback ล่าม (อ้างอิง Penpot: Manager · Feedback) ===

export const feedbackLegend = [
  {
    tone: 'high',
    text: '≥ 4.5 · ดีมาก',
    textI18n: { th: '≥ 4.5 · ดีมาก', en: '≥ 4.5 · Excellent', ja: '≥ 4.5 · 非常に良い' },
  },
  {
    tone: 'mid',
    text: '4.0–4.4 · ดี',
    textI18n: { th: '4.0–4.4 · ดี', en: '4.0–4.4 · Good', ja: '4.0–4.4 · 良い' },
  },
  {
    tone: 'low',
    text: '< 4.0 · ติดตาม',
    textI18n: { th: '< 4.0 · ติดตาม', en: '< 4.0 · Follow-up', ja: '< 4.0 · 要フォロー' },
  },
]

const FEEDBACK_MONTH_LABELS_I18N = {
  '2026-10': { th: 'ตุลาคม 2026', en: 'October 2026', ja: '2026年10月' },
  '2026-11': { th: 'พฤศจิกายน 2026', en: 'November 2026', ja: '2026年11月' },
}

const FEEDBACK_CRITERIA_I18N = {
  punctuality: { th: '4. ตรงต่อเวลาและมารยาท', en: '4. Punctuality & Etiquette', ja: '4. 時間厳守・マナー' },
  accuracy: { th: '1. ความถูกต้องของเนื้อหา', en: '1. Content Accuracy', ja: '1. 内容の正確さ' },
  fluency: { th: '2. ความคล่องแคล่วในการสื่อสาร', en: '2. Communication Fluency', ja: '2. コミュニケーションの流暢さ' },
  terminology: { th: '3. ความเข้าใจศัพท์เฉพาะทาง', en: '3. Domain Terminology', ja: '3. 専門用語の理解' },
}

const FEEDBACK_TAGS_I18N = {
  'แปลแม่นยำ': { th: 'แปลแม่นยำ', en: 'Accurate translation', ja: '正確な通訳' },
  'ตรงต่อเวลา': { th: 'ตรงต่อเวลา', en: 'Punctual', ja: '時間厳守' },
  'สุภาพเป็นมืออาชีพ': { th: 'สุภาพเป็นมืออาชีพ', en: 'Polite & professional', ja: '丁寧でプロフェッショナル' },
  'เข้าใจศัพท์เทคนิค': { th: 'เข้าใจศัพท์เทคนิค', en: 'Strong technical terms', ja: '技術用語に精通' },
  'สื่อสารเป็นธรรมชาติ': { th: 'สื่อสารเป็นธรรมชาติ', en: 'Natural communication', ja: '自然なコミュニケーション' },
  'แก้ไขสถานการณ์ได้ดี': { th: 'แก้ไขสถานการณ์ได้ดี', en: 'Great problem-solving', ja: '臨機応変な対応' },
  'คำศัพท์เฉพาะทาง': { th: 'คำศัพท์เฉพาะทาง', en: 'Specialized terminology', ja: '専門用語の強化' },
  'ความเร็วในการแปล': { th: 'ความเร็วในการแปล', en: 'Interpreting pace', ja: '通訳スピード' },
  'การเตรียมตัว': { th: 'การเตรียมตัว', en: 'Preparation', ja: '事前準備' },
  'การเตรียมตัวก่อนประชุม': { th: 'การเตรียมตัวก่อนประชุม', en: 'Pre-meeting preparation', ja: '会議前の準備' },
  'น้ำเสียงและชัดเจน': { th: 'น้ำเสียงและชัดเจน', en: 'Tone & clarity', ja: '声のトーンと明瞭さ' },
  'น้ำเสียงและความชัดเจน': { th: 'น้ำเสียงและความชัดเจน', en: 'Tone & clarity', ja: '声のトーンと明瞭さ' },
}

const FEEDBACK_DATES_I18N = {
  '29 ต.ค.': { th: '29 ต.ค.', en: 'Oct 29', ja: '10月29日' },
  '24 ต.ค.': { th: '24 ต.ค.', en: 'Oct 24', ja: '10月24日' },
  '18 ต.ค.': { th: '18 ต.ค.', en: 'Oct 18', ja: '10月18日' },
  '12 ต.ค.': { th: '12 ต.ค.', en: 'Oct 12', ja: '10月12日' },
  '24 พ.ย.': { th: '24 พ.ย.', en: 'Nov 24', ja: '11月24日' },
  '22 พ.ย.': { th: '22 พ.ย.', en: 'Nov 22', ja: '11月22日' },
  '23 พ.ย.': { th: '23 พ.ย.', en: 'Nov 23', ja: '11月23日' },
  '20 พ.ย.': { th: '20 พ.ย.', en: 'Nov 20', ja: '11月20日' },
}

const EXTRA_FEEDBACK_SERVICES_I18N = {
  'ตรวจเยี่ยมสายการผลิต': {
    th: 'ตรวจเยี่ยมสายการผลิต',
    en: 'Production Line Inspection',
    ja: '生産ライン視察',
  },
}

const TOP_PREFIX_I18N = { th: 'Top', en: 'Top', ja: '最多' }

export function localizeFeedbackMonthLabel(month, locale = customizeLocale.value) {
  if (!month) return ''
  if (month.labelI18n) return pickLocale(month.labelI18n, locale)
  const entry = FEEDBACK_MONTH_LABELS_I18N[month.key]
  return entry ? pickLocale(entry, locale) : (month.label ?? '')
}

export function localizeFeedbackCriterion(item, locale = customizeLocale.value) {
  if (!item) return ''
  if (item.labelI18n) return pickLocale(item.labelI18n, locale)
  const entry = FEEDBACK_CRITERIA_I18N[item.key]
  return entry ? pickLocale(entry, locale) : (item.label ?? '')
}

export function localizeFeedbackTag(value, locale = customizeLocale.value) {
  if (!value) return value
  const raw = String(value)

  const direct = FEEDBACK_TAGS_I18N[raw]
  if (direct) return pickLocale(direct, locale)

  const topMatch = raw.match(/^Top:\s*(.+?)\s*\((\d+)\)$/)
  if (topMatch) {
    const [, tag, count] = topMatch
    const translated = FEEDBACK_TAGS_I18N[tag] ? pickLocale(FEEDBACK_TAGS_I18N[tag], locale) : tag
    return `${pickLocale(TOP_PREFIX_I18N, locale)}: ${translated} (${count})`
  }

  const countMatch = raw.match(/^(.+?)\s*\((\d+)\)$/)
  if (countMatch) {
    const [, tag, count] = countMatch
    const translated = FEEDBACK_TAGS_I18N[tag] ? pickLocale(FEEDBACK_TAGS_I18N[tag], locale) : tag
    return `${translated} (${count})`
  }

  return raw
}

export function localizeFeedbackDate(dateLabel, locale = customizeLocale.value) {
  if (!dateLabel) return ''
  const entry = FEEDBACK_DATES_I18N[dateLabel]
  return entry ? pickLocale(entry, locale) : dateLabel
}

export function localizeExtraFeedbackService(service, locale = customizeLocale.value) {
  const entry = EXTRA_FEEDBACK_SERVICES_I18N[service]
  return entry ? pickLocale(entry, locale) : null
}

export function localizeFeedbackCommentText(comment, locale = customizeLocale.value) {
  if (!comment) return ''
  if (comment.textI18n) return pickLocale(comment.textI18n, locale)
  return comment.text ?? ''
}

export const feedbackMonths = [
  {
    key: '2026-10',
    label: 'ตุลาคม 2026',
    labelI18n: FEEDBACK_MONTH_LABELS_I18N['2026-10'],
    totalReviews: 128,
    rows: [
      { staffId: 'maya', reviews: 16, avg: 4.84, accuracy: 4.9, fluency: 4.8, terminology: 4.7, punctuality: 4.9, topStrength: 'แปลแม่นยำ (12)', topImprovement: 'คำศัพท์เฉพาะทาง (2)' },
      { staffId: 'kai', reviews: 17, avg: 4.80, accuracy: 4.8, fluency: 4.8, terminology: 4.8, punctuality: 4.8, topStrength: 'สุภาพเป็นมืออาชีพ (12)', topImprovement: 'ความเร็วในการแปล (1)' },
      { staffId: 'iris', reviews: 14, avg: 4.76, accuracy: 4.8, fluency: 4.7, terminology: 4.8, punctuality: 4.8, topStrength: 'เข้าใจศัพท์เทคนิค (10)', topImprovement: null },
      { staffId: 'rosa', reviews: 14, avg: 4.71, accuracy: 4.7, fluency: 4.8, terminology: 4.5, punctuality: 4.8, topStrength: 'สื่อสารเป็นธรรมชาติ (10)', topImprovement: 'คำศัพท์เฉพาะทาง (2)' },
      { staffId: 'leah', reviews: 13, avg: 4.66, accuracy: 4.7, fluency: 4.6, terminology: 4.6, punctuality: 4.7, topStrength: 'ตรงต่อเวลา (9)', topImprovement: 'การเตรียมตัว (1)' },
      { staffId: 'theo', reviews: 12, avg: 4.62, accuracy: 4.6, fluency: 4.6, terminology: 4.5, punctuality: 4.8, topStrength: 'ตรงต่อเวลา (9)', topImprovement: 'คำศัพท์เฉพาะทาง (2)' },
      { staffId: 'nia', reviews: 12, avg: 4.54, accuracy: 4.5, fluency: 4.6, terminology: 4.4, punctuality: 4.7, topStrength: 'แก้ไขสถานการณ์ได้ดี (7)', topImprovement: 'คำศัพท์เฉพาะทาง (2)' },
      { staffId: 'leo', reviews: 11, avg: 4.38, accuracy: 4.4, fluency: 4.4, terminology: 4.2, punctuality: 4.5, topStrength: 'ตรงต่อเวลา (8)', topImprovement: 'ความเร็วในการแปล (3)' },
      { staffId: 'owen', reviews: 10, avg: 4.31, accuracy: 4.3, fluency: 4.3, terminology: 4.1, punctuality: 4.5, topStrength: 'สุภาพเป็นมืออาชีพ (6)', topImprovement: 'คำศัพท์เฉพาะทาง (3)' },
      { staffId: 'zara', reviews: 9, avg: 4.02, accuracy: 4.1, fluency: 4.0, terminology: 3.8, punctuality: 4.2, topStrength: 'สุภาพเป็นมืออาชีพ (5)', topImprovement: 'คำศัพท์เฉพาะทาง (3)' },
    ],
    summary: {
      avg: 4.62,
      accuracy: 4.64,
      fluency: 4.60,
      terminology: 4.45,
      punctuality: 4.79,
      topStrength: 'Top: แปลแม่นยำ (55)',
      topImprovement: 'Top: คำศัพท์เฉพาะทาง (16)',
    },
    criteria: [
      { key: 'punctuality', label: '4. ตรงต่อเวลาและมารยาท', score: 4.79 },
      { key: 'accuracy', label: '1. ความถูกต้องของเนื้อหา', score: 4.64 },
      { key: 'fluency', label: '2. ความคล่องแคล่วในการสื่อสาร', score: 4.60 },
      { key: 'terminology', label: '3. ความเข้าใจศัพท์เฉพาะทาง', score: 4.45 },
    ],
    topStrengthTags: [
      { label: 'แปลแม่นยำ', count: 55 },
      { label: 'ตรงต่อเวลา', count: 51 },
      { label: 'สุภาพเป็นมืออาชีพ', count: 44 },
      { label: 'เข้าใจศัพท์เทคนิค', count: 34 },
    ],
    topImprovementTags: [
      { label: 'คำศัพท์เฉพาะทาง', count: 16, urgent: true },
      { label: 'ความเร็วในการแปล', count: 9, urgent: false },
      { label: 'การเตรียมตัวก่อนประชุม', count: 6, urgent: false },
      { label: 'น้ำเสียงและชัดเจน', count: 3, urgent: false },
    ],
    comments: [
      {
        id: 'fb-oct-1',
        staffId: 'kai',
        service: 'ประชุมทีมวิศวกรรม',
        code: '#INT-2026-0761',
        score: 4.9,
        text: 'แปลศัพท์เทคนิคฝ่ายวิศวกรรมได้แม่นยำมาก ช่วยให้การตัดสินใจในห้องประชุมเดินหน้าได้เร็วครับ',
        textI18n: {
          th: 'แปลศัพท์เทคนิคฝ่ายวิศวกรรมได้แม่นยำมาก ช่วยให้การตัดสินใจในห้องประชุมเดินหน้าได้เร็วครับ',
          en: 'Translated engineering technical terms with high precision, helping the team reach decisions much faster.',
          ja: 'エンジニアリングの専門用語を非常に正確に訳していただき、会議での意思決定がスムーズに進みました。',
        },
        anonymous: false,
        evaluator: 'Morgan Tate',
        department: 'Engineering',
        dateLabel: '29 ต.ค.',
        strengthTag: 'เข้าใจศัพท์เทคนิค',
        improvementTag: null,
      },
      {
        id: 'fb-oct-2',
        staffId: 'maya',
        service: 'เจรจาสัญญาคู่ค้า',
        code: '#INT-2026-0754',
        score: 4.8,
        text: 'น้ำเสียงชัดเจน คุมจังหวะการแปลระหว่างสองฝ่ายได้อย่างเป็นธรรมชาติมากครับ',
        textI18n: {
          th: 'น้ำเสียงชัดเจน คุมจังหวะการแปลระหว่างสองฝ่ายได้อย่างเป็นธรรมชาติมากครับ',
          en: 'Clear voice and very natural pacing when mediating interpretation between both parties.',
          ja: '声が明瞭で、双方のやり取りのテンポをとても自然にコントロールしてくれました。',
        },
        anonymous: true,
        evaluator: null,
        department: 'Legal',
        dateLabel: '24 ต.ค.',
        strengthTag: 'แปลแม่นยำ',
        improvementTag: null,
      },
      {
        id: 'fb-oct-3',
        staffId: 'owen',
        service: 'ประชุมออนไลน์',
        code: '#INT-2026-0742',
        score: 4.2,
        text: 'เข้าประชุมตรงเวลาและสุภาพ หากเพิ่มความคุ้นเคยกับคำศัพท์เฉพาะสายขายจะดียิ่งขึ้นครับ',
        textI18n: {
          th: 'เข้าประชุมตรงเวลาและสุภาพ หากเพิ่มความคุ้นเคยกับคำศัพท์เฉพาะสายขายจะดียิ่งขึ้นครับ',
          en: 'Punctual and polite throughout. Greater familiarity with sales-specific terminology would make it even better.',
          ja: '時間厳守で丁寧な対応でした。営業特有の専門用語にさらに慣れていただけると一層良くなると思います。',
        },
        anonymous: false,
        evaluator: 'Tessa Chen',
        department: 'Sales',
        dateLabel: '18 ต.ค.',
        strengthTag: 'ตรงต่อเวลา',
        improvementTag: 'คำศัพท์เฉพาะทาง',
      },
      {
        id: 'fb-oct-4',
        staffId: 'zara',
        service: 'ตรวจเยี่ยมโรงงาน',
        code: '#INT-2026-0730',
        score: 3.9,
        text: 'อัธยาศัยดี แต่บางช่วงหน้างานเสียงดังและคำศัพท์เครื่องจักรเฉพาะทางยังมีสะดุดเล็กน้อย',
        textI18n: {
          th: 'อัธยาศัยดี แต่บางช่วงหน้างานเสียงดังและคำศัพท์เครื่องจักรเฉพาะทางยังมีสะดุดเล็กน้อย',
          en: 'Friendly attitude, though noisy shop-floor sections and specialized machinery terms caused a few hesitations.',
          ja: '人当たりは良いのですが、現場の騒音が大きい場面や機械の専門用語で少し詰まる箇所がありました。',
        },
        anonymous: true,
        evaluator: null,
        department: 'Operations',
        dateLabel: '12 ต.ค.',
        strengthTag: null,
        improvementTag: 'คำศัพท์เฉพาะทาง',
      },
    ],
  },
  {
    key: '2026-11',
    label: 'พฤศจิกายน 2026',
    labelI18n: FEEDBACK_MONTH_LABELS_I18N['2026-11'],
    totalReviews: 142,
    rows: [
      { staffId: 'maya', reviews: 18, avg: 4.88, accuracy: 4.9, fluency: 4.9, terminology: 4.7, punctuality: 5.0, topStrength: 'แปลแม่นยำ (14)', topImprovement: 'คำศัพท์เฉพาะทาง (2)' },
      { staffId: 'iris', reviews: 15, avg: 4.82, accuracy: 4.9, fluency: 4.8, terminology: 4.8, punctuality: 4.8, topStrength: 'เข้าใจศัพท์เทคนิค (11)', topImprovement: null },
      { staffId: 'kai', reviews: 19, avg: 4.78, accuracy: 4.8, fluency: 4.8, terminology: 4.7, punctuality: 4.8, topStrength: 'สุภาพเป็นมืออาชีพ (13)', topImprovement: 'ความเร็วในการแปล (2)' },
      { staffId: 'rosa', reviews: 16, avg: 4.75, accuracy: 4.8, fluency: 4.8, terminology: 4.5, punctuality: 4.9, topStrength: 'สื่อสารเป็นธรรมชาติ (12)', topImprovement: 'คำศัพท์เฉพาะทาง (2)' },
      { staffId: 'leah', reviews: 15, avg: 4.70, accuracy: 4.7, fluency: 4.7, terminology: 4.6, punctuality: 4.8, topStrength: 'ตรงต่อเวลา (11)', topImprovement: 'การเตรียมตัว (1)' },
      { staffId: 'theo', reviews: 14, avg: 4.65, accuracy: 4.7, fluency: 4.6, terminology: 4.5, punctuality: 4.8, topStrength: 'ตรงต่อเวลา (10)', topImprovement: 'คำศัพท์เฉพาะทาง (3)' },
      { staffId: 'nia', reviews: 13, avg: 4.58, accuracy: 4.6, fluency: 4.6, terminology: 4.4, punctuality: 4.7, topStrength: 'แก้ไขสถานการณ์ได้ดี (8)', topImprovement: 'คำศัพท์เฉพาะทาง (3)' },
      { staffId: 'leo', reviews: 12, avg: 4.42, accuracy: 4.5, fluency: 4.4, terminology: 4.2, punctuality: 4.6, topStrength: 'ตรงต่อเวลา (9)', topImprovement: 'ความเร็วในการแปล (4)' },
      { staffId: 'owen', reviews: 11, avg: 4.35, accuracy: 4.4, fluency: 4.3, terminology: 4.1, punctuality: 4.6, topStrength: 'สุภาพเป็นมืออาชีพ (7)', topImprovement: 'คำศัพท์เฉพาะทาง (4)' },
      { staffId: 'zara', reviews: 9, avg: 3.92, accuracy: 4.0, fluency: 3.8, terminology: 3.7, punctuality: 4.2, topStrength: 'สุภาพเป็นมืออาชีพ (5)', topImprovement: 'คำศัพท์เฉพาะทาง (4)' },
    ],
    summary: {
      avg: 4.68,
      accuracy: 4.69,
      fluency: 4.64,
      terminology: 4.47,
      punctuality: 4.85,
      topStrength: 'Top: แปลแม่นยำ (64)',
      topImprovement: 'Top: คำศัพท์เฉพาะทาง (18)',
    },
    criteria: [
      { key: 'punctuality', label: '4. ตรงต่อเวลาและมารยาท', score: 4.85 },
      { key: 'accuracy', label: '1. ความถูกต้องของเนื้อหา', score: 4.69 },
      { key: 'fluency', label: '2. ความคล่องแคล่วในการสื่อสาร', score: 4.64 },
      { key: 'terminology', label: '3. ความเข้าใจศัพท์เฉพาะทาง', score: 4.47 },
    ],
    topStrengthTags: [
      { label: 'แปลแม่นยำ', count: 64 },
      { label: 'ตรงต่อเวลา', count: 58 },
      { label: 'สุภาพเป็นมืออาชีพ', count: 51 },
      { label: 'เข้าใจศัพท์เทคนิค', count: 39 },
    ],
    topImprovementTags: [
      { label: 'คำศัพท์เฉพาะทาง', count: 18, urgent: true },
      { label: 'ความเร็วในการแปล', count: 11, urgent: false },
      { label: 'การเตรียมตัวก่อนประชุม', count: 7, urgent: false },
      { label: 'น้ำเสียงและชัดเจน', count: 4, urgent: false },
    ],
    comments: [
      {
        id: 'fb-nov-1',
        staffId: 'maya',
        service: 'ประชุมแผนการตลาด',
        code: '#INT-2026-0842',
        score: 4.8,
        text: 'ล่ามเตรียมตัวมาดีมาก เข้าใจสไลด์แผนการตลาด Q4 และช่วยสรุปประเด็นสำคัญกับคู่ค้าได้ชัดเจนครับ',
        textI18n: {
          th: 'ล่ามเตรียมตัวมาดีมาก เข้าใจสไลด์แผนการตลาด Q4 และช่วยสรุปประเด็นสำคัญกับคู่ค้าได้ชัดเจนครับ',
          en: 'Very well prepared—understood the Q4 marketing slides thoroughly and summarized key points clearly for our partner.',
          ja: '事前準備がとても丁寧で、Q4マーケティング計画のスライドをしっかり理解し、取引先へ要点を明確に伝えてくれました。',
        },
        anonymous: true,
        evaluator: null,
        department: 'Marketing',
        dateLabel: '24 พ.ย.',
        strengthTag: 'แปลแม่นยำ',
        improvementTag: 'คำศัพท์เฉพาะทาง',
      },
      {
        id: 'fb-nov-2',
        staffId: 'zara',
        service: 'ตรวจเยี่ยมสายการผลิต',
        code: '#INT-2026-0839',
        score: 3.8,
        text: 'สุภาพและให้ความร่วมมือดี แต่อยากให้ทบทวนคำศัพท์เทคนิคฝ่ายผลิตล่วงหน้าเพื่อลดการสะดุดระหว่างแปล',
        textI18n: {
          th: 'สุภาพและให้ความร่วมมือดี แต่อยากให้ทบทวนคำศัพท์เทคนิคฝ่ายผลิตล่วงหน้าเพื่อลดการสะดุดระหว่างแปล',
          en: 'Polite and cooperative, but reviewing production technical terms beforehand would help reduce pauses during interpretation.',
          ja: '丁寧で協力的でしたが、通訳中の途切れを減らすため、製造部門の技術用語を事前に予習していただけると助かります。',
        },
        anonymous: true,
        evaluator: null,
        department: 'Operations',
        dateLabel: '22 พ.ย.',
        strengthTag: null,
        improvementTag: 'คำศัพท์เฉพาะทาง',
      },
      {
        id: 'fb-nov-3',
        staffId: 'leo',
        service: 'ตรวจเยี่ยมโรงงาน',
        code: '#INT-2026-0835',
        score: 4.4,
        text: 'ตรงต่อเวลาและประสานงานหน้างานได้ดีมาก ถ้าเร่งจังหวะการสรุปช่วงถาม-ตอบได้อีกนิดจะสมบูรณ์แบบครับ',
        textI18n: {
          th: 'ตรงต่อเวลาและประสานงานหน้างานได้ดีมาก ถ้าเร่งจังหวะการสรุปช่วงถาม-ตอบได้อีกนิดจะสมบูรณ์แบบครับ',
          en: 'Punctual and great at on-site coordination. Slightly faster summarizing during Q&A would make it seamless.',
          ja: '時間厳守で現場での連携も素晴らしかったです。質疑応答のまとめのテンポがもう少し速ければ完璧です。',
        },
        anonymous: false,
        evaluator: 'Drew Adams',
        department: 'Operations',
        dateLabel: '23 พ.ย.',
        strengthTag: 'ตรงต่อเวลา',
        improvementTag: 'ความเร็วในการแปล',
      },
      {
        id: 'fb-nov-4',
        staffId: 'nia',
        service: 'เจรจาสัญญาคู่ค้า',
        code: '#INT-2026-0821',
        score: 4.6,
        text: 'คุมบรรยากาศการเจรจากับคู่ค้าได้ดี แก้ไขสถานการณ์เฉพาะหน้าได้คล่องแคล่วและเป็นมืออาชีพครับ',
        textI18n: {
          th: 'คุมบรรยากาศการเจรจากับคู่ค้าได้ดี แก้ไขสถานการณ์เฉพาะหน้าได้คล่องแคล่วและเป็นมืออาชีพครับ',
          en: 'Managed the negotiation tone with our partner well and handled unexpected turns smoothly and professionally.',
          ja: '取引先との交渉の雰囲気を上手に保ち、突発的な場面でもプロらしく柔軟に対応してくれました。',
        },
        anonymous: false,
        evaluator: 'Elena Rossi',
        department: 'Sales',
        dateLabel: '20 พ.ย.',
        strengthTag: 'แก้ไขสถานการณ์ได้ดี',
        improvementTag: 'คำศัพท์เฉพาะทาง',
      },
    ],
  },
]

export const defaultFeedbackMonthIndex = 1
