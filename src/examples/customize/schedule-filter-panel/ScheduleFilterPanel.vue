<script setup>
import { computed, ref, useId } from 'vue'
import Badge from 'primevue/badge'
import Button from 'primevue/button'
import Card from 'primevue/card'
import Checkbox from 'primevue/checkbox'
import Divider from 'primevue/divider'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import SelectButton from 'primevue/selectbutton'
import Tag from 'primevue/tag'
import { staff, statusItems } from '../shared/scheduleData'
import '../shared/tokens.css'

// === สถานะตัวกรองและการค้นหาล่าม ===
const uid = useId()
const roleMode = ref('manager')
const roleOptions = [
  { id: 'manager', label: 'ผู้จัดการ' },
  { id: 'customer', label: 'ลูกค้า' },
]

const searchQuery = ref('')
const selectedStatuses = ref(statusItems.map(item => item.key))
const selectedStaffIds = ref(staff.map(person => person.id))

const allStaffSelected = computed(() => selectedStaffIds.value.length === staff.length)

const displayedStatusItems = computed(() =>
  statusItems.map(item =>
    item.key === 'blocked' && roleMode.value === 'customer'
      ? { ...item, label: 'ปิดช่วงเวลา' }
      : item,
  ),
)

const visibleStaffList = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  if (!query) return staff
  return staff.filter(person => person.name.toLowerCase().includes(query))
})

function shiftBadgeFor(person) {
  if (person.shiftType === 'ot') return { label: 'OT', severity: 'secondary', toneClass: 'tone-ot border' }
  if (person.shiftType === 'flex') return { label: 'Flex', severity: 'secondary' }
  if (person.shiftType === 'leave') return { label: 'ลา', severity: 'danger' }
  return null
}

// === คำสั่งเลือกทั้งหมดและรีเซ็ต ===
function toggleAllStaff() {
  selectedStaffIds.value = allStaffSelected.value ? [] : staff.map(person => person.id)
}

function resetFilters() {
  searchQuery.value = ''
  selectedStatuses.value = statusItems.map(item => item.key)
  selectedStaffIds.value = staff.map(person => person.id)
}
</script>

<template>
  <section class="filter-panel-wrap w-100 mx-auto" style="max-width: 17.5rem" aria-label="ตัวกรองตารางจองล่าม">
    <Card class="border shadow-none" :pt="{ body: { class: 'p-3' } }">
      <template #content>
        <div class="d-grid gap-3">
          <div class="d-flex justify-content-center">
            <SelectButton
              v-model="roleMode"
              :options="roleOptions"
              option-label="label"
              option-value="id"
              :allow-empty="false"
              size="small"
              aria-label="บทบาทมุมมองตัวกรอง"
            />
          </div>

          <div>
            <label class="form-label small fw-bold mb-2" :for="`${uid}-search`">ค้นหา</label>
            <IconField class="sidebar-search">
              <InputIcon class="bi bi-search" />
              <InputText
                :id="`${uid}-search`"
                v-model="searchQuery"
                type="search"
                size="small"
                fluid
                :placeholder="roleMode === 'customer' ? 'ค้นหาล่าม...' : 'ค้นหาผู้จองหรือล่าม...'"
              />
            </IconField>
          </div>

          <div>
            <div class="d-flex align-items-center justify-content-between mb-2">
              <span class="small fw-bold">สถานะ</span>
              <Button text size="small" label="รีเซ็ต" class="p-0" @click="resetFilters" />
            </div>
            <div class="d-grid gap-2">
              <div
                v-for="item in displayedStatusItems"
                :key="item.key"
                class="filter-check-row d-flex align-items-center justify-content-between gap-2"
              >
                <label
                  :for="`${uid}-status-${item.key}`"
                  class="d-flex align-items-center gap-2 min-w-0 small mb-0"
                  style="cursor: pointer"
                >
                  <Checkbox
                    v-model="selectedStatuses"
                    :input-id="`${uid}-status-${item.key}`"
                    :value="item.key"
                    size="small"
                  />
                  <span
                    class="rounded-circle flex-shrink-0"
                    :style="{ width: '0.45rem', height: '0.45rem', backgroundColor: item.dot }"
                  ></span>
                  <span class="text-truncate">{{ item.label }}</span>
                </label>
                <Badge :value="item.count" severity="secondary" size="small" />
              </div>
            </div>
          </div>

          <div>
            <div class="d-flex align-items-center justify-content-between mb-2">
              <span class="small fw-bold">กรองล่าม</span>
              <Button
                text
                size="small"
                :label="allStaffSelected ? `ทั้งหมด (${staff.length})` : 'เลือกทั้งหมด'"
                class="p-0"
                @click="toggleAllStaff"
              />
            </div>
            <div class="d-grid gap-2">
              <div
                v-for="person in visibleStaffList"
                :key="person.id"
                class="filter-check-row d-flex align-items-center justify-content-between gap-2"
              >
                <label
                  :for="`${uid}-staff-${person.id}`"
                  class="d-flex align-items-center gap-2 min-w-0 small mb-0"
                  style="cursor: pointer"
                >
                  <Checkbox
                    v-model="selectedStaffIds"
                    :input-id="`${uid}-staff-${person.id}`"
                    :value="person.id"
                    size="small"
                  />
                  <span
                    class="rounded-circle flex-shrink-0"
                    :style="{ width: '0.45rem', height: '0.45rem', backgroundColor: person.dot }"
                  ></span>
                  <span class="text-truncate">{{ person.name }}</span>
                  <Tag
                    v-if="shiftBadgeFor(person)"
                    :value="shiftBadgeFor(person).label"
                    :severity="shiftBadgeFor(person).severity"
                    :class="shiftBadgeFor(person).toneClass"
                    rounded
                  />
                </label>
                <Badge :value="person.count" severity="secondary" size="small" />
              </div>
              <p v-if="!visibleStaffList.length" class="text-body-secondary small mb-0">ไม่พบชื่อล่ามที่ค้นหา</p>
            </div>
          </div>

          <Divider class="my-0" />

          <div class="text-center text-body-secondary" style="font-size: 0.72rem">
            แสดง {{ selectedStatuses.length }} สถานะ · {{ selectedStaffIds.length }} / {{ staff.length }} ล่าม
          </div>
        </div>
      </template>
    </Card>
  </section>
</template>
