<script setup>
import { computed, ref, useId, watch } from 'vue'
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import Checkbox from 'primevue/checkbox'
import Rating from 'primevue/rating'
import Tag from 'primevue/tag'
import Textarea from 'primevue/textarea'
import { createTranslator, customizeLocale, pickLocale } from '../shared/customizeLocale.js'
import { getLocalizedMeetingService, staffAvatarStyle } from '../shared/scheduleHelpers.js'
import { sessionComment, sessionDateLabel, sessionDuration, sessionTimeRange } from './evaluationHelpers.js'

// === Props & Events ===
const props = defineProps({
  session: { type: Object, required: true },
  /** หัวข้อประเมินรายด้าน ({ id, title, description }[]) */
  criteria: { type: Array, required: true },
  /** ตัวเลือกสิ่งที่ควรปรับปรุง ({ id, label }[]) */
  improvementOptions: { type: Array, required: true },
  /** กำลังรอผลส่งแบบประเมินจาก API */
  submitting: { type: Boolean, default: false },
})

const emit = defineEmits(['submit', 'skip'])
const uid = useId()

const t = createTranslator('EvaluationFormCard')

const scores = ref({})
const selectedImprovements = ref([])
const comment = ref('')
const commentEdited = ref(false)
const anonymous = ref(true)

watch(
  () => props.session,
  next => {
    scores.value = { ...next.scores }
    selectedImprovements.value = [...next.improvements]
    comment.value = sessionComment(next)
    commentEdited.value = false
    anonymous.value = next.anonymous
  },
  { immediate: true },
)

watch(customizeLocale, () => {
  if (!commentEdited.value) comment.value = sessionComment(props.session)
})

const scoreOf = criterion => Number(scores.value[criterion.id]) || 0
const isComplete = computed(() => props.criteria.length > 0 && props.criteria.every(item => scoreOf(item) > 0))

// เฉลี่ยเฉพาะหัวข้อที่ให้คะแนนแล้ว
const overallScore = computed(() => {
  const rated = props.criteria.map(scoreOf).filter(value => value > 0)
  if (!rated.length) return 0
  const avg = rated.reduce((sum, value) => sum + value, 0) / rated.length
  return Number(avg.toFixed(1))
})

const overallBadge = computed(() => {
  const score = overallScore.value
  if (!score) return { label: t('badgeEmpty'), tone: 'neutral' }
  if (score >= 4.5) return { label: t('badgeExcellent', { score }), tone: 'pending' }
  if (score >= 3.5) return { label: t('badgeGood', { score }), tone: 'available' }
  if (score >= 2.5) return { label: t('badgeAverage', { score }), tone: 'primary' }
  return { label: t('badgeImprove', { score }), tone: 'leave' }
})

// วันที่ · เวลา (ระยะเวลา) · ห้อง · แผนก · รหัส (ข้ามช่องที่ API ไม่ได้ส่งมา)
const summaryParts = computed(() => {
  const { session } = props
  return [
    sessionDateLabel(session),
    `${sessionTimeRange(session)} (${sessionDuration(session)})`,
    session.room,
    session.department,
    session.code,
  ].filter(Boolean)
})

const isImprovementSelected = option => selectedImprovements.value.includes(option.id)

function toggleImprovement(option) {
  selectedImprovements.value = isImprovementSelected(option)
    ? selectedImprovements.value.filter(id => id !== option.id)
    : [...selectedImprovements.value, option.id]
}

function onCommentInput(val) {
  comment.value = val
  commentEdited.value = true
}

// ส่งเฉพาะหัวข้อและตัวเลือกที่ยังอยู่ในแบบประเมินปัจจุบัน
function submitForm() {
  if (!isComplete.value || props.submitting) return
  emit('submit', {
    id: props.session.id,
    isUpdate: props.session.evaluated,
    scores: Object.fromEntries(props.criteria.map(item => [item.id, scoreOf(item)])),
    improvements: props.improvementOptions.filter(isImprovementSelected).map(option => option.id),
    comment: comment.value.trim(),
    commentEdited: commentEdited.value,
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
          <template v-for="(part, index) in summaryParts" :key="part"><template v-if="index">&nbsp; · &nbsp;</template>{{ part }}</template>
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
        <div class="d-flex align-items-start gap-2 min-w-0">
          <span class="cz-section-icon" data-tone="pending" aria-hidden="true">
            <i class="bi bi-star-half"></i>
          </span>
          <div class="min-w-0">
            <h3 class="eval-heading fw-bold mb-1" style="font-size: 1rem">{{ t('formTitle') }}</h3>
            <p class="eval-muted mb-0" style="font-size: 0.75rem">
              {{ t('formSubtitle') }}
            </p>
          </div>
        </div>
        <Tag v-if="session.evaluated" :value="t('submittedTag')" class="status-pill px-3" data-tone="available" data-variant="soft" data-dot="false" />
      </div>

      <!-- ความพึงพอใจโดยรวม (คำนวณอัตโนมัติ) -->
      <div class="soft-box d-flex align-items-center justify-content-between flex-wrap gap-3 rounded-3 px-3 px-sm-4 py-3">
        <div class="d-flex align-items-start gap-2">
          <span class="cz-section-icon cz-section-icon-sm mt-1" data-tone="pending" aria-hidden="true">
            <i class="bi bi-award"></i>
          </span>
          <div>
            <div class="eval-heading fw-bold" style="font-size: 0.875rem">{{ t('overallTitle') }}</div>
            <div class="eval-muted mt-1" style="font-size: 0.75rem">{{ t('overallSubtitle') }}</div>
          </div>
        </div>
        <div class="d-flex flex-wrap align-items-center gap-3">
          <Rating :model-value="Math.round(overallScore)" readonly class="star-rating star-rating-lg" :aria-label="t('overallAria')">
            <template #onicon><i class="bi bi-star-fill star-on" aria-hidden="true"></i></template>
            <template #officon><i class="bi bi-star-fill star-off" aria-hidden="true"></i></template>
          </Rating>
          <Tag :value="overallBadge.label" class="status-pill px-4" :data-tone="overallBadge.tone" data-variant="soft" data-dot="false" />
        </div>
      </div>

      <!-- ประเมินรายด้าน -->
      <div>
        <div class="section-label d-flex align-items-center gap-2 mb-2">
          <i class="bi bi-ui-checks-grid text-primary" aria-hidden="true"></i>
          <span>{{ t('criteriaHeading') }}</span>
        </div>
        <div class="row g-3">
          <div v-for="(criterion, index) in criteria" :key="criterion.id" class="col-12 col-md-6">
            <div class="criterion-card h-100 rounded-3 px-3 py-3">
              <div class="eval-heading fw-semibold" style="font-size: 0.8rem">{{ index + 1 }}. {{ pickLocale(criterion.title) }}</div>
              <div class="eval-muted mt-1" style="font-size: 0.75rem">{{ pickLocale(criterion.description) }}</div>
              <div class="d-flex align-items-center gap-3 mt-3">
                <Rating v-model="scores[criterion.id]" class="star-rating" :aria-label="pickLocale(criterion.title)">
                  <template #onicon><i class="bi bi-star-fill star-on" aria-hidden="true"></i></template>
                  <template #officon><i class="bi bi-star-fill star-off" aria-hidden="true"></i></template>
                </Rating>
                <span class="eval-heading fw-bold text-nowrap" style="font-size: 0.8rem">{{ scoreOf(criterion) }} / 5</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- สิ่งที่ควรปรับปรุง -->
      <div>
        <div class="section-label d-flex align-items-center gap-2 mb-2">
          <i class="bi bi-lightbulb" style="color: var(--load-low-solid)" aria-hidden="true"></i>
          <span>{{ t('improvementsHeading') }}</span>
        </div>
        <div class="d-flex flex-wrap gap-2">
          <Button
            v-for="option in improvementOptions"
            :key="option.id"
            type="button"
            class="eval-chip"
            :data-selected="isImprovementSelected(option)"
            :aria-pressed="isImprovementSelected(option)"
            :label="isImprovementSelected(option) ? `✓ ${pickLocale(option.label)}` : pickLocale(option.label)"
            @click="toggleImprovement(option)"
          />
        </div>
      </div>

      <!-- ความคิดเห็นเพิ่มเติม (ตัวนับอักษรอยู่มุมขวาล่างของช่อง) -->
      <div>
        <label class="section-label d-flex align-items-center gap-2 mb-2" :for="`${uid}-comment`">
          <i class="bi bi-chat-left-text text-primary" aria-hidden="true"></i>
          <span>{{ t('commentHeading') }}</span>
        </label>
        <div class="position-relative">
          <Textarea
            :id="`${uid}-comment`"
            :model-value="comment"
            rows="5"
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
            :disabled="!isComplete"
            :loading="submitting"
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

/* แท็กสิ่งที่ควรปรับปรุง: ทรงแคปซูล เลือกแล้วเป็นสีเหลืองอำพันอ่อน */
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
.eval-chip[data-selected='true'].p-button {
  border-color: var(--load-low-border);
  background: var(--load-low-fill);
  color: var(--load-low-text);
  font-weight: 600;
}

.comment-box.p-textarea {
  min-height: 7.375rem;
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
