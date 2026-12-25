import { fromServerUtcToThaiDateKey } from '@/components/shared/dateUtils.js'

// กราฟและตารางใช้ 4 ด้านนี้เสมอ: จับคู่กับ id หัวข้อประเมินใน DB ของคุณ
const ASPECTS = { accuracy: 1, fluency: 2, terminology: 3, punctuality: 4 }

function toAspectScores(scores) {
  return Object.fromEntries(
    Object.entries(ASPECTS).map(([key, criterionId]) => [key, scores.find(item => item.criterion_id === criterionId)?.avg ?? 0]),
  )
}

// คะแนนรายเดือนเรียงตาม months (เดือนที่ไม่มีแบบประเมิน = null)
function toMonthly(months, rows) {
  const byMonth = Object.fromEntries(rows.map(row => [row.month, { avg: row.avg, ...toAspectScores(row.scores) }]))
  return Object.fromEntries(
    ['avg', ...Object.keys(ASPECTS)].map(key => [key, months.map(month => byMonth[month]?.[key] ?? null)]),
  )
}

export function toFeedbackPeriod(months, data) {
  return {
    months,   // ['2026-07', …, '2026-12']
    monthlyAvg: months.map(month => data.team_monthly.find(row => row.month === month)?.avg ?? null),
    improvements: data.improvements,   // [{ label, count }]
    rows: data.interpreters.map(row => ({
      staffId: row.interpreter_id,
      staffName: row.full_name,
      reviews: row.review_count,
      avg: row.avg,
      ...toAspectScores(row.scores),
      improvements: row.improvements,
      monthly: toMonthly(months, row.monthly),
    })),
    comments: data.comments.map(row => ({   // เรียงใหม่ไปเก่า
      id: row.id,
      staffId: row.interpreter_id,
      service: row.topic_name,
      code: row.booking_code,
      score: row.avg,
      text: row.comment,
      anonymous: row.is_anonymous,
      evaluator: row.is_anonymous ? null : row.evaluator_name,
      department: row.department_name ?? '',
      date: fromServerUtcToThaiDateKey(row.created_at),
      improvement: row.improvement_label ?? null,
    })),
  }
}
