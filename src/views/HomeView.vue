<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ComponentCard from '../components/gallery/ComponentCard.vue'
import { categories, componentRegistry, findFramework, frameworks } from '../data/componentRegistry'
import { customizeCategoryId } from '../data/libraryAccess'
import { galleryLocation, readGalleryFilters } from '../router/galleryLocation'
import { summarizeCustomizeKit } from '../utils/workspaceAnatomy'

const route = useRoute()
const router = useRouter()
const filters = computed(() => readGalleryFilters(route.query))
const frameworkOptions = [{ id: 'all', name: 'All' }, ...frameworks]

const isCustomizeGallery = computed(() => filters.value.category === customizeCategoryId)
const customizeEntries = computed(() =>
  componentRegistry.value.filter(entry => entry.category === customizeCategoryId),
)
const customizeKit = computed(() => summarizeCustomizeKit(customizeEntries.value))
const activeTag = ref('all')
const activeSharedFile = ref('')

watch(isCustomizeGallery, () => {
  activeTag.value = 'all'
  activeSharedFile.value = ''
})

const THAI_TOPIC_LABELS = {
  all: 'ทั้งหมด',
  calendar: 'Calendar',
  schedule: 'Schedule',
  staff: 'ล่าม',
  booking: 'Booking',
  availability: 'เวลาว่าง',
  overview: 'ภาพรวม',
  kpi: 'KPI',
  metrics: 'Metrics',
  summary: 'Summary',
  cards: 'Cards',
  mini: 'Mini',
  datepicker: 'DatePicker',
  sidebar: 'Sidebar',
  holiday: 'วันหยุด',
  filter: 'Filter',
  search: 'Search',
  checkbox: 'Checkbox',
  navigation: 'นำทาง',
  notifications: 'แจ้งเตือน',
  evaluation: 'ประเมินผล',
  rating: 'Rating',
  management: 'จัดการทีม',
  shift: 'กะงาน',
  leave: 'วันลา',
  ot: 'OT',
  customer: 'ลูกค้า',
  manager: 'ผู้จัดการ',
}

const topicOptions = computed(() => [
  { id: 'all', name: 'ทั้งหมด' },
  ...customizeKit.value.filterTags.map(tag => ({
    id: tag,
    name: THAI_TOPIC_LABELS[tag] || (tag === 'kpi' ? 'KPI' : tag[0].toUpperCase() + tag.slice(1)),
  })),
])

const heading = computed(() => {
  const { category, framework } = filters.value
  if (category === customizeCategoryId) return 'Customize Components'
  if (category) return categories.find(item => item.id === category).name
  if (framework !== 'all') return `${findFramework(framework).name} components`
  return 'All components'
})

const hasActiveFilters = computed(() => {
  if (filters.value.search.trim()) return true
  if (isCustomizeGallery.value) {
    return activeTag.value !== 'all' || Boolean(activeSharedFile.value)
  }
  return filters.value.framework !== 'all'
})

const results = computed(() => {
  const { search, category, framework } = filters.value
  const terms = search.toLowerCase().trim().split(/\s+/).filter(Boolean)

  return componentRegistry.value.filter(entry => {
    const matchesFramework = framework === 'all' || entry.framework === framework
    const matchesCategory = !category || entry.category === category
    const matchesTopic = !isCustomizeGallery.value
      || activeTag.value === 'all'
      || entry.tags?.includes(activeTag.value)
    const matchesShared = !isCustomizeGallery.value
      || !activeSharedFile.value
      || entry.workspaceFiles?.some(file => file.path === activeSharedFile.value)
    const searchable = [entry.name, entry.description, entry.moduleGroup, ...(entry.tags || [])]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()

    return matchesFramework && matchesCategory && matchesTopic && matchesShared && terms.every(term => searchable.includes(term))
  })
})

function toggleSharedFile(path) {
  activeSharedFile.value = activeSharedFile.value === path ? '' : path
}

function selectFramework(framework) {
  router.push(galleryLocation({ ...filters.value, framework }))
}

function clearFilters() {
  activeTag.value = 'all'
  activeSharedFile.value = ''
  router.push(isCustomizeGallery.value ? galleryLocation({ category: customizeCategoryId }) : galleryLocation())
}
</script>

<template>
  <section v-if="isCustomizeGallery" class="customize-overview-hero" aria-labelledby="customize-title">
    <div class="d-flex flex-wrap align-items-start justify-content-between gap-3">
      <div class="customize-hero-copy">
        <div class="customize-eyebrow">
          <i class="pi pi-sliders-h" aria-hidden="true"></i>
          <span>เฉพาะสมาชิก · Multi-file Workspace</span>
        </div>
        <h1 id="customize-title">Customize Components</h1>
        <p>
          ชุด Vue component แบบ multi-file พร้อมใช้งานจริง รองรับ auto-trace dependencies และคู่มือชี้จุดแก้ไขครบทุกไฟล์
        </p>
      </div>

      <div class="d-flex flex-wrap gap-2 customize-stat-row">
        <div class="customize-stat-pill">
          <strong>{{ customizeKit.componentCount }}</strong>
          <span>Components</span>
        </div>
        <div class="customize-stat-pill">
          <strong>{{ customizeKit.uniqueFileCount }}</strong>
          <span>ไฟล์ทั้งหมด</span>
        </div>
        <div class="customize-stat-pill">
          <strong>{{ customizeKit.sharedFiles.length }}</strong>
          <span>Shared modules</span>
        </div>
      </div>
    </div>

    <div v-if="customizeKit.sharedFiles.length" class="shared-foundation-strip mt-3">
      <span class="shared-foundation-label">Shared modules:</span>
      <div class="d-flex flex-wrap gap-2">
        <button
          v-for="shared in customizeKit.sharedFiles"
          :key="shared.path"
          type="button"
          class="shared-foundation-chip"
          :aria-pressed="activeSharedFile === shared.path"
          :title="`กรองเฉพาะ component ที่ใช้ ${shared.path} (ใช้ร่วมโดย: ${shared.usedByComponents.join(', ')})`"
          @click="toggleSharedFile(shared.path)"
        >
          <code>{{ shared.path }}</code>
          <span class="shared-usage-count">ใช้ร่วม {{ shared.usedByComponents.length }} ชุด</span>
        </button>
      </div>
    </div>
  </section>

  <section v-else class="library-hero" aria-labelledby="library-title">
    <div class="hero-content">
      <h1 id="library-title">Component library</h1>
      <p>Browse live PrimeVue and Bootstrap examples, inspect the source, and copy reusable Vue snippets.</p>
    </div>
    <div class="hero-art" aria-hidden="true">
      <div class="hero-orbit"></div>
      <div class="hero-editor">
        <div class="hero-editor-bar"><span></span><span></span><span></span></div>
        <div class="hero-editor-code">
          <div><span>&lt;template&gt;</span></div>
          <div>&nbsp;&nbsp;&lt;<b>Button</b> <em>label</em>=<strong>"Run"</strong> /&gt;</div>
          <div><span>&lt;/template&gt;</span></div>
        </div>
      </div>
      <div class="hero-sample">
        <span><i class="pi pi-play" aria-hidden="true"></i> Run</span>
      </div>
      <i class="pi pi-code hero-code-icon"></i>
    </div>
  </section>

  <section class="gallery-section" aria-labelledby="gallery-heading">
    <div class="gallery-toolbar">
      <div class="gallery-heading">
        <h2 id="gallery-heading">{{ heading }}</h2>
        <div class="d-flex flex-wrap align-items-center gap-2">
          <p aria-live="polite">
            <template v-if="isCustomizeGallery">{{ results.length }} รายการ</template>
            <template v-else>{{ results.length }} {{ results.length === 1 ? 'component' : 'components' }}</template>
          </p>
          <button
            v-if="hasActiveFilters"
            type="button"
            class="gallery-clear-pill"
            @click="clearFilters"
          >
            <i class="pi pi-times" aria-hidden="true"></i>
            <span>{{ isCustomizeGallery ? (activeSharedFile ? `ล้างตัวกรอง (${activeSharedFile.split('/').pop()})` : 'ล้าง Filter') : 'Clear filters' }}</span>
          </button>
        </div>
      </div>
      <div v-if="isCustomizeGallery" class="framework-filter" role="group" aria-label="กรองตาม tag">
        <button
          v-for="item in topicOptions"
          :key="item.id"
          type="button"
          :aria-pressed="activeTag === item.id"
          @click="activeTag = item.id"
        >
          {{ item.name }}
        </button>
      </div>
      <div v-else class="framework-filter" role="group" aria-label="Filter by framework">
        <button
          v-for="item in frameworkOptions"
          :key="item.id"
          type="button"
          :aria-pressed="filters.framework === item.id"
          @click="selectFramework(item.id)"
        >
          {{ item.name }}
        </button>
      </div>
    </div>

    <div v-if="results.length" class="gallery-grid" :class="{ 'gallery-grid-customize': isCustomizeGallery }">
      <ComponentCard v-for="example in results" :key="example.id" :example="example" />
    </div>
    <div v-else class="empty-state">
      <span class="empty-icon"><i class="pi pi-search" aria-hidden="true"></i></span>
      <h3>{{ isCustomizeGallery ? 'ไม่พบ Component ที่ตรงกัน' : 'No components found' }}</h3>
      <p>{{ isCustomizeGallery ? 'ลองเปลี่ยนคำค้นหาหรือล้าง filter ปัจจุบัน' : 'Try another search term or clear the current filters.' }}</p>
      <button class="primary-action" type="button" @click="clearFilters">
        {{ isCustomizeGallery ? 'ล้าง Filter' : 'Clear filters' }}
      </button>
    </div>
  </section>
</template>
