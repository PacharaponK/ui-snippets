<script setup>
import { computed, ref, watch } from 'vue'
import Avatar from 'primevue/avatar'
import Card from 'primevue/card'
import Paginator from 'primevue/paginator'
import { createTranslator, pickLocale } from '../shared/customizeLocale.js'
import { staffAvatarStyle } from '../shared/scheduleHelpers.js'
import { formatCommentContext, formatCommentMeta, scoreTone, scoreToneMeta } from './feedbackMetrics.js'

// === Props ===
const props = defineProps({
  comments: { type: Array, required: true },
  totalReviews: { type: Number, required: true },
  /** ชื่อล่ามเมื่อดูรายบุคคล ('' = ภาพรวมทั้งทีม) */
  personName: { type: String, default: '' },
})

const t = createTranslator('FeedbackCommentsPanel')

const scoreClass = (score) => scoreToneMeta[scoreTone(score)].className

// === สถานะ Pagination ของความคิดเห็น ===
const first = ref(0)
const rows = 2
const pagedComments = computed(() =>
  props.comments.slice(first.value, first.value + rows),
)

watch(
  () => props.comments,
  () => { first.value = 0 },
)
</script>

<template>
  <Card class="feedback-comments-card border shadow-none rounded-3" :pt="{ body: { class: 'p-3 h-100' }, content: { class: 'h-100 d-flex flex-column' } }">
    <template #content>
      <div class="d-flex align-items-start justify-content-between gap-2 mb-3">
        <div class="d-flex align-items-start gap-2 min-w-0">
          <span class="cz-section-icon cz-section-icon-sm mt-1" data-tone="info" aria-hidden="true">
            <i class="bi bi-chat-quote"></i>
          </span>
          <div class="min-w-0">
            <h3 class="fs-6 fw-semibold text-body-emphasis mb-1">{{ personName ? t('titlePerson', { name: personName }) : t('title') }}</h3>
            <p class="text-body-secondary mb-0" style="font-size: 0.72rem">
              {{ t('subtitle') }}
            </p>
          </div>
        </div>
        <span class="border rounded-2 tone-primary fw-semibold text-nowrap px-2 py-1" style="font-size: 0.7rem">
          {{ t(personName ? 'personBadge' : 'latestBadge', { name: personName, shown: comments.length, total: totalReviews }) }}
        </span>
      </div>

      <div v-if="!comments.length" class="feedback-comments-empty rounded-3 text-center py-4 px-2">
        {{ personName ? t('emptyPerson', { name: personName }) : t('emptyTeam') }}
      </div>

      <div v-else class="feedback-comments-list d-grid gap-2">
        <article
          v-for="item in pagedComments"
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
            {{ t('quote', { text: pickLocale(item.text) }) }}
          </p>

          <div class="d-flex align-items-center justify-content-between flex-wrap gap-2">
            <span class="text-body-secondary" style="font-size: 0.68rem">{{ formatCommentMeta(item) }}</span>
            <span
              v-if="item.improvement"
              class="border rounded-2 fw-semibold px-2 py-0"
              :class="item.score < 4.0 ? 'tone-load-high' : 'tone-load-low'"
              style="font-size: 0.66rem; line-height: 1.65"
            >
              {{ t('improvePrefix', { tag: pickLocale(item.improvement) }) }}
            </span>
          </div>
        </article>
      </div>

      <Paginator
        v-if="comments.length > 0"
        v-model:first="first"
        :rows="rows"
        :total-records="comments.length"
        :page-link-size="3"
        template="CurrentPageReport PrevPageLink PageLinks NextPageLink"
        :current-page-report-template="t('paginatorCompactReport')"
        class="cz-paginator-compact mt-auto pt-3"
      />
    </template>
  </Card>
</template>

<style scoped>
.feedback-comments-card {
  min-width: 0;
  overflow: hidden;
}
.feedback-comments-list {
  grid-template-columns: minmax(0, 1fr);
}
.feedback-comments-empty {
  border: 1px dashed var(--cz-border-strong, #cbd5e1);
  color: var(--cz-text-muted, #64748b);
  font-size: 0.78rem;
}
article.feedback-comment-item {
  display: block;
  min-width: 0;
  border-color: var(--cz-border) !important;
  background: var(--cz-bg-subtle);
}
.feedback-comment-item.is-alert {
  border-color: var(--load-high-border, #fecaca) !important;
  background: var(--load-high-fill, #fff5f5);
}
</style>
