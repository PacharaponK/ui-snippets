<script setup>
import { computed, ref, useId, watch } from 'vue'
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import Checkbox from 'primevue/checkbox'
import Rating from 'primevue/rating'
import Tag from 'primevue/tag'
import Textarea from 'primevue/textarea'
import { createTranslator, customizeLocale } from '../shared/customizeLocale.js'
import { getLocalizedMeetingService, staffAvatarStyle } from '../shared/scheduleData.js'
import {
  evaluationCriteria,
  improvementTags,
  localizeCriterionDescription,
  localizeCriterionTitle,
  localizeEvaluationTag,
  localizeSessionComment,
  localizeSessionDateLabel,
  localizeSessionDuration,
  strengthTags,
} from './evaluationSeedData.js'

// === Props & Events ===
const props = defineProps({
  session: { type: Object, required: true },
})

const emit = defineEmits(['submit', 'skip'])
const uid = useId()

const t = createTranslator({
  completedTag: { th: 'ประชุมเสร็จสิ้น', en: 'Completed', ja: '会議終了' },
  assignedInterpreter: { th: 'ล่ามผู้ปฏิบัติงาน', en: 'Assigned Interpreter', ja: '担当通訳者' },
  formTitle: {
    th: 'แบบประเมินคุณภาพการปฏิบัติงานของล่าม',
    en: 'Interpreter Performance Evaluation',
    ja: '通訳パフォーマンス評価フォーム',
  },
  formSubtitle: {
    th: 'กรุณาให้คะแนนตามความเป็นจริงเพื่อนำไปพัฒนาและประเมินผลงานพนักงาน',
    en: 'Please rate honestly to support coaching and performance reviews',
    ja: '今後の品質向上と人事評価のため、率直な評価をご入力ください',
  },
  submittedTag: { th: 'ส่งแบบประเมินแล้ว', en: 'Submitted', ja: '評価送信済み' },
  overallTitle: {
    th: 'ความพึงพอใจโดยรวม (คำนวณอัตโนมัติ)',
    en: 'Overall Satisfaction (Auto-calculated)',
    ja: '総合満足度（自動計算）',
  },
  overallSubtitle: {
    th: 'ค่าเฉลี่ยจากคะแนนประเมินรายด้านทั้ง 4 หัวข้อ',
    en: 'Average score across all 4 evaluation criteria',
    ja: '4つの評価項目の平均スコア',
  },
  overallAria: {
    th: 'คะแนนความพึงพอใจโดยรวม',
    en: 'Overall satisfaction score',
    ja: '総合満足度スコア',
  },
  badgeExcellent: { th: 'ดีมาก ({score} / 5)', en: 'Excellent ({score} / 5)', ja: '非常に良い ({score} / 5)' },
  badgeGood: { th: 'ดี ({score} / 5)', en: 'Good ({score} / 5)', ja: '良い ({score} / 5)' },
  badgeAverage: { th: 'ปานกลาง ({score} / 5)', en: 'Average ({score} / 5)', ja: '普通 ({score} / 5)' },
  badgeImprove: { th: 'ควรปรับปรุง ({score} / 5)', en: 'Needs improvement ({score} / 5)', ja: '要改善 ({score} / 5)' },
  criteriaHeading: {
    th: 'ประเมินรายด้าน (ใช้สำหรับวิเคราะห์ผลงานรายบุคคล)',
    en: 'Criteria Ratings (Used for individual performance analysis)',
    ja: '項目別評価（個人パフォーマンス分析に使用）',
  },
  strengthsHeading: {
    th: 'จุดเด่นที่ประทับใจ (เลือกได้หลายข้อ)',
    en: 'Key Strengths (Select all that apply)',
    ja: '良かった点（複数選択可）',
  },
  improvementsHeading: {
    th: 'สิ่งที่ควรปรับปรุง (ไม่บังคับ)',
    en: 'Areas to Improve (Optional)',
    ja: '改善してほしい点（任意）',
  },
  commentHeading: {
    th: 'ความคิดเห็นและข้อเสนอแนะเพิ่มเติมถึงผู้จัดการ (ไม่บังคับ)',
    en: 'Additional Comments & Suggestions for Manager (Optional)',
    ja: '管理者への追加コメント・ご提案（任意）',
  },
  commentPlaceholder: {
    th: 'ระบุข้อสังเกตหรือข้อเสนอแนะเพิ่มเติมเกี่ยวกับการทำงานของล่าม...',
    en: "Share observations or suggestions about the interpreter's performance...",
    ja: '通訳者の対応に関する気づきやご提案をご記入ください...',
  },
  anonymousLabel: {
    th: 'ส่งแบบประเมินแบบไม่ระบุตัวตน (ซ่อนชื่อผู้ประเมินและรหัสงานต่อทั้งล่ามและผู้จัดการ)',
    en: 'Submit anonymously (hides evaluator name and booking code from both interpreter and manager)',
    ja: '匿名で評価を送信する（通訳者・管理者の双方に評価者名と予約コードを非表示にします）',
  },
  skipBtn: { th: 'ข้ามไปงานถัดไป', en: 'Skip to Next', ja: '次の会議へスキップ' },
  updateBtn: { th: 'อัปเดตแบบประเมิน', en: 'Update Evaluation', ja: '評価を更新' },
  submitBtn: { th: 'ส่งแบบประเมิน', en: 'Submit Evaluation', ja: '評価を送信' },
})

const scores = ref({ ...props.session.scores })
const selectedStrengths = ref([...props.session.strengths])
const selectedImprovements = ref([...props.session.improvements])
const comment = ref(localizeSessionComment(props.session))
const commentEdited = ref(false)
const anonymous = ref(Boolean(props.session.anonymous))

watch(
  () => props.session,
  next => {
    scores.value = { ...next.scores }
    selectedStrengths.value = [...next.strengths]
    selectedImprovements.value = [...next.improvements]
    comment.value = localizeSessionComment(next)
    commentEdited.value = false
    anonymous.value = Boolean(next.anonymous)
  },
  { deep: true },
)

watch(customizeLocale, () => {
  if (!commentEdited.value) {
    comment.value = localizeSessionComment(props.session)
  }
})

const overallScore = computed(() => {
  const vals = evaluationCriteria.map(item => Number(scores.value[item.key]) || 0)
  const avg = vals.reduce((sum, value) => sum + value, 0) / vals.length
  return Number(avg.toFixed(1))
})

const overallBadge = computed(() => {
  const score = overallScore.value
  if (score >= 4.5) return { label: t('badgeExcellent', { score }), tone: 'pending' }
  if (score >= 3.5) return { label: t('badgeGood', { score }), tone: 'available' }
  if (score >= 2.5) return { label: t('badgeAverage', { score }), tone: 'primary' }
  return { label: t('badgeImprove', { score }), tone: 'leave' }
})

function toggleTag(listRef, tag) {
  const index = listRef.value.indexOf(tag)
  if (index === -1) {
    listRef.value.push(tag)
  } else {
    listRef.value.splice(index, 1)
  }
}

function onCommentInput(val) {
  comment.value = val
  commentEdited.value = true
}

function submitForm() {
  emit('submit', {
    id: props.session.id,
    scores: { ...scores.value },
    strengths: [...selectedStrengths.value],
    improvements: [...selectedImprovements.value],
    comment: comment.value.trim(),
    commentCustom: commentEdited.value,
    anonymous: anonymous.value,
  })
}
</script>

<template>
  <div class="d-grid gap-3">
    <!-- Session Summary Card -->
    <div class="evaluation-summary-card eval-card d-flex align-items-center justify-content-between flex-wrap gap-3 px-3 px-sm-4 py-3">
      <div class="min-w-0">
        <div class="d-flex align-items-center flex-wrap gap-2">
          <h2 class="eval-heading fw-bold mb-0" style="font-size: 1.06rem">
            {{ getLocalizedMeetingService(session.service) }}
          </h2>
          <Tag :value="t('completedTag')" class="status-pill px-3" data-tone="available" data-variant="soft" data-dot="false" />
        </div>
        <div class="eval-muted mt-2" style="font-size: 0.75rem">
          {{ localizeSessionDateLabel(session) }}&nbsp; · &nbsp;{{ session.timeRange }} ({{ localizeSessionDuration(session) }})&nbsp; · &nbsp;{{ session.room }}&nbsp; · &nbsp;{{ session.department }}&nbsp; · &nbsp;{{ session.code }}
        </div>
      </div>

      <div class="soft-box d-flex align-items-center gap-2 rounded-3 px-3 py-2" style="min-width: min(16.5rem, 100%); max-width: 100%">
        <Avatar
          :label="session.staff.initials"
          shape="circle"
          class="staff-avatar"
          :style="{ ...staffAvatarStyle(session.staff, '2.25rem', '0.75rem'), '--avatar-ring': 'transparent' }"
        />
        <div>
          <div class="eval-muted fw-medium" style="font-size: 0.66rem">{{ t('assignedInterpreter') }}</div>
          <div class="eval-heading fw-bold" style="font-size: 0.78rem">{{ session.staff.name }}</div>
        </div>
      </div>
    </div>

    <!-- Evaluation Form Card -->
    <form class="evaluation-form-card eval-card d-grid gap-3 p-3 p-xl-4" @submit.prevent="submitForm">
      <div class="eval-divider d-flex align-items-start justify-content-between flex-wrap gap-2 pb-3 border-bottom">
        <div>
          <h3 class="eval-heading fw-bold mb-1" style="font-size: 1rem">{{ t('formTitle') }}</h3>
          <p class="eval-muted mb-0" style="font-size: 0.75rem">
            {{ t('formSubtitle') }}
          </p>
        </div>
        <Tag v-if="session.evaluated" :value="t('submittedTag')" class="status-pill px-3" data-tone="available" data-variant="soft" data-dot="false" />
      </div>

      <!-- ความพึงพอใจโดยรวม (คำนวณอัตโนมัติ) -->
      <div class="soft-box d-flex align-items-center justify-content-between flex-wrap gap-3 rounded-3 px-3 px-sm-4 py-3">
        <div>
          <div class="eval-heading fw-bold" style="font-size: 0.875rem">{{ t('overallTitle') }}</div>
          <div class="eval-muted mt-1" style="font-size: 0.75rem">{{ t('overallSubtitle') }}</div>
        </div>
        <div class="d-flex flex-wrap align-items-center gap-3">
          <Rating :model-value="Math.round(overallScore)" readonly class="star-rating star-rating-lg" :aria-label="t('overallAria')">
            <template #onicon><i class="bi bi-star-fill star-on" aria-hidden="true"></i></template>
            <template #officon><i class="bi bi-star-fill star-off" aria-hidden="true"></i></template>
          </Rating>
          <Tag :value="overallBadge.label" class="status-pill px-4" :data-tone="overallBadge.tone" data-variant="soft" data-dot="false" />
        </div>
      </div>

      <!-- ประเมินรายด้าน 4 หัวข้อ -->
      <div>
        <div class="section-label mb-2">{{ t('criteriaHeading') }}</div>
        <div class="row g-3">
          <div v-for="criterion in evaluationCriteria" :key="criterion.key" class="col-12 col-md-6">
            <div class="criterion-card h-100 rounded-3 px-3 py-3">
              <div class="eval-heading fw-semibold" style="font-size: 0.8rem">{{ localizeCriterionTitle(criterion) }}</div>
              <div class="eval-muted mt-1" style="font-size: 0.75rem">{{ localizeCriterionDescription(criterion) }}</div>
              <div class="d-flex align-items-center gap-3 mt-3">
                <Rating v-model="scores[criterion.key]" class="star-rating" :aria-label="localizeCriterionTitle(criterion)">
                  <template #onicon><i class="bi bi-star-fill star-on" aria-hidden="true"></i></template>
                  <template #officon><i class="bi bi-star-fill star-off" aria-hidden="true"></i></template>
                </Rating>
                <span class="eval-heading fw-bold text-nowrap" style="font-size: 0.8rem">{{ scores[criterion.key] }} / 5</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- จุดเด่นที่ประทับใจ -->
      <div>
        <div class="section-label mb-2">{{ t('strengthsHeading') }}</div>
        <div class="d-flex flex-wrap gap-2">
          <Button
            v-for="tag in strengthTags"
            :key="tag"
            type="button"
            class="eval-chip"
            data-tone="primary"
            :data-selected="selectedStrengths.includes(tag)"
            :aria-pressed="selectedStrengths.includes(tag)"
            :label="selectedStrengths.includes(tag) ? `✓ ${localizeEvaluationTag(tag)}` : localizeEvaluationTag(tag)"
            @click="toggleTag(selectedStrengths, tag)"
          />
        </div>
      </div>

      <!-- สิ่งที่ควรปรับปรุง -->
      <div>
        <div class="section-label mb-2">{{ t('improvementsHeading') }}</div>
        <div class="d-flex flex-wrap gap-2">
          <Button
            v-for="tag in improvementTags"
            :key="tag"
            type="button"
            class="eval-chip"
            data-tone="warn"
            :data-selected="selectedImprovements.includes(tag)"
            :aria-pressed="selectedImprovements.includes(tag)"
            :label="selectedImprovements.includes(tag) ? `✓ ${localizeEvaluationTag(tag)}` : localizeEvaluationTag(tag)"
            @click="toggleTag(selectedImprovements, tag)"
          />
        </div>
      </div>

      <!-- ความคิดเห็นเพิ่มเติม (ตัวนับอักษรอยู่มุมขวาล่างของช่อง) -->
      <div>
        <label class="section-label d-block mb-2" :for="`${uid}-comment`">
          {{ t('commentHeading') }}
        </label>
        <div class="position-relative">
          <Textarea
            :id="`${uid}-comment`"
            :model-value="comment"
            rows="3"
            maxlength="500"
            fluid
            class="comment-box"
            :aria-describedby="`${uid}-count`"
            :placeholder="t('commentPlaceholder')"
            @update:model-value="onCommentInput"
          />
          <span :id="`${uid}-count`" class="comment-count position-absolute">{{ comment.length }} / 500</span>
        </div>
      </div>

      <div class="eval-divider d-flex align-items-center justify-content-between flex-wrap gap-3 pt-3 border-top">
        <label :for="`${uid}-anon`" class="eval-body d-flex align-items-center gap-2 mb-0" style="font-size: 0.75rem; cursor: pointer">
          <Checkbox v-model="anonymous" :input-id="`${uid}-anon`" binary />
          <span>{{ t('anonymousLabel') }}</span>
        </label>

        <div class="d-flex flex-wrap align-items-center gap-2">
          <Button type="button" class="btn-plain footer-button" style="min-width: 8.5rem" :label="t('skipBtn')" @click="emit('skip')" />
          <Button
            type="submit"
            class="footer-button"
            style="min-width: 9.5rem"
            :label="session.evaluated ? t('updateBtn') : t('submitBtn')"
          />
        </div>
      </div>
    </form>
  </div>
</template>

<style scoped>
.eval-card { border: 1px solid var(--cz-border); border-radius: 0.75rem; background: var(--cz-bg); }
.soft-box { border: 1px solid var(--cz-border); background: var(--cz-bg-subtle); }
.criterion-card { border: 1px solid var(--cz-border); background: var(--cz-bg); }
.eval-divider { border-color: var(--cz-border) !important; }
.eval-heading { color: var(--cz-text); }
.eval-body { color: var(--cz-text-body); }
.eval-muted { color: var(--cz-text-muted); }
.section-label { color: var(--cz-text); font-size: 0.8rem; font-weight: 600; }

/* ดาวสีเหลืองอำพัน (#f59e0b) ดาวที่ยังไม่เลือกเป็นโทนอ่อน */
.star-rating.p-rating { gap: 0.3rem; }
.star-rating .bi { display: block; font-size: 1.2rem; line-height: 1; }
.star-rating-lg .bi { font-size: 1.6rem; }
.star-on { color: #f59e0b; }
.star-off { color: var(--cz-border-strong); }

/* แท็กจุดเด่น/ข้อปรับปรุง: ทรงแคปซูล เลือกแล้วเป็นสี soft ตามโทน */
.eval-chip.p-button {
  min-height: 2rem;
  padding: 0.3rem 0.9rem;
  border: 1px solid var(--cz-border);
  border-radius: 999px;
  background: var(--cz-bg);
  color: var(--cz-text-body);
  font-size: 0.75rem;
  font-weight: 500;
}
.eval-chip.p-button:not(:disabled):hover {
  border-color: var(--cz-border-strong);
  background: var(--cz-bg-hover);
  color: var(--cz-text);
}
.eval-chip[data-tone='primary'][data-selected='true'].p-button {
  border-color: var(--cz-accent-border);
  background: var(--cz-accent-soft);
  color: var(--cz-accent-text);
  font-weight: 600;
}
.eval-chip[data-tone='warn'][data-selected='true'].p-button {
  border-color: var(--load-low-border);
  background: var(--load-low-fill);
  color: var(--load-low-text);
  font-weight: 600;
}

.comment-box.p-textarea {
  min-height: 4.875rem;
  padding-bottom: 1.6rem;
  border-color: var(--cz-border-strong);
  border-radius: 0.5rem;
  background: var(--cz-bg-subtle);
  color: var(--cz-text);
  font-size: 0.75rem;
  resize: none;
}
.comment-count { right: 0.9rem; bottom: 0.55rem; color: var(--cz-text-subtle); font-size: 0.69rem; pointer-events: none; }

.footer-button.p-button { min-height: 2.5rem; border-radius: 0.5rem; font-size: 0.8rem; font-weight: 600; }
</style>
