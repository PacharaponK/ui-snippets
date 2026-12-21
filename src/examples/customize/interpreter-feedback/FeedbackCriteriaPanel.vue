<script setup>
import { computed } from 'vue'
import Card from 'primevue/card'
import ProgressBar from 'primevue/progressbar'
import { createTranslator } from '../shared/customizeLocale.js'
import { scoreTone, scoreToneMeta } from './feedbackMetrics.js'
import {
  localizeFeedbackCriterion,
  localizeFeedbackMonthLabel,
  localizeFeedbackTag,
} from './feedbackSeedData.js'

// === Props ===
const props = defineProps({
  month: { type: Object, required: true },
})

const t = createTranslator({
  title: {
    th: 'คะแนนเฉลี่ยรายด้าน (4 หัวข้อ) และสรุปแท็ก',
    en: 'Average Score by Criterion (4 Areas) & Tag Summary',
    ja: '項目別平均スコア（4項目）とタグ集計',
  },
  subtitle: {
    th: 'คำนวณจาก {count} แบบประเมินในเดือน{month} (คะแนนเต็ม 5.0)',
    en: 'Calculated from {count} evaluations in {month} (out of 5.0)',
    ja: '{month}の{count}件の評価から算出（5.0点満点）',
  },
  scoreAria: {
    th: '{label} {score} จาก 5',
    en: '{label} {score} out of 5',
    ja: '{label} 5点中 {score}',
  },
  topStrengthsTitle: {
    th: 'จุดเด่นที่ลูกค้าประทับใจ (Top Tags)',
    en: 'Top Client-Praised Strengths (Top Tags)',
    ja: 'クライアントから高評価の強み（上位タグ）',
  },
  topImprovementsTitle: {
    th: 'สิ่งที่ควรปรับปรุง (จากแบบประเมิน)',
    en: 'Areas for Improvement (From Evaluations)',
    ja: '改善が望まれる点（評価より）',
  },
})

const monthLabel = computed(() => localizeFeedbackMonthLabel(props.month))

const barPt = (score) => ({
  value: { style: { background: scoreToneMeta[scoreTone(score)].solid } },
})
const scoreColor = (score) => scoreToneMeta[scoreTone(score)].solid
</script>

<template>
  <Card class="feedback-criteria-card border shadow-none rounded-3" :pt="{ body: { class: 'p-3' } }">
    <template #content>
      <h3 class="fs-6 fw-semibold text-body-emphasis mb-1">{{ t('title') }}</h3>
      <p class="text-body-secondary mb-3" style="font-size: 0.72rem">
        {{ t('subtitle', { count: month.totalReviews, month: monthLabel }) }}
      </p>

      <div class="d-grid gap-2 pb-3 border-bottom">
        <div v-for="item in month.criteria" :key="item.key" class="d-flex align-items-center gap-3">
          <span class="criterion-name text-body text-truncate" style="font-size: 0.75rem">{{ localizeFeedbackCriterion(item) }}</span>
          <ProgressBar
            :value="Math.round((item.score / 5) * 100)"
            :show-value="false"
            :pt="barPt(item.score)"
            class="feedback-progress flex-fill"
            style="height: 0.65rem"
            :aria-label="t('scoreAria', { label: localizeFeedbackCriterion(item), score: item.score.toFixed(2) })"
          />
          <span class="fw-bold text-end text-nowrap" style="min-width: 2.2rem; font-size: 0.78rem" :style="{ color: scoreColor(item.score) }">
            {{ item.score.toFixed(2) }}
          </span>
        </div>
      </div>

      <div class="pt-3 d-grid gap-3">
        <div>
          <div class="fw-semibold mb-2" style="font-size: 0.74rem; color: var(--load-normal-text)">{{ t('topStrengthsTitle') }}</div>
          <div class="d-flex flex-wrap gap-1">
            <span
              v-for="tag in month.topStrengthTags"
              :key="tag.label"
              class="d-inline-flex align-items-center gap-1 border rounded-pill tone-load-normal fw-semibold px-2 py-1 text-nowrap"
              style="font-size: 0.68rem"
            >
              ✓ {{ localizeFeedbackTag(tag.label) }} · {{ tag.count }}
            </span>
          </div>
        </div>

        <div>
          <div class="fw-semibold mb-2" style="font-size: 0.74rem; color: var(--load-high-text)">{{ t('topImprovementsTitle') }}</div>
          <div class="d-flex flex-wrap gap-1">
            <span
              v-for="tag in month.topImprovementTags"
              :key="tag.label"
              class="d-inline-flex align-items-center gap-1 border rounded-pill fw-semibold px-2 py-1 text-nowrap"
              :class="tag.urgent ? 'tone-load-high' : 'tone-load-low'"
              style="font-size: 0.68rem"
            >
              {{ localizeFeedbackTag(tag.label) }} · {{ tag.count }}
            </span>
          </div>
        </div>
      </div>
    </template>
  </Card>
</template>

<style scoped>
.criterion-name { width: 11.25rem; flex-shrink: 0; }
.feedback-progress :deep(.p-progressbar) { background: var(--cz-bg-muted); }
.feedback-criteria-card :deep(.p-progressbar) { background: var(--cz-bg-muted); }
@media (max-width: 576px) {
  .criterion-name { width: 8.5rem; }
}
</style>
