<script setup>
import Avatar from 'primevue/avatar'
import Card from 'primevue/card'
import { createTranslator } from '../shared/customizeLocale.js'
import { staffAvatarStyle } from '../shared/scheduleData.js'
import { formatCommentContext, formatCommentMeta, scoreTone, scoreToneMeta } from './feedbackMetrics.js'
import { localizeFeedbackCommentText, localizeFeedbackTag } from './feedbackSeedData.js'

// === Props ===
defineProps({
  comments: { type: Array, required: true },
  totalReviews: { type: Number, required: true },
})

const t = createTranslator({
  title: {
    th: 'ความคิดเห็นล่าสุดจากลูกค้า (Feedback)',
    en: 'Latest Client Comments (Feedback)',
    ja: 'クライアントからの最新コメント（フィードバック）',
  },
  subtitle: {
    th: "รายการ 'ไม่ระบุตัวตน' จะซ่อนชื่อผู้ประเมินและรหัสงานต่อทั้งล่ามและผู้จัดการ",
    en: "'Anonymous' entries hide the evaluator name and booking code from both interpreters and managers.",
    ja: '「匿名」の回答は、通訳者・管理者の双方に対して評価者名と予約コードを非表示にします。',
  },
  latestBadge: {
    th: 'ล่าสุด {shown}/{total}',
    en: 'Latest {shown}/{total}',
    ja: '最新 {shown}/{total}件',
  },
  quote: {
    th: '“{text}”',
    en: '“{text}”',
    ja: '「{text}」',
  },
  improvePrefix: {
    th: 'ปรับปรุง: {tag}',
    en: 'Improve: {tag}',
    ja: '改善: {tag}',
  },
})

const scoreClass = (score) => scoreToneMeta[scoreTone(score)].className
</script>

<template>
  <Card class="feedback-comments-card border shadow-none rounded-3" :pt="{ body: { class: 'p-3' } }">
    <template #content>
      <div class="d-flex align-items-start justify-content-between gap-2 mb-3">
        <div>
          <h3 class="fs-6 fw-semibold text-body-emphasis mb-1">{{ t('title') }}</h3>
          <p class="text-body-secondary mb-0" style="font-size: 0.72rem">
            {{ t('subtitle') }}
          </p>
        </div>
        <span class="border rounded-2 tone-primary fw-semibold text-nowrap px-2 py-1" style="font-size: 0.7rem">
          {{ t('latestBadge', { shown: comments.length, total: totalReviews }) }}
        </span>
      </div>

      <div class="d-grid gap-2">
        <article
          v-for="item in comments"
          :key="item.id"
          class="feedback-comment-item border rounded-3 p-3"
          :class="{ 'is-alert': item.score < 4.0 }"
        >
          <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
            <div class="d-flex align-items-center gap-2 min-w-0">
              <Avatar
                :label="item.person.initials"
                shape="circle"
                class="staff-avatar"
                :style="{ ...staffAvatarStyle(item.person, '1.6rem', '0.58rem'), '--avatar-ring': 'transparent' }"
                aria-hidden="true"
              />
              <span class="small fw-bold text-body-emphasis text-nowrap">{{ item.person.name }}</span>
              <span class="text-body-secondary text-truncate" style="font-size: 0.72rem">{{ formatCommentContext(item) }}</span>
            </div>

            <span
              class="d-inline-flex align-items-center gap-1 border rounded-2 fw-bold text-nowrap px-2 py-1 flex-shrink-0"
              :class="scoreClass(item.score)"
              style="font-size: 0.7rem"
            >
              <i class="bi bi-star-fill" style="font-size: 0.56rem" aria-hidden="true"></i>
              {{ item.score.toFixed(1) }}
            </span>
          </div>

          <p class="text-body mb-2" style="font-size: 0.78rem; line-height: 1.5">
            {{ t('quote', { text: localizeFeedbackCommentText(item) }) }}
          </p>

          <div class="d-flex align-items-center justify-content-between flex-wrap gap-2">
            <span class="text-body-secondary" style="font-size: 0.68rem">{{ formatCommentMeta(item) }}</span>
            <div class="d-flex flex-wrap gap-1">
              <span
                v-if="item.strengthTag"
                class="border rounded-2 tone-load-normal fw-semibold px-2 py-0"
                style="font-size: 0.66rem; line-height: 1.65"
              >
                ✓ {{ localizeFeedbackTag(item.strengthTag) }}
              </span>
              <span
                v-if="item.improvementTag"
                class="border rounded-2 fw-semibold px-2 py-0"
                :class="item.score < 4.0 ? 'tone-load-high' : 'tone-load-low'"
                style="font-size: 0.66rem; line-height: 1.65"
              >
                {{ t('improvePrefix', { tag: localizeFeedbackTag(item.improvementTag) }) }}
              </span>
            </div>
          </div>
        </article>
      </div>
    </template>
  </Card>
</template>

<style scoped>
.feedback-comment-item {
  border-color: var(--cz-border) !important;
  background: var(--cz-bg-subtle);
}
.feedback-comment-item.is-alert {
  border-color: var(--load-high-border, #fecaca) !important;
  background: var(--load-high-fill, #fff5f5);
}
</style>
