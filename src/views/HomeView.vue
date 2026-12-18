<script setup>
import { computed, ref, watch } from 'vue'
import Select from 'primevue/select'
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
const activeSharedFile = ref(null)

watch(isCustomizeGallery, () => {
  activeTag.value = 'all'
  activeSharedFile.value = null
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

const sharedFileOptions = computed(() =>
  customizeKit.value.sharedFiles.map(shared => ({
    value: shared.path,
    label: `${shared.name} (${shared.usedByComponents.length})`,
    path: shared.path,
  })),
)

const heading = computed(() => {
  const { category, framework } = filters.value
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

function selectFramework(framework) {
  router.push(galleryLocation({ ...filters.value, framework }))
}

function clearFilters() {
  activeTag.value = 'all'
  activeSharedFile.value = null
  router.push(isCustomizeGallery.value ? galleryLocation({ category: customizeCategoryId }) : galleryLocation())
}
</script>

<template>
  <template v-if="isCustomizeGallery">
    <section class="customize-header" aria-labelledby="customize-title">
      <div class="d-flex flex-wrap align-items-baseline gap-2">
        <h1 id="customize-title">Customize</h1>
        <span class="customize-header-count" aria-live="polite">
          {{ hasActiveFilters ? `${results.length} / ${customizeKit.componentCount}` : `${customizeKit.componentCount} รายการ` }}
        </span>
      </div>
      <p>ชุด Vue component แบบ multi-file พร้อมดาวน์โหลด ZIP และคู่มือติดตั้ง</p>
    </section>

    <section class="gallery-section customize-gallery-section" aria-label="Customize components">
      <div class="gallery-toolbar customize-gallery-toolbar">
        <div class="framework-filter" role="group" aria-label="กรองตามหมวดหมู่">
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

        <div class="d-flex align-items-center gap-2">
          <Select
            v-if="sharedFileOptions.length"
            v-model="activeSharedFile"
            :options="sharedFileOptions"
            option-label="label"
            option-value="value"
            placeholder="Shared files"
            size="small"
            show-clear
            class="customize-shared-select"
            aria-label="กรองตาม shared file"
          />
          <button
            v-if="hasActiveFilters"
            type="button"
            class="gallery-clear-pill"
            @click="clearFilters"
          >
            <i class="bi bi-x" aria-hidden="true"></i>
            <span>ล้างตัวกรอง</span>
          </button>
        </div>
      </div>

      <div v-if="results.length" class="gallery-grid gallery-grid-customize">
        <ComponentCard v-for="example in results" :key="example.id" :example="example" />
      </div>
      <div v-else class="empty-state">
        <span class="empty-icon"><i class="bi bi-search" aria-hidden="true"></i></span>
        <h3>ไม่พบ Component ที่ตรงกัน</h3>
        <p>ลองเปลี่ยนคำค้นหาหรือล้างตัวกรองปัจจุบัน</p>
        <button class="primary-action" type="button" @click="clearFilters">
          ล้างตัวกรอง
        </button>
      </div>
    </section>
  </template>

  <template v-else>
    <section class="library-hero" aria-labelledby="library-title">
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
              {{ results.length }} {{ results.length === 1 ? 'component' : 'components' }}
            </p>
            <button
              v-if="hasActiveFilters"
              type="button"
              class="gallery-clear-pill"
              @click="clearFilters"
            >
              <i class="pi pi-times" aria-hidden="true"></i>
              <span>Clear filters</span>
            </button>
          </div>
        </div>
        <div class="framework-filter" role="group" aria-label="Filter by framework">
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

      <div v-if="results.length" class="gallery-grid">
        <ComponentCard v-for="example in results" :key="example.id" :example="example" />
      </div>
      <div v-else class="empty-state">
        <span class="empty-icon"><i class="pi pi-search" aria-hidden="true"></i></span>
        <h3>No components found</h3>
        <p>Try another search term or clear the current filters.</p>
        <button class="primary-action" type="button" @click="clearFilters">
          Clear filters
        </button>
      </div>
    </section>
  </template>
</template>
