<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, useTemplateRef, watch } from 'vue'
import Button from 'primevue/button'
import Tab from 'primevue/tab'
import TabList from 'primevue/tablist'
import Tabs from 'primevue/tabs'
import { useRoute, useRouter } from 'vue-router'
import CodeViewer from '../components/gallery/CodeViewer.vue'
import ComponentPreview from '../components/gallery/ComponentPreview.vue'
import CopyCodeButton from '../components/gallery/CopyCodeButton.vue'
import CustomizeArchitecturePanel from '../components/gallery/CustomizeArchitecturePanel.vue'
import CustomizeSourceViewer from '../components/gallery/CustomizeSourceViewer.vue'
import PreviewModeBar from '../components/gallery/PreviewModeBar.vue'
import { categories, componentRegistry, findFramework } from '../data/componentRegistry'
import { customizeCategoryId } from '../data/libraryAccess'
import { galleryLocation } from '../router/galleryLocation'
import { summarizeWorkspaceAnatomy } from '../utils/workspaceAnatomy'
import { downloadWorkspaceZip } from '../utils/workspaceDownload'

const VALID_TABS = new Set(['preview', 'code', 'setup'])

const route = useRoute()
const router = useRouter()
const example = computed(() => componentRegistry.value.find(entry => entry.id === route.params.id))
const framework = computed(() => findFramework(example.value?.framework))
const category = computed(() => categories.find(item => item.id === example.value?.category))
const isCustomize = computed(() => example.value?.category === customizeCategoryId)
const customizeBackLocation = computed(() => {
  if (!isCustomize.value) return galleryLocation()
  const isComponent = example.value?.kind === 'component'
  return galleryLocation({
    category: customizeCategoryId,
    view: isComponent ? 'components' : 'pages',
    page: isComponent ? '' : example.value?.id,
  })
})
const customizeBackLabel = computed(() => {
  if (!isCustomize.value) return 'All components'
  return example.value?.kind === 'component' ? 'Customize · Components' : 'Customize · หน้า (Pages)'
})
const hasWorkspace = computed(() => (example.value?.workspaceFiles?.length ?? 0) > 1)
const anatomy = computed(() => (isCustomize.value ? summarizeWorkspaceAnatomy(example.value) : null))
const usesBootstrap = computed(() => example.value?.tags?.includes('bootstrap'))

function readTabQuery(value) {
  return typeof value === 'string' && VALID_TABS.has(value) ? value : 'preview'
}

const activeTab = ref(readTabQuery(route.query.tab))
const splitMode = ref(false)
const sourceFullscreen = ref(false)
const activeCustomizeFile = ref(null)
const previewViewport = ref('full')
const previewLoading = ref(false)
const inspectMode = ref(false)
const activeRegionId = ref('')

const detailPreviewProps = computed(() => (
  example.value?.supportsLoading ? { loading: previewLoading.value } : {}
))

watch(() => example.value?.id, () => {
  previewLoading.value = false
})

const customizeViewer = useTemplateRef('customizeViewer')
const previewFrame = useTemplateRef('previewFrame')

const viewportOptions = [
  { id: 'full', label: 'Full', icon: 'bi-display' },
  { id: 'tablet', label: 'Tablet', icon: 'bi-tablet' },
  { id: 'mobile', label: 'Mobile', icon: 'bi-phone' },
]

const isSplitActive = computed(() => activeTab.value === 'code' && splitMode.value)
const showPreviewControls = computed(() =>
  Boolean(isCustomize.value || example.value?.inspectRegions?.length || (example.value?.widePreview && !isSplitActive.value)),
)

const copySource = computed(() => activeCustomizeFile.value?.sourceCode ?? example.value?.sourceCode ?? '')
const copyLabel = computed(() => {
  if (!hasWorkspace.value) return 'Copy code'
  return activeCustomizeFile.value ? `Copy ${activeCustomizeFile.value.name}` : 'Copy code'
})

function setActiveTab(tab) {
  const next = readTabQuery(tab)
  if (activeTab.value !== next) {
    activeTab.value = next
  }
  if (next === 'setup') {
    inspectMode.value = false
    clearRegionHighlights()
  }
  if (next !== 'code' && sourceFullscreen.value) {
    sourceFullscreen.value = false
  }
  const currentQueryTab = readTabQuery(route.query.tab)
  if (currentQueryTab !== next) {
    const query = { ...route.query }
    if (next === 'preview') delete query.tab
    else query.tab = next
    router.replace({ query })
  }
}

function toggleSplit() {
  splitMode.value = !splitMode.value
  if (splitMode.value) {
    sourceFullscreen.value = false
  } else {
    inspectMode.value = false
    clearRegionHighlights()
  }
}

function toggleFullscreen() {
  sourceFullscreen.value = !sourceFullscreen.value
  if (sourceFullscreen.value) {
    splitMode.value = false
  }
}

function clearRegionHighlights() {
  activeRegionId.value = ''
  const root = previewFrame.value
  if (!root) return
  for (const el of root.querySelectorAll('.inspect-region-highlight')) {
    el.classList.remove('inspect-region-highlight')
  }
}

function highlightRegion(region) {
  clearRegionHighlights()
  if (!region) return
  activeRegionId.value = region.id
  const root = previewFrame.value
  if (!root) return
  for (const el of root.querySelectorAll(region.selector)) {
    el.classList.add('inspect-region-highlight')
  }
}

function toggleInspectMode() {
  inspectMode.value = !inspectMode.value
  if (!inspectMode.value) clearRegionHighlights()
}

async function inspectRegion(region) {
  clearRegionHighlights()
  if (!isSplitActive.value) {
    inspectMode.value = false
  }
  await handleInspectFile({
    path: region.file,
    query: region.query,
    goal: region.label,
    hint: region.description,
  })
}

function onPreviewCaptureClick(event) {
  if (!inspectMode.value) return
  const regions = example.value?.inspectRegions || []
  for (const region of regions) {
    if (event.target?.closest?.(region.selector)) {
      event.preventDefault()
      event.stopPropagation()
      inspectRegion(region)
      return
    }
  }
}

function onKeydown(event) {
  if (event.key === 'Escape' && sourceFullscreen.value) {
    event.preventDefault()
    sourceFullscreen.value = false
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
  clearRegionHighlights()
})

async function handleInspectFile({ path, query = '', goal = '', hint = '', lineNumber = null }) {
  setActiveTab('code')
  await nextTick()
  if (lineNumber) {
    await customizeViewer.value?.openFileAtLine(path, lineNumber)
  } else if (goal || hint) {
    await customizeViewer.value?.openFileAtFocus({ path, query, goal, hint })
  } else {
    await customizeViewer.value?.openFileAndSearch(path, query)
  }
}

watch(() => route.query.tab, value => {
  const next = readTabQuery(value)
  if (activeTab.value !== next) {
    activeTab.value = next
  }
})

watch(() => route.params.id, () => {
  activeTab.value = readTabQuery(route.query.tab)
  splitMode.value = false
  sourceFullscreen.value = false
  activeCustomizeFile.value = null
  previewViewport.value = 'full'
  inspectMode.value = false
  clearRegionHighlights()
})
</script>

<template>
  <RouterLink class="back-link" :to="customizeBackLocation">
    <i class="bi bi-arrow-left" aria-hidden="true"></i>
    <span>{{ customizeBackLabel }}</span>
  </RouterLink>

  <template v-if="example">
    <template v-if="isCustomize">
      <div class="detail-heading detail-heading-customize">
        <div class="min-w-0">
          <div class="detail-meta flex-wrap">
            <span class="framework-badge" :data-framework="framework.id">{{ framework.name }}</span>
            <span v-if="usesBootstrap" class="detail-meta-inline">Bootstrap 5</span>
            <span v-if="anatomy" class="detail-meta-inline">{{ anatomy.totalFiles }} ไฟล์</span>
          </div>
          <h1>{{ example.name }}</h1>
          <p class="detail-subtitle">{{ example.description }}</p>
        </div>

        <div class="d-flex align-items-center gap-2 flex-shrink-0">
          <Button
            v-if="hasWorkspace"
            type="button"
            label="Download ZIP"
            icon="bi bi-download"
            size="small"
            class="detail-primary-zip"
            @click="downloadWorkspaceZip(example)"
          />
          <CopyCodeButton
            v-else
            :source="copySource"
            :label="copyLabel"
          />
        </div>
      </div>

      <div class="customize-detail-tabs-wrap">
        <Tabs :value="activeTab" class="customize-primary-tabs" @update:value="setActiveTab">
          <TabList>
            <Tab value="preview">
              <i class="bi bi-eye me-1" aria-hidden="true"></i>
              <span>Preview</span>
            </Tab>
            <Tab value="code">
              <i class="bi bi-code-slash me-1" aria-hidden="true"></i>
              <span>Code</span>
              <span v-if="anatomy && hasWorkspace" class="customize-tab-count">{{ anatomy.totalFiles }}</span>
            </Tab>
            <Tab value="setup">
              <i class="bi bi-book me-1" aria-hidden="true"></i>
              <span>Setup &amp; Guide</span>
            </Tab>
          </TabList>
        </Tabs>
      </div>

      <div
        :key="example.id"
        class="customize-stage"
        :class="{ 'is-split': isSplitActive, 'is-wide-preview': example.widePreview }"
      >
        <section
          v-show="activeTab === 'preview' || isSplitActive"
          class="detail-panel customize-preview-panel"
          :class="{ 'd-none d-lg-flex': isSplitActive }"
          aria-label="Live preview"
        >
          <div v-if="showPreviewControls" class="customize-preview-bar d-flex flex-wrap align-items-center justify-content-between gap-2">
            <div class="d-flex align-items-center gap-2">
              <button
                v-if="example.inspectRegions?.length"
                type="button"
                class="text-button inspect-mode-btn"
                :class="{ 'is-active': inspectMode }"
                :aria-pressed="inspectMode"
                title="ชี้จุดบน Preview เพื่อกระโดดไปยังไฟล์โค้ดที่เกี่ยวข้อง"
                @click="toggleInspectMode"
              >
                <i class="bi bi-bullseye" aria-hidden="true"></i>
                <span>{{ inspectMode ? 'Inspecting' : 'Inspect' }}</span>
              </button>
            </div>

            <div class="d-flex flex-wrap align-items-center gap-2">
              <PreviewModeBar compact />
              <div v-if="example.supportsLoading" class="preview-mode-group" role="group" aria-label="จำลองสถานะการโหลด">
                <button
                  type="button"
                  class="preview-mode-btn"
                  :aria-pressed="previewLoading"
                  title="สลับแสดงโครงร่าง Skeleton ระหว่างโหลดข้อมูล"
                  @click="previewLoading = !previewLoading"
                >
                  <i class="bi bi-hourglass-split" aria-hidden="true"></i>
                  <span>Skeleton</span>
                </button>
              </div>
              <div
                v-if="example.widePreview && !isSplitActive"
                class="preview-viewport-switch"
                role="group"
                aria-label="Preview width"
              >
                <button
                  v-for="mode in viewportOptions"
                  :key="mode.id"
                  type="button"
                  class="viewport-btn"
                  :aria-pressed="previewViewport === mode.id"
                  @click="previewViewport = mode.id"
                >
                  <i class="bi" :class="mode.icon" aria-hidden="true"></i>
                  <span>{{ mode.label }}</span>
                </button>
              </div>
            </div>
          </div>

          <div v-if="inspectMode && example.inspectRegions?.length" class="inspect-regions-bar">
            <span class="inspect-regions-hint">
              <i class="bi bi-info-circle" aria-hidden="true"></i>
              คลิกส่วนที่สนใจเพื่อเปิดไฟล์โค้ด:
            </span>
            <div class="d-flex flex-wrap gap-1 mt-1">
              <button
                v-for="region in example.inspectRegions"
                :key="region.id"
                type="button"
                class="inspect-region-chip"
                :class="{ 'is-active': activeRegionId === region.id }"
                :title="region.description"
                @mouseenter="highlightRegion(region)"
                @mouseleave="clearRegionHighlights"
                @focus="highlightRegion(region)"
                @blur="clearRegionHighlights"
                @click="inspectRegion(region)"
              >
                <span>{{ region.label }}</span>
              </button>
            </div>
          </div>

          <div
            ref="previewFrame"
            class="preview-viewport-frame"
            :class="{ 'is-inspecting': inspectMode }"
            :data-viewport="example.widePreview && !isSplitActive ? previewViewport : 'full'"
            @click.capture="onPreviewCaptureClick"
          >
            <ComponentPreview :example="example" :preview-props="detailPreviewProps" />
          </div>
        </section>

        <section
          v-show="activeTab === 'code'"
          id="detail-source-section"
          class="detail-source detail-source-customize customize-code-section"
          :class="{ 'detail-source-fullscreen': sourceFullscreen }"
          :role="sourceFullscreen ? 'dialog' : undefined"
          :aria-modal="sourceFullscreen ? 'true' : undefined"
          aria-label="Component source code"
        >
          <CustomizeSourceViewer
            ref="customizeViewer"
            :source="example.sourceCode"
            :sections="example.sourceSections"
            :files="example.workspaceFiles"
            :file-notes="example.fileNotes"
            :component-name="example.name"
            :fullscreen="sourceFullscreen"
            :split="splitMode"
            :can-download="hasWorkspace"
            @select-file="activeCustomizeFile = $event"
            @toggle-fullscreen="toggleFullscreen"
            @toggle-split="toggleSplit"
            @download-zip="downloadWorkspaceZip(example)"
          />
        </section>

        <CustomizeArchitecturePanel
          v-show="activeTab === 'setup'"
          class="customize-setup-section"
          :example="example"
          :active-file-path="activeCustomizeFile?.path || ''"
          @inspect-file="handleInspectFile"
        />
      </div>
    </template>

    <template v-else>
      <div class="detail-heading">
        <div>
          <div class="detail-meta flex-wrap">
            <span class="framework-badge" :data-framework="framework.id">{{ framework.name }}</span>
            <RouterLink :to="galleryLocation({ category: category.id })">{{ category.name }}</RouterLink>
          </div>
          <h1>{{ example.name }}</h1>
          <p>{{ example.description }}</p>
        </div>
        <div class="d-flex flex-wrap align-items-center gap-2">
          <a
            v-if="example.documentationUrl"
            class="detail-docs text-button"
            :href="example.documentationUrl"
            target="_blank"
            rel="noopener noreferrer"
          >
            Official documentation <i class="pi pi-arrow-up-right" aria-hidden="true"></i>
          </a>
        </div>
      </div>

      <div :key="example.id" class="detail-grid" :class="{ 'detail-grid-wide': example.widePreview }">
        <section class="detail-panel" aria-labelledby="detail-preview">
          <header><h2 id="detail-preview"><i class="pi pi-eye" aria-hidden="true"></i> Live preview</h2></header>
          <ComponentPreview :example="example" />
        </section>
        <section
          class="detail-panel detail-source"
          :class="{ 'detail-source-fullscreen': sourceFullscreen }"
          :role="sourceFullscreen ? 'dialog' : undefined"
          :aria-modal="sourceFullscreen ? 'true' : undefined"
          aria-labelledby="detail-source"
        >
          <header class="flex-wrap">
            <div class="d-flex align-items-center gap-2">
              <h2 id="detail-source"><i class="pi pi-code" aria-hidden="true"></i> Vue source</h2>
              <span v-if="sourceFullscreen" class="detail-fullscreen-name">{{ example.name }}</span>
            </div>
            <div class="d-flex flex-wrap align-items-center gap-2">
              <Button
                unstyled
                type="button"
                class="text-button"
                :aria-pressed="sourceFullscreen"
                :title="sourceFullscreen ? 'Exit fullscreen (Esc)' : 'View source fullscreen'"
                @click="toggleFullscreen"
              >
                <i class="pi" :class="sourceFullscreen ? 'pi-window-minimize' : 'pi-window-maximize'" aria-hidden="true"></i>
                <span>{{ sourceFullscreen ? 'Exit fullscreen' : 'Fullscreen' }}</span>
              </Button>
              <CopyCodeButton
                :source="copySource"
                :label="copyLabel"
              />
            </div>
          </header>
          <CodeViewer :source="example.sourceCode" />
        </section>
      </div>
    </template>
  </template>

  <section v-else class="empty-state detail-empty">
    <span class="empty-icon"><i class="pi pi-search" aria-hidden="true"></i></span>
    <h1>Component not found</h1>
    <p>This address doesn’t match a component in the library.</p>
    <RouterLink class="primary-action" :to="galleryLocation()">Browse components</RouterLink>
  </section>
</template>
