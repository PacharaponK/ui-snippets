<script setup>
import Button from 'primevue/button'
import Tab from 'primevue/tab'
import TabList from 'primevue/tablist'
import Tabs from 'primevue/tabs'
import { createTranslator } from '../shared/customizeLocale'

const t = createTranslator('ManagementTabs')

// === Props & Events ===
defineProps({
  activeTab: { type: String, required: true },
  tabs: { type: Array, required: true },
})

const emit = defineEmits(['update:activeTab', 'open-shift', 'open-add'])

const tabIcons = {
  directory: 'bi-people',
  'ot-flex': 'bi-clock-history',
  leave: 'bi-calendar-x',
}
</script>

<template>
  <!-- หัวการ์ด: แท็บแบบขีดเส้นใต้ + ปุ่มตั้งค่า OT/Flex/ลา และเพิ่มล่าม -->
  <div class="management-toolbar management-tabs d-flex align-items-center justify-content-between flex-wrap gap-2">
    <Tabs :value="activeTab" class="management-tablist-wrap min-w-0" @update:value="emit('update:activeTab', $event)">
      <TabList :aria-label="t('tabsAria')">
        <Tab v-for="tab in tabs" :key="tab.value" :value="tab.value">
          <span class="d-inline-flex align-items-center gap-2">
            <i v-if="tabIcons[tab.value]" class="bi" :class="tabIcons[tab.value]" aria-hidden="true"></i>
            <span>{{ tab.label }} {{ tab.count }}</span>
          </span>
        </Tab>
      </TabList>
    </Tabs>

    <div class="d-flex flex-wrap align-items-center gap-2 px-3 py-2">
      <Button size="small" class="btn-plain px-3 px-sm-4" :label="t('btnShift')" @click="emit('open-shift')">
        <template #icon><i class="bi bi-sliders me-1" aria-hidden="true"></i></template>
      </Button>
      <Button size="small" class="px-3 px-sm-4" :label="t('btnAdd')" @click="emit('open-add')">
        <template #icon><i class="bi bi-person-plus me-1" aria-hidden="true"></i></template>
      </Button>
    </div>
  </div>
</template>

<style scoped>
.management-tabs {
  border-bottom: 1px solid var(--cz-border, #e2e8f0);
  min-width: 0;
}

.management-tablist-wrap {
  max-width: 100%;
}

/* แท็บ: ตัวอักษร 13px, แท็บที่เลือกเป็นสี Indigo พร้อมเส้นใต้ */
.management-tabs :deep(.p-tablist-tab-list) { border: 0; background: transparent; }
.management-tabs :deep(.p-tab) {
  min-width: 6.5rem;
  padding: 0.9rem 1.25rem;
  border: 0;
  color: var(--cz-text-muted, #64748b);
  font-size: 0.8rem;
  font-weight: 500;
  white-space: nowrap;
}
.management-tabs :deep(.p-tab-active) { color: var(--bs-primary, #4f46e5); font-weight: 600; }
.management-tabs :deep(.p-tablist-active-bar) { bottom: 0; height: 2px; background: var(--bs-primary, #4f46e5); }
.management-tabs :deep(.p-button) { font-size: 0.75rem; font-weight: 600; border-radius: 0.375rem; }

@media (max-width: 575.98px) {
  .management-tabs :deep(.p-tab) {
    min-width: auto;
    padding: 0.72rem 0.75rem;
    font-size: 0.74rem;
  }
}
</style>
