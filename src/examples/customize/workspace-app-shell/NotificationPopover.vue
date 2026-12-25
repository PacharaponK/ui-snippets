<script setup>
import { computed, ref, watch } from 'vue'
import Button from 'primevue/button'
import Paginator from 'primevue/paginator'
import Popover from 'primevue/popover'
import Tag from 'primevue/tag'
import { createTranslator, customizeLocale, overlayThemeClass, pickLocale } from '../shared/customizeLocale.js'

const t = createTranslator('NotificationPopover')

// === Props & Events ===
const props = defineProps({
  notifications: { type: Array, required: true },
  /** กำลังรอผล "อ่านทั้งหมด" จาก API */
  markingAll: { type: Boolean, default: false },
})

const emit = defineEmits(['open-item', 'mark-all-read', 'open-all'])

const popoverRef = ref(null)
const localizedNotifications = computed(() =>
  props.notifications.map(item => ({
    ...item,
    title: pickLocale(item.title, customizeLocale.value) ?? '',
    sub: pickLocale(item.sub, customizeLocale.value) ?? '',
    tagLabel: pickLocale(item.tagLabel, customizeLocale.value) ?? '',
  })),
)
const pendingCount = computed(() => props.notifications.filter(item => item.severity === 'warn').length)

// === สถานะ Pagination ของรายการแจ้งเตือน ===
const first = ref(0)
const rows = 4
const pagedNotifications = computed(() =>
  localizedNotifications.value.slice(first.value, first.value + rows),
)

watch(
  () => localizedNotifications.value.length,
  (len) => {
    if (first.value >= len) {
      first.value = Math.max(0, Math.floor(Math.max(len - 1, 0) / rows) * rows)
    }
  },
)

function toggle(event) {
  popoverRef.value?.toggle(event)
}

function hide() {
  popoverRef.value?.hide()
}

defineExpose({ toggle, hide })
</script>

<template>
  <Popover
    ref="popoverRef"
    :class="['notification-popover', 'indigo-theme', overlayThemeClass()]"
    :pt="{ root: { class: overlayThemeClass() }, content: { class: 'p-0' } }"
  >
    <div style="width: min(23.75rem, 90vw)">
      <div class="popover-header d-flex align-items-center justify-content-between gap-2 px-3">
        <div class="d-flex align-items-center gap-2">
          <span class="popover-title fw-bold">{{ t('title', { count: localizedNotifications.length }) }}</span>
          <Tag
            v-if="pendingCount"
            :value="t('pendingTag', { count: pendingCount })"
            class="status-pill px-2"
            data-tone="pending"
            data-dot="false"
          />
        </div>
        <Button class="btn-plain popover-close" :aria-label="t('closeAria')" @click="hide">
          <template #icon><i class="bi bi-x-lg" aria-hidden="true"></i></template>
        </Button>
      </div>

      <div class="d-grid gap-2 p-3">
        <button
          v-for="item in pagedNotifications"
          :key="item.id"
          type="button"
          class="notif-card d-flex align-items-start gap-2 rounded-3 px-3 py-2 text-start"
          :data-tone="item.severity"
          :data-unread="item.unread"
          :aria-label="`${[item.title, item.tagLabel].filter(Boolean).join(' · ')}${item.unread ? t('unreadSuffix') : ''}`"
          @click="emit('open-item', item.id)"
        >
          <span class="notif-dot flex-shrink-0" aria-hidden="true"></span>
          <span class="min-w-0 d-grid gap-1">
            <span class="notif-title fw-semibold text-truncate">{{ item.title }}</span>
            <span class="notif-sub text-truncate">{{ item.sub }}</span>
            <span v-if="item.tagLabel">
              <Tag :value="item.tagLabel" class="status-pill notif-pill px-2" :data-tone="item.severity === 'danger' ? 'holiday' : 'pending'" data-dot="false" />
            </span>
          </span>
        </button>
        <p v-if="!localizedNotifications.length" class="notif-sub text-center mb-0 py-4">{{ t('empty') }}</p>
      </div>

      <Paginator
        v-if="localizedNotifications.length > rows"
        v-model:first="first"
        :rows="rows"
        :total-records="localizedNotifications.length"
        :page-link-size="3"
        template="CurrentPageReport PrevPageLink PageLinks NextPageLink"
        :current-page-report-template="t('paginatorCompactReport')"
        class="cz-paginator-compact notif-paginator"
      />

      <div class="popover-footer d-flex align-items-center justify-content-between gap-2 px-3">
        <Button text size="small" :label="t('markAllRead')" class="footer-link is-muted" :loading="markingAll" :disabled="!localizedNotifications.some(item => item.unread)" @click="emit('mark-all-read')" />
        <Button text size="small" :label="t('viewAll')" class="footer-link" @click="emit('open-all'); hide()" />
      </div>
    </div>
  </Popover>
</template>

<style scoped>
.notification-popover.p-popover {
  overflow: hidden;
  border: 1px solid var(--cz-border-strong, #cbd5e1);
  border-radius: 1rem;
  background: var(--cz-bg, #fff);
  color: var(--cz-text, #0f172a);
}
.popover-header {
  min-height: 3.375rem;
  border-bottom: 1px solid var(--cz-border, #e2e8f0);
  background: var(--cz-bg-subtle, #f8fafc);
}
.popover-title { color: var(--cz-text, #0f172a); font-size: 0.94rem; }
.popover-close.p-button {
  width: 1.75rem;
  height: 1.75rem;
  padding: 0;
  border-color: var(--cz-border, #e2e8f0);
  border-radius: 0.5rem;
  color: var(--cz-text-muted, #64748b);
  font-size: 0.7rem;
}
.popover-footer {
  min-height: 2.625rem;
  border-top: 1px solid var(--cz-border, #e2e8f0);
  background: var(--cz-bg-subtle, #f8fafc);
}
.notif-paginator.p-paginator {
  padding: 0.45rem 1rem !important;
}
.footer-link.p-button { padding: 0.25rem 0; color: #4f46e5; font-size: 0.75rem; font-weight: 600; }
.footer-link.is-muted.p-button { color: var(--cz-text-muted, #64748b); font-weight: 500; }

/* การ์ดแจ้งเตือน: รออนุมัติ = เหลืองอำพัน, วันลา = เทาอ่อน; อ่านแล้วเป็นพื้นขาว */
.notif-card {
  width: 100%;
  min-height: 4.875rem;
  border: 1px solid var(--cz-border, #e2e8f0);
  background: var(--cz-bg, #fff);
}
.notif-card[data-tone='warn'][data-unread='true'] { border-color: #fde68a; background: #fffbeb; }
.notif-card[data-tone='danger'][data-unread='true'] { background: #f8fafc; }
.notif-card:hover { border-color: #c7d2fe; }
.notif-card:focus-visible { outline: 2px solid #4f46e5; outline-offset: 2px; }
.notif-title { color: var(--cz-text, #0f172a); font-size: 0.8rem; }
.notif-sub { color: var(--cz-text-muted, #64748b); font-size: 0.69rem; }
.notif-dot { width: 0.5rem; height: 0.5rem; margin-top: 0.35rem; border-radius: 50%; background: #cbd5e1; }
.notif-card[data-unread='true'][data-tone='warn'] .notif-dot { background: #f59e0b; }
.notif-card[data-unread='true'][data-tone='danger'] .notif-dot { background: #ef4444; }
.notif-pill.p-tag { border-color: transparent; font-size: 0.63rem; }
.notif-pill[data-tone='pending'] { --pill-fill: #fef3c7; }

/* โหมดมืดสำหรับ Popover ที่ teleport ไปที่ body */
:global(.customize-dark.notification-popover.p-popover) {
  border-color: #334155;
  background: #161d2f;
  color: #e2e8f0;
  box-shadow: 0 18px 42px rgb(2 6 23 / 0.65);
}
:global(.customize-dark .notif-card[data-tone='warn'][data-unread='true']) {
  border-color: #684f1d;
  background: #322714;
}
:global(.customize-dark .notif-card[data-tone='danger'][data-unread='true']) {
  border-color: #6c2838;
  background: #2a1822;
}
:global(.customize-dark .notif-card:hover) { border-color: #6366f1; }
:global(.customize-dark .notif-dot) { background: #475569; }
:global(.customize-dark .notif-pill[data-tone='pending']) { --pill-fill: #453216; --pill-text: #fcd34d; }
:global(.customize-dark .footer-link.p-button) { color: #a5b4fc; }
:global(.customize-dark .footer-link.is-muted.p-button) { color: #94a3b8; }
</style>
