<script setup>
import { computed, ref, useId, watch } from 'vue'
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import Checkbox from 'primevue/checkbox'
import Rating from 'primevue/rating'
import Tag from 'primevue/tag'
import Textarea from 'primevue/textarea'
import { staffAvatarStyle } from '../shared/scheduleData'
import { evaluationCriteria, improvementTags, strengthTags } from './evaluationSeedData'

// === Props & Events ===
const props = defineProps({
  session: { type: Object, required: true },
})

const emit = defineEmits(['submit', 'skip'])
const uid = useId()

const scores = ref({ ...props.session.scores })
const selectedStrengths = ref([...props.session.strengths])
const selectedImprovements = ref([...props.session.improvements])
const comment = ref(props.session.comment || '')
const anonymous = ref(Boolean(props.session.anonymous))

watch(
  () => props.session,
  next => {
    scores.value = { ...next.scores }
    selectedStrengths.value = [...next.strengths]
    selectedImprovements.value = [...next.improvements]
    comment.value = next.comment || ''
    anonymous.value = Boolean(next.anonymous)
  },
  { deep: true },
)

const overallScore = computed(() => {
  const vals = evaluationCriteria.map(item => Number(scores.value[item.key]) || 0)
  const avg = vals.reduce((sum, value) => sum + value, 0) / vals.length
  return Number(avg.toFixed(1))
})

const overallBadge = computed(() => {
  if (overallScore.value >= 4.5) return { label: `ดีมาก (${overallScore.value} / 5)`, tone: 'pending' }
  if (overallScore.value >= 3.5) return { label: `ดี (${overallScore.value} / 5)`, tone: 'available' }
  if (overallScore.value >= 2.5) return { label: `ปานกลาง (${overallScore.value} / 5)`, tone: 'primary' }
  return { label: `ควรปรับปรุง (${overallScore.value} / 5)`, tone: 'leave' }
})

function toggleTag(listRef, tag) {
  const index = listRef.value.indexOf(tag)
  if (index === -1) {
    listRef.value.push(tag)
  } else {
    listRef.value.splice(index, 1)
  }
}

function submitForm() {
  emit('submit', {
    id: props.session.id,
    scores: { ...scores.value },
    strengths: [...selectedStrengths.value],
    improvements: [...selectedImprovements.value],
    comment: comment.value.trim(),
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
          <h2 class="fw-bold mb-0" style="color: #0f172a; font-size: 1.06rem">{{ session.service }}</h2>
          <Tag value="ประชุมเสร็จสิ้น" class="status-pill px-3" data-tone="available" data-variant="soft" data-dot="false" style="--pill-fill: #f0fdf4; --pill-text: #15803d" />
        </div>
        <div class="mt-2" style="color: #64748b; font-size: 0.75rem">
          {{ session.dateLabel }}&nbsp; · &nbsp;{{ session.timeRange }} ({{ session.duration }})&nbsp; · &nbsp;{{ session.room }}&nbsp; · &nbsp;{{ session.department }}&nbsp; · &nbsp;{{ session.code }}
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
          <div class="fw-medium" style="color: #64748b; font-size: 0.66rem">ล่ามผู้ปฏิบัติงาน</div>
          <div class="fw-bold" style="color: #0f172a; font-size: 0.78rem">{{ session.staff.name }}</div>
        </div>
      </div>
    </div>

    <!-- Evaluation Form Card -->
    <form class="evaluation-form-card eval-card d-grid gap-3 p-3 p-xl-4" @submit.prevent="submitForm">
      <div class="d-flex align-items-start justify-content-between flex-wrap gap-2 pb-3 border-bottom" style="border-color: #e2e8f0 !important">
        <div>
          <h3 class="fw-bold mb-1" style="color: #0f172a; font-size: 1rem">แบบประเมินคุณภาพการปฏิบัติงานของล่าม</h3>
          <p class="mb-0" style="color: #64748b; font-size: 0.75rem">
            กรุณาให้คะแนนตามความเป็นจริงเพื่อนำไปพัฒนาและประเมินผลงานพนักงาน
          </p>
        </div>
        <Tag v-if="session.evaluated" value="ส่งแบบประเมินแล้ว" class="status-pill px-3" data-tone="available" data-variant="soft" data-dot="false" />
      </div>

      <!-- ความพึงพอใจโดยรวม (คำนวณอัตโนมัติ) -->
      <div class="soft-box d-flex align-items-center justify-content-between flex-wrap gap-3 rounded-3 px-3 px-sm-4 py-3">
        <div>
          <div class="fw-bold" style="color: #0f172a; font-size: 0.875rem">ความพึงพอใจโดยรวม (คำนวณอัตโนมัติ)</div>
          <div class="mt-1" style="color: #64748b; font-size: 0.75rem">ค่าเฉลี่ยจากคะแนนประเมินรายด้านทั้ง 4 หัวข้อ</div>
        </div>
        <div class="d-flex flex-wrap align-items-center gap-3">
          <Rating :model-value="Math.round(overallScore)" readonly class="star-rating star-rating-lg" aria-label="คะแนนความพึงพอใจโดยรวม">
            <template #onicon><i class="bi bi-star-fill star-on" aria-hidden="true"></i></template>
            <template #officon><i class="bi bi-star-fill star-off" aria-hidden="true"></i></template>
          </Rating>
          <Tag :value="overallBadge.label" class="status-pill px-4" :data-tone="overallBadge.tone" data-variant="soft" data-dot="false" />
        </div>
      </div>

      <!-- ประเมินรายด้าน 4 หัวข้อ -->
      <div>
        <div class="section-label mb-2">ประเมินรายด้าน (ใช้สำหรับวิเคราะห์ผลงานรายบุคคล)</div>
        <div class="row g-3">
          <div v-for="criterion in evaluationCriteria" :key="criterion.key" class="col-12 col-md-6">
            <div class="criterion-card h-100 rounded-3 px-3 py-3">
              <div class="fw-semibold" style="color: #0f172a; font-size: 0.8rem">{{ criterion.title }}</div>
              <div class="mt-1" style="color: #64748b; font-size: 0.75rem">{{ criterion.description }}</div>
              <div class="d-flex align-items-center gap-3 mt-3">
                <Rating v-model="scores[criterion.key]" class="star-rating" :aria-label="criterion.title">
                  <template #onicon><i class="bi bi-star-fill star-on" aria-hidden="true"></i></template>
                  <template #officon><i class="bi bi-star-fill star-off" aria-hidden="true"></i></template>
                </Rating>
                <span class="fw-bold text-nowrap" style="color: #0f172a; font-size: 0.8rem">{{ scores[criterion.key] }} / 5</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- จุดเด่นที่ประทับใจ -->
      <div>
        <div class="section-label mb-2">จุดเด่นที่ประทับใจ (เลือกได้หลายข้อ)</div>
        <div class="d-flex flex-wrap gap-2">
          <Button
            v-for="tag in strengthTags"
            :key="tag"
            type="button"
            class="eval-chip"
            data-tone="primary"
            :data-selected="selectedStrengths.includes(tag)"
            :aria-pressed="selectedStrengths.includes(tag)"
            :label="selectedStrengths.includes(tag) ? `✓ ${tag}` : tag"
            @click="toggleTag(selectedStrengths, tag)"
          />
        </div>
      </div>

      <!-- สิ่งที่ควรปรับปรุง -->
      <div>
        <div class="section-label mb-2">สิ่งที่ควรปรับปรุง (ไม่บังคับ)</div>
        <div class="d-flex flex-wrap gap-2">
          <Button
            v-for="tag in improvementTags"
            :key="tag"
            type="button"
            class="eval-chip"
            data-tone="warn"
            :data-selected="selectedImprovements.includes(tag)"
            :aria-pressed="selectedImprovements.includes(tag)"
            :label="selectedImprovements.includes(tag) ? `✓ ${tag}` : tag"
            @click="toggleTag(selectedImprovements, tag)"
          />
        </div>
      </div>

      <!-- ความคิดเห็นเพิ่มเติม (ตัวนับอักษรอยู่มุมขวาล่างของช่อง) -->
      <div>
        <label class="section-label d-block mb-2" :for="`${uid}-comment`">
          ความคิดเห็นและข้อเสนอแนะเพิ่มเติมถึงผู้จัดการ (ไม่บังคับ)
        </label>
        <div class="position-relative">
          <Textarea
            :id="`${uid}-comment`"
            v-model="comment"
            rows="3"
            maxlength="500"
            fluid
            class="comment-box"
            :aria-describedby="`${uid}-count`"
            placeholder="ระบุข้อสังเกตหรือข้อเสนอแนะเพิ่มเติมเกี่ยวกับการทำงานของล่าม..."
          />
          <span :id="`${uid}-count`" class="comment-count position-absolute">{{ comment.length }} / 500</span>
        </div>
      </div>

      <div class="d-flex align-items-center justify-content-between flex-wrap gap-3 pt-3 border-top" style="border-color: #e2e8f0 !important">
        <label :for="`${uid}-anon`" class="d-flex align-items-center gap-2 mb-0" style="color: #475569; font-size: 0.75rem; cursor: pointer">
          <Checkbox v-model="anonymous" :input-id="`${uid}-anon`" binary />
          <span>ส่งแบบประเมินแบบไม่ระบุตัวตน (ซ่อนชื่อผู้ประเมินและรหัสงานต่อทั้งล่ามและผู้จัดการ)</span>
        </label>

        <div class="d-flex flex-wrap align-items-center gap-2">
          <Button type="button" class="btn-plain footer-button" style="min-width: 8.5rem" label="ข้ามไปงานถัดไป" @click="emit('skip')" />
          <Button
            type="submit"
            class="footer-button"
            style="min-width: 9.5rem"
            :label="session.evaluated ? 'อัปเดตแบบประเมิน' : 'ส่งแบบประเมิน'"
          />
        </div>
      </div>
    </form>
  </div>
</template>

<style scoped>
.eval-card { border: 1px solid #e2e8f0; border-radius: 0.75rem; background: #fff; }
.soft-box { border: 1px solid #e2e8f0; background: #f8fafc; }
.criterion-card { border: 1px solid #e2e8f0; background: #fff; }
.section-label { color: #0f172a; font-size: 0.8rem; font-weight: 600; }

/* ดาวสีเหลืองอำพัน (#f59e0b) ดาวที่ยังไม่เลือกเป็น #cbd5e1 */
.star-rating.p-rating { gap: 0.3rem; }
.star-rating .bi { display: block; font-size: 1.2rem; line-height: 1; }
.star-rating-lg .bi { font-size: 1.6rem; }
.star-on { color: #f59e0b; }
.star-off { color: #cbd5e1; }

/* แท็กจุดเด่น/ข้อปรับปรุง: ทรงแคปซูล เลือกแล้วเป็นสี soft ตามโทน */
.eval-chip.p-button {
  min-height: 2rem;
  padding: 0.3rem 0.9rem;
  border: 1px solid #e2e8f0;
  border-radius: 999px;
  background: #fff;
  color: #475569;
  font-size: 0.75rem;
  font-weight: 500;
}
.eval-chip.p-button:not(:disabled):hover { border-color: #cbd5e1; background: #f8fafc; color: #334155; }
.eval-chip[data-tone='primary'][data-selected='true'].p-button { border-color: #c7d2fe; background: #eef2ff; color: #4338ca; font-weight: 600; }
.eval-chip[data-tone='warn'][data-selected='true'].p-button { border-color: #fde68a; background: #fffbeb; color: #b45309; font-weight: 600; }

.comment-box.p-textarea { min-height: 4.875rem; padding-bottom: 1.6rem; border-color: #cbd5e1; border-radius: 0.5rem; color: #334155; font-size: 0.75rem; resize: none; }
.comment-count { right: 0.9rem; bottom: 0.55rem; color: #94a3b8; font-size: 0.69rem; pointer-events: none; }

.footer-button.p-button { min-height: 2.5rem; border-radius: 0.5rem; font-size: 0.8rem; font-weight: 600; }
</style>
