<script setup>
import { computed, ref, useId, watch } from 'vue'
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import Card from 'primevue/card'
import Checkbox from 'primevue/checkbox'
import Divider from 'primevue/divider'
import Rating from 'primevue/rating'
import Tag from 'primevue/tag'
import Textarea from 'primevue/textarea'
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
  if (overallScore.value >= 4.5) return { label: `ดีมาก (${overallScore.value} / 5)`, severity: 'warn' }
  if (overallScore.value >= 3.5) return { label: `ดี (${overallScore.value} / 5)`, severity: 'success' }
  if (overallScore.value >= 2.5) return { label: `ปานกลาง (${overallScore.value} / 5)`, severity: 'info' }
  return { label: `ควรปรับปรุง (${overallScore.value} / 5)`, severity: 'danger' }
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
    <Card class="evaluation-summary-card border shadow-none" :pt="{ body: { class: 'p-3' } }">
      <template #content>
        <div class="d-flex align-items-center justify-content-between flex-wrap gap-3">
          <div>
            <div class="d-flex align-items-center flex-wrap gap-2">
              <h2 class="fs-5 fw-bold mb-0">{{ session.service }}</h2>
              <Tag value="ประชุมเสร็จสิ้น" severity="success" rounded />
            </div>
            <div class="small text-body-secondary mt-1">
              {{ session.dateLabel }} · {{ session.timeRange }} ({{ session.duration }}) · {{ session.room }} · {{ session.department }} · {{ session.code }}
            </div>
          </div>

          <div class="d-flex align-items-center gap-2 rounded-3 border bg-body-tertiary px-3 py-2">
            <Avatar
              :label="session.staff.initials"
              shape="circle"
              :style="{ width: '2rem', height: '2rem', fontSize: '0.72rem', fontWeight: '700', backgroundColor: session.staff.color, color: session.staff.textColor }"
            />
            <div>
              <div class="text-body-secondary" style="font-size: 0.68rem">ล่ามผู้ปฏิบัติงาน</div>
              <div class="small fw-bold">{{ session.staff.name }}</div>
            </div>
          </div>
        </div>
      </template>
    </Card>

    <!-- Evaluation Form Card -->
    <Card class="evaluation-form-card border shadow-none" :pt="{ body: { class: 'p-3 p-md-4' } }">
      <template #content>
        <form class="d-grid gap-3" @submit.prevent="submitForm">
          <div class="d-flex align-items-start justify-content-between flex-wrap gap-2">
            <div>
              <h3 class="fs-6 fw-bold mb-1">แบบประเมินคุณภาพการปฏิบัติงานของล่าม</h3>
              <p class="small text-body-secondary mb-0">
                กรุณาให้คะแนนตามความเป็นจริงเพื่อนำไปพัฒนาและประเมินผลงานพนักงาน
              </p>
            </div>
            <Tag v-if="session.evaluated" value="ส่งแบบประเมินแล้ว" severity="success" rounded />
          </div>

          <!-- ความพึงพอใจโดยรวม (คำนวณอัตโนมัติ) -->
          <div class="d-flex align-items-center justify-content-between flex-wrap gap-3 rounded-3 border bg-body-tertiary p-3">
            <div>
              <div class="small fw-bold">ความพึงพอใจโดยรวม (คำนวณอัตโนมัติ)</div>
              <div class="text-body-secondary" style="font-size: 0.74rem">
                ค่าเฉลี่ยจากคะแนนประเมินรายด้านทั้ง 4 หัวข้อ
              </div>
            </div>
            <div class="d-flex align-items-center gap-3">
              <Rating :model-value="Math.round(overallScore)" readonly :cancel="false" />
              <Tag :value="overallBadge.label" :severity="overallBadge.severity" rounded />
            </div>
          </div>

          <!-- ประเมินรายด้าน 4 หัวข้อ -->
          <div>
            <div class="small fw-bold mb-2">ประเมินรายด้าน (ใช้สำหรับวิเคราะห์ผลงานรายบุคคล)</div>
            <div class="d-grid gap-2">
              <div
                v-for="criterion in evaluationCriteria"
                :key="criterion.key"
                class="d-flex align-items-center justify-content-between flex-wrap gap-2 border rounded-3 px-3 py-2 bg-white"
              >
                <div class="min-w-0">
                  <div class="small fw-semibold">{{ criterion.title }}</div>
                  <div class="text-body-secondary" style="font-size: 0.74rem">{{ criterion.description }}</div>
                </div>
                <div class="d-flex align-items-center gap-3">
                  <Rating v-model="scores[criterion.key]" :cancel="false" />
                  <span class="small fw-bold text-nowrap" style="min-width: 2.5rem; text-align: right">
                    {{ scores[criterion.key] }} / 5
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- จุดเด่นที่ประทับใจ -->
          <div>
            <div class="small fw-bold mb-2">จุดเด่นที่ประทับใจ (เลือกได้หลายข้อ)</div>
            <div class="d-flex flex-wrap gap-2">
              <Button
                v-for="tag in strengthTags"
                :key="tag"
                type="button"
                size="small"
                rounded
                :outlined="!selectedStrengths.includes(tag)"
                :severity="selectedStrengths.includes(tag) ? undefined : 'secondary'"
                :label="selectedStrengths.includes(tag) ? `✓ ${tag}` : tag"
                @click="toggleTag(selectedStrengths, tag)"
              />
            </div>
          </div>

          <!-- สิ่งที่ควรปรับปรุง -->
          <div>
            <div class="small fw-bold mb-2">สิ่งที่ควรปรับปรุง (ไม่บังคับ)</div>
            <div class="d-flex flex-wrap gap-2">
              <Button
                v-for="tag in improvementTags"
                :key="tag"
                type="button"
                size="small"
                rounded
                :outlined="!selectedImprovements.includes(tag)"
                :severity="selectedImprovements.includes(tag) ? 'warn' : 'secondary'"
                :label="selectedImprovements.includes(tag) ? `✓ ${tag}` : tag"
                @click="toggleTag(selectedImprovements, tag)"
              />
            </div>
          </div>

          <!-- ความคิดเห็นเพิ่มเติม -->
          <div>
            <div class="d-flex align-items-center justify-content-between mb-2">
              <label class="form-label small fw-bold mb-0" :for="`${uid}-comment`">
                ความคิดเห็นและข้อเสนอแนะเพิ่มเติมถึงผู้จัดการ (ไม่บังคับ)
              </label>
              <span class="text-body-secondary" style="font-size: 0.72rem">{{ comment.length }} / 500</span>
            </div>
            <Textarea
              :id="`${uid}-comment`"
              v-model="comment"
              rows="3"
              maxlength="500"
              fluid
              placeholder="ระบุข้อสังเกตหรือข้อเสนอแนะเพิ่มเติมเกี่ยวกับการทำงานของล่าม..."
            />
          </div>

          <label :for="`${uid}-anon`" class="d-flex align-items-center gap-2 small text-body-secondary mb-0" style="cursor: pointer">
            <Checkbox v-model="anonymous" :input-id="`${uid}-anon`" binary size="small" />
            <span>ไม่เปิดเผยชื่อผู้ประเมินต่อล่าม (แสดงเฉพาะผู้จัดการเพื่อใช้ประเมินผลงาน)</span>
          </label>

          <Divider class="my-0" />

          <div class="d-flex align-items-center justify-content-end flex-wrap gap-2">
            <Button type="button" severity="secondary" outlined size="small" label="ข้ามไปงานถัดไป" @click="emit('skip')" />
            <Button
              type="submit"
              size="small"
              :label="session.evaluated ? 'อัปเดตแบบประเมิน' : 'ส่งแบบประเมิน'"
            />
          </div>
        </form>
      </template>
    </Card>
  </div>
</template>
