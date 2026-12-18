<script setup>
import Card from 'primevue/card'
import ProgressBar from 'primevue/progressbar'
import { scoreTone, scoreToneMeta } from './feedbackMetrics'

// === Props ===
defineProps({
  month: { type: Object, required: true },
})

const barPt = (score) => ({
  value: { style: { background: scoreToneMeta[scoreTone(score)].solid } },
})
const scoreColor = (score) => scoreToneMeta[scoreTone(score)].solid
</script>

<template>
  <Card class="feedback-criteria-card border shadow-none rounded-3" :pt="{ body: { class: 'p-3' } }">
    <template #content>
      <h3 class="fs-6 fw-semibold text-body-emphasis mb-1">คะแนนเฉลี่ยรายด้าน (4 หัวข้อ) และสรุปแท็ก</h3>
      <p class="text-body-secondary mb-3" style="font-size: 0.72rem">
        คำนวณจาก {{ month.totalReviews }} แบบประเมินในเดือน{{ month.label }} (คะแนนเต็ม 5.0)
      </p>

      <div class="d-grid gap-2 pb-3 border-bottom">
        <div v-for="item in month.criteria" :key="item.key" class="d-flex align-items-center gap-3">
          <span class="criterion-name text-body text-truncate" style="font-size: 0.75rem">{{ item.label }}</span>
          <ProgressBar
            :value="Math.round((item.score / 5) * 100)"
            :show-value="false"
            :pt="barPt(item.score)"
            class="flex-fill"
            style="height: 0.65rem"
            :aria-label="`${item.label} ${item.score.toFixed(2)} จาก 5`"
          />
          <span class="fw-bold text-end text-nowrap" style="min-width: 2.2rem; font-size: 0.78rem" :style="{ color: scoreColor(item.score) }">
            {{ item.score.toFixed(2) }}
          </span>
        </div>
      </div>

      <div class="pt-3 d-grid gap-3">
        <div>
          <div class="fw-semibold mb-2" style="font-size: 0.74rem; color: var(--load-normal-text)">จุดเด่นที่ลูกค้าประทับใจ (Top Tags)</div>
          <div class="d-flex flex-wrap gap-1">
            <span
              v-for="tag in month.topStrengthTags"
              :key="tag.label"
              class="d-inline-flex align-items-center gap-1 border rounded-pill tone-load-normal fw-semibold px-2 py-1 text-nowrap"
              style="font-size: 0.68rem"
            >
              ✓ {{ tag.label }} · {{ tag.count }}
            </span>
          </div>
        </div>

        <div>
          <div class="fw-semibold mb-2" style="font-size: 0.74rem; color: var(--load-high-text)">สิ่งที่ควรปรับปรุง (จากแบบประเมิน)</div>
          <div class="d-flex flex-wrap gap-1">
            <span
              v-for="tag in month.topImprovementTags"
              :key="tag.label"
              class="d-inline-flex align-items-center gap-1 border rounded-pill fw-semibold px-2 py-1 text-nowrap"
              :class="tag.urgent ? 'tone-load-high' : 'tone-load-low'"
              style="font-size: 0.68rem"
            >
              {{ tag.label }} · {{ tag.count }}
            </span>
          </div>
        </div>
      </div>
    </template>
  </Card>
</template>

<style scoped>
.criterion-name { width: 11.25rem; flex-shrink: 0; }
@media (max-width: 576px) {
  .criterion-name { width: 8.5rem; }
}
</style>
