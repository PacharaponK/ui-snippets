<script setup>
import { computed, ref, watch } from 'vue'
import Select from 'primevue/select'
import Tab from 'primevue/tab'
import TabList from 'primevue/tablist'
import Tabs from 'primevue/tabs'
import { useRoute, useRouter } from 'vue-router'
import ComponentCard from '../components/gallery/ComponentCard.vue'
import CustomizePagesShowcase from '../components/gallery/CustomizePagesShowcase.vue'
import PreviewModeBar from '../components/gallery/PreviewModeBar.vue'
import { categories, componentRegistry, findFramework, frameworks } from '../data/componentRegistry'
import { customizeCategoryId } from '../data/libraryAccess'
import { galleryLocation, readGalleryFilters } from '../router/galleryLocation'
import { summarizeCustomizeKit } from '../utils/workspaceAnatomy'

const route = useRoute()
const router = useRouter()
const filters = computed(() => readGalleryFilters(route.query))
const frameworkOptions = [{ id: 'all', name: 'All' }, ...frameworks]

const isCustomizeGallery = computed(() => filters.value.category === customizeCategoryId)
const activeCustomizeView = computed(() => filters.value.view)

const customizeEntries = computed(() =>
  componentRegistry.value.filter(entry => entry.category === customizeCategoryId),
)
const customizePageEntries = computed(() =>
  customizeEntries.value
    .filter(entry => entry.kind === 'page')
    .sort((a, b) => (a.pageOrder ?? 99) - (b.pageOrder ?? 99)),
)
const customizeComponentOnlyCount = computed(() =>
  customizeEntries.value.filter(entry => entry.kind !== 'page').length,
)

const customizeKit = computed(() => summarizeCustomizeKit(customizeEntries.value))
const activeKind = ref('all')
const activeTag = ref('all')
const activeSharedFile = ref(null)
const previewLoading = ref(false)

watch([isCustomizeGallery, activeCustomizeView], () => {
  activeKind.value = 'all'
  activeTag.value = 'all'
  activeSharedFile.value = null
  previewLoading.value = false
})

const kindOptions = computed(() => [
  { id: 'all', name: 'ทั้งหมด', count: customizeEntries.value.length },
  { id: 'component', name: 'ชิ้นส่วนย่อย', count: customizeComponentOnlyCount.value },
  { id: 'page', name: 'หน้าเต็ม', count: customizePageEntries.value.length },
])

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

const searchTerms = computed(() =>
  filters.value.search.toLowerCase().trim().split(/\s+/).filter(Boolean),
)

function matchesSearch(entry) {
  if (!searchTerms.value.length) return true
  const searchable = [
    entry.name,
    entry.pageLabel,
    entry.description,
    entry.moduleGroup,
    ...(entry.roles || []),
    ...(entry.tags || []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  return searchTerms.value.every(term => searchable.includes(term))
}

const customizePageResults = computed(() =>
  customizePageEntries.value.filter(matchesSearch),
)

const customizeComponentResults = computed(() =>
  customizeEntries.value.filter(entry => {
    const matchesKind = activeKind.value === 'all'
      || (activeKind.value === 'page' ? entry.kind === 'page' : entry.kind !== 'page')
    const matchesTopic = activeTag.value === 'all' || entry.tags?.includes(activeTag.value)
    const matchesShared = !activeSharedFile.value
      || entry.workspaceFiles?.some(file => file.path === activeSharedFile.value)
    return matchesKind && matchesTopic && matchesShared && matchesSearch(entry)
  }),
)

const hasActiveComponentFilters = computed(() =>
  Boolean(filters.value.search.trim())
  || activeKind.value !== 'all'
  || activeTag.value !== 'all'
  || Boolean(activeSharedFile.value),
)

const hasActiveFilters = computed(() => {
  if (filters.value.search.trim()) return true
  if (isCustomizeGallery.value) {
    return activeCustomizeView.value === 'components' && hasActiveComponentFilters.value
  }
  return filters.value.framework !== 'all'
})

const results = computed(() => {
  const { category, framework } = filters.value

  return componentRegistry.value.filter(entry => {
    const matchesFramework = framework === 'all' || entry.framework === framework
    const matchesCategory = !category || entry.category === category
    return matchesFramework && matchesCategory && matchesSearch(entry)
  })
})

function selectFramework(framework) {
  router.push(galleryLocation({ ...filters.value, framework }))
}

function setCustomizeView(view) {
  const nextView = view === 'components' ? 'components' : 'pages'
  if (activeCustomizeView.value === nextView) return
  router.replace(galleryLocation({
    category: customizeCategoryId,
    search: filters.value.search,
    view: nextView,
    page: nextView === 'pages' ? filters.value.page : '',
  }))
}

function selectCustomizePage(pageId) {
  if (filters.value.page === pageId) return
  router.replace(galleryLocation({
    category: customizeCategoryId,
    search: filters.value.search,
    view: 'pages',
    page: pageId,
  }))
}

function clearFilters() {
  activeKind.value = 'all'
  activeTag.value = 'all'
  activeSharedFile.value = null
  router.push(
    isCustomizeGallery.value
      ? galleryLocation({ category: customizeCategoryId, view: activeCustomizeView.value })
      : galleryLocation(),
  )
}
</script>

<template>
  <template v-if="isCustomizeGallery">
    <section class="customize-header" aria-labelledby="customize-title">
      <div class="d-flex flex-wrap align-items-baseline gap-2">
        <h1 id="customize-title">Customize</h1>
        <span class="customize-header-count" aria-live="polite">
          {{ customizePageEntries.length }} หน้า · {{ customizeEntries.length }} รายการ · {{ customizeKit.uniqueFileCount }} ไฟล์
        </span>
      </div>
      <p>รวมหน้าใช้งานเต็มรูปแบบและ Vue component ย่อยแบบ multi-file พร้อมดูโค้ด, คู่มือติดตั้ง และดาวน์โหลด ZIP</p>
    </section>

    <div class="customize-gallery-tabs-wrap">
      <Tabs :value="activeCustomizeView" class="customize-primary-tabs" @update:value="setCustomizeView">
        <TabList>
          <Tab value="pages">
            <i class="bi bi-window-stack" aria-hidden="true"></i>
            <span>หน้า (Pages)</span>
            <span class="customize-tab-count">{{ customizePageResults.length }}</span>
          </Tab>
          <Tab value="components">
            <i class="bi bi-grid" aria-hidden="true"></i>
            <span>Components</span>
            <span class="customize-tab-count">{{ customizeComponentResults.length }}</span>
          </Tab>
        </TabList>
      </Tabs>
    </div>

    <CustomizePagesShowcase
      v-if="activeCustomizeView === 'pages'"
      :pages="customizePageResults"
      :all-customize-entries="customizeEntries"
      :selected-page-id="filters.page"
      :search-active="Boolean(filters.search.trim())"
      :other-tab-match-count="customizeComponentResults.length"
      @select-page="selectCustomizePage"
      @clear-filters="clearFilters"
      @switch-to-components="setCustomizeView('components')"
    />

    <section v-else class="gallery-section customize-gallery-section" aria-label="Customize components">
      <div class="gallery-toolbar customize-gallery-toolbar">
        <div class="d-flex flex-wrap align-items-center gap-2">
          <div class="framework-filter" role="group" aria-label="กรองตามประเภท">
            <button
              v-for="item in kindOptions"
              :key="item.id"
              type="button"
              :aria-pressed="activeKind === item.id"
              @click="activeKind = item.id"
            >
              {{ item.name }}
              <span class="customize-role-count">{{ item.count }}</span>
            </button>
          </div>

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
        </div>

        <div class="d-flex flex-wrap align-items-center gap-2">
          <PreviewModeBar compact />
          <div class="preview-mode-group" role="group" aria-label="จำลองสถานะการโหลด">
            <button
              type="button"
              class="preview-mode-btn"
              :aria-pressed="previewLoading"
              title="สลับแสดงโครงร่าง Skeleton ของทุก Component"
              @click="previewLoading = !previewLoading"
            >
              <i class="bi bi-hourglass-split" aria-hidden="true"></i>
              <span>Skeleton</span>
            </button>
          </div>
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
            v-if="hasActiveComponentFilters"
            type="button"
            class="gallery-clear-pill"
            @click="clearFilters"
          >
            <i class="bi bi-x" aria-hidden="true"></i>
            <span>ล้างตัวกรอง</span>
          </button>
        </div>
      </div>

      <div v-if="customizeComponentResults.length" class="gallery-grid gallery-grid-customize">
        <ComponentCard
          v-for="example in customizeComponentResults"
          :key="example.id"
          :example="example"
          :preview-props="example.supportsLoading ? { loading: previewLoading } : {}"
        />
      </div>
      <div v-else class="empty-state">
        <span class="empty-icon"><i class="bi bi-search" aria-hidden="true"></i></span>
        <h3>ไม่พบ Component ที่ตรงกัน</h3>
        <p>ลองเปลี่ยนคำค้นหา ล้างตัวกรอง หรือดูในแท็บหน้า (Pages)</p>
        <div class="d-flex flex-wrap justify-content-center gap-2">
          <button
            v-if="customizePageResults.length > 0"
            class="primary-action"
            type="button"
            @click="setCustomizeView('pages')"
          >
            ดู {{ customizePageResults.length }} หน้าในแท็บ หน้า (Pages)
          </button>
          <button class="text-button customize-canvas-action" type="button" @click="clearFilters">
            ล้างตัวกรอง
          </button>
        </div>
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
