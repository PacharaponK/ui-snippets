<script setup>
import { computed, ref, useId } from 'vue'

const staff = [
  { id: 'maya', name: 'Maya Patel', dot: '#10b981', count: 4 },
  { id: 'leo', name: 'Leo Brooks', dot: '#6366f1', count: 3 },
  { id: 'nia', name: 'Nia Reed', dot: '#f59e0b', count: 3 },
  { id: 'kai', name: 'Kai Morgan', dot: '#14b8a6', count: 3 },
  { id: 'rosa', name: 'Rosa Alvarez', dot: '#f43f5e', count: 4 },
  { id: 'iris', name: 'Iris Chen', dot: '#0ea5e9', count: 4 },
  { id: 'owen', name: 'Owen Park', dot: '#a855f7', count: 3 },
  { id: 'leah', name: 'Leah Stone', dot: '#f97316', count: 3 },
  { id: 'theo', name: 'Theo Grant', dot: '#06b6d4', count: 3 },
  { id: 'zara', name: 'Zara Singh', dot: '#d946ef', count: 4 },
]

const statusItems = [
  { key: 'confirmed', label: 'ยืนยันแล้ว', dot: '#059669', count: 14 },
  { key: 'pending', label: 'รอยืนยัน', dot: '#d97706', count: 8 },
  { key: 'completed', label: 'เสร็จสิ้น', dot: '#9333ea', count: 12 },
  { key: 'blocked', label: 'ไม่ว่าง', dot: '#64748b', count: 5 },
]

const uid = useId()
const searchQuery = ref('')
const selectedStatuses = ref(statusItems.map(item => item.key))
const selectedStaffIds = ref(staff.map(person => person.id))

const allStaffSelected = computed(() => selectedStaffIds.value.length === staff.length)

const visibleStaffList = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  if (!query) return staff
  return staff.filter(person => person.name.toLowerCase().includes(query))
})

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
  <section class="filter-panel-wrap mx-auto" aria-label="ตัวกรองตารางจองล่าม">
    <div class="sidebar-card d-grid gap-3">
      <div>
        <label class="filter-section-title mb-2" :for="`${uid}-search`">ค้นหา</label>
        <div class="sidebar-search">
          <i class="pi pi-search" aria-hidden="true"></i>
          <input
            :id="`${uid}-search`"
            v-model="searchQuery"
            type="search"
            class="sidebar-search-input"
            placeholder="ค้นหาผู้จองหรือล่าม..."
          >
        </div>
      </div>

      <div>
        <div class="d-flex align-items-center justify-content-between mb-2">
          <span class="filter-section-title">สถานะ</span>
          <button type="button" class="filter-link-btn" @click="resetFilters">รีเซ็ต</button>
        </div>
        <div class="d-grid gap-1">
          <label v-for="item in statusItems" :key="item.key" class="filter-check-row">
            <span class="d-flex align-items-center gap-2 min-w-0">
              <input v-model="selectedStatuses" type="checkbox" :value="item.key" class="filter-checkbox">
              <span class="filter-dot" :style="{ backgroundColor: item.dot }"></span>
              <span class="text-truncate">{{ item.label }}</span>
            </span>
            <span class="filter-count">{{ item.count }}</span>
          </label>
        </div>
      </div>

      <div>
        <div class="d-flex align-items-center justify-content-between mb-2">
          <span class="filter-section-title">กรองล่าม</span>
          <button type="button" class="filter-link-btn" @click="toggleAllStaff">
            {{ allStaffSelected ? `ทั้งหมด (${staff.length})` : 'เลือกทั้งหมด' }}
          </button>
        </div>
        <div class="d-grid gap-1">
          <label v-for="person in visibleStaffList" :key="person.id" class="filter-check-row">
            <span class="d-flex align-items-center gap-2 min-w-0">
              <input v-model="selectedStaffIds" type="checkbox" :value="person.id" class="filter-checkbox">
              <span class="filter-dot" :style="{ backgroundColor: person.dot }"></span>
              <span class="text-truncate">{{ person.name }}</span>
            </span>
            <span class="filter-count">{{ person.count }}</span>
          </label>
          <p v-if="!visibleStaffList.length" class="text-muted small mb-0">ไม่พบชื่อล่ามที่ค้นหา</p>
        </div>
      </div>

      <div class="filter-summary-footer">
        แสดง {{ selectedStatuses.length }} สถานะ · {{ selectedStaffIds.length }} / {{ staff.length }} ล่าม
      </div>
    </div>
  </section>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Google+Sans:wght@400..700&display=swap');

.filter-panel-wrap {
  font-family: 'Google Sans', system-ui, sans-serif;
  --fp-ink: #0f172a;
  --fp-text: #334155;
  --fp-muted: #64748b;
  --fp-line: #e2e8f0;
  --fp-surface-subtle: #f8fafc;
  --fp-accent: #4f46e5;
  width: 100%;
  max-width: 16rem;
  color: var(--fp-ink);
}

.sidebar-card {
  padding: 0.9rem;
  border: 1px solid var(--fp-line);
  border-radius: 0.75rem;
  background: #fff;
}

.filter-section-title {
  display: block;
  color: var(--fp-text);
  font-size: 0.74rem;
  font-weight: 700;
}

.filter-link-btn {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--fp-accent);
  font-size: 0.7rem;
  font-weight: 600;
  cursor: pointer;
}

.sidebar-search {
  position: relative;
  display: flex;
  align-items: center;
}

.sidebar-search .pi {
  position: absolute;
  left: 0.6rem;
  color: var(--fp-muted);
  font-size: 0.72rem;
  pointer-events: none;
}

.sidebar-search-input {
  width: 100%;
  height: 2rem;
  padding: 0.25rem 0.6rem 0.25rem 1.85rem;
  border: 1px solid var(--fp-line);
  border-radius: 0.45rem;
  background: var(--fp-surface-subtle);
  color: var(--fp-ink);
  font-size: 0.74rem;
}

.filter-check-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem;
  padding: 0.15rem 0;
  color: var(--fp-text);
  font-size: 0.74rem;
  cursor: pointer;
}

.filter-checkbox {
  width: 0.85rem;
  height: 0.85rem;
  accent-color: var(--fp-accent);
  cursor: pointer;
}

.filter-dot {
  flex: 0 0 auto;
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 50%;
}

.filter-count {
  color: var(--fp-muted);
  font-size: 0.7rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.filter-summary-footer {
  padding-top: 0.6rem;
  border-top: 1px solid var(--fp-line);
  color: var(--fp-muted);
  font-size: 0.68rem;
  text-align: center;
}
</style>
