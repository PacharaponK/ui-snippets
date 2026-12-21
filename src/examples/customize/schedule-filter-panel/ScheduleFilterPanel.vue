<script setup>
import { computed, ref, useId, watch } from 'vue'
import Button from 'primevue/button'
import Checkbox from 'primevue/checkbox'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import SelectButton from 'primevue/selectbutton'
import { createTranslator } from '../shared/customizeLocale'
import { getStatusLabel, staff, statusItems } from '../shared/scheduleData'
import '../shared/tokens.css'

const t = createTranslator({
  sectionAria: { th: 'ตัวกรองตารางจองล่าม', en: 'Interpreter schedule filters', ja: '通訳スケジュールフィルター' },
  roleSwitchAria: { th: 'บทบาทมุมมองตัวกรอง', en: 'Filter view role', ja: 'フィルター表示ロール' },
  roleManager: { th: 'ผู้จัดการ', en: 'Manager', ja: '管理者' },
  roleCustomer: { th: 'ลูกค้า', en: 'Customer', ja: '顧客' },
  searchLabel: { th: 'ค้นหา', en: 'Search', ja: '検索' },
  searchCustomer: { th: 'ค้นหาล่าม...', en: 'Search interpreters...', ja: '通訳者を検索...' },
  searchManager: { th: 'ค้นหาผู้จองหรือล่าม...', en: 'Search requester or interpreter...', ja: '予約者・通訳者を検索...' },
  statusHeading: { th: 'สถานะ', en: 'Status', ja: 'ステータス' },
  reset: { th: 'รีเซ็ต', en: 'Reset', ja: 'リセット' },
  staffHeading: { th: 'กรองล่าม', en: 'Interpreters', ja: '通訳者フィルター' },
  staffAll: { th: 'ทั้งหมด ({total})', en: 'All ({total})', ja: 'すべて ({total})' },
  staffPartial: {
    th: '{selected} / {total} คน · ล้าง',
    en: '{selected} / {total} · Reset',
    ja: '{selected} / {total}名 · リセット',
  },
  emptyStaff: {
    th: 'ไม่พบชื่อล่ามที่ค้นหา',
    en: 'No matching interpreters found',
    ja: '一致する通訳者が見つかりません',
  },
})

const props = defineProps({
  /** บทบาทเริ่มต้น ('manager' | 'customer') */
  initialRole: { type: String, default: 'manager' },
  /** รายชื่อล่ามทั้งหมดสำหรับกรอง */
  staffList: { type: Array, default: () => staff },
  /** รายการตัวเลือกสถานะพร้อมจุดสีและจำนวน */
  statuses: { type: Array, default: () => statusItems },
  /** ซิงก์บทบาทจากภายนอก (ใช้เมื่อฝังร่วมกับหน้าปฏิทิน) */
  role: { type: String, default: '' },
  /** แสดงตัวสลับบทบาท ผู้จัดการ/ลูกค้า ด้านบน */
  showRoleSwitch: { type: Boolean, default: true },
})

const emit = defineEmits(['change'])

// === สถานะตัวกรองและการค้นหาล่าม ===
const uid = useId()
const roleMode = ref(props.role || props.initialRole)
watch(() => props.role, value => {
  if (value && value !== roleMode.value) roleMode.value = value
})
const roleOptions = computed(() => [
  { id: 'manager', label: t('roleManager') },
  { id: 'customer', label: t('roleCustomer') },
])

const searchQuery = ref('')
const selectedStatuses = ref(props.statuses.map(item => item.key))
const selectedStaffIds = ref(props.staffList.map(person => person.id))

const allStaffSelected = computed(() => selectedStaffIds.value.length === props.staffList.length)

const displayedStatusItems = computed(() =>
  props.statuses.map(item => {
    const localized = getStatusLabel(item.key, { roleMode: roleMode.value })
    return {
      ...item,
      label: localized !== item.key ? localized : item.label,
    }
  }),
)

const visibleStaffList = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  if (!query) return props.staffList
  return props.staffList.filter(person => person.name.toLowerCase().includes(query))
})

watch([roleMode, searchQuery, selectedStatuses, selectedStaffIds], () => {
  emit('change', {
    roleMode: roleMode.value,
    searchQuery: searchQuery.value,
    selectedStatuses: [...selectedStatuses.value],
    selectedStaffIds: [...selectedStaffIds.value],
  })
}, { deep: true })

// === คำสั่งเลือกทั้งหมดและรีเซ็ต ===
function toggleAllStaff() {
  selectedStaffIds.value = allStaffSelected.value ? [] : props.staffList.map(person => person.id)
}

function resetFilters() {
  searchQuery.value = ''
  selectedStatuses.value = props.statuses.map(item => item.key)
  selectedStaffIds.value = props.staffList.map(person => person.id)
}
</script>

<template>
  <section class="filter-panel-wrap indigo-theme w-100 mx-auto" style="max-width: 17.5rem" :aria-label="t('sectionAria')">
    <div v-if="showRoleSwitch" class="d-flex justify-content-center mb-3">
      <SelectButton
        v-model="roleMode"
        :options="roleOptions"
        option-label="label"
        option-value="id"
        :allow-empty="false"
        size="small"
        class="view-switch"
        :aria-label="t('roleSwitchAria')"
      />
    </div>

    <div class="filter-card d-grid gap-2 p-3">
      <div>
        <label class="filter-heading d-block mb-2" :for="`${uid}-search`">{{ t('searchLabel') }}</label>
        <IconField class="sidebar-search">
          <InputIcon class="bi bi-search" />
          <InputText
            :id="`${uid}-search`"
            v-model="searchQuery"
            type="search"
            size="small"
            fluid
            :placeholder="roleMode === 'customer' ? t('searchCustomer') : t('searchManager')"
          />
        </IconField>
      </div>

      <hr class="filter-divider" />

      <div>
        <div class="d-flex align-items-center justify-content-between mb-2">
          <span class="filter-heading">{{ t('statusHeading') }}</span>
          <Button text size="small" :label="t('reset')" class="filter-link" @click="resetFilters" />
        </div>
        <div class="d-grid gap-2">
          <div
            v-for="item in displayedStatusItems"
            :key="item.key"
            class="filter-check-row d-flex align-items-center justify-content-between gap-2"
          >
            <label :for="`${uid}-status-${item.key}`" class="filter-row-label d-flex align-items-center gap-2 min-w-0 mb-0 fw-medium" :class="{ 'is-strong': item.key === 'blocked' }">
              <Checkbox v-model="selectedStatuses" :input-id="`${uid}-status-${item.key}`" :value="item.key" size="small" />
              <span class="filter-dot" :style="{ backgroundColor: item.dot }" aria-hidden="true"></span>
              <span class="text-truncate">{{ item.label }}</span>
            </label>
            <span class="filter-count">{{ item.count }}</span>
          </div>
        </div>
      </div>

      <hr class="filter-divider" />

      <div>
        <div class="d-flex align-items-center justify-content-between mb-2">
          <span class="filter-heading">{{ t('staffHeading') }}</span>
          <Button
            text
            size="small"
            :label="allStaffSelected
              ? t('staffAll', { total: staffList.length })
              : t('staffPartial', { selected: selectedStaffIds.length, total: staffList.length })"
            class="filter-link"
            @click="toggleAllStaff"
          />
        </div>
        <div class="d-grid gap-2">
          <div
            v-for="person in visibleStaffList"
            :key="person.id"
            class="filter-check-row d-flex align-items-center justify-content-between gap-2"
          >
            <label :for="`${uid}-staff-${person.id}`" class="filter-row-label d-flex align-items-center gap-2 min-w-0 mb-0">
              <Checkbox v-model="selectedStaffIds" :input-id="`${uid}-staff-${person.id}`" :value="person.id" size="small" />
              <span class="filter-dot" :style="{ backgroundColor: person.dot }" aria-hidden="true"></span>
              <span class="text-truncate">{{ person.name }}</span>
            </label>
            <span class="filter-count">{{ person.count }}</span>
          </div>
          <p v-if="!visibleStaffList.length" class="filter-empty mb-0">{{ t('emptyStaff') }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.filter-card {
  border: 1px solid var(--cz-border, #e2e8f0);
  border-radius: 0.75rem;
  background: var(--cz-bg, #fff);
}
.filter-heading { color: var(--cz-text-muted, #64748b); font-size: 0.66rem; font-weight: 600; }
.filter-divider { margin: 0.25rem 0; border-color: var(--cz-border, #e2e8f0); opacity: 1; }
.filter-link.p-button { padding: 0; color: var(--cz-accent-text, #4338ca); font-size: 0.66rem; font-weight: 600; }
.filter-row-label { color: var(--cz-text-body, #334155); font-size: 0.72rem; cursor: pointer; }
.filter-row-label.is-strong { color: var(--cz-text, #0f172a); }
.filter-dot { width: 0.375rem; height: 0.375rem; flex: 0 0 auto; border-radius: 50%; }
.filter-count { color: var(--cz-text-muted, #64748b); font-size: 0.66rem; }
.filter-empty { color: var(--cz-text-muted, #64748b); font-size: 0.72rem; }
.sidebar-search :deep(.p-inputtext) {
  border-color: var(--cz-border-strong, #cbd5e1);
  background: var(--cz-bg-subtle, #f8fafc);
  color: var(--cz-text, #0f172a);
  font-size: 0.72rem;
}
.sidebar-search :deep(.p-inputicon) { color: var(--cz-text-muted, #64748b); }
</style>
