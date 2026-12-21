<script setup>
import { computed } from 'vue'
import Avatar from 'primevue/avatar'
import Card from 'primevue/card'
import Column from 'primevue/column'
import ColumnGroup from 'primevue/columngroup'
import DataTable from 'primevue/datatable'
import Row from 'primevue/row'
import { createTranslator } from '../shared/customizeLocale.js'
import { staffAvatarStyle } from '../shared/scheduleData.js'
import { scoreTone, scoreToneMeta } from './feedbackMetrics.js'
import { localizeFeedbackMonthLabel, localizeFeedbackTag } from './feedbackSeedData.js'

// === Props ===
const props = defineProps({
  month: { type: Object, required: true },
  rows: { type: Array, required: true },
})

const t = createTranslator({
  title: {
    th: 'ตารางสรุปผลประเมินรายบุคคล ({month})',
    en: 'Individual Evaluation Summary ({month})',
    ja: '個人別評価サマリー（{month}）',
  },
  subtitle: {
    th: 'คะแนนเฉลี่ยจากลูกค้า รายด้าน 4 หัวข้อ และแท็กจุดเด่น / สิ่งที่ควรปรับปรุง',
    en: 'Client average ratings across 4 criteria with top strength and improvement tags',
    ja: 'クライアント評価の平均スコア（4項目）と主な強み・改善タグ',
  },
  totalEvaluations: {
    th: '{count} แบบประเมิน',
    en: '{count} evaluations',
    ja: '{count}件の評価',
  },
  reviewsCount: {
    th: '{count} รีวิว',
    en: '{count} reviews',
    ja: '{count}件のレビュー',
  },
  colInterpreter: { th: 'ล่าม', en: 'Interpreter', ja: '通訳者' },
  colAvg: { th: 'คะแนนเฉลี่ย', en: 'Avg Score', ja: '平均スコア' },
  colAccuracy: { th: 'เนื้อหา', en: 'Accuracy', ja: '正確さ' },
  colFluency: { th: 'สื่อสาร', en: 'Fluency', ja: '流暢さ' },
  colTerminology: { th: 'ศัพท์', en: 'Terms', ja: '専門用語' },
  colPunctuality: { th: 'ตรงเวลา', en: 'Punctual', ja: '時間厳守' },
  colTopStrength: { th: 'จุดเด่นหลัก', en: 'Top Strength', ja: '主な強み' },
  colTopImprovement: { th: 'ควรปรับปรุง', en: 'To Improve', ja: '改善点' },
  noIssues: { th: '— ไม่มีประเด็น', en: '— No issues', ja: '— 特になし' },
  teamFooter: {
    th: 'เฉลี่ยทั้งทีม ({staffCount} ล่าม · {reviews} รีวิว)',
    en: 'Team avg ({staffCount} interpreters · {reviews} reviews)',
    ja: 'チーム平均（{staffCount}名 · {reviews}件）',
  },
})

const monthLabel = computed(() => localizeFeedbackMonthLabel(props.month))

const centerPt = {
  headerCell: { class: 'text-center' },
  columnHeaderContent: { class: 'justify-content-center' },
  bodyCell: { class: 'text-center' },
}

const scoreChipClass = (score) => scoreToneMeta[scoreTone(score)].className
const subScoreClass = (score) => (score < 4.0 ? 'fw-semibold sub-score-low' : 'fw-medium text-body')
</script>

<template>
  <Card class="feedback-table-card h-100 border shadow-none rounded-3" :pt="{ body: { class: 'p-0 h-100' }, content: { class: 'h-100 d-flex flex-column' } }">
    <template #content>
      <div class="d-flex align-items-start justify-content-between gap-2 px-3 pt-3 pb-2">
        <div>
          <h3 class="fs-6 fw-semibold text-body-emphasis mb-1">{{ t('title', { month: monthLabel }) }}</h3>
          <p class="text-body-secondary mb-0" style="font-size: 0.72rem">
            {{ t('subtitle') }}
          </p>
        </div>
        <span class="border rounded-2 bg-body-tertiary text-body-secondary fw-semibold text-nowrap px-2 py-1" style="font-size: 0.7rem">
          {{ t('totalEvaluations', { count: month.totalReviews }) }}
        </span>
      </div>

      <DataTable
        :value="rows"
        data-key="staffId"
        size="small"
        striped-rows
        scrollable
        scroll-height="flex"
        class="feedback-table flex-fill"
        :pt="{ tableContainer: { class: 'border-top' } }"
      >
        <Column field="staffId" :header="t('colInterpreter')" frozen>
          <template #body="{ data }">
            <div class="d-flex align-items-center gap-2 text-nowrap">
              <Avatar
                :label="data.person.initials"
                shape="circle"
                class="staff-avatar"
                :style="{ ...staffAvatarStyle(data.person, '1.9rem', '0.66rem'), '--avatar-ring': 'transparent' }"
                aria-hidden="true"
              />
              <div class="lh-sm">
                <div class="small fw-semibold text-body-emphasis">{{ data.person.name }}</div>
                <div class="text-body-secondary" style="font-size: 0.66rem">{{ t('reviewsCount', { count: data.reviews }) }}</div>
              </div>
            </div>
          </template>
        </Column>

        <Column field="avg" :header="t('colAvg')" :pt="centerPt">
          <template #body="{ data }">
            <span
              class="feedback-score-chip d-inline-flex align-items-center justify-content-center gap-1 border rounded-2 fw-bold text-nowrap py-1"
              :class="scoreChipClass(data.avg)"
              style="font-size: 0.72rem"
            >
              <i class="bi bi-star-fill" style="font-size: 0.6rem" aria-hidden="true"></i>
              {{ data.avg.toFixed(2) }}
            </span>
          </template>
        </Column>

        <Column field="accuracy" :header="t('colAccuracy')" :pt="centerPt">
          <template #body="{ data }">
            <span class="small" :class="subScoreClass(data.accuracy)">{{ data.accuracy.toFixed(1) }}</span>
          </template>
        </Column>

        <Column field="fluency" :header="t('colFluency')" :pt="centerPt">
          <template #body="{ data }">
            <span class="small" :class="subScoreClass(data.fluency)">{{ data.fluency.toFixed(1) }}</span>
          </template>
        </Column>

        <Column field="terminology" :header="t('colTerminology')" :pt="centerPt">
          <template #body="{ data }">
            <span class="small" :class="subScoreClass(data.terminology)">{{ data.terminology.toFixed(1) }}</span>
          </template>
        </Column>

        <Column field="punctuality" :header="t('colPunctuality')" :pt="centerPt">
          <template #body="{ data }">
            <span class="small" :class="subScoreClass(data.punctuality)">{{ data.punctuality.toFixed(1) }}</span>
          </template>
        </Column>

        <Column field="topStrength" :header="t('colTopStrength')">
          <template #body="{ data }">
            <span class="d-inline-block border rounded-2 tone-load-normal fw-semibold text-nowrap px-2 py-1" style="font-size: 0.68rem">
              {{ localizeFeedbackTag(data.topStrength) }}
            </span>
          </template>
        </Column>

        <Column field="topImprovement" :header="t('colTopImprovement')">
          <template #body="{ data }">
            <span
              v-if="data.topImprovement"
              class="d-inline-block border rounded-2 fw-semibold text-nowrap px-2 py-1"
              :class="data.avg < 4.0 ? 'tone-load-high' : 'tone-load-low'"
              style="font-size: 0.68rem"
            >
              {{ localizeFeedbackTag(data.topImprovement) }}
            </span>
            <span v-else class="text-body-secondary text-nowrap" style="font-size: 0.68rem">{{ t('noIssues') }}</span>
          </template>
        </Column>

        <ColumnGroup type="footer">
          <Row>
            <Column :footer="t('teamFooter', { staffCount: rows.length, reviews: month.totalReviews })" footer-class="small fw-semibold text-body-emphasis text-nowrap" />
            <Column footer-class="text-center">
              <template #footer>
                <span class="feedback-score-chip d-inline-flex align-items-center justify-content-center gap-1 border rounded-2 tone-primary fw-bold text-nowrap py-1" style="font-size: 0.72rem">
                  <i class="bi bi-star-fill" style="font-size: 0.6rem" aria-hidden="true"></i>
                  {{ month.summary.avg.toFixed(2) }}
                </span>
              </template>
            </Column>
            <Column :footer="month.summary.accuracy.toFixed(2)" footer-class="text-center fw-bold text-body-secondary" />
            <Column :footer="month.summary.fluency.toFixed(2)" footer-class="text-center fw-bold text-body-secondary" />
            <Column :footer="month.summary.terminology.toFixed(2)" footer-class="text-center fw-bold text-body-secondary" />
            <Column :footer="month.summary.punctuality.toFixed(2)" footer-class="text-center fw-bold text-body-secondary" />
            <Column>
              <template #footer>
                <span class="fw-bold text-nowrap" style="font-size: 0.7rem; color: var(--load-normal-text)">{{ localizeFeedbackTag(month.summary.topStrength) }}</span>
              </template>
            </Column>
            <Column>
              <template #footer>
                <span class="fw-bold text-nowrap" style="font-size: 0.7rem; color: var(--load-high-text)">{{ localizeFeedbackTag(month.summary.topImprovement) }}</span>
              </template>
            </Column>
          </Row>
        </ColumnGroup>
      </DataTable>
    </template>
  </Card>
</template>

<style scoped>
.feedback-score-chip { min-width: 4.4rem; padding-inline: 0.5rem; }
.sub-score-low { color: var(--load-high-text); }
.feedback-table :deep(.p-datatable-thead > tr > th) {
  background: var(--cz-bg-subtle);
  border-color: var(--cz-border);
  font-size: 0.7rem;
  color: var(--cz-text-muted);
  white-space: nowrap;
}
.feedback-table :deep(.p-datatable-tbody > tr) {
  background: var(--cz-bg);
  color: var(--cz-text);
}
.feedback-table :deep(.p-datatable-tbody > tr.p-row-odd) {
  background: var(--cz-bg-subtle);
}
.feedback-table :deep(.p-datatable-tbody > tr > td) {
  border-color: var(--cz-border);
  padding-block: 0.85rem;
}
.feedback-table :deep(.p-datatable-tbody > tr > td.p-datatable-frozen-column) {
  background: inherit;
}
.feedback-table :deep(.p-datatable-tfoot > tr > td) {
  background: var(--cz-bg-subtle);
  border-color: var(--cz-border);
  font-size: 0.72rem;
  padding-block: 0.8rem;
}
</style>
