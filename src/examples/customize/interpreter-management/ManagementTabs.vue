<script setup>
import Button from 'primevue/button'
import Tab from 'primevue/tab'
import TabList from 'primevue/tablist'
import Tabs from 'primevue/tabs'

// === Props & Events ===
defineProps({
  activeTab: { type: String, required: true },
  tabs: { type: Array, required: true },
})

const emit = defineEmits(['update:activeTab', 'open-shift', 'open-add'])
</script>

<template>
  <!-- หัวการ์ด: แท็บแบบขีดเส้นใต้ + ปุ่มตั้งค่า OT/Flex/ลา และเพิ่มล่าม -->
  <div class="management-toolbar management-tabs d-flex align-items-center justify-content-between flex-wrap gap-2 pe-3">
    <Tabs :value="activeTab" class="flex-shrink-0" @update:value="emit('update:activeTab', $event)">
      <TabList aria-label="หมวดหมู่การจัดการล่าม">
        <Tab v-for="tab in tabs" :key="tab.value" :value="tab.value">{{ tab.label }} {{ tab.count }}</Tab>
      </TabList>
    </Tabs>

    <div class="d-flex flex-wrap align-items-center gap-2 py-2">
      <Button size="small" class="btn-plain px-4" label="ตั้งค่า OT / Flex / ลา" @click="emit('open-shift')" />
      <Button size="small" class="px-5" label="+ เพิ่มล่ามใหม่" @click="emit('open-add')" />
    </div>
  </div>
</template>

<style scoped>
.management-tabs {
  border-bottom: 1px solid #e2e8f0;
}

/* แท็บ: ตัวอักษร 13px, แท็บที่เลือกเป็นสี Indigo พร้อมเส้นใต้ */
.management-tabs :deep(.p-tablist-tab-list) { border: 0; background: transparent; }
.management-tabs :deep(.p-tab) {
  min-width: 7.5rem;
  padding: 1.05rem 1.5rem;
  border: 0;
  color: #64748b;
  font-size: 0.8rem;
  font-weight: 500;
}
.management-tabs :deep(.p-tab-active) { color: #4f46e5; font-weight: 600; }
.management-tabs :deep(.p-tablist-active-bar) { bottom: 0; height: 2px; background: #4f46e5; }
.management-tabs :deep(.p-button) { font-size: 0.75rem; font-weight: 600; border-radius: 0.375rem; }
</style>
