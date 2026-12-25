<script setup>
import { computed, ref, useId, watch } from 'vue'
import Button from 'primevue/button'
import Checkbox from 'primevue/checkbox'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import SelectButton from 'primevue/selectbutton'
import Skeleton from 'primevue/skeleton'
import { createTranslator } from '../shared/customizeLocale'
import { getStatusLabel, statusItems, withStaffDefaults } from '../shared/scheduleHelpers.js'
import '../shared/tokens.css'

const t = createTranslator('ScheduleFilterPanel')

const props = defineProps({
  /** บทบาทเริ่มต้น ('manager' | 'customer') */
  initialRole: { type: String, default: 'manager' },
  /** รายชื่อล่ามทั้งหมดสำหรับกรอง ({ id, name, dot?, count? }[]) */
  staffList: { type: Array, default: () => [] },
  /** รายการตัวเลือกสถานะ ({ key, dot, label?, count? }[]) */
  statuses: { type: Array, default: () => statusItems },
  /** ซิงก์บทบาทจากภายนอก (ใช้เมื่อฝังร่วมกับหน้าปฏิทิน) */
  role: { type: String, default: '' },
  /** แสดงตัวสลับบทบาท ผู้จัดการ/ลูกค้า ด้านบน */
  showRoleSwitch: { type: Boolean, default: true },
  /** แสดงโครงร่าง Skeleton ระหว่างรอโหลดรายชื่อล่าม/ตัวกรองจาก API */
  loading: { type: Boolean, default: false },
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

// รายชื่อจาก API มาทีหลังหรือเปลี่ยน: ถ้าเดิมเลือกครบให้เลือกครบต่อ ไม่อย่างนั้นคงเฉพาะคนที่ยังมีอยู่
watch(() => props.staffList.map(person => person.id), (ids, previousIds) => {
  if (ids.join() === previousIds.join()) return
  const hadAll = selectedStaffIds.value.length === previousIds.length
  selectedStaffIds.value = hadAll ? ids : selectedStaffIds.value.filter(id => ids.includes(id))
})

const people = computed(() => props.staffList.map(withStaffDefaults))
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
  if (!query) return people.value
  return people.value.filter(person => person.name.toLowerCase().includes(query))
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
  <section class="filter-panel-wrap indigo-theme w-100 mx-auto" style="max-width: 17.5rem" :aria-label="t('sectionAria')" :aria-busy="loading">
    <template v-if="loading">
      <div v-if="showRoleSwitch" class="d-flex justify-content-center mb-3">
        <Skeleton width="9.5rem" height="2rem" border-radius="0.45rem" />
      </div>

      <div class="filter-card d-grid gap-3 p-3">
        <div class="d-flex flex-column gap-2">
          <Skeleton width="4.5rem" height="0.75rem" border-radius="0.3rem" />
          <Skeleton width="100%" height="2.1rem" border-radius="0.45rem" />
        </div>
        <hr class="filter-divider" />
        <div class="d-flex flex-column gap-2">
          <div class="d-flex justify-content-between">
            <Skeleton width="4rem" height="0.75rem" border-radius="0.3rem" />
            <Skeleton width="2.5rem" height="0.75rem" border-radius="0.3rem" />
          </div>
          <div v-for="s in 4" :key="s" class="d-flex align-items-center justify-content-between gap-2">
            <div class="d-flex align-items-center gap-2 flex-grow-1">
              <Skeleton width="1rem" height="1rem" border-radius="0.25rem" />
              <Skeleton width="62%" height="0.78rem" border-radius="0.3rem" />
            </div>
            <Skeleton width="1.2rem" height="0.7rem" border-radius="0.25rem" />
          </div>
        </div>
        <hr class="filter-divider" />
        <div class="d-flex flex-column gap-2">
          <div class="d-flex justify-content-between">
            <Skeleton width="5rem" height="0.75rem" border-radius="0.3rem" />
            <Skeleton width="3.5rem" height="0.75rem" border-radius="0.3rem" />
          </div>
          <div v-for="p in 5" :key="p" class="d-flex align-items-center justify-content-between gap-2">
            <div class="d-flex align-items-center gap-2 flex-grow-1">
              <Skeleton width="1rem" height="1rem" border-radius="0.25rem" />
              <Skeleton width="68%" height="0.78rem" border-radius="0.3rem" />
            </div>
            <Skeleton width="1.2rem" height="0.7rem" border-radius="0.25rem" />
          </div>
        </div>
      </div>
    </template>

    <template v-else>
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
          <label class="filter-heading d-flex align-items-center gap-1 mb-2" :for="`${uid}-search`">
            <i class="bi bi-search" aria-hidden="true"></i>
            <span>{{ t('searchLabel') }}</span>
          </label>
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
            <span class="filter-heading d-inline-flex align-items-center gap-1">
              <i class="bi bi-funnel" aria-hidden="true"></i>
              <span>{{ t('statusHeading') }}</span>
            </span>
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
              <span v-if="item.count != null" class="filter-count">{{ item.count }}</span>
            </div>
          </div>
        </div>

        <hr class="filter-divider" />

        <div>
          <div class="d-flex align-items-center justify-content-between mb-2">
            <span class="filter-heading d-inline-flex align-items-center gap-1">
              <i class="bi bi-people" aria-hidden="true"></i>
              <span>{{ t('staffHeading') }}</span>
            </span>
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
              <span v-if="person.count != null" class="filter-count">{{ person.count }}</span>
            </div>
            <p v-if="!visibleStaffList.length" class="filter-empty mb-0">{{ t('emptyStaff') }}</p>
          </div>
        </div>
      </div>
    </template>
  </section>
</template>

<style scoped>
section.filter-panel-wrap {
  display: block;
  min-width: 0;
}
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
