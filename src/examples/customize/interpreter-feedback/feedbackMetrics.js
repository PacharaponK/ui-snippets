// === Pure helpers สำหรับสรุปผลประเมินล่าม (ไม่มี state, ทดสอบได้ตรงๆ) ===

/**
 * แปลงคะแนนเฉลี่ยเป็นโทนสี: high (≥ 4.5 เขียว) · mid (4.0–4.4 เหลืองอำพัน) · low (< 4.0 แดง)
 * @param {number} score
 * @returns {'high'|'mid'|'low'}
 */
export function scoreTone(score) {
  if (score >= 4.5) return 'high'
  if (score >= 4.0) return 'mid'
  return 'low'
}

// ใช้ซ้ำคลาสและ CSS variables จาก shared/tokens.css
export const scoreToneMeta = {
  high: { label: 'ดีมาก', className: 'tone-load-normal', solid: 'var(--load-normal-solid)' },
  mid: { label: 'ดี', className: 'tone-load-low', solid: 'var(--load-low-solid)' },
  low: { label: 'ติดตาม', className: 'tone-load-high', solid: 'var(--load-high-solid)' },
}

export function formatCommentMeta(comment) {
  const who = comment.anonymous
    ? `ไม่ระบุตัวตน (${comment.department})`
    : `${comment.evaluator} (${comment.department})`
  return `ผู้ประเมิน: ${who} · ${comment.dateLabel}`
}

export function formatCommentContext(comment) {
  return comment.anonymous ? `· ${comment.service}` : `· ${comment.service} (${comment.code})`
}

function csvEscape(value) {
  const text = String(value ?? '')
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

/**
 * สร้าง CSV (UTF-8 BOM) ของตารางสรุปผลประเมินรายบุคคลประจำเดือน
 */
export function buildFeedbackCsv(month, staffById) {
  const header = ['ล่าม', 'จำนวนรีวิว', 'คะแนนเฉลี่ย', 'เนื้อหา', 'สื่อสาร', 'ศัพท์', 'ตรงเวลา', 'จุดเด่นหลัก', 'ควรปรับปรุง']
  const body = month.rows.map(row => [
    staffById[row.staffId]?.name ?? row.staffId,
    row.reviews,
    row.avg.toFixed(2),
    row.accuracy.toFixed(1),
    row.fluency.toFixed(1),
    row.terminology.toFixed(1),
    row.punctuality.toFixed(1),
    row.topStrength,
    row.topImprovement ?? 'ไม่มีประเด็น',
  ])
  const footer = [
    `เฉลี่ยทั้งทีม (${month.rows.length} ล่าม)`,
    month.totalReviews,
    month.summary.avg.toFixed(2),
    month.summary.accuracy.toFixed(2),
    month.summary.fluency.toFixed(2),
    month.summary.terminology.toFixed(2),
    month.summary.punctuality.toFixed(2),
    month.summary.topStrength,
    month.summary.topImprovement,
  ]
  return `\uFEFF${[header, ...body, footer].map(line => line.map(csvEscape).join(',')).join('\n')}`
}
