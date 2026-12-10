<script setup>
import { computed, ref } from 'vue'
import Button from 'primevue/button'
import Divider from 'primevue/divider'
import Popover from 'primevue/popover'
import Tag from 'primevue/tag'

// === Props & Events ===
const props = defineProps({
  notifications: { type: Array, required: true },
})

const emit = defineEmits(['mark-read', 'mark-all-read', 'open-all'])

const popoverRef = ref(null)
const pendingCount = computed(() => props.notifications.filter(item => item.severity === 'warn').length)

function toggle(event) {
  popoverRef.value?.toggle(event)
}

function hide() {
  popoverRef.value?.hide()
}

defineExpose({ toggle, hide })
</script>

<template>
  <Popover ref="popoverRef" :pt="{ content: { class: 'p-0' } }">
    <div style="width: min(23.75rem, 90vw)">
      <div class="d-flex align-items-center justify-content-between gap-2 px-3 py-2 border-bottom">
        <div class="d-flex align-items-center gap-2">
          <span class="fw-bold small">การแจ้งเตือน ({{ notifications.length }})</span>
          <Tag v-if="pendingCount" :value="`รอยืนยัน ${pendingCount}`" severity="warn" rounded />
        </div>
        <div class="d-flex align-items-center gap-1">
          <Button text size="small" label="อ่านทั้งหมด" class="p-1" @click="emit('mark-all-read')" />
          <Button text rounded size="small" aria-label="ปิดรายการแจ้งเตือน" @click="hide">
            <template #icon><i class="bi bi-x-lg" aria-hidden="true"></i></template>
          </Button>
        </div>
      </div>

      <div class="d-grid">
        <button
          v-for="item in notifications"
          :key="item.id"
          type="button"
          class="d-flex align-items-start justify-content-between gap-2 px-3 py-2 border-0 border-bottom text-start bg-transparent"
          :class="{ 'bg-primary-subtle': item.unread }"
          @click="emit('mark-read', item.id)"
        >
          <div class="min-w-0">
            <div class="d-flex align-items-center gap-2">
              <span
                v-if="item.unread"
                class="rounded-circle bg-primary flex-shrink-0"
                style="width: 0.45rem; height: 0.45rem"
              ></span>
              <span class="fw-semibold text-truncate" style="font-size: 0.8rem">{{ item.title }}</span>
            </div>
            <div class="text-body-secondary text-truncate mt-1" style="font-size: 0.72rem">{{ item.sub }}</div>
          </div>
          <Tag :value="item.tagLabel" :severity="item.severity" rounded class="flex-shrink-0" />
        </button>
      </div>

      <Divider class="my-0" />

      <div class="p-2 text-center">
        <Button
          text
          size="small"
          label="ดูรายการจัดการทั้งหมด →"
          class="w-100"
          @click="emit('open-all'); hide()"
        />
      </div>
    </div>
  </Popover>
</template>
