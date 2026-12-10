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

watch(isCustomizeGallery, () => {
  activeTag.value = 'all'
})

const THAI_TOPIC_LABELS = {
  all: 'ทั้งหมด',
  calendar: 'ปฏิทิน',
  schedule: 'ตารางงาน',
  staff: 'ล่าม',
  booking: 'การจอง',
  availability: 'เวลาว่าง',
  kpi: 'KPI',
  metrics: 'ตัวชี้วัด',
  summary: 'สรุปผล',
  cards: 'การ์ด',
  mini: 'ขนาดย่อ',
  datepicker: 'ตัวเลือกวันที่',
  sidebar: 'แถบข้าง',
  holiday: 'วันหยุด',
  filter: 'ตัวกรอง',
  search: 'ค้นหา',
  checkbox: 'ตัวเลือก',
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
  if (category === customizeCategoryId) return 'คอมโพเนนต์ Customize'
  if (category) return categories.find(item => item.id === category).name
  if (framework !== 'all') return `${findFramework(framework).name} components`
  return 'All components'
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
    const searchable = [entry.name, ...(entry.tags || [])].join(' ').toLowerCase()

    return matchesFramework && matchesCategory && matchesTopic && terms.every(term => searchable.includes(term))
  })
})

function selectFramework(framework) {
  router.push(galleryLocation({ ...filters.value, framework }))
}

function clearFilters() {
  activeTag.value = 'all'
  router.push(isCustomizeGallery.value ? galleryLocation({ category: customizeCategoryId }) : galleryLocation())
}
</script>

<template>
  <section v-if="isCustomizeGallery" class="customize-overview-hero" aria-labelledby="customize-title">
    <div class="d-flex flex-wrap align-items-start justify-content-between gap-3">
      <div class="customize-hero-copy">
        <div class="customize-eyebrow">
          <i class="pi pi-sliders-h" aria-hidden="true"></i>
          <span>พื้นที่ทำงานเฉพาะสมาชิก · หลายไฟล์</span>
        </div>
        <h1 id="customize-title">Customize คอมโพเนนต์</h1>
        <p>
          ชุดคอมโพเนนต์ Vue แบบหลายไฟล์พร้อมใช้งานจริง ติดตามไฟล์ที่เรียกใช้อัตโนมัติ มีธีมตัวแปรกลาง และคู่มือชี้จุดแก้ไขแบบครบวงจร
        </p>
      </div>

      <div class="d-flex flex-wrap gap-2 customize-stat-row">
        <div class="customize-stat-pill">
          <strong>{{ customizeKit.componentCount }}</strong>
          <span>คอมโพเนนต์</span>
        </div>
        <div class="customize-stat-pill">
          <strong>{{ customizeKit.uniqueFileCount }}</strong>
          <span>ไฟล์ทั้งหมด</span>
        </div>
        <div class="customize-stat-pill">
          <strong>{{ customizeKit.sharedFiles.length }}</strong>
          <span>ไฟล์ใช้ร่วมกัน</span>
        </div>
      </div>
    </div>

    <div v-if="customizeKit.sharedFiles.length" class="shared-foundation-strip mt-3">
      <span class="shared-foundation-label">ไฟล์ฐานใช้ร่วมกัน:</span>
      <div class="d-flex flex-wrap gap-2">
        <span
          v-for="shared in customizeKit.sharedFiles"
          :key="shared.path"
          class="shared-foundation-chip"
          :title="`ถูกใช้โดย: ${shared.usedByComponents.join(', ')}`"
        >
          <code>{{ shared.path }}</code>
          <span class="shared-usage-count">ใช้ร่วม {{ shared.usedByComponents.length }} ชุด</span>
        </span>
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
        <p aria-live="polite">
          <template v-if="isCustomizeGallery">{{ results.length }} คอมโพเนนต์</template>
          <template v-else>{{ results.length }} {{ results.length === 1 ? 'component' : 'components' }}</template>
        </p>
      </div>
      <div v-if="isCustomizeGallery" class="framework-filter" role="group" aria-label="กรองตามหมวดหมู่ย่อย">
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
      <h3>{{ isCustomizeGallery ? 'ไม่พบคอมโพเนนต์ที่ตรงกัน' : 'No components found' }}</h3>
      <p>{{ isCustomizeGallery ? 'ลองเปลี่ยนคำค้นหาหรือล้างตัวกรองปัจจุบัน' : 'Try another search term or clear the current filters.' }}</p>
      <button class="primary-action" type="button" @click="clearFilters">
        {{ isCustomizeGallery ? 'ล้างตัวกรอง' : 'Clear filters' }}
      </button>
    </div>
  </section>
</template>
