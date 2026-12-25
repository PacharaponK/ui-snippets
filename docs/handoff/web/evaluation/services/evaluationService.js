import api from '@/config/axios'   // เปลี่ยน path ให้ตรงกับไฟล์ axios config ของคุณ
import { toEvaluationSession } from './mappers/evaluationMapper.js'
import { toEvaluationForm } from './mappers/settingsMapper.js'   // ชุดเดียวกับหน้า Settings

export async function fetchEvaluation() {
  const [meetings, form] = await Promise.all([
    api.get('/my-meetings', { params: { status: 'completed' } }),
    api.get('/evaluation-form'),
  ])
  return {
    sessions: meetings.data.map(toEvaluationSession),
    ...toEvaluationForm(form.data),   // { criteria, improvements }
  }
}

export const evaluationActions = {
  async submitEvaluation({ id, isUpdate, scores, improvements, comment, anonymous }) {
    const body = {
      scores: Object.entries(scores).map(([criterionId, score]) => ({ criterion_id: Number(criterionId), score })),
      improvement_ids: improvements.map(Number),
      comment,
      is_anonymous: anonymous,
    }
    if (isUpdate) await api.put(`/bookings/${id}/evaluation`, body)
    else await api.post(`/bookings/${id}/evaluation`, body)
  },
}
