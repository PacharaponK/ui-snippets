import { formatServerUtcThaiTime, fromServerUtcToThaiDateKey } from '@/components/shared/dateUtils.js'

// การประชุมที่จบแล้ว 1 รายการ (evaluation เป็น null = ยังไม่ได้ประเมิน)
export function toEvaluationSession(row) {
  const evaluation = row.evaluation
  return {
    id: row.id,
    code: row.code,
    staff: { id: row.interpreter_id, name: row.interpreter_name },
    service: row.topic_name,
    department: row.department_name ?? '',
    room: row.location ?? '',
    dateKey: fromServerUtcToThaiDateKey(row.start_at),
    startTime: formatServerUtcThaiTime(row.start_at),
    endTime: formatServerUtcThaiTime(row.end_at),
    evaluated: Boolean(evaluation),
    // scores ใช้ id ของหัวข้อประเมินเป็น key เช่น { '1': 5, '2': 4 }
    scores: Object.fromEntries((evaluation?.scores ?? []).map(item => [String(item.criterion_id), item.score])),
    improvements: (evaluation?.improvement_ids ?? []).map(String),
    comment: evaluation?.comment ?? '',
    anonymous: evaluation?.is_anonymous ?? true,
  }
}
