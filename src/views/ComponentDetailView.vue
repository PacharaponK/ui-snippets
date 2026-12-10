<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, useTemplateRef, watch } from 'vue'
import Button from 'primevue/button'
import { useRoute } from 'vue-router'
import CodeViewer from '../components/gallery/CodeViewer.vue'
import ComponentPreview from '../components/gallery/ComponentPreview.vue'
import CopyCodeButton from '../components/gallery/CopyCodeButton.vue'
import CustomizeArchitecturePanel from '../components/gallery/CustomizeArchitecturePanel.vue'
import CustomizeSourceViewer from '../components/gallery/CustomizeSourceViewer.vue'
import { categories, componentRegistry, findFramework } from '../data/componentRegistry'
import { customizeCategoryId } from '../data/libraryAccess'
import { galleryLocation } from '../router/galleryLocation'
import { summarizeWorkspaceAnatomy } from '../utils/workspaceAnatomy'
import { downloadWorkspaceZip } from '../utils/workspaceDownload'

const route = useRoute()
const example = computed(() => componentRegistry.value.find(entry => entry.id === route.params.id))
const framework = computed(() => findFramework(example.value?.framework))
const category = computed(() => categories.find(item => item.id === example.value?.category))
const isCustomize = computed(() => example.value?.category === customizeCategoryId)
const hasWorkspace = computed(() => (example.value?.workspaceFiles?.length ?? 0) > 1)
const anatomy = computed(() => (isCustomize.value ? summarizeWorkspaceAnatomy(example.value) : null))

const sourceOpen = ref(isCustomize.value)
const sourceExpanded = ref(false)
const sourceFullscreen = ref(false)
const activeCustomizeFile = ref(null)
const previewViewport = ref('full')
const layoutMode = ref('stacked')
const inspectMode = ref(false)
const activeRegionId = ref('')

const customizeViewer = useTemplateRef('customizeViewer')
const sourceSection = useTemplateRef('sourceSection')
const previewFrame = useTemplateRef('previewFrame')

const viewportOptions = [
  { id: 'full', label: 'เต็มจอ', icon: 'pi-desktop' },
  { id: 'tablet', label: 'แท็บเล็ต', icon: 'pi-tablet' },
  { id: 'mobile', label: 'มือถือ', icon: 'pi-mobile' },
]

const layoutOptions = [
  { id: 'stacked', label: 'มุมมองรวม', icon: 'pi-th-large' },
  { id: 'split', label: 'เทียบตัวอย่างกับโค้ด', icon: 'pi-objects-column' },
  { id: 'code', label: 'โฟกัสคู่มือและโค้ด', icon: 'pi-code' },
]

const copySource = computed(() => activeCustomizeFile.value?.sourceCode ?? example.value?.sourceCode ?? '')
const copyLabel = computed(() => {
  if (!hasWorkspace.value) return isCustomize.value ? 'คัดลอกโค้ด' : 'Copy code'
  return sourceOpen.value && activeCustomizeFile.value
    ? `คัดลอก ${activeCustomizeFile.value.name}`
    : 'คัดลอกไฟล์หลัก'
})

function toggleFullscreen() {
  sourceFullscreen.value = !sourceFullscreen.value
  if (sourceFullscreen.value) sourceOpen.value = true
}

function setLayoutMode(mode) {
  layoutMode.value = mode
  if (mode === 'split' || mode === 'code') {
    sourceOpen.value = true
  }
  if (mode === 'code') {
    inspectMode.value = false
    clearRegionHighlights()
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

async function handleInspectFile({ path, query = '', goal = '', hint = '' }) {
  sourceOpen.value = true
  await nextTick()
  if (goal || hint) {
    await customizeViewer.value?.openFileAtFocus({ path, query, goal, hint })
  } else {
    await customizeViewer.value?.openFileAndSearch(path, query)
  }
  if (layoutMode.value === 'stacked') {
    sourceSection.value?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }
}

watch(() => route.params.id, () => {
  sourceOpen.value = isCustomize.value
  sourceExpanded.value = false
  sourceFullscreen.value = false
  activeCustomizeFile.value = null
  previewViewport.value = 'full'
  layoutMode.value = 'stacked'
  inspectMode.value = false
  clearRegionHighlights()
})
</script>

<template>
  <RouterLink class="back-link" :to="isCustomize ? galleryLocation({ category: customizeCategoryId }) : galleryLocation()">
    <i class="pi pi-arrow-left" aria-hidden="true"></i> {{ isCustomize ? 'กลับไปหน้า Customize' : 'All components' }}
  </RouterLink>

  <template v-if="example">
    <div class="detail-heading">
      <div>
        <div class="detail-meta flex-wrap">
          <span class="framework-badge" :data-framework="framework.id">{{ framework.name }}</span>
          <RouterLink :to="galleryLocation({ category: category.id })">{{ category.name }}</RouterLink>
          <template v-if="isCustomize && anatomy">
            <span v-if="example.moduleGroup" class="detail-meta-pill">{{ example.moduleGroup }}</span>
            <span class="detail-meta-pill">{{ anatomy.totalFiles }} ไฟล์ · {{ anatomy.totalLines.toLocaleString() }} บรรทัด</span>
          </template>
        </div>
        <h1>{{ example.name }}</h1>
        <p>{{ example.description }}</p>
      </div>
      <div class="d-flex flex-wrap align-items-center gap-2">
        <Button
          v-if="isCustomize && hasWorkspace"
          unstyled
          type="button"
          class="text-button zip-download-button"
          @click="downloadWorkspaceZip(example)"
        >
          <i class="pi pi-download" aria-hidden="true"></i>
          <span>ดาวน์โหลด ZIP</span>
        </Button>
        <a
          v-if="example.documentationUrl"
          class="detail-docs text-button"
          :href="example.documentationUrl"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ isCustomize ? 'เอกสารอ้างอิง' : 'Official documentation' }} <i class="pi pi-arrow-up-right" aria-hidden="true"></i>
        </a>
      </div>
    </div>

    <template v-if="isCustomize">
      <div class="detail-layout-bar d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <span class="detail-layout-label">รูปแบบการดู:</span>
        <div class="preview-viewport-switch" role="group" aria-label="รูปแบบหน้าจอรายละเอียด">
          <button
            v-for="mode in layoutOptions"
            :key="mode.id"
            type="button"
            class="viewport-btn"
            :aria-pressed="layoutMode === mode.id"
            @click="setLayoutMode(mode.id)"
          >
            <i class="pi" :class="mode.icon" aria-hidden="true"></i>
            <span>{{ mode.label }}</span>
          </button>
        </div>
      </div>

      <div
        :key="example.id"
        class="detail-customize-grid"
        :class="[
          `is-layout-${layoutMode}`,
          { 'is-wide-preview': example.widePreview },
        ]"
      >
        <section
          v-show="layoutMode !== 'code'"
          class="detail-panel detail-area-preview"
          aria-labelledby="detail-preview"
        >
          <header class="flex-wrap">
            <h2 id="detail-preview"><i class="pi pi-eye" aria-hidden="true"></i> ตัวอย่างแบบโต้ตอบ</h2>
            <div class="d-flex flex-wrap align-items-center gap-2">
              <button
                v-if="example.inspectRegions?.length"
                type="button"
                class="text-button inspect-mode-btn"
                :class="{ 'is-active': inspectMode }"
                :aria-pressed="inspectMode"
                title="เปิดโหมดชี้จุดบนตัวอย่างเพื่อกระโดดไปยังไฟล์โค้ดที่เกี่ยวข้อง"
                @click="toggleInspectMode"
              >
                <i class="pi pi-crosshairs" aria-hidden="true"></i>
                <span>{{ inspectMode ? 'กำลังชี้จุดดูโค้ด' : 'ชี้จุดดูโค้ด' }}</span>
              </button>

              <div v-if="example.widePreview" class="preview-viewport-switch" role="group" aria-label="ความกว้างตัวอย่าง">
                <button
                  v-for="mode in viewportOptions"
                  :key="mode.id"
                  type="button"
                  class="viewport-btn"
                  :aria-pressed="previewViewport === mode.id"
                  @click="previewViewport = mode.id"
                >
                  <i class="pi" :class="mode.icon" aria-hidden="true"></i>
                  <span>{{ mode.label }}</span>
                </button>
              </div>
            </div>
          </header>

          <div v-if="inspectMode && example.inspectRegions?.length" class="inspect-regions-bar">
            <span class="inspect-regions-hint">
              <i class="pi pi-info-circle" aria-hidden="true"></i>
              วางเมาส์เพื่อไฮไลต์ หรือคลิกส่วนที่สนใจเพื่อเปิดไฟล์โค้ด:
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
                <i class="pi pi-bullseye" aria-hidden="true"></i>
                <span>{{ region.label }}</span>
              </button>
            </div>
          </div>

          <div
            ref="previewFrame"
            class="preview-viewport-frame"
            :class="{ 'is-inspecting': inspectMode }"
            :data-viewport="example.widePreview && layoutMode !== 'split' ? previewViewport : 'full'"
            @click.capture="onPreviewCaptureClick"
          >
            <ComponentPreview :example="example" />
          </div>
        </section>

        <CustomizeArchitecturePanel
          class="detail-area-guide"
          :example="example"
          :active-file-path="activeCustomizeFile?.path || ''"
          @inspect-file="handleInspectFile"
        />

        <section
          id="detail-source-section"
          ref="sourceSection"
          class="detail-panel detail-source detail-source-customize detail-area-source"
          :class="{ 'detail-source-expanded': sourceExpanded, 'detail-source-fullscreen': sourceFullscreen }"
          :role="sourceFullscreen ? 'dialog' : undefined"
          :aria-modal="sourceFullscreen ? 'true' : undefined"
          aria-labelledby="detail-source"
        >
          <header class="flex-wrap">
            <div class="d-flex align-items-center gap-2">
              <h2 id="detail-source"><i class="pi pi-code" aria-hidden="true"></i> ซอร์สโค้ด Vue</h2>
              <span v-if="sourceFullscreen" class="detail-fullscreen-name">{{ example.name }}</span>
              <span v-if="hasWorkspace" class="detail-file-count">{{ example.workspaceFiles.length }} ไฟล์</span>
            </div>
            <div class="d-flex flex-wrap align-items-center gap-2">
              <Button
                v-if="!sourceFullscreen"
                unstyled
                type="button"
                :aria-expanded="sourceOpen"
                aria-controls="detail-source-code"
                class="text-button"
                @click="sourceOpen = !sourceOpen"
              >
                <i class="pi" :class="sourceOpen ? 'pi-eye-slash' : 'pi-eye'" aria-hidden="true"></i>
                <span>{{ sourceOpen ? 'ซ่อนโค้ด' : 'แสดงโค้ด' }}</span>
              </Button>
              <Button
                v-if="sourceOpen && !sourceFullscreen"
                unstyled
                type="button"
                aria-controls="detail-source-code"
                class="text-button"
                @click="sourceExpanded = !sourceExpanded"
              >
                <i class="pi" :class="sourceExpanded ? 'pi-compress' : 'pi-expand'" aria-hidden="true"></i>
                <span>{{ sourceExpanded ? 'ย่อความสูง' : 'ขยายความสูง' }}</span>
              </Button>
              <Button
                unstyled
                type="button"
                class="text-button"
                :aria-pressed="sourceFullscreen"
                :title="sourceFullscreen ? 'ออกจากเต็มหน้าจอ (Esc)' : 'ดูซอร์สโค้ดเต็มหน้าจอ'"
                @click="toggleFullscreen"
              >
                <i class="pi" :class="sourceFullscreen ? 'pi-window-minimize' : 'pi-window-maximize'" aria-hidden="true"></i>
                <span>{{ sourceFullscreen ? 'ออกจากเต็มหน้าจอ' : 'เต็มหน้าจอ' }}</span>
              </Button>
              <CopyCodeButton
                :source="copySource"
                :label="copyLabel"
                copied-label="คัดลอกแล้ว!"
                copied-announcement="คัดลอกซอร์สโค้ดไปยังคลิปบอร์ดแล้ว"
                error-label="ไม่สามารถเข้าถึงคลิปบอร์ดได้ กรุณาเลือกและคัดลอกโค้ดด้วยตนเอง"
                @failed="sourceOpen = true"
              />
              <Button
                v-if="hasWorkspace"
                unstyled
                type="button"
                class="text-button zip-download-button"
                @click="downloadWorkspaceZip(example)"
              >
                <i class="pi pi-download" aria-hidden="true"></i>
                <span>ดาวน์โหลด ZIP</span>
              </Button>
            </div>
          </header>
          <CustomizeSourceViewer
            ref="customizeViewer"
            :source="example.sourceCode"
            :sections="example.sourceSections"
            :files="example.workspaceFiles"
            :external-dependencies="example.externalDependencies"
            :file-notes="example.fileNotes"
            :open="sourceOpen"
            @select-file="activeCustomizeFile = $event"
          />
        </section>
      </div>
    </template>

    <div v-else :key="example.id" class="detail-grid" :class="{ 'detail-grid-wide': example.widePreview }">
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

  <section v-else class="empty-state detail-empty">
    <span class="empty-icon"><i class="pi pi-search" aria-hidden="true"></i></span>
    <h1>Component not found</h1>
    <p>This address doesn’t match a component in the library.</p>
    <RouterLink class="primary-action" :to="galleryLocation()">Browse components</RouterLink>
  </section>
</template>
