<script setup>
import { computed, ref, watch } from 'vue'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Skeleton from 'primevue/skeleton'
import Tag from 'primevue/tag'
import { createTranslator, customizeLocale } from '../shared/customizeLocale.js'
import { hasDuplicateText, resolveLocalizedText } from './settingsHelpers.js'

const props = defineProps({
  /** หัวข้อประเมินรายด้านฉบับร่าง ({ id, title, description }[]) */
  criteria: { type: Array, required: true },
  /** ตัวเลือกสิ่งที่ควรปรับปรุงฉบับร่าง ({ id, label }[]) */
  improvements: { type: Array, required: true },
  /** มีการแก้ไขที่ยังไม่บันทึก */
  dirty: { type: Boolean, default: false },
  /** กำลังบันทึกแบบประเมิน */
  saving: { type: Boolean, default: false },
  /** แสดง Skeleton ระหว่างรอโหลดข้อมูล */
  loading: { type: Boolean, default: false },
})

const newCriterionTitle = defineModel('newCriterionTitle', { type: String, default: '' })
const newCriterionDescription = defineModel('newCriterionDescription', { type: String, default: '' })
const newImprovementLabel = defineModel('newImprovementLabel', { type: String, default: '' })

const emit = defineEmits([
  'add-criterion',
  'update-criterion',
  'remove-criterion',
  'add-improvement',
  'update-improvement',
  'remove-improvement',
  'reset',
  'save',
])

const t = createTranslator('EvaluationFormSettingsCard')

const localizedCriteria = computed(() =>
  props.criteria.map(item => ({
    id: item.id,
    title: resolveLocalizedText(item.title, customizeLocale.value),
    description: resolveLocalizedText(item.description, customizeLocale.value),
  })),
)
const localizedImprovements = computed(() =>
  props.improvements.map(item => ({
    id: item.id,
    label: resolveLocalizedText(item.label, customizeLocale.value),
  })),
)

// === แก้ไขในแถว (ทีละรายการ) ===
const editing = ref(null) // { kind: 'criterion' | 'improvement', id, text, description }

const editInvalid = computed(() => {
  if (!editing.value) return false
  const { kind, id, text } = editing.value
  if (!text.trim()) return true
  return kind === 'criterion'
    ? hasDuplicateText(props.criteria, 'title', text, id)
    : hasDuplicateText(props.improvements, 'label', text, id)
})

// โฟกัสช่องแรกเมื่อเปิดโหมดแก้ไข
const vFocus = { mounted: el => el.focus() }

const isEditing = (kind, id) => editing.value?.kind === kind && editing.value.id === id

function startEditCriterion(item) {
  editing.value = { kind: 'criterion', id: item.id, text: item.title, description: item.description }
}

function startEditImprovement(item) {
  editing.value = { kind: 'improvement', id: item.id, text: item.label, description: '' }
}

function applyEdit() {
  if (!editing.value || editInvalid.value) return
  const { kind, id, text, description } = editing.value
  if (kind === 'criterion') emit('update-criterion', { id, title: text, description })
  else emit('update-improvement', { id, label: text })
  editing.value = null
}

// ปิดช่องแก้ไขเมื่อรายการนั้นถูกลบ รีเซ็ต หรือเปลี่ยนภาษาระหว่างแก้
watch([() => props.criteria, () => props.improvements, customizeLocale], () => {
  editing.value = null
})
</script>

<template>
  <section class="settings-card eval-form-card bg-white border rounded-3" :aria-label="t('heading')" :aria-busy="loading">
    <template v-if="loading">
      <div class="eval-form-body">
        <div class="d-flex align-items-start justify-content-between flex-wrap gap-2 mb-3">
          <div class="d-flex align-items-start gap-2 flex-grow-1 min-w-0">
            <Skeleton width="2rem" height="2rem" border-radius="0.5rem" class="flex-shrink-0" />
            <div class="d-flex flex-column gap-2 flex-grow-1 min-w-0">
              <Skeleton width="12rem" height="1.15rem" border-radius="0.4rem" />
              <Skeleton width="min(32rem, 90%)" height="0.82rem" border-radius="0.35rem" />
            </div>
          </div>
          <Skeleton width="min(18rem, 60%)" height="1.55rem" border-radius="999px" />
        </div>
        <div class="eval-form-grid">
          <div v-for="panel in 2" :key="panel" class="eval-panel d-flex flex-column gap-2 rounded-3 p-3">
            <Skeleton width="55%" height="1rem" border-radius="0.35rem" />
            <Skeleton width="100%" height="2.375rem" border-radius="0.5rem" />
            <Skeleton v-for="n in 4" :key="n" width="100%" height="3rem" border-radius="0.5rem" />
          </div>
        </div>
      </div>
      <div class="settings-card-footer border-top d-flex align-items-center justify-content-between flex-wrap gap-2">
        <Skeleton width="min(26rem, 60%)" height="0.85rem" border-radius="0.35rem" />
        <Skeleton width="15rem" height="2.15rem" border-radius="0.5rem" />
      </div>
    </template>

    <template v-else>
      <div class="eval-form-body">
        <div class="d-flex align-items-start justify-content-between flex-wrap gap-2 mb-3">
          <div class="d-flex align-items-start gap-2 min-w-0">
            <span class="cz-section-icon" data-tone="pending" aria-hidden="true">
              <i class="bi bi-ui-checks"></i>
            </span>
            <div class="min-w-0">
              <h3 class="settings-card-title fw-bold mb-1">{{ t('heading') }}</h3>
              <p class="settings-card-sub mb-0">{{ t('subtitle') }}</p>
            </div>
          </div>
          <Tag
            :value="t('countBadge', { criteria: criteria.length, improvements: improvements.length })"
            class="status-pill"
            data-tone="primary"
          />
        </div>

        <div class="eval-form-grid">
          <!-- ซ้าย: หัวข้อประเมินรายด้านแบบดาว -->
          <div class="eval-panel rounded-3 p-3">
            <div class="d-flex align-items-center justify-content-between gap-2 mb-3">
              <h4 class="eval-panel-title fw-bold mb-0">
                <i class="bi bi-star-fill me-1 star-icon" aria-hidden="true"></i>{{ t('criteriaHeading') }}
              </h4>
              <Tag :value="t('criteriaCount', { count: criteria.length })" class="status-pill flex-shrink-0" data-tone="primary" data-dot="false" />
            </div>

            <form class="criterion-add-form mb-3" @submit.prevent="emit('add-criterion')">
              <InputText
                v-model="newCriterionTitle"
                class="w-100 min-w-0"
                :placeholder="t('criterionTitlePlaceholder')"
                :aria-label="t('criterionTitleAria')"
              />
              <InputText
                v-model="newCriterionDescription"
                class="w-100 min-w-0"
                :placeholder="t('criterionDescPlaceholder')"
                :aria-label="t('criterionDescAria')"
              />
              <Button type="submit" size="small" class="eval-add-btn" :label="t('addCriterionBtn')">
                <template #icon><i class="bi bi-plus-lg me-1" aria-hidden="true"></i></template>
              </Button>
            </form>

            <ol class="list-unstyled d-grid gap-2 mb-0">
              <li v-for="(item, index) in localizedCriteria" :key="item.id" class="eval-item rounded-3 px-3 py-2">
                <form v-if="isEditing('criterion', item.id)" class="d-flex align-items-center flex-wrap gap-2" @submit.prevent="applyEdit">
                  <span class="eval-index flex-shrink-0" aria-hidden="true">{{ index + 1 }}</span>
                  <div class="criterion-edit-fields flex-grow-1 min-w-0">
                    <InputText v-model="editing.text" v-focus class="w-100" :invalid="editInvalid" :aria-label="t('criterionTitleAria')" @keydown.esc.stop="editing = null" />
                    <InputText v-model="editing.description" class="w-100" :aria-label="t('criterionDescAria')" @keydown.esc.stop="editing = null" />
                  </div>
                  <div class="d-flex gap-2 ms-auto">
                    <Button type="button" size="small" class="btn-plain eval-row-btn" :label="t('cancel')" @click="editing = null" />
                    <Button type="submit" size="small" class="eval-row-btn" :label="t('applyBtn')" :disabled="editInvalid" />
                  </div>
                </form>

                <div v-else class="d-flex align-items-center flex-wrap gap-2">
                  <span class="eval-index flex-shrink-0" aria-hidden="true">{{ index + 1 }}</span>
                  <div class="eval-item-text flex-grow-1 min-w-0">
                    <div class="eval-item-title fw-semibold">{{ item.title }}</div>
                    <div v-if="item.description" class="eval-item-sub">{{ item.description }}</div>
                  </div>
                  <div class="d-flex align-items-center gap-2 ms-auto flex-shrink-0">
                    <span class="star-scale rounded-pill text-nowrap" aria-hidden="true">
                      <i v-for="n in 5" :key="n" class="bi bi-star-fill"></i>
                      <span class="ms-1">1–5</span>
                    </span>
                    <Button
                      type="button"
                      size="small"
                      class="btn-plain eval-row-btn"
                      :label="t('editBtn')"
                      :aria-label="t('editAria', { name: item.title })"
                      @click="startEditCriterion(item)"
                    />
                    <Button
                      type="button"
                      size="small"
                      class="btn-outline-danger-soft eval-row-btn"
                      :label="t('deleteBtn')"
                      :aria-label="t('deleteAria', { name: item.title })"
                      :disabled="criteria.length <= 1"
                      @click="emit('remove-criterion', item.id)"
                    />
                  </div>
                </div>
              </li>
            </ol>
          </div>

          <!-- ขวา: ตัวเลือกสิ่งที่ควรปรับปรุง -->
          <div class="eval-panel rounded-3 p-3">
            <div class="d-flex align-items-center justify-content-between gap-2 mb-3">
              <h4 class="eval-panel-title fw-bold mb-0">
                <i class="bi bi-lightbulb-fill me-1 star-icon" aria-hidden="true"></i>{{ t('improvementsHeading') }}
              </h4>
              <Tag :value="t('improvementsCount', { count: improvements.length })" class="status-pill flex-shrink-0" data-tone="pending" data-dot="false" />
            </div>

            <form class="improvement-add-form mb-3" @submit.prevent="emit('add-improvement')">
              <InputText
                v-model="newImprovementLabel"
                class="w-100 min-w-0"
                :placeholder="t('improvementPlaceholder')"
                :aria-label="t('improvementAria')"
              />
              <Button type="submit" size="small" class="eval-add-btn" :label="t('addImprovementBtn')">
                <template #icon><i class="bi bi-plus-lg me-1" aria-hidden="true"></i></template>
              </Button>
            </form>

            <ul v-if="localizedImprovements.length" class="list-unstyled d-grid gap-2 mb-0">
              <li v-for="item in localizedImprovements" :key="item.id" class="eval-item rounded-3 px-3 py-2">
                <form v-if="isEditing('improvement', item.id)" class="d-flex align-items-center flex-wrap gap-2" @submit.prevent="applyEdit">
                  <InputText v-model="editing.text" class="improvement-edit-input flex-grow-1 min-w-0" v-focus :invalid="editInvalid" :aria-label="t('improvementAria')" @keydown.esc.stop="editing = null" />
                  <div class="d-flex gap-2 ms-auto">
                    <Button type="button" size="small" class="btn-plain eval-row-btn" :label="t('cancel')" @click="editing = null" />
                    <Button type="submit" size="small" class="eval-row-btn" :label="t('applyBtn')" :disabled="editInvalid" />
                  </div>
                </form>

                <div v-else class="d-flex align-items-center flex-wrap gap-2">
                  <span class="improvement-chip rounded-pill fw-semibold min-w-0 text-break">✓ {{ item.label }}</span>
                  <div class="d-flex align-items-center gap-2 ms-auto flex-shrink-0">
                    <Button
                      type="button"
                      size="small"
                      class="btn-plain eval-row-btn"
                      :label="t('editBtn')"
                      :aria-label="t('editAria', { name: item.label })"
                      @click="startEditImprovement(item)"
                    />
                    <Button
                      type="button"
                      size="small"
                      class="btn-outline-danger-soft eval-row-btn"
                      :label="t('deleteBtn')"
                      :aria-label="t('deleteAria', { name: item.label })"
                      @click="emit('remove-improvement', item.id)"
                    />
                  </div>
                </div>
              </li>
            </ul>
            <div v-else class="eval-empty rounded-3 text-center py-3 px-2">{{ t('improvementsEmpty') }}</div>
          </div>
        </div>
      </div>

      <div class="settings-card-footer border-top d-flex align-items-center justify-content-between flex-wrap gap-2">
        <span class="settings-footer-note min-w-0">
          <i class="bi bi-info-circle me-1" aria-hidden="true"></i>{{ t('footerNote') }}
        </span>
        <div class="d-flex flex-wrap gap-2 ms-auto">
          <Button type="button" size="small" class="btn-plain" :label="t('resetBtn')" :disabled="saving" @click="emit('reset')" />
          <Button
            type="button"
            size="small"
            :label="t('saveBtn')"
            :disabled="!dirty || Boolean(editing)"
            :loading="saving"
            @click="emit('save')"
          />
        </div>
      </div>
    </template>
  </section>
</template>

<style scoped>
section.settings-card {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  overflow: hidden;
  border-color: var(--cz-border, #e2e8f0) !important;
  background: var(--cz-bg, #ffffff);
  container-type: inline-size;
  container-name: eval-form-card;
}

.eval-form-body { padding: 1rem; }

.settings-card-title {
  color: var(--cz-text, #0f172a);
  font-size: 0.95rem;
}

.settings-card-sub {
  color: var(--cz-text-muted, #64748b);
  font-size: 0.76rem;
}

.settings-card-footer {
  padding: 0.75rem 1rem;
  background: var(--cz-bg-subtle, #f8fafc);
  border-top-color: var(--cz-border, #e2e8f0) !important;
}

.settings-footer-note {
  color: var(--cz-text-muted, #64748b);
  font-size: 0.76rem;
}

.eval-form-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
  align-items: start;
}

.eval-panel {
  min-width: 0;
  border: 1px solid var(--cz-border, #e2e8f0);
  background: var(--cz-bg-subtle, #f8fafc);
}

.eval-panel-title {
  color: var(--cz-text, #0f172a);
  font-size: 0.85rem;
}

.star-icon { color: #f59e0b; }

.criterion-add-form,
.improvement-add-form,
.criterion-edit-fields {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.5rem;
}

.criterion-edit-fields { min-width: min(14rem, 100%); }
.improvement-edit-input { width: min(12rem, 100%); }

.eval-add-btn.p-button {
  min-height: 2.375rem;
  padding-inline: 1rem;
  white-space: nowrap;
}

.eval-item {
  border: 1px solid var(--cz-border, #e2e8f0);
  background: var(--cz-bg, #ffffff);
}

.eval-index {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.6rem;
  height: 1.6rem;
  border-radius: 0.42rem;
  background: var(--cz-accent-soft, #eef2ff);
  color: var(--cz-accent-text, #4338ca);
  font-size: 0.74rem;
  font-weight: 700;
}

.eval-item-text { flex-basis: 12rem; }

.eval-item-title {
  color: var(--cz-text, #0f172a);
  font-size: 0.8rem;
}

.eval-item-sub {
  color: var(--cz-text-muted, #64748b);
  font-size: 0.72rem;
}

.star-scale,
.improvement-chip {
  border: 1px solid #fde68a;
  background: #fffbeb;
  color: #b45309;
  font-size: 0.7rem;
}

.star-scale { padding: 0.12rem 0.55rem; font-weight: 600; }
.star-scale .bi { margin-right: 1px; color: #f59e0b; font-size: 0.62rem; }
.improvement-chip { padding: 0.22rem 0.75rem; }

.eval-row-btn.p-button {
  min-height: 1.85rem;
  padding: 0.2rem 0.7rem;
  font-size: 0.72rem;
}

.eval-empty {
  border: 1px dashed var(--cz-border-strong, #cbd5e1);
  color: var(--cz-text-muted, #64748b);
  font-size: 0.78rem;
}

@container eval-form-card (min-width: 480px) {
  .eval-form-body { padding: 1.25rem 1.5rem; }
  .settings-card-footer { padding: 0.75rem 1.5rem; }
  .improvement-add-form { grid-template-columns: minmax(0, 1fr) auto; }
}

@container eval-form-card (min-width: 700px) {
  .criterion-add-form { grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr) auto; }
  .criterion-edit-fields { grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr); }
}

@container eval-form-card (min-width: 1080px) {
  .eval-form-grid { grid-template-columns: minmax(0, 1.64fr) minmax(0, 1fr); }
}

:global(.customize-dark .star-scale),
:global(.customize-dark .improvement-chip) {
  border-color: rgba(251, 191, 36, 0.28);
  background: rgba(245, 158, 11, 0.12);
  color: #fcd34d;
}
</style>
